-- Isolated PGlite fixture only. Deliberately outside supabase/migrations; no hosted schema changes.
create schema starter_fixture;
revoke all on schema starter_fixture from public;
create role fixture_player nologin;
create role fixture_server nologin;
grant usage on schema starter_fixture to fixture_server;

create table starter_fixture.orders (
  id uuid primary key,
  account_id text not null,
  payer text not null,
  package_id text not null check (package_id = 'base-native-usdc-starter-v1'),
  paid_due_micro bigint not null check (paid_due_micro = 5100000),
  play_credits bigint not null check (play_credits = 10000),
  opened_at_ms bigint not null,
  ends_at_ms bigint not null check (ends_at_ms > opened_at_ms),
  state text not null check (state in ('awaiting','cancelled','pending','failed','confirmed')),
  payment_attempt text,
  unique (id, account_id)
);
create table starter_fixture.balances (
  account_id text primary key,
  play_credits bigint not null check (play_credits >= 0)
);
create table starter_fixture.grants (
  order_id uuid primary key,
  account_id text not null,
  payment_tx text unique not null check (payment_tx ~ '^0x[0-9a-f]{64}$'),
  paid_micro bigint not null check (paid_micro = 5100000),
  play_credits bigint not null check (play_credits = 10000),
  paid_at_ms bigint not null,
  foreign key (order_id, account_id) references starter_fixture.orders (id,account_id)
);
create table starter_fixture.spends (
  id uuid primary key,
  account_id text not null,
  play_credits bigint not null check (play_credits > 0)
);
create table starter_fixture.daily_cap (
  epoch_day bigint primary key,
  play_credits bigint not null check (play_credits >= 0)
);

alter table starter_fixture.orders enable row level security;
alter table starter_fixture.balances enable row level security;
alter table starter_fixture.grants enable row level security;
alter table starter_fixture.spends enable row level security;
alter table starter_fixture.daily_cap enable row level security;
-- No direct player access. All grants below belong to a synthetic HTTP service that checks ownership.
grant select, insert, update on all tables in schema starter_fixture to fixture_server;
create policy fixture_server_only on starter_fixture.orders to fixture_server using (true) with check (true);
create policy fixture_server_only on starter_fixture.balances to fixture_server using (true) with check (true);
create policy fixture_server_only on starter_fixture.grants to fixture_server using (true) with check (true);
create policy fixture_server_only on starter_fixture.spends to fixture_server using (true) with check (true);
create policy fixture_server_only on starter_fixture.daily_cap to fixture_server using (true) with check (true);

-- Called only after the fixture chain verifies the exact order-bound USDC payment. Lock the order and day in the
-- same transaction as the unique paid receipt and private wallet grant, so a crash cannot leave a partial credit.
create function starter_fixture.post_grant(
  ref uuid, who text, tx text, paid bigint, paid_ms bigint, settle_day bigint, cap_credits bigint
) returns text language plpgsql security invoker set search_path='' as $$
declare op starter_fixture.orders%rowtype; inserted uuid;
begin
  select * into op from starter_fixture.orders where id = ref and account_id = who for update;
  if not found then return 'not_found'; end if;
  if op.state = 'confirmed' then
    if exists(select 1 from starter_fixture.grants where order_id = ref and payment_tx = tx) then return 'confirmed'; end if;
    return 'review';
  end if;
  if op.state <> 'pending' or op.payment_attempt is distinct from tx then return 'review'; end if;
  if paid <> op.paid_due_micro or paid_ms < op.opened_at_ms or paid_ms > op.ends_at_ms then return 'review'; end if;

  insert into starter_fixture.daily_cap(epoch_day,play_credits) values (settle_day,0) on conflict do nothing;
  perform 1 from starter_fixture.daily_cap where epoch_day = settle_day for update;
  if exists(select 1 from starter_fixture.daily_cap where epoch_day = settle_day and play_credits + op.play_credits > cap_credits) then
    return 'pending';
  end if;

  insert into starter_fixture.grants(order_id,account_id,payment_tx,paid_micro,play_credits,paid_at_ms)
  values(ref,who,tx,paid,op.play_credits,paid_ms)
  on conflict do nothing returning order_id into inserted;
  if inserted is null then return 'review'; end if;

  insert into starter_fixture.balances(account_id,play_credits) values(who,op.play_credits)
  on conflict(account_id) do update set play_credits = starter_fixture.balances.play_credits + excluded.play_credits;
  update starter_fixture.daily_cap set play_credits = play_credits + op.play_credits where epoch_day = settle_day;
  update starter_fixture.orders set state = 'confirmed' where id = ref and account_id = who;
  return 'confirmed';
end;
$$;
revoke all on function starter_fixture.post_grant(uuid,text,text,bigint,bigint,bigint,bigint) from public;
grant execute on function starter_fixture.post_grant(uuid,text,text,bigint,bigint,bigint,bigint) to fixture_server;

-- Synthetic spend proof. The simulated city would use its server-owned product price, not a client balance.
create function starter_fixture.buy_watch(buy_id uuid, who text)
returns text language plpgsql security invoker set search_path='' as $$
declare existing text;
begin
  perform 1 from starter_fixture.balances where account_id = who for update;
  if not found then return 'insufficient'; end if;
  select account_id into existing from starter_fixture.spends where id = buy_id;
  if found then
    if existing = who then return 'purchased'; end if;
    return 'not_found';
  end if;
  update starter_fixture.balances set play_credits = play_credits - 160 where account_id = who and play_credits >= 160;
  if not found then return 'insufficient'; end if;
  insert into starter_fixture.spends(id,account_id,play_credits) values(buy_id,who,160);
  return 'purchased';
end;
$$;
revoke all on function starter_fixture.buy_watch(uuid,text) from public;
grant execute on function starter_fixture.buy_watch(uuid,text) to fixture_server;
