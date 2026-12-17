-- READ ONLY. Run only after independently verifying the isolated preview project.
-- Returns definitions' fingerprints, overload counts and role checks, never player data.
with expected(name, signature) as (
  values
    ('cash_send', 'public.cash_send(text,text,numeric,text,bigint)'),
    ('cash_answer', 'public.cash_answer(text,bigint,boolean)'),
    ('cash_request', 'public.cash_request(text,text,numeric,text)'),
    ('cash_sync', 'public.cash_sync(text,numeric,bigint[])'),
    ('cash_transfer_fee_bps', 'public.cash_transfer_fee_bps()')
), routines as (
  select name, to_regprocedure(signature) as routine from expected
)
select r.name,
       (select count(*)::int from pg_catalog.pg_proc p
        where p.pronamespace = 'public'::regnamespace and p.proname = r.name) as definitions,
       md5(pg_get_functiondef(r.routine)) as digest,
       has_function_privilege('service_role', r.routine, 'EXECUTE') as service_can_execute,
       has_function_privilege('authenticated', r.routine, 'EXECUTE') as authenticated_can_execute,
       has_function_privilege('anon', r.routine, 'EXECUTE') as anon_can_execute
from routines r
order by r.name;
