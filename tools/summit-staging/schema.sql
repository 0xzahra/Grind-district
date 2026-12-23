-- Preview staging only. Apply to isolated preview database, not production.
create table if not exists public.summit_organizers (
 user_id text primary key references public.players(privy_user_id) on delete cascade, organization text not null check(char_length(organization) between 1 and 80)
);
create table if not exists public.summit_events (
 id uuid primary key default gen_random_uuid(), host_id text not null references public.summit_organizers(user_id) on delete cascade,
 title text not null check(char_length(title) between 3 and 120), agenda text not null check(char_length(agenda) between 1 and 1500),
 starts_at timestamptz not null, ends_at timestamptz not null check(ends_at>starts_at),
 capacity int not null check(capacity between 1 and 1000), published boolean not null default false,
 join_url text, created_at timestamptz not null default now()
);
create table if not exists public.summit_tickets (
 event_id uuid references public.summit_events(id) on delete cascade, user_id text not null references public.players(privy_user_id) on delete cascade,
 id uuid not null unique default gen_random_uuid(), consent_at timestamptz not null default now(), checked_in_at timestamptz,
 primary key(event_id,user_id)
);
alter table public.summit_organizers enable row level security;
alter table public.summit_events enable row level security;
alter table public.summit_tickets enable row level security;
revoke all on public.summit_organizers,public.summit_events,public.summit_tickets from public,anon,authenticated;
grant select,insert,update,delete on public.summit_organizers,public.summit_events,public.summit_tickets to service_role;
-- Serializing on the event row guarantees no overselling and makes retry safe.
create or replace function public.summit_rsvp(p_event uuid,p_user text,p_register boolean) returns jsonb
language plpgsql security invoker set search_path='' as $$
declare e public.summit_events%rowtype; ticket uuid; n int;
begin
 select * into e from public.summit_events where id=p_event for update;
 if not found or not e.published then return jsonb_build_object('error','Event unavailable'); end if;
 if not p_register then
   delete from public.summit_tickets where event_id=p_event and user_id=p_user;
   return jsonb_build_object('cancelled',true);
 end if;
 select id into ticket from public.summit_tickets where event_id=p_event and user_id=p_user;
 if ticket is not null then return jsonb_build_object('ticket',ticket); end if;
 if e.ends_at<=now() then return jsonb_build_object('error','Event ended'); end if;
 select count(*) into n from public.summit_tickets where event_id=p_event;
 if n>=e.capacity then return jsonb_build_object('error','All tickets reserved'); end if;
 insert into public.summit_tickets(event_id,user_id) values(p_event,p_user) returning id into ticket;
 return jsonb_build_object('ticket',ticket);
end $$;
revoke all on function public.summit_rsvp(uuid,text,boolean) from public,anon,authenticated;
grant execute on function public.summit_rsvp(uuid,text,boolean) to service_role;
create or replace function public.summit_counts(p_events uuid[]) returns table(event_id uuid,registered bigint,checked_in bigint)
language sql security invoker set search_path='' as $$
 select e.id,count(t.id),count(t.checked_in_at) from public.summit_events e
 left join public.summit_tickets t on t.event_id=e.id
 where e.published and e.id=any(p_events) group by e.id
$$;
revoke all on function public.summit_counts(uuid[]) from public,anon,authenticated;
grant execute on function public.summit_counts(uuid[]) to service_role;
