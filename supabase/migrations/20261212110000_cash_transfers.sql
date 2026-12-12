-- Player-to-player IN-GAME cash (GDD economy: TRANSFER_FEE_BPS = 200, 2% to the in-game city treasury).
-- In-game dollars only. Nothing here is on-chain, and nothing touches wallets / wallet_ledger (USDC top-ups),
-- GrindTreasury or GrindLedger. The browser save stays the player's own copy of their cash (save format
-- unchanged); cash_accounts is the server copy used to check transfers. cash_sync keeps the two in step:
-- transfers the save has not applied yet are handed back to the client, and the server balance only takes the
-- save's number once every transfer for that player has been applied in the save.
-- Identity: privy_user_id from public.players (verified on the server by /api/wallet from the Privy token).

create table if not exists public.cash_accounts (
  privy_user_id text primary key references public.players (privy_user_id) on delete cascade,
  balance numeric(14, 2) not null default 0 check (balance >= 0),
  synced_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.cash_treasury (
  id int primary key default 1 check (id = 1),
  balance numeric(16, 2) not null default 0,
  updated_at timestamptz not null default now()
);
insert into public.cash_treasury (id) values (1) on conflict (id) do nothing;

create table if not exists public.cash_transfers (
  id bigint generated always as identity primary key,
  from_user text not null references public.players (privy_user_id) on delete cascade,
  to_user text not null references public.players (privy_user_id) on delete cascade,
  amount numeric(14, 2) not null check (amount >= 1 and amount <= 1000000),
  fee numeric(14, 2) not null check (fee >= 0),
  note text check (note is null or char_length(note) <= 80),
  request_id bigint,
  from_applied boolean not null default false,
  to_applied boolean not null default false,
  created_at timestamptz not null default now(),
  check (from_user <> to_user)
);
create index if not exists cash_transfers_from_idx on public.cash_transfers (from_user, created_at desc);
create index if not exists cash_transfers_to_idx on public.cash_transfers (to_user, created_at desc);

create table if not exists public.cash_requests (
  id bigint generated always as identity primary key,
  from_user text not null references public.players (privy_user_id) on delete cascade, -- asks for the money
  to_user text not null references public.players (privy_user_id) on delete cascade,   -- is asked to pay
  amount numeric(14, 2) not null check (amount >= 1 and amount <= 1000000),
  note text check (note is null or char_length(note) <= 80),
  status text not null default 'pending' check (status in ('pending', 'accepted', 'declined', 'cancelled')),
  transfer_id bigint references public.cash_transfers (id) on delete set null,
  created_at timestamptz not null default now(),
  decided_at timestamptz,
  check (from_user <> to_user)
);
create index if not exists cash_requests_to_idx on public.cash_requests (to_user, status, created_at desc);
create index if not exists cash_requests_from_idx on public.cash_requests (from_user, created_at desc);

-- RLS: on for every table. No anon access at all. A signed-in Supabase user (if the app ever uses Supabase
-- auth with the Privy id as sub) sees only their own rows; today all access is the service role via /api/wallet.
alter table public.cash_accounts enable row level security;
alter table public.cash_treasury enable row level security;
alter table public.cash_transfers enable row level security;
alter table public.cash_requests enable row level security;
drop policy if exists cash_accounts_own on public.cash_accounts;
create policy cash_accounts_own on public.cash_accounts for select to authenticated using (privy_user_id = (auth.jwt() ->> 'sub'));
drop policy if exists cash_transfers_own on public.cash_transfers;
create policy cash_transfers_own on public.cash_transfers for select to authenticated using ((auth.jwt() ->> 'sub') in (from_user, to_user));
drop policy if exists cash_requests_own on public.cash_requests;
create policy cash_requests_own on public.cash_requests for select to authenticated using ((auth.jwt() ->> 'sub') in (from_user, to_user));
revoke all on public.cash_accounts, public.cash_treasury, public.cash_transfers, public.cash_requests from anon;
revoke insert, update, delete on public.cash_accounts, public.cash_treasury, public.cash_transfers, public.cash_requests from authenticated;

-- Send: one locked, all-or-nothing move. Sender pays amount; receiver gets amount minus the 2% fee; the fee goes
-- to the in-game city treasury. Rate limit: 30 sends an hour per player.
create or replace function public.cash_send(p_from text, p_to text, p_amount numeric, p_note text default null, p_request bigint default null)
returns json language plpgsql security definer set search_path = public as $$
declare
  v_amt numeric(14, 2) := round(p_amount, 2);
  v_fee numeric(14, 2);
  v_bal numeric(14, 2);
  v_id bigint;
begin
  if p_from is null or p_to is null or p_from = p_to then raise exception 'cash: pick another player'; end if;
  if v_amt is null or v_amt < 1 or v_amt > 1000000 then raise exception 'cash: amount must be between $1 and $1,000,000'; end if;
  if (select count(*) from cash_transfers where from_user = p_from and created_at > now() - interval '1 hour') >= 30 then
    raise exception 'cash: too many transfers this hour, try again later';
  end if;
  insert into cash_accounts (privy_user_id) values (p_to) on conflict (privy_user_id) do nothing;
  -- Lock both accounts in a fixed order so two players paying each other at once never deadlock.
  perform 1 from cash_accounts where privy_user_id in (p_from, p_to) order by privy_user_id for update;
  select balance into v_bal from cash_accounts where privy_user_id = p_from;
  if v_bal is null then raise exception 'cash: open your wallet once to sync your cash first'; end if;
  if v_bal < v_amt then raise exception 'cash: not enough cash'; end if;
  v_fee := round(v_amt * 200 / 10000.0, 2); -- TRANSFER_FEE_BPS = 200
  update cash_accounts set balance = balance - v_amt where privy_user_id = p_from;
  update cash_accounts set balance = balance + (v_amt - v_fee) where privy_user_id = p_to;
  update cash_treasury set balance = balance + v_fee, updated_at = now() where id = 1;
  insert into cash_transfers (from_user, to_user, amount, fee, note, request_id)
    values (p_from, p_to, v_amt, v_fee, nullif(left(coalesce(p_note, ''), 80), ''), p_request) returning id into v_id;
  return json_build_object('id', v_id, 'amount', v_amt, 'fee', v_fee, 'net', v_amt - v_fee);
end $$;

-- Request: nothing moves. Rate limits: 10 requests an hour per player, 3 open requests to the same player.
create or replace function public.cash_request(p_from text, p_to text, p_amount numeric, p_note text default null)
returns json language plpgsql security definer set search_path = public as $$
declare v_amt numeric(14, 2) := round(p_amount, 2); v_id bigint;
begin
  if p_from is null or p_to is null or p_from = p_to then raise exception 'cash: pick another player'; end if;
  if v_amt is null or v_amt < 1 or v_amt > 1000000 then raise exception 'cash: amount must be between $1 and $1,000,000'; end if;
  if (select count(*) from cash_requests where from_user = p_from and created_at > now() - interval '1 hour') >= 10 then
    raise exception 'cash: too many requests this hour, try again later';
  end if;
  if (select count(*) from cash_requests where from_user = p_from and to_user = p_to and status = 'pending') >= 3 then
    raise exception 'cash: you already have 3 open requests with this player';
  end if;
  insert into cash_requests (from_user, to_user, amount, note) values (p_from, p_to, v_amt, nullif(left(coalesce(p_note, ''), 80), '')) returning id into v_id;
  return json_build_object('id', v_id, 'amount', v_amt);
end $$;

-- Accept or decline a request. Only the asked player can answer, once. Accept runs cash_send in the same transaction.
create or replace function public.cash_answer(p_payer text, p_id bigint, p_accept boolean)
returns json language plpgsql security definer set search_path = public as $$
declare r cash_requests%rowtype; v json;
begin
  select * into r from cash_requests where id = p_id and to_user = p_payer for update;
  if not found then raise exception 'cash: request not found'; end if;
  if r.status <> 'pending' then raise exception 'cash: this request was already answered'; end if;
  if p_accept then
    v := cash_send(p_payer, r.from_user, r.amount, r.note, r.id);
    update cash_requests set status = 'accepted', transfer_id = (v ->> 'id')::bigint, decided_at = now() where id = p_id;
    return json_build_object('status', 'accepted', 'transfer', v);
  end if;
  update cash_requests set status = 'declined', decided_at = now() where id = p_id;
  return json_build_object('status', 'declined');
end $$;

-- Sync with the browser save. p_applied: transfer ids the save has now applied. The save's cash becomes the
-- server balance only when no transfer for this player is still waiting to be applied in the save.
create or replace function public.cash_sync(p_user text, p_cash numeric, p_applied bigint[] default '{}')
returns json language plpgsql security definer set search_path = public as $$
declare v_bal numeric(14, 2); v_pending json;
begin
  insert into cash_accounts (privy_user_id) values (p_user) on conflict (privy_user_id) do nothing;
  perform 1 from cash_accounts where privy_user_id = p_user for update;
  update cash_transfers set from_applied = true where from_user = p_user and id = any (coalesce(p_applied, '{}'));
  update cash_transfers set to_applied = true where to_user = p_user and id = any (coalesce(p_applied, '{}'));
  if p_cash is not null and not exists (select 1 from cash_transfers where (from_user = p_user and not from_applied) or (to_user = p_user and not to_applied)) then
    update cash_accounts set balance = least(greatest(round(p_cash, 2), 0), 100000000), synced_at = now() where privy_user_id = p_user;
  end if;
  select balance into v_bal from cash_accounts where privy_user_id = p_user;
  select coalesce(json_agg(x order by x.id), '[]'::json) into v_pending from (
    select t.id, case when t.from_user = p_user then 'out' else 'in' end as dir, t.amount, t.fee, t.amount - t.fee as net, t.note,
      (select username from players where privy_user_id = case when t.from_user = p_user then t.to_user else t.from_user end) as other
    from cash_transfers t
    where (t.from_user = p_user and not t.from_applied) or (t.to_user = p_user and not t.to_applied)
  ) x;
  return json_build_object('balance', v_bal, 'pending', v_pending);
end $$;

revoke all on function public.cash_send(text, text, numeric, text, bigint) from public, anon, authenticated;
revoke all on function public.cash_request(text, text, numeric, text) from public, anon, authenticated;
revoke all on function public.cash_answer(text, bigint, boolean) from public, anon, authenticated;
revoke all on function public.cash_sync(text, numeric, bigint[]) from public, anon, authenticated;
grant execute on function public.cash_send(text, text, numeric, text, bigint) to service_role;
grant execute on function public.cash_request(text, text, numeric, text) to service_role;
grant execute on function public.cash_answer(text, bigint, boolean) to service_role;
grant execute on function public.cash_sync(text, numeric, bigint[]) to service_role;
