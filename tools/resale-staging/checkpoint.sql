-- Isolated city resume coordinates only. Never proof of an action or reward.
begin;
create table public.resale_stage_checkpoint (
 player text primary key references public.resale_stage_balance(player),
 revision bigint not null default 0 check(revision>=0),
 checkpoint jsonb not null default '{}'::jsonb check(jsonb_typeof(checkpoint)='object')
);
alter table public.resale_stage_checkpoint enable row level security;
revoke all on public.resale_stage_checkpoint from public,anon,authenticated;
grant select,insert,update on public.resale_stage_checkpoint to service_role;

create function public.resale_stage_checkpoint_read(p_player text)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare b public.resale_stage_balance%rowtype; c public.resale_stage_checkpoint%rowtype;
begin
 select * into b from public.resale_stage_balance where player=p_player for share;
 if not found then raise exception 'unknown player';end if;
 select * into c from public.resale_stage_checkpoint where player=p_player;
 return jsonb_build_object('balanceRevision',b.revision,'checkpointRevision',coalesce(c.revision,0),
  'checkpoint',coalesce(c.checkpoint,'{}'::jsonb));
end;$$;

create function public.resale_stage_checkpoint_write(p_player text,p_balance_revision bigint,p_checkpoint_revision bigint,p_checkpoint jsonb)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare b public.resale_stage_balance%rowtype; c public.resale_stage_checkpoint%rowtype;
begin
 select * into b from public.resale_stage_balance where player=p_player for update;
 if not found then raise exception 'unknown player';end if;
 if b.revision is distinct from p_balance_revision then raise exception 'stale balance revision';end if;
 insert into public.resale_stage_checkpoint(player) values(p_player) on conflict do nothing;
 select * into c from public.resale_stage_checkpoint where player=p_player for update;
 if c.revision is distinct from p_checkpoint_revision then raise exception 'stale checkpoint revision';end if;
 if p_checkpoint is null or jsonb_typeof(p_checkpoint)<>'object' then raise exception 'invalid checkpoint';end if;
 if exists(select 1 from jsonb_object_keys(p_checkpoint) as k(key)
   where key not in ('posX','posZ','seenIntro')) then raise exception 'protected or unknown field';end if;
 if not (p_checkpoint ? 'posX' and p_checkpoint ? 'posZ' and p_checkpoint ? 'seenIntro')
  or jsonb_typeof(p_checkpoint->'posX') is distinct from 'number'
  or jsonb_typeof(p_checkpoint->'posZ') is distinct from 'number'
  or jsonb_typeof(p_checkpoint->'seenIntro') is distinct from 'boolean'
 then raise exception 'invalid checkpoint';end if;
 if abs((p_checkpoint->>'posX')::numeric)>10000 or abs((p_checkpoint->>'posZ')::numeric)>10000
 then raise exception 'invalid checkpoint coordinate';end if;
 update public.resale_stage_checkpoint set checkpoint=p_checkpoint,revision=revision+1 where player=p_player;
 return public.resale_stage_checkpoint_read(p_player);
end;$$;
revoke execute on function public.resale_stage_checkpoint_read(text),
 public.resale_stage_checkpoint_write(text,bigint,bigint,jsonb) from public,anon,authenticated;
grant execute on function public.resale_stage_checkpoint_read(text),
 public.resale_stage_checkpoint_write(text,bigint,bigint,jsonb) to service_role;
commit;
