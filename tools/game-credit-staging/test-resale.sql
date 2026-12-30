-- ISOLATED TEST CREDITS ONLY. Do not apply to production or expose to a live city save.
begin;
alter table public.studio_pack_test_purchases add column if not exists purchase_id uuid not null default gen_random_uuid();
create unique index if not exists studio_pack_test_purchase_id_idx on public.studio_pack_test_purchases(purchase_id);
create table if not exists public.studio_pack_test_resales (
 purchase_id uuid primary key, user_id text not null, sku text not null,
 original_cost integer not null check(original_cost>0),
 returned integer not null check(returned=original_cost/2),
 sold_at timestamptz not null default now()
);
alter table public.studio_pack_test_resales enable row level security;
revoke all on public.studio_pack_test_resales from public,anon,authenticated;
grant select,insert on public.studio_pack_test_resales to service_role;
grant delete on public.studio_pack_test_purchases to service_role;
-- The isolated balance lock serializes buying and selling per owner. Purchase identity
-- binds to a single acquisition; a replay of a prior sale cannot sell a newer acquisition.
create or replace function public.studio_pack_test_sell(p_user text,p_purchase uuid)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare p public.studio_pack_test_purchases%rowtype; sale public.studio_pack_test_resales%rowtype; b bigint; refund integer;
begin
 if p_user is null or length(p_user)=0 or p_purchase is null then raise exception 'Invalid resale request'; end if;
 select game_dollars into b from public.studio_pack_balances where user_id=p_user for update;
 if not found then raise exception 'No isolated balance'; end if;
 select * into sale from public.studio_pack_test_resales where purchase_id=p_purchase and user_id=p_user;
 if found then return jsonb_build_object('purchaseId',sale.purchase_id,'sku',sale.sku,'returned',sale.returned,'already',true,'balance',b);end if;
 select * into p from public.studio_pack_test_purchases where purchase_id=p_purchase and user_id=p_user;
 if not found then raise exception 'Purchase not owned or no verified purchase record'; end if;
 refund:=p.cost/2;
 insert into public.studio_pack_test_resales(purchase_id,user_id,sku,original_cost,returned) values(p.purchase_id,p.user_id,p.sku,p.cost,refund);
 delete from public.studio_pack_test_purchases where purchase_id=p.purchase_id and user_id=p_user;
 update public.studio_pack_balances set game_dollars=game_dollars+refund where user_id=p_user returning game_dollars into b;
 return jsonb_build_object('purchaseId',p.purchase_id,'sku',p.sku,'returned',refund,'already',false,'balance',b);
end;
$$;
revoke execute on function public.studio_pack_test_sell(text,uuid) from public,anon,authenticated;
grant execute on function public.studio_pack_test_sell(text,uuid) to service_role;
commit;
