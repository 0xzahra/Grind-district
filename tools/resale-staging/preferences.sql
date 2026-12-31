-- Isolated preference sync only. Never accepts a client balance or entitlement.
begin;
create table public.resale_stage_preferences (
 player text primary key references public.resale_stage_balance(player),
 revision bigint not null default 0 check(revision>=0),
 prefs jsonb not null default '{}'::jsonb check(jsonb_typeof(prefs)='object')
);
alter table public.resale_stage_preferences enable row level security;
revoke all on public.resale_stage_preferences from public,anon,authenticated;
grant select,insert,update on public.resale_stage_preferences to service_role;

create function public.resale_stage_preferences_read(p_player text)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare b public.resale_stage_balance%rowtype; p public.resale_stage_preferences%rowtype;
begin
 select * into b from public.resale_stage_balance where player=p_player for share;
 if not found then raise exception 'unknown player';end if;
 select * into p from public.resale_stage_preferences where player=p_player;
 return jsonb_build_object('authority',public.resale_stage_snapshot(p_player),
  'preferenceRevision',coalesce(p.revision,0),'preferences',coalesce(p.prefs,'{}'::jsonb));
end;$$;

create function public.resale_stage_preferences_write(p_player text,p_balance_revision bigint,p_pref_revision bigint,p_prefs jsonb)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare b public.resale_stage_balance%rowtype; p public.resale_stage_preferences%rowtype;
begin
 -- Same lock order as every store and transfer operation.
 select * into b from public.resale_stage_balance where player=p_player for update;
 if not found then raise exception 'unknown player';end if;
 if b.revision is distinct from p_balance_revision then raise exception 'stale balance revision';end if;
 insert into public.resale_stage_preferences(player) values(p_player) on conflict do nothing;
 select * into p from public.resale_stage_preferences where player=p_player for update;
 if p.revision is distinct from p_pref_revision then raise exception 'stale preference revision';end if;
 if p_prefs is null or jsonb_typeof(p_prefs)<>'object' then raise exception 'invalid preferences';end if;
 if exists(select 1 from jsonb_object_keys(p_prefs) as k(key)
  where key not in ('graphics','mapSize','timeOfDay','volume','hints','reduceMotion')) then raise exception 'protected or unknown field';end if;
 if (p_prefs ? 'graphics' and (jsonb_typeof(p_prefs->'graphics')<>'string' or p_prefs->>'graphics' not in ('low','medium','high')))
 or (p_prefs ? 'mapSize' and (jsonb_typeof(p_prefs->'mapSize')<>'string' or p_prefs->>'mapSize' not in ('compact','large')))
 or (p_prefs ? 'timeOfDay' and (jsonb_typeof(p_prefs->'timeOfDay')<>'string' or p_prefs->>'timeOfDay' not in ('night','dusk','day')))
 or (p_prefs ? 'hints' and jsonb_typeof(p_prefs->'hints')<>'boolean')
 or (p_prefs ? 'reduceMotion' and jsonb_typeof(p_prefs->'reduceMotion')<>'boolean')
 or (p_prefs ? 'volume' and jsonb_typeof(p_prefs->'volume')<>'number')
 then raise exception 'invalid preferences';end if;
 if p_prefs ? 'volume' then
  if (p_prefs->>'volume')::numeric not between 0 and 100 or trunc((p_prefs->>'volume')::numeric)<>(p_prefs->>'volume')::numeric then raise exception 'invalid volume';end if;
 end if;
 update public.resale_stage_preferences set prefs=p_prefs,revision=revision+1 where player=p_player;
 return public.resale_stage_preferences_read(p_player);
end;$$;
revoke execute on function public.resale_stage_preferences_read(text),public.resale_stage_preferences_write(text,bigint,bigint,jsonb) from public,anon,authenticated;
grant execute on function public.resale_stage_preferences_read(text),public.resale_stage_preferences_write(text,bigint,bigint,jsonb) to service_role;
commit;
