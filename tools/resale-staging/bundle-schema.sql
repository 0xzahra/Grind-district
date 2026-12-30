-- Isolated staging only. Service-generated daily offers; never use live database.
begin;
create table public.resale_stage_bundle_offers(
 offer text primary key, look_sku text not null references public.resale_stage_catalog(sku),
 jewel_sku text not null references public.resale_stage_catalog(sku),
 look_list bigint not null check(look_list>0), jewel_list bigint not null check(jewel_list>0),
 total bigint generated always as (((look_list+jewel_list)*8+500)/1000*100) stored,
 expires timestamptz not null, check(look_sku<>jewel_sku)
);
create table public.resale_stage_bundle_orders(
 request uuid primary key, player text not null references public.resale_stage_balance(player),
 offer text not null references public.resale_stage_bundle_offers(offer),
 look_receipt uuid unique not null references public.resale_stage_purchases(receipt),
 jewel_receipt uuid unique not null references public.resale_stage_purchases(receipt),
 paid bigint not null check(paid>0), check(look_receipt<>jewel_receipt)
);
-- Only trusted source can seed a daily offer. Browser cannot set price/discount.
alter table public.resale_stage_bundle_offers enable row level security;
alter table public.resale_stage_bundle_orders enable row level security;
revoke all on public.resale_stage_bundle_offers,public.resale_stage_bundle_orders from public,anon,authenticated;
grant select on public.resale_stage_bundle_offers to service_role;
grant select,insert on public.resale_stage_bundle_orders to service_role;
create function public.resale_stage_buy_bundle(p_player text,p_offer text,p_request uuid,p_look uuid,p_jewel uuid,p_revision bigint)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare b public.resale_stage_balance%rowtype; o public.resale_stage_bundle_offers%rowtype; ex public.resale_stage_bundle_orders%rowtype;
  look_paid bigint; jewel_paid bigint; e bigint; look_e bigint; jewel_e bigint;
begin
 select * into b from public.resale_stage_balance where player=p_player for update;
 if not found then raise exception 'unknown player';end if;
 select * into ex from public.resale_stage_bundle_orders where request=p_request;
 if found then
  if ex.player<>p_player or ex.offer<>p_offer or ex.look_receipt<>p_look or ex.jewel_receipt<>p_jewel then raise exception 'bundle request mismatch';end if;
  return jsonb_build_object('request',ex.request,'look',ex.look_receipt,'jewel',ex.jewel_receipt,'paid',ex.paid,'already',true,'balance',b.credits_cents,'revision',b.revision);
 end if;
 if p_revision is distinct from b.revision then raise exception 'stale revision';end if;
 select * into o from public.resale_stage_bundle_offers where offer=p_offer and expires>now();
 if not found then raise exception 'no current authorized offer';end if;
 if p_look=p_jewel or p_request=p_look or p_request=p_jewel then raise exception 'distinct receipt IDs required';end if;
 if exists(select 1 from public.resale_stage_purchases where player=p_player and sku in(o.look_sku,o.jewel_sku) and not sold) then raise exception 'already own a component';end if;
 if not exists(select 1 from public.resale_stage_catalog where sku=o.look_sku and category='boutique' and not attached and item_limit=1)
 or not exists(select 1 from public.resale_stage_catalog where sku=o.jewel_sku and category='boutique' and not attached and item_limit=1) then raise exception 'invalid offer components';end if;
 if o.total<=0 or b.credits_cents<o.total then raise exception 'insufficient test credits';end if;
 -- Largest remainder across the two authoritative list prices. Tie broken by SKU.
 look_paid:=(o.total*o.look_list)/(o.look_list+o.jewel_list);
 jewel_paid:=(o.total*o.jewel_list)/(o.look_list+o.jewel_list);
 if look_paid+jewel_paid<o.total then
  if (o.total*o.look_list)%(o.look_list+o.jewel_list)>(o.total*o.jewel_list)%(o.look_list+o.jewel_list)
  or ((o.total*o.look_list)%(o.look_list+o.jewel_list)=(o.total*o.jewel_list)%(o.look_list+o.jewel_list) and o.look_sku<o.jewel_sku) then look_paid:=look_paid+1;
  else jewel_paid:=jewel_paid+1;end if;
 end if;
 if look_paid<=0 or jewel_paid<=0 then raise exception 'invalid allocated prices';end if;
 e:=least(b.earned_cents,o.total);look_e:=least(e,look_paid);jewel_e:=e-look_e;
 insert into public.resale_stage_purchases(receipt,player,sku,paid_cents,paid_earned_cents,paid_toppedup_cents)
 values(p_look,p_player,o.look_sku,look_paid,look_e,look_paid-look_e),(p_jewel,p_player,o.jewel_sku,jewel_paid,jewel_e,jewel_paid-jewel_e);
 insert into public.resale_stage_bundle_orders(request,player,offer,look_receipt,jewel_receipt,paid)
 values(p_request,p_player,p_offer,p_look,p_jewel,o.total);
 update public.resale_stage_balance set earned_cents=earned_cents-e,toppedup_cents=toppedup_cents-(o.total-e),revision=revision+1 where player=p_player returning * into b;
 return jsonb_build_object('request',p_request,'look',p_look,'jewel',p_jewel,'paid',o.total,'already',false,'balance',b.credits_cents,'revision',b.revision);
end;$$;
revoke execute on function public.resale_stage_buy_bundle(text,text,uuid,uuid,uuid,bigint) from public,anon,authenticated;
grant execute on function public.resale_stage_buy_bundle(text,text,uuid,uuid,uuid,bigint) to service_role;
commit;
