-- Local staging-only consistent read. No client role access or production migration.
begin;
create function public.resale_stage_snapshot(p_player text)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare b public.resale_stage_balance%rowtype; owned jsonb; preserved jsonb;
begin
 select * into b from public.resale_stage_balance where player=p_player for share;
 if not found then raise exception 'unknown player';end if;
 select coalesce(jsonb_agg(jsonb_build_object('id',receipt,'sku',sku,'parent',parent,'paid',paid_cents,'earned',paid_earned_cents,'toppedUp',paid_toppedup_cents,'sold',sold) order by bought_at,receipt),'[]'::jsonb) into owned from public.resale_stage_purchases where player=p_player and not legacy;
 select coalesce(jsonb_agg(jsonb_build_object('id',receipt,'sku',sku,'parent',parent) order by bought_at,receipt),'[]'::jsonb)
 into preserved from public.resale_stage_purchases where player=p_player and legacy;
 return jsonb_build_object('player',b.player,'revision',b.revision,'earned',b.earned_cents,'toppedUp',b.toppedup_cents,'receipts',owned,'legacy',preserved);
end;$$;
revoke execute on function public.resale_stage_snapshot(text) from public,anon,authenticated;
grant execute on function public.resale_stage_snapshot(text) to service_role;
commit;
