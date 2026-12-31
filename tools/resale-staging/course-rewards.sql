-- Isolated integration boundary. Only a trusted server grader may insert grades.
-- The current client quick-check is NOT a trusted grader.
begin;
create table public.resale_stage_course_grades (
 player text not null references public.resale_stage_balance(player) check(char_length(player) between 1 and 100),
 course text not null check(char_length(course) between 1 and 40 and course ~ '^[a-zA-Z0-9_-]+$'),
 passed boolean not null,
 bonus_cents integer not null check(bonus_cents between 0 and 1500),
 primary key(player,course)
);
alter table public.resale_stage_course_grades enable row level security;
revoke all on public.resale_stage_course_grades from public,anon,authenticated,service_role;
-- The separate grader role is provisioned only in the isolated environment.
grant insert,select on public.resale_stage_course_grades to resale_stage_grader;
create policy trusted_grader_insert on public.resale_stage_course_grades for insert to resale_stage_grader with check (true);
create policy trusted_grader_read on public.resale_stage_course_grades for select to resale_stage_grader using (true);

-- Service authenticates the player before calling. Neither score nor amount is
-- accepted from the caller. Grade creation must occur in a separate trusted
-- grading handler; this function is not a substitute for that handler.
create function public.resale_stage_claim_course(p_player text,p_course text,p_revision bigint)
returns jsonb language plpgsql security definer set search_path='' as $$
declare g public.resale_stage_course_grades%rowtype; b public.resale_stage_balance%rowtype; event text;
begin
 select * into b from public.resale_stage_balance where player=p_player for update;
 if not found then raise exception 'unknown player';end if;
 select * into g from public.resale_stage_course_grades where player=p_player and course=p_course;
 if not found or not g.passed then raise exception 'no verified pass';end if;
 if g.bonus_cents=0 then return jsonb_build_object('noReward',true,'revision',b.revision);end if;
 -- Length prefix prevents ambiguous player/course combinations.
 event:='course:'||char_length(p_player)||':'||p_player||':'||p_course;
 insert into public.resale_stage_event_proofs(event_id,player,kind,amount_cents)
 values(event,p_player,'course',g.bonus_cents) on conflict do nothing;
 if not exists(select 1 from public.resale_stage_event_proofs where event_id=event and player=p_player and kind='course' and amount_cents=g.bonus_cents)
 then raise exception 'event mismatch';end if;
 return public.resale_stage_settle_event(p_player,event,p_revision);
end;$$;
revoke execute on function public.resale_stage_claim_course(text,text,bigint) from public,anon,authenticated;
grant execute on function public.resale_stage_claim_course(text,text,bigint) to service_role;
commit;
