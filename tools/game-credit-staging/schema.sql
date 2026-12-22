-- Apply ONLY to a dedicated staging database. Never apply to the live database.
-- Neither a wallet ledger nor a token contract: this stores non-redeemable test credits.
begin;
create table if not exists public.studio_pack_orders (
 id uuid primary key, user_id text not null, payer text not null check (payer ~ '^0x[0-9a-f]{40}$'),
 total_cents integer not null check(total_cents in (500,1000,2500,5000,10000)),
 chain_id integer not null check(chain_id=84532), token text not null check(token='0x036cbd53842c5426634e7929541ec2318f3dcf7e'),
 payee text not null check(payee ~ '^0x[0-9a-f]{40}$' and payer<>payee),
 opened_after_block numeric(30,0) not null check(opened_after_block>=0), expires_at timestamptz not null,
 created_at timestamptz not null default now()
);
create table if not exists public.studio_pack_balances (
 user_id text primary key, game_dollars bigint not null default 0 check(game_dollars>=0)
);
create table if not exists public.studio_pack_receipts (
 order_id uuid primary key references public.studio_pack_orders(id),
 chain_id integer not null check(chain_id=84532), tx_hash text not null check(tx_hash ~ '^0x[0-9a-f]{64}$'),
 paid_cents integer not null, fee_cents integer not null, game_dollars bigint not null,
 credited_at timestamptz not null default now(), unique(chain_id,tx_hash),
 check(paid_cents in (500,1000,2500,5000,10000) and fee_cents=paid_cents/50 and game_dollars=paid_cents*20)
);
alter table public.studio_pack_orders enable row level security;
alter table public.studio_pack_balances enable row level security;
alter table public.studio_pack_receipts enable row level security;
revoke all on public.studio_pack_orders,public.studio_pack_balances,public.studio_pack_receipts from public,anon,authenticated;
grant select,insert on public.studio_pack_orders to service_role;
grant select,insert on public.studio_pack_receipts to service_role;
grant select,insert,update on public.studio_pack_balances to service_role;
-- Only the service RPC can invoke this, after independently verifying a testnet receipt.
-- The database recalculates the pack and locks the order: a retry cannot increment twice.
create or replace function public.studio_pack_settle(p_order uuid,p_user text,p_hash text)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare o public.studio_pack_orders%rowtype; r public.studio_pack_receipts%rowtype;
begin
 if p_hash is null or p_hash !~ '^0x[0-9a-f]{64}$' then raise exception 'Invalid payment reference'; end if;
 select * into o from public.studio_pack_orders where id=p_order and user_id=p_user for update;
 if not found then raise exception 'Order not found'; end if;
 select * into r from public.studio_pack_receipts where order_id=p_order;
 if found then
  if r.tx_hash<>p_hash then raise exception 'Order already settled differently'; end if;
  return jsonb_build_object('already',true,'orderId',r.order_id,'gameDollars',r.game_dollars,'feeCents',r.fee_cents,'totalCents',r.paid_cents);
 end if;
 insert into public.studio_pack_receipts(order_id,chain_id,tx_hash,paid_cents,fee_cents,game_dollars)
 values(o.id,o.chain_id,p_hash,o.total_cents,o.total_cents/50,o.total_cents*20) returning * into r;
 insert into public.studio_pack_balances(user_id,game_dollars) values(o.user_id,r.game_dollars)
 on conflict(user_id) do update set game_dollars=public.studio_pack_balances.game_dollars+excluded.game_dollars;
 return jsonb_build_object('already',false,'orderId',r.order_id,'gameDollars',r.game_dollars,'feeCents',r.fee_cents,'totalCents',r.paid_cents);
end;
$$;
revoke execute on function public.studio_pack_settle(uuid,text,text) from public,anon,authenticated;
grant execute on function public.studio_pack_settle(uuid,text,text) to service_role;
-- SELECT FOR UPDATE requires UPDATE privilege; the invoker is only the isolated service role.
grant update on public.studio_pack_orders to service_role;
commit;
