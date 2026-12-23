-- Dedicated preview database only. No production table or mint contract is touched.
-- Record canonical finalized receipt evidence; never trust a client-supplied block or quote.
begin;
alter table public.studio_pack_receipts
 add column if not exists block_number numeric(30,0),
 add column if not exists block_hash text,
 add column if not exists finalized_block numeric(30,0),
 add column if not exists paid_at timestamptz;
create or replace function public.studio_pack_settle_v2(
 p_order uuid,p_user text,p_hash text,p_block numeric,p_block_hash text,p_finalized numeric,p_paid_at timestamptz,p_cents integer
) returns jsonb language plpgsql security invoker set search_path='' as $$
declare o public.studio_pack_orders%rowtype; r public.studio_pack_receipts%rowtype;
begin
 if p_hash is null or p_hash !~ '^0x[0-9a-f]{64}$' or p_block_hash is null or p_block_hash !~ '^0x[0-9a-f]{64}$' or p_block is null or p_finalized is null or p_finalized<p_block or p_block<>trunc(p_block) or p_finalized<>trunc(p_finalized) or p_paid_at is null then raise exception 'Finalized payment evidence required'; end if;
 select * into o from public.studio_pack_orders where id=p_order and user_id=p_user for update;
 if not found then raise exception 'Order not found'; end if;
 if p_block<=o.opened_after_block or p_paid_at>o.expires_at or p_paid_at<o.created_at-interval '2 minutes' or p_cents is distinct from o.total_cents then raise exception 'Payment evidence does not match order'; end if;
 select * into r from public.studio_pack_receipts where order_id=p_order;
 if found then
  if r.tx_hash<>p_hash or r.block_number is distinct from p_block or r.block_hash is distinct from p_block_hash or r.paid_at is distinct from p_paid_at then raise exception 'Order already settled differently'; end if;
  return jsonb_build_object('already',true,'orderId',r.order_id,'gameDollars',r.game_dollars,'feeCents',r.fee_cents,'totalCents',r.paid_cents);
 end if;
 insert into public.studio_pack_receipts(order_id,chain_id,tx_hash,paid_cents,fee_cents,game_dollars,block_number,block_hash,finalized_block,paid_at)
 values(o.id,o.chain_id,p_hash,o.total_cents,o.total_cents/50,o.total_cents*20,p_block,p_block_hash,p_finalized,p_paid_at) returning * into r;
 insert into public.studio_pack_balances(user_id,game_dollars) values(o.user_id,r.game_dollars)
 on conflict(user_id) do update set game_dollars=public.studio_pack_balances.game_dollars+excluded.game_dollars;
 return jsonb_build_object('already',false,'orderId',r.order_id,'gameDollars',r.game_dollars,'feeCents',r.fee_cents,'totalCents',r.paid_cents);
end;
$$;
revoke execute on function public.studio_pack_settle_v2(uuid,text,text,numeric,text,numeric,timestamptz,integer) from public,anon,authenticated;
grant execute on function public.studio_pack_settle_v2(uuid,text,text,numeric,text,numeric,timestamptz,integer) to service_role;
revoke execute on function public.studio_pack_settle(uuid,text,text) from service_role;
-- Refund resolution is not automatic. A player who paid the wrong amount or after expiration
-- should provide the order/tx references to support; do not auto-credit or auto-transfer.
commit;
