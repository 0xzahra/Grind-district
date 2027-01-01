-- Isolated only. Apply after course-step.sql. The authenticated server grades
-- each answer; no client-provided reward, pass flag or balance is accepted.
begin;
create function public.resale_stage_course_milestones(p_player text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare b public.resale_stage_balance%rowtype; event text; result jsonb;
        stipend jsonb := null; world1 jsonb := null;
begin
 select * into b from public.resale_stage_balance where player=p_player for update;
 if not found then raise exception 'unknown player'; end if;
 -- The game grants one $25 Campus stipend after either Internet or Spot.
 if exists(select 1 from public.resale_stage_course_grades
   where player=p_player and passed and course in ('internet','spot')) then
  event:='stipend:'||char_length(p_player)||':'||p_player;
  insert into public.resale_stage_event_proofs(event_id,player,kind,amount_cents)
   values(event,p_player,'stipend',2500) on conflict do nothing;
  if not exists(select 1 from public.resale_stage_event_proofs where event_id=event
   and player=p_player and kind='stipend' and amount_cents=2500)
  then raise exception 'milestone proof mismatch'; end if;
  result:=public.resale_stage_settle_event(p_player,event,b.revision);
  stipend:=result;
  select * into b from public.resale_stage_balance where player=p_player;
 end if;
 -- World 1 is the three verified passes, not a client progress flag.
 if (select count(*) from public.resale_stage_course_grades
   where player=p_player and passed and course in ('internet','money','webEras'))=3 then
  event:='world1:'||char_length(p_player)||':'||p_player;
  insert into public.resale_stage_event_proofs(event_id,player,kind,amount_cents)
   values(event,p_player,'grant',5000) on conflict do nothing;
  if not exists(select 1 from public.resale_stage_event_proofs where event_id=event
   and player=p_player and kind='grant' and amount_cents=5000)
  then raise exception 'milestone proof mismatch'; end if;
  world1:=public.resale_stage_settle_event(p_player,event,b.revision);
 end if;
 return jsonb_build_object('stipend',stipend,'world1',world1);
end;$$;
-- One transaction includes grading, the course bonus and any new milestones.
create function public.resale_stage_course_step_with_milestones(
 p_player text,p_course text,p_total integer,p_question integer,p_correct boolean)
returns jsonb language plpgsql security definer set search_path='' as $$
declare step jsonb; milestones jsonb;
begin
 step:=public.resale_stage_course_step(p_player,p_course,p_total,p_question,p_correct);
 if (step->>'complete')::boolean then
  milestones:=public.resale_stage_course_milestones(p_player);
 end if;
 return step||jsonb_build_object('milestones',milestones);
end;$$;
revoke execute on function public.resale_stage_course_milestones(text) from public,anon,authenticated;
revoke execute on function public.resale_stage_course_step_with_milestones(text,text,integer,integer,boolean) from public,anon,authenticated;
grant execute on function public.resale_stage_course_milestones(text) to service_role;
grant execute on function public.resale_stage_course_step_with_milestones(text,text,integer,integer,boolean) to service_role;
commit;
