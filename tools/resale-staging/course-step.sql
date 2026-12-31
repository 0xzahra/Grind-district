-- Isolated server-side answer tracking. Apply after course-rewards.sql.
-- The handler grades against the server course bank before calling this RPC.
begin;
create table public.resale_stage_course_sessions (
 player text not null references public.resale_stage_balance(player),
 course text not null check(char_length(course) between 1 and 40 and course ~ '^[a-zA-Z0-9_-]+$'),
 total integer not null check(total between 1 and 100),
 primary key(player,course)
);
create table public.resale_stage_course_steps (
 player text not null, course text not null, question integer not null check(question>=0),
 missed boolean not null default false, solved boolean not null default false,
 primary key(player,course,question),
 foreign key(player,course) references public.resale_stage_course_sessions(player,course)
);
alter table public.resale_stage_course_sessions enable row level security;
alter table public.resale_stage_course_steps enable row level security;
revoke all on public.resale_stage_course_sessions,public.resale_stage_course_steps from public,anon,authenticated,service_role;

-- p_correct and p_total are computed by the trusted server course bank, never
-- accepted from a browser. No reward amount is accepted from any request.
create function public.resale_stage_course_step(p_player text,p_course text,p_total integer,p_question integer,p_correct boolean)
returns jsonb language plpgsql security definer set search_path='' as $$
declare b public.resale_stage_balance%rowtype; n integer; missed_count integer; reward integer; share integer; settled jsonb;
begin
 if p_total is null or p_total not between 1 and 100 or p_question is null or p_question not between 0 and p_total-1 or p_correct is null then raise exception 'invalid step';end if;
 select * into b from public.resale_stage_balance where player=p_player for update;
 if not found then raise exception 'unknown player';end if;
 insert into public.resale_stage_course_sessions(player,course,total) values(p_player,p_course,p_total) on conflict do nothing;
 select total into n from public.resale_stage_course_sessions where player=p_player and course=p_course;
 if n<>p_total then raise exception 'course version changed';end if;
 insert into public.resale_stage_course_steps(player,course,question,missed,solved)
 values(p_player,p_course,p_question,not p_correct,p_correct)
 on conflict(player,course,question) do update set
  missed=resale_stage_course_steps.missed or (not p_correct and not resale_stage_course_steps.solved),
  solved=resale_stage_course_steps.solved or p_correct;
 select count(*) filter(where solved),count(*) filter(where missed) into n,missed_count
 from public.resale_stage_course_steps where player=p_player and course=p_course;
 if n<>p_total then return jsonb_build_object('correct',p_correct,'complete',false,'solved',n,'total',p_total);end if;
 -- Match the city quick-check: divide 1500 cents among questions and
 -- assign any rounding remainder to the last question.
 share:=1500/p_total;
 if p_course='marketing' then
  -- The marketing studio rounds the final proportional total instead.
  reward:=round(1500::numeric*(p_total-missed_count)/p_total)::integer;
 else
  select coalesce(sum(case when missed then 0 when question=p_total-1 then 1500-share*question else share end),0)
  into reward from public.resale_stage_course_steps where player=p_player and course=p_course;
 end if;
 insert into public.resale_stage_course_grades(player,course,passed,bonus_cents)
 values(p_player,p_course,true,reward) on conflict do nothing;
 if not exists(select 1 from public.resale_stage_course_grades where player=p_player and course=p_course and passed and bonus_cents=reward)
 then raise exception 'grade mismatch';end if;
 settled:=public.resale_stage_claim_course(p_player,p_course,b.revision);
 return jsonb_build_object('correct',p_correct,'complete',true,'solved',n,'total',p_total,'settlement',settled);
end;$$;
revoke execute on function public.resale_stage_course_step(text,text,integer,integer,boolean) from public,anon,authenticated;
grant execute on function public.resale_stage_course_step(text,text,integer,integer,boolean) to service_role;
commit;
