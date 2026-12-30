-- Isolated replacement contract for legacy cash_send, not a production migration.
-- Only verified server-authenticated callers may invoke; no client cash snapshot.
begin;
create table public.resale_stage_peer_transfers (
 transfer_id uuid primary key, payer text not null references public.resale_stage_balance(player),
 recipient text not null references public.resale_stage_balance(player),
 amount_cents bigint not null check(amount_cents between 100 and 100000000),
 earned_debit bigint not null check(earned_debit>=0), toppedup_debit bigint not null check(toppedup_debit>=0),
 earned_fee bigint not null check(earned_fee>=0 and earned_fee<=earned_debit),
 toppedup_fee bigint not null check(toppedup_fee>=0 and toppedup_fee<=toppedup_debit),
 payer_revision bigint not null, recipient_revision bigint not null,
 created_at timestamptz not null default now(),
 check(payer<>recipient),check(amount_cents=earned_debit+toppedup_debit),
 check(earned_fee+toppedup_fee=(amount_cents*200+5000)/10000)
);
create index resale_stage_peer_payer_idx on public.resale_stage_peer_transfers(payer,created_at);
alter table public.resale_stage_peer_transfers enable row level security;
revoke all on public.resale_stage_peer_transfers from public,anon,authenticated;
grant select,insert on public.resale_stage_peer_transfers to service_role;
create function public.resale_stage_peer_send(p_payer text,p_recipient text,p_id uuid,p_cents bigint,p_revision bigint)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare a public.resale_stage_balance%rowtype; b public.resale_stage_balance%rowtype;
 t public.resale_stage_peer_transfers%rowtype; de bigint;dt bigint; f bigint;fe bigint;ft bigint;
begin
 if p_payer is null or p_recipient is null or p_payer=p_recipient or p_id is null or p_cents is null or p_cents not between 100 and 100000000 then raise exception 'invalid transfer';end if;
 -- Fixed order across peers. Purchases, sales and event settlement share these locks.
 perform 1 from public.resale_stage_balance where player in(p_payer,p_recipient) order by player for update;
 select * into a from public.resale_stage_balance where player=p_payer;
 if not found then raise exception 'unknown payer';end if;
 select * into b from public.resale_stage_balance where player=p_recipient;
 if not found then raise exception 'unknown recipient';end if;
 select * into t from public.resale_stage_peer_transfers where transfer_id=p_id;
 if found then
  if t.payer<>p_payer or t.recipient<>p_recipient or t.amount_cents<>p_cents then raise exception 'transfer mismatch';end if;
  return jsonb_build_object('id',t.transfer_id,'already',true,'fee',t.earned_fee+t.toppedup_fee,'net',t.amount_cents-t.earned_fee-t.toppedup_fee,'earned',a.earned_cents,'toppedUp',a.toppedup_cents,'revision',a.revision);
 end if;
 if p_revision is distinct from a.revision then raise exception 'stale revision';end if;
 if (select count(*) from public.resale_stage_peer_transfers where payer=p_payer and created_at>now()-interval '1 hour')>=30 then raise exception 'transfer rate limit';end if;
 if p_cents>a.credits_cents then raise exception 'insufficient test credits';end if;
 de:=least(p_cents,a.earned_cents);dt:=p_cents-de;f:=(p_cents*200+5000)/10000;
 -- Preserve provenance, including the city fee. No conversion of funded credits into earned credits.
 fe:=(f*de)/p_cents;ft:=f-fe;
 update public.resale_stage_balance set earned_cents=earned_cents-de,toppedup_cents=toppedup_cents-dt,revision=revision+1 where player=p_payer returning * into a;
 update public.resale_stage_balance set earned_cents=earned_cents+de-fe,toppedup_cents=toppedup_cents+dt-ft,revision=revision+1 where player=p_recipient returning * into b;
 insert into public.resale_stage_peer_transfers(transfer_id,payer,recipient,amount_cents,earned_debit,toppedup_debit,earned_fee,toppedup_fee,payer_revision,recipient_revision) values(p_id,p_payer,p_recipient,p_cents,de,dt,fe,ft,a.revision,b.revision);
 return jsonb_build_object('id',p_id,'already',false,'fee',f,'net',p_cents-f,'earned',a.earned_cents,'toppedUp',a.toppedup_cents,'revision',a.revision);
end;$$;
revoke execute on function public.resale_stage_peer_send(text,text,uuid,bigint,bigint) from public,anon,authenticated;
grant execute on function public.resale_stage_peer_send(text,text,uuid,bigint,bigint) to service_role;
commit;
