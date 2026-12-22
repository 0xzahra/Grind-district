-- Isolated test database only. Test entitlements do not grant live city items.
begin;
create table if not exists public.studio_pack_test_purchases (
 user_id text not null, sku text not null, cost integer not null check(cost>0),
 purchased_at timestamptz not null default now(),
 primary key(user_id,sku),
 check((sku='boutique:run-abaya-emerald' and cost=480) or (sku='boutique:watch-gold' and cost=540) or (sku='realty:duplex' and cost=9500))
);
alter table public.studio_pack_test_purchases enable row level security;
revoke all on public.studio_pack_test_purchases from public,anon,authenticated;
grant select,insert on public.studio_pack_test_purchases to service_role;
create or replace function public.studio_pack_test_buy(p_user text,p_sku text)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare price integer; b bigint; prior public.studio_pack_test_purchases%rowtype;
begin
 -- No client price, no credit transfer or real wallet calls. Server-defined SKUs only.
 price:=case p_sku when 'boutique:run-abaya-emerald' then 480 when 'boutique:watch-gold' then 540 when 'realty:duplex' then 9500 else null end;
 if p_user is null or length(p_user)=0 or price is null then raise exception 'Unknown test catalog item'; end if;
 -- Every debit and repeated purchase locks the same isolated per-user balance.
 select game_dollars into b from public.studio_pack_balances where user_id=p_user for update;
 if not found then raise exception 'Insufficient isolated test credits'; end if;
 select * into prior from public.studio_pack_test_purchases where user_id=p_user and sku=p_sku;
 if found then return jsonb_build_object('sku',p_sku,'cost',prior.cost,'already',true,'balance',b);end if;
 if b<price then raise exception 'Insufficient isolated test credits'; end if;
 update public.studio_pack_balances set game_dollars=game_dollars-price where user_id=p_user returning game_dollars into b;
 insert into public.studio_pack_test_purchases(user_id,sku,cost) values(p_user,p_sku,price);
 return jsonb_build_object('sku',p_sku,'cost',price,'already',false,'balance',b);
end;
$$;
revoke execute on function public.studio_pack_test_buy(text,text) from public,anon,authenticated;
grant execute on function public.studio_pack_test_buy(text,text) to service_role;
commit;
