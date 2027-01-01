-- Isolated, read-only projection of verified NEW event registrations.
-- Apply after event-registration.sql. Does not replace an account's full
-- profile or infer a legacy baseline from client-supplied values.
begin;
create function public.resale_stage_event_progress(p_player text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare b public.resale_stage_balance%rowtype; events jsonb;
begin
 select * into b from public.resale_stage_balance where player=p_player for share;
 if not found then raise exception 'unknown player';end if;
 -- XP follows the canonical event reward in src/events.ts. The proof amount
 -- is immutable, not a browser-supplied number. Reputation is separately
 -- recorded on the verified registration.
 select coalesce(jsonb_agg(jsonb_build_object('id',r.event_id,
   'xp',p.amount_cents/100,'reputation',r.reputation) order by r.registered_at,r.event_id),'[]'::jsonb)
 into events from public.resale_stage_event_registrations r
 join public.resale_stage_event_proofs p on p.event_id=r.proof_id and p.player=r.player
 where r.player=p_player and p.kind='event' and p.amount_cents%100=0;
 return jsonb_build_object('player',p_player,'revision',b.revision,'events',events);
end;$$;
revoke execute on function public.resale_stage_event_progress(text) from public,anon,authenticated;
grant execute on function public.resale_stage_event_progress(text) to service_role;
commit;
