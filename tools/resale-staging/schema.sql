-- Ephemeral, isolated test credits only, never production or production wallet access.
begin;
create table public.resale_stage_catalog (
 sku text primary key, category text not null,
 price_cents bigint not null check(price_cents>0), item_limit integer not null check(item_limit between 1 and 4),
 attached boolean not null
);
create table public.resale_stage_balance (
 player text primary key, earned_cents bigint not null default 0 check(earned_cents>=0), toppedup_cents bigint not null default 0 check(toppedup_cents>=0),
 credits_cents bigint generated always as (earned_cents+toppedup_cents) stored, revision bigint not null default 0
);
-- Immutable original purchase amount. The purchase ID is also the retry key.
create table public.resale_stage_purchases (
 receipt uuid primary key, player text not null references public.resale_stage_balance(player),
 sku text not null references public.resale_stage_catalog(sku),
 parent uuid references public.resale_stage_purchases(receipt),
 paid_cents bigint not null check(paid_cents>=0), paid_earned_cents bigint not null check(paid_earned_cents>=0), paid_toppedup_cents bigint not null check(paid_toppedup_cents>=0),
 check(paid_cents=paid_earned_cents+paid_toppedup_cents),
 bought_at timestamptz not null default now(),
 sold boolean not null default false,
 legacy boolean not null default false,
 check((legacy and paid_cents=0 and not sold) or (not legacy and paid_cents>0))
);
create table public.resale_stage_sales (
 receipt uuid primary key references public.resale_stage_purchases(receipt), player text not null,
 original_paid_cents bigint not null check(original_paid_cents>0),
 credit_cents bigint not null check(credit_cents=original_paid_cents/2),
 credit_earned_cents bigint not null check(credit_earned_cents>=0), credit_toppedup_cents bigint not null check(credit_toppedup_cents>=0),
 check(credit_cents=credit_earned_cents+credit_toppedup_cents),
 sold_at timestamptz not null default now()
);
-- Only the table owner executing the isolated, separately authorized migration
-- may insert a zero-price legacy entitlement. The service role cannot mint one.
create function public.resale_stage_guard_legacy() returns trigger
language plpgsql security invoker set search_path='' as $$
begin
 if new.legacy and current_user<>(select pg_get_userbyid(relowner) from pg_class where oid='public.resale_stage_purchases'::regclass)
 then raise exception 'legacy import requires migration authority';end if;
 return new;
end;$$;
create trigger guard_legacy before insert on public.resale_stage_purchases for each row execute function public.resale_stage_guard_legacy();
alter table public.resale_stage_catalog enable row level security;
alter table public.resale_stage_balance enable row level security;
alter table public.resale_stage_purchases enable row level security;
alter table public.resale_stage_sales enable row level security;
revoke all on public.resale_stage_catalog,public.resale_stage_balance,public.resale_stage_purchases,public.resale_stage_sales from public,anon,authenticated;
grant select on public.resale_stage_catalog to service_role;
grant select,update on public.resale_stage_balance to service_role;
grant select,insert,update(sold) on public.resale_stage_purchases to service_role;
grant select,insert on public.resale_stage_sales to service_role;
-- The same balance row lock serializes every purchase/sale for the user. Revision rejects stale
-- progress readers; idempotency is checked FIRST so a lost/retried response never double-spends.
create function public.resale_stage_buy(p_player text,p_sku text,p_receipt uuid,p_parent uuid,p_revision bigint)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare b public.resale_stage_balance%rowtype; c public.resale_stage_catalog%rowtype; existing public.resale_stage_purchases%rowtype; n integer; earn_spend bigint; topup_spend bigint;
begin
 select * into b from public.resale_stage_balance where player=p_player for update;
 if not found then raise exception 'unknown player'; end if;
 select * into existing from public.resale_stage_purchases where receipt=p_receipt;
 if found then
  if existing.legacy or existing.player<>p_player or existing.sku<>p_sku or existing.parent is distinct from p_parent then raise exception 'receipt mismatch'; end if;
  return jsonb_build_object('receipt',existing.receipt,'paid',existing.paid_cents,'sold',existing.sold,'already',true,'balance',b.credits_cents,'revision',b.revision);
 end if;
 if p_revision is distinct from b.revision then raise exception 'stale revision'; end if;
 select * into c from public.resale_stage_catalog where sku=p_sku;
 if not found then raise exception 'not an eligible paid durable item'; end if;
 if c.attached then
  if not exists (select 1 from public.resale_stage_purchases p join public.resale_stage_catalog a on a.sku=p.sku where p.receipt=p_parent and p.player=p_player and not p.sold and a.category='home') then raise exception 'own a home first'; end if;
 else
  if p_parent is not null then raise exception 'unexpected parent'; end if;
 end if;
 select count(*) into n from public.resale_stage_purchases where player=p_player and sku=p_sku and parent is not distinct from p_parent and not sold;
 if n>=c.item_limit then raise exception 'ownership limit'; end if;
 if c.category='furn' and (select count(*) from public.resale_stage_purchases p join public.resale_stage_catalog a on p.sku=a.sku where p.player=p_player and p.parent=p_parent and a.category='furn' and not p.sold)>=40 then raise exception 'home full';end if;
 if b.credits_cents<c.price_cents then raise exception 'insufficient test credits'; end if;
 earn_spend:=least(b.earned_cents,c.price_cents);topup_spend:=c.price_cents-earn_spend;
 insert into public.resale_stage_purchases(receipt,player,sku,parent,paid_cents,paid_earned_cents,paid_toppedup_cents) values(p_receipt,p_player,p_sku,p_parent,c.price_cents,earn_spend,topup_spend);
 update public.resale_stage_balance set earned_cents=earned_cents-earn_spend,toppedup_cents=toppedup_cents-topup_spend,revision=revision+1 where player=p_player returning * into b;
 return jsonb_build_object('receipt',p_receipt,'paid',c.price_cents,'sold',false,'already',false,'balance',b.credits_cents,'revision',b.revision);
end; $$;
create function public.resale_stage_sell(p_player text,p_receipt uuid,p_revision bigint)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare b public.resale_stage_balance%rowtype; p public.resale_stage_purchases%rowtype; s public.resale_stage_sales%rowtype; amount bigint; earned_return bigint; topup_return bigint;
begin
 select * into b from public.resale_stage_balance where player=p_player for update;
 if not found then raise exception 'unknown player';end if;
 select * into p from public.resale_stage_purchases where receipt=p_receipt and player=p_player;
 if not found or p.legacy then raise exception 'no verified owned purchase';end if;
 select * into s from public.resale_stage_sales where receipt=p_receipt and player=p_player;
 if found then return jsonb_build_object('receipt',p_receipt,'returned',s.credit_cents,'already',true,'balance',b.credits_cents,'revision',b.revision);end if;
 if p.sold then raise exception 'receipt mismatch';end if;
 if p_revision is distinct from b.revision then raise exception 'stale revision';end if;
 if exists(select 1 from public.resale_stage_purchases where parent=p_receipt and player=p_player and not sold) then raise exception 'sell attached purchases first';end if;
 amount:=p.paid_cents/2;earned_return:=p.paid_earned_cents/2;topup_return:=amount-earned_return;
 insert into public.resale_stage_sales(receipt,player,original_paid_cents,credit_cents,credit_earned_cents,credit_toppedup_cents) values(p_receipt,p_player,p.paid_cents,amount,earned_return,topup_return);
 update public.resale_stage_purchases set sold=true where receipt=p_receipt and player=p_player;
 update public.resale_stage_balance set earned_cents=earned_cents+earned_return,toppedup_cents=toppedup_cents+topup_return,revision=revision+1 where player=p_player returning * into b;
 return jsonb_build_object('receipt',p_receipt,'returned',amount,'already',false,'balance',b.credits_cents,'revision',b.revision);
end; $$;
revoke execute on function public.resale_stage_buy(text,text,uuid,uuid,bigint), public.resale_stage_sell(text,uuid,bigint) from public,anon,authenticated;
grant execute on function public.resale_stage_buy(text,text,uuid,uuid,bigint), public.resale_stage_sell(text,uuid,bigint) to service_role;
commit;
