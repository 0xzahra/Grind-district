-- Isolated peer request lifecycle. Only a verified server may supply identities.
-- No client balance snapshots or actual wallet transfers.
begin;
create table public.resale_stage_peer_requests (
 request_id uuid primary key,
 requester text not null references public.resale_stage_balance(player),
 payer text not null references public.resale_stage_balance(player),
 amount_cents bigint not null check(amount_cents between 100 and 100000000),
 note text check(note is null or char_length(note)<=80),
 status text not null default 'pending' check(status in ('pending','accepted','declined','cancelled')),
 transfer_id uuid not null unique default gen_random_uuid(),
 created_at timestamptz not null default now(),
 decided_at timestamptz,
 check(requester<>payer),
 check((status='pending')=(decided_at is null))
);
create index resale_stage_requests_requester_idx on public.resale_stage_peer_requests(requester,created_at);
create index resale_stage_requests_payer_idx on public.resale_stage_peer_requests(payer,status);
alter table public.resale_stage_peer_requests enable row level security;
revoke all on public.resale_stage_peer_requests from public,anon,authenticated;
grant select,insert,update on public.resale_stage_peer_requests to service_role;

create function public.resale_stage_request_create(
 p_requester text,p_payer text,p_id uuid,p_cents bigint,p_note text
) returns jsonb language plpgsql security invoker set search_path='' as $$
declare r public.resale_stage_peer_requests%rowtype; clean_note text;
begin
 if p_requester is null or p_payer is null or p_requester=p_payer or p_id is null
    or p_cents is null or p_cents not between 100 and 100000000 then
  raise exception 'invalid request';
 end if;
 clean_note:=nullif(left(regexp_replace(coalesce(p_note,''),'[[:cntrl:]]',' ','g'),80),'');
 -- Serializes request limits for a requester, without moving money.
 perform 1 from public.resale_stage_balance where player=p_requester for update;
 if not found then raise exception 'unknown requester';end if;
 if not exists(select 1 from public.resale_stage_balance where player=p_payer) then raise exception 'unknown payer';end if;
 select * into r from public.resale_stage_peer_requests where request_id=p_id;
 if found then
  if r.requester<>p_requester or r.payer<>p_payer or r.amount_cents<>p_cents
     or r.note is distinct from clean_note then raise exception 'request mismatch';end if;
  return jsonb_build_object('id',r.request_id,'status',r.status,'already',true);
 end if;
 if (select count(*) from public.resale_stage_peer_requests where requester=p_requester and created_at>now()-interval '1 hour')>=10 then
  raise exception 'request rate limit';
 end if;
 if (select count(*) from public.resale_stage_peer_requests where requester=p_requester and payer=p_payer and status='pending')>=3 then
  raise exception 'too many open requests';
 end if;
 insert into public.resale_stage_peer_requests(request_id,requester,payer,amount_cents,note)
 values(p_id,p_requester,p_payer,p_cents,clean_note) returning * into r;
 return jsonb_build_object('id',r.request_id,'status',r.status,'already',false);
end;$$;

create function public.resale_stage_request_answer(
 p_payer text,p_id uuid,p_accept boolean,p_revision bigint
) returns jsonb language plpgsql security invoker set search_path='' as $$
declare r public.resale_stage_peer_requests%rowtype; t jsonb; wanted text;
begin
 if p_payer is null or p_id is null or p_accept is null then raise exception 'invalid answer';end if;
 select * into r from public.resale_stage_peer_requests where request_id=p_id and payer=p_payer for update;
 if not found then raise exception 'request not found';end if;
 wanted:=case when p_accept then 'accepted' else 'declined' end;
 if r.status=wanted then return jsonb_build_object('id',r.request_id,'status',r.status,'already',true);end if;
 if r.status<>'pending' then raise exception 'request already answered';end if;
 if p_accept then
  -- The shared send primitive locks both balances in sorted order, checks revision,
  -- rate and funds, and preserves the earned/top-up provenance and 2% fee.
  t:=public.resale_stage_peer_send(p_payer,r.requester,r.transfer_id,r.amount_cents,p_revision);
  -- Never attach an unrelated existing transfer to a pending request.
  if (t->>'already')::boolean then raise exception 'transfer collision';end if;
 end if;
 update public.resale_stage_peer_requests set status=wanted,decided_at=now() where request_id=p_id;
 return jsonb_build_object('id',p_id,'status',wanted,'already',false,'transfer',t);
end;$$;

create function public.resale_stage_request_cancel(p_requester text,p_id uuid)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare r public.resale_stage_peer_requests%rowtype;
begin
 select * into r from public.resale_stage_peer_requests where request_id=p_id and requester=p_requester for update;
 if not found then raise exception 'request not found';end if;
 if r.status='cancelled' then return jsonb_build_object('id',p_id,'status',r.status,'already',true);end if;
 if r.status<>'pending' then raise exception 'request already answered';end if;
 update public.resale_stage_peer_requests set status='cancelled',decided_at=now() where request_id=p_id;
 return jsonb_build_object('id',p_id,'status','cancelled','already',false);
end;$$;
revoke execute on function public.resale_stage_request_create(text,text,uuid,bigint,text),
 public.resale_stage_request_answer(text,uuid,boolean,bigint),
 public.resale_stage_request_cancel(text,uuid) from public,anon,authenticated;
grant execute on function public.resale_stage_request_create(text,text,uuid,bigint,text),
 public.resale_stage_request_answer(text,uuid,boolean,bigint),
 public.resale_stage_request_cancel(text,uuid) to service_role;
commit;
