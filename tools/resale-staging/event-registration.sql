-- Isolated only. Canonical programme is a reviewed copy of src/events.ts.
-- The public RPC takes no reward amount, clock, reputation or attendance flag.
begin;
create table public.resale_stage_event_programme (
 weekday integer primary key check(weekday between 0 and 6),
 kind text not null, title text not null, hour integer not null check(hour between 0 and 23),
 reward_cents integer not null check(reward_cents>0), reputation integer not null check(reputation>0)
);
insert into public.resale_stage_event_programme values
 (0,'Spaces talk','Shipping on Base: what actually onboarded users',18,2000,1),
 (1,'AMA','Ask the treasury: how the Safe is run',19,2000,1),
 (2,'Workshop','Self-custody in 20 minutes',17,1800,1),
 (3,'Panel','Bounties that paid: three teams, three receipts',19,2200,1),
 (4,'AMA','Founders AMA: building through a bear market',20,2000,1),
 (5,'Demo day','Hackathon demo day: five-minute demos, no slides',16,3000,2),
 (6,'Spaces talk','Climate credits on-chain: what is real',17,2000,1);
create table public.resale_stage_event_registrations (
 player text not null references public.resale_stage_balance(player),
 event_id text not null, proof_id text not null unique references public.resale_stage_event_proofs(event_id),
 reputation integer not null check(reputation>0), registered_at timestamptz not null,
 primary key(player,event_id)
);
alter table public.resale_stage_event_programme enable row level security;
alter table public.resale_stage_event_registrations enable row level security;
revoke all on public.resale_stage_event_programme,public.resale_stage_event_registrations from public,anon,authenticated,service_role;
-- Private helper makes boundary tests deterministic. Only the table owner can
-- call it; the service-facing wrapper always supplies the database clock.
create function public.resale_stage_register_event_at(p_player text,p_id text,p_now timestamptz)
returns jsonb language plpgsql security definer set search_path='' as $$
declare b public.resale_stage_balance%rowtype;
 r public.resale_stage_event_registrations%rowtype;
 e public.resale_stage_event_programme%rowtype;
 d date; starts timestamptz; proof text; settled jsonb;
begin
 if p_player is null or char_length(p_player) not between 1 and 100 or
    p_player !~ '^[a-zA-Z0-9:_-]+$' or p_now is null or
    p_id is null or p_id !~ '^20[0-9]{2}-[0-9]{2}-[0-9]{2}-(AMA|Spaces talk|Demo day|Panel|Workshop)$'
 then raise exception 'invalid event'; end if;
 begin d:=substring(p_id from 1 for 10)::date;
 exception when others then raise exception 'invalid event'; end;
 if to_char(d,'YYYY-MM-DD')<>substring(p_id from 1 for 10) then raise exception 'invalid event'; end if;
 select * into e from public.resale_stage_event_programme
  where weekday=extract(dow from d)::integer and kind=substring(p_id from 12);
 if not found then raise exception 'invalid event'; end if;
 select * into b from public.resale_stage_balance where player=p_player for update;
 if not found then raise exception 'unknown player'; end if;
 select * into r from public.resale_stage_event_registrations where player=p_player and event_id=p_id;
 if found then
  return jsonb_build_object('already',true,'event',p_id,'reputation',r.reputation,
    'earned',b.earned_cents,'toppedUp',b.toppedup_cents,'revision',b.revision);
 end if;
 starts:=(d+make_interval(hours=>e.hour)) at time zone 'Africa/Lagos';
 if p_now < starts-interval '2 hours' or p_now > starts+interval '1 hour'
 then raise exception 'event closed'; end if;
 proof:='event-join:'||char_length(p_player)||':'||p_player||':'||p_id;
 insert into public.resale_stage_event_proofs(event_id,player,kind,amount_cents)
  values(proof,p_player,'event',e.reward_cents) on conflict do nothing;
 if not exists(select 1 from public.resale_stage_event_proofs where event_id=proof
  and player=p_player and kind='event' and amount_cents=e.reward_cents)
 then raise exception 'event proof mismatch'; end if;
 settled:=public.resale_stage_settle_event(p_player,proof,b.revision);
 insert into public.resale_stage_event_registrations(player,event_id,proof_id,reputation,registered_at)
  values(p_player,p_id,proof,e.reputation,p_now);
 return settled||jsonb_build_object('event',p_id,'reputation',e.reputation);
end;$$;
create function public.resale_stage_register_event(p_player text,p_id text)
returns jsonb language sql security definer set search_path='' as $$
 select public.resale_stage_register_event_at(p_player,p_id,clock_timestamp());
$$;
revoke execute on function public.resale_stage_register_event_at(text,text,timestamptz) from public,anon,authenticated,service_role;
revoke execute on function public.resale_stage_register_event(text,text) from public,anon,authenticated;
grant execute on function public.resale_stage_register_event(text,text) to service_role;
commit;
