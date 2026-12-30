-- Isolated authority reference. Import verified events from trusted server handlers only.
-- No production migration, no existing account data, no generic client-provided amount.
begin;
create table public.resale_stage_event_proofs (
 event_id text primary key check (char_length(event_id) between 1 and 160),
 player text not null references public.resale_stage_balance(player),
 kind text not null check(kind in ('grant','course','stipend','event','bounty','topup','service','tax')),
 amount_cents bigint not null check(amount_cents>0 and amount_cents<=100000000000),
 verified_at timestamptz not null default now()
);
create table public.resale_stage_event_ledger (
 event_id text primary key references public.resale_stage_event_proofs(event_id),
 player text not null references public.resale_stage_balance(player),
 delta_earned bigint not null, delta_toppedup bigint not null,
 revision bigint not null, settled_at timestamptz not null default now()
);
alter table public.resale_stage_event_proofs enable row level security;
alter table public.resale_stage_event_ledger enable row level security;
revoke all on public.resale_stage_event_proofs,public.resale_stage_event_ledger from public,anon,authenticated;
-- service_role may read proofs, not manufacture them via this test RPC. A trusted verifier writes
-- them separately; production requires transaction binding to original provider receipts.
grant select on public.resale_stage_event_proofs to service_role;
grant select,insert on public.resale_stage_event_ledger to service_role;
create function public.resale_stage_settle_event(p_player text,p_event_id text,p_revision bigint)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare b public.resale_stage_balance%rowtype; p public.resale_stage_event_proofs%rowtype;
 e public.resale_stage_event_ledger%rowtype; earn bigint; top bigint;
begin
 select * into b from public.resale_stage_balance where player=p_player for update;
 if not found then raise exception 'unknown player'; end if;
 select * into p from public.resale_stage_event_proofs where event_id=p_event_id and player=p_player;
 if not found then raise exception 'no verified event for player'; end if;
 select * into e from public.resale_stage_event_ledger where event_id=p_event_id;
 if found then
  if e.player<>p_player then raise exception 'event ownership mismatch';end if;
  return jsonb_build_object('event',e.event_id,'already',true,'earned',b.earned_cents,'toppedUp',b.toppedup_cents,'revision',b.revision);
 end if;
 if p_revision is distinct from b.revision then raise exception 'stale revision';end if;
 if p.kind='topup' then earn:=0;top:=p.amount_cents;
 elsif p.kind in ('service','tax') then
  if p.amount_cents>b.credits_cents then raise exception 'insufficient test credits';end if;
  earn:=-least(p.amount_cents,b.earned_cents);top:=-p.amount_cents-earn;
 else earn:=p.amount_cents;top:=0;
 end if;
 update public.resale_stage_balance set earned_cents=earned_cents+earn,toppedup_cents=toppedup_cents+top,revision=revision+1 where player=p_player returning * into b;
 insert into public.resale_stage_event_ledger(event_id,player,delta_earned,delta_toppedup,revision) values(p_event_id,p_player,earn,top,b.revision);
 return jsonb_build_object('event',p_event_id,'already',false,'earned',b.earned_cents,'toppedUp',b.toppedup_cents,'revision',b.revision);
end;$$;
revoke execute on function public.resale_stage_settle_event(text,text,bigint) from public,anon,authenticated;
grant execute on function public.resale_stage_settle_event(text,text,bigint) to service_role;
commit;
