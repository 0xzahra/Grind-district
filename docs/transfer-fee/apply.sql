-- Staged only. Run as one transaction, after verifying target + approvals.
-- Future player-to-player play money only, including cash_answer accepting a request.
-- Keep past transfers, treasury, rate limits, account locks, and service-role grants intact.
-- Stop rather than replace a function that has drifted since review.
do $check$
begin
  if md5(pg_get_functiondef('public.cash_send(text,text,numeric,text,bigint)'::regprocedure)) <> 'b685828bf9310faa1bcc4cc4494b7045' then
    raise exception 'cash_send signature or implementation changed; review before applying';
  end if;
end $check$;

-- The quote and settlement read one rate. No public RPC access.
create function public.cash_transfer_fee_bps() returns integer
language sql stable security invoker set search_path = pg_catalog
as $$ select 0::integer $$;
revoke all on function public.cash_transfer_fee_bps() from public, anon, authenticated;
grant execute on function public.cash_transfer_fee_bps() to service_role;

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
  v_fee := round(v_amt * public.cash_transfer_fee_bps() / 10000.0, 2);
  update cash_accounts set balance = balance - v_amt where privy_user_id = p_from;
  update cash_accounts set balance = balance + (v_amt - v_fee) where privy_user_id = p_to;
  if v_fee > 0 then
    update cash_treasury set balance = balance + v_fee, updated_at = now() where id = 1;
  end if;
  insert into cash_transfers (from_user, to_user, amount, fee, note, request_id)
    values (p_from, p_to, v_amt, v_fee, nullif(left(coalesce(p_note, ''), 80), ''), p_request) returning id into v_id;
  return json_build_object('id', v_id, 'amount', v_amt, 'fee', v_fee, 'net', v_amt - v_fee);
end $$;

do $verify$
begin
  if public.cash_transfer_fee_bps() is distinct from 0
    or has_function_privilege('anon', 'public.cash_transfer_fee_bps()', 'EXECUTE')
    or has_function_privilege('authenticated', 'public.cash_transfer_fee_bps()', 'EXECUTE')
    or not has_function_privilege('service_role', 'public.cash_transfer_fee_bps()', 'EXECUTE')
    or has_function_privilege('anon', 'public.cash_send(text,text,numeric,text,bigint)', 'EXECUTE')
    or has_function_privilege('authenticated', 'public.cash_send(text,text,numeric,text,bigint)', 'EXECUTE')
    or not has_function_privilege('service_role', 'public.cash_send(text,text,numeric,text,bigint)', 'EXECUTE') then
    raise exception 'Unexpected transfer permissions';
  end if;
end $verify$;
