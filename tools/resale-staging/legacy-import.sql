-- Isolated, manually reviewed legacy entitlement import. This is not a
-- production migration. No balance is inferred from a client save.
begin;
create table public.resale_stage_legacy_imports (
 player text primary key references public.resale_stage_balance(player),
 manifest jsonb not null check(jsonb_typeof(manifest)='array'),
 imported_at timestamptz not null default now()
);
alter table public.resale_stage_legacy_imports enable row level security;
revoke all on public.resale_stage_legacy_imports from public,anon,authenticated,service_role;

-- The separately provisioned migration role is never used by the web server.
-- Supply only independently reviewed, stable entitlement IDs and parent IDs.
create function public.resale_stage_import_legacy(p_player text,p_manifest jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare b public.resale_stage_balance%rowtype; prior jsonb; item jsonb;
 c public.resale_stage_catalog%rowtype; rid uuid; parent_id uuid; n integer;
begin
 select * into b from public.resale_stage_balance where player=p_player for update;
 if not found then raise exception 'unknown player';end if;
 select manifest into prior from public.resale_stage_legacy_imports where player=p_player;
 if found then
  if prior is distinct from p_manifest then raise exception 'legacy manifest mismatch';end if;
  return jsonb_build_object('already',true,'revision',b.revision);
 end if;
 if b.revision<>0 or exists(select 1 from public.resale_stage_purchases where player=p_player)
 then raise exception 'account already active';end if;
 if p_manifest is null or jsonb_typeof(p_manifest)<>'array' or jsonb_array_length(p_manifest)>500
 then raise exception 'invalid legacy manifest';end if;
 -- Homes and other standalone entitlements must precede attached pieces.
 for item in select value from jsonb_array_elements(p_manifest) order by (value->>'parent' is not null) loop
  if jsonb_typeof(item)<>'object' or exists(select 1 from jsonb_object_keys(item) k where k not in ('id','sku','parent'))
  or jsonb_typeof(item->'id') is distinct from 'string' or jsonb_typeof(item->'sku') is distinct from 'string'
  or (item ? 'parent' and jsonb_typeof(item->'parent') not in ('string','null'))
  then raise exception 'invalid legacy item';end if;
  rid:=(item->>'id')::uuid;parent_id:=nullif(item->>'parent','')::uuid;
  select * into c from public.resale_stage_catalog where sku=item->>'sku';
  if not found then raise exception 'unknown legacy sku';end if;
  if c.attached then
   if not exists(select 1 from public.resale_stage_purchases p join public.resale_stage_catalog a on a.sku=p.sku
    where p.receipt=parent_id and p.player=p_player and p.legacy and a.category='home')
   then raise exception 'invalid legacy parent';end if;
  elsif parent_id is not null then raise exception 'unexpected legacy parent';end if;
  select count(*) into n from public.resale_stage_purchases where player=p_player and sku=c.sku and parent is not distinct from parent_id and not sold;
  if n>=c.item_limit then raise exception 'legacy ownership limit';end if;
  if c.category='furn' and (select count(*) from public.resale_stage_purchases p join public.resale_stage_catalog a on a.sku=p.sku
    where p.player=p_player and p.parent=parent_id and a.category='furn' and not p.sold)>=40
  then raise exception 'legacy home full';end if;
  insert into public.resale_stage_purchases(receipt,player,sku,parent,paid_cents,paid_earned_cents,paid_toppedup_cents,legacy)
  values(rid,p_player,c.sku,parent_id,0,0,0,true);
 end loop;
 insert into public.resale_stage_legacy_imports(player,manifest) values(p_player,p_manifest);
 update public.resale_stage_balance set revision=revision+1 where player=p_player returning * into b;
 return jsonb_build_object('already',false,'revision',b.revision);
end;$$;
-- Web requests may proceed only after the reviewed baseline is sealed.
create function public.resale_stage_account_ready(p_player text)
returns boolean language sql security definer stable set search_path='' as $$
 select exists(select 1 from public.resale_stage_legacy_imports where player=p_player)
$$;
revoke execute on function public.resale_stage_account_ready(text) from public,anon,authenticated;
grant execute on function public.resale_stage_account_ready(text) to service_role;
revoke execute on function public.resale_stage_import_legacy(text,jsonb) from public,anon,authenticated,service_role;
grant execute on function public.resale_stage_import_legacy(text,jsonb) to resale_stage_migrator;
commit;
