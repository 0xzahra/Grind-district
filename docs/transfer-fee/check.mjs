import {PGlite} from '@electric-sql/pglite'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
// Never use a DSN or external project. SQL and players are synthetic and disposable.
const db = new PGlite('memory://')
const one = async (s, args = []) => (await db.query(s, args)).rows[0]
const inTx = async sql => {
  await db.exec('begin')
  try { await db.exec(sql); await db.exec('commit') }
  catch (error) { await db.exec('rollback'); throw error }
}
const quoteExists = async () => (await one("select to_regprocedure('public.cash_transfer_fee_bps()') is not null as exists")).exists
const transferSig = 'public.cash_send(text,text,numeric,text,bigint)'
const inspect = readFileSync(new URL('./inspect-policy.sql', import.meta.url), 'utf8')
const policy = async proposed => {
  const rows = (await db.query(inspect)).rows
  assert.deepEqual(rows.map(r => r.name), ['cash_answer', 'cash_request', 'cash_send', 'cash_sync', 'cash_transfer_fee_bps'])
  for (const row of rows) {
    const present = proposed || row.name !== 'cash_transfer_fee_bps'
    assert.equal(row.definitions, present ? 1 : 0, row.name + ' definitions')
    assert.equal(row.service_can_execute, present ? true : null)
    assert.equal(row.authenticated_can_execute, present ? false : null)
    assert.equal(row.anon_can_execute, present ? false : null)
    if (present) assert.match(row.digest, /^[a-f0-9]{32}$/)
    else assert.equal(row.digest, null)
  }
  return rows
}
const fund = "select balance::text as n from cash_treasury where id=1"
const snap = () => one("select (select json_agg(c order by c.privy_user_id) from cash_accounts c) as accounts,(select json_agg(t order by t.id) from cash_transfers t) as hist,(select json_agg(x order by x.id) from cash_requests x) as requests,(select json_agg(y order by y.id) from cash_treasury y) as treasury")
const meta = () => one("select md5(pg_get_functiondef(oid)) as digest,proacl::text as grants,proconfig,prosecdef from pg_proc where oid='public.cash_send(text,text,numeric,text,bigint)'::regprocedure")
try {
await db.exec("create schema auth; create function auth.jwt() returns json language sql as $$ select '{}'::json $$; create role anon; create role authenticated; create role service_role; create table public.players (privy_user_id text primary key,username text); insert into public.players values ('a','ada'),('b','bea'),('c','cam');")
await db.exec(readFileSync(new URL('../../supabase/migrations/20261212110000_cash_transfers.sql', import.meta.url),'utf8'))
const role=await meta()
const originalPolicy = await policy(false)
console.log('policy', originalPolicy.map(({name,digest}) => [name,digest]))
console.log("baseline",role)
await db.exec("select cash_sync('a',1000);select cash_sync('b',0);")
const first=await one("select cash_send('a','b',100) as t")
assert.equal(first.t.net,98);assert.equal(first.t.fee,2);assert.equal((await one(fund)).n,'2.00')
const req=await one("select cash_request('b','a',1.25) as r")
const before=await snap()
const change=readFileSync(new URL('./apply.sql', import.meta.url),'utf8')
// Trigger the final guard, after the helper and new send have been created inside
// the transaction. Failed application must undo both.
await db.exec(`grant execute on function ${transferSig} to authenticated`)
const beforeFailedApply = await meta()
await assert.rejects(inTx(change), /Unexpected transfer permissions/)
assert.deepEqual(await meta(), beforeFailedApply)
assert.equal(await quoteExists(), false)
assert.deepEqual(await snap(), before)
await db.exec(`revoke execute on function ${transferSig} from authenticated`)
assert.deepEqual(await meta(),role)

await inTx(change)
const proposedPolicy = await policy(true)
for (const name of ['cash_answer','cash_request','cash_sync']) {
  assert.deepEqual(proposedPolicy.find(r => r.name === name), originalPolicy.find(r => r.name === name))
}
await db.exec('set role service_role')
assert.equal((await one('select public.cash_transfer_fee_bps() as bps')).bps, 0)
await db.exec('reset role')
const after=await snap()
assert.deepEqual(before,after)
const end=await meta()
console.log('proposed',end,await one(`select md5(pg_get_functiondef('public.cash_transfer_fee_bps()'::regprocedure)) as helper_digest`))
assert.deepEqual({...end,digest:null},{...role,digest:null})
const second=await one("select cash_send('a','b',100) as t")
assert.equal(second.t.net,100);assert.equal(second.t.fee,0)
await assert.rejects(one("select cash_answer('c',$1,true)", [req.r.id]), /request not found/)
const pay=await one("select cash_answer('a',$1,true) as a", [req.r.id])
assert.equal(pay.a.status, 'accepted')
assert.equal(pay.a.transfer.net,1.25);assert.equal(pay.a.transfer.fee,0)
const posted=await snap()
assert.equal(posted.requests[0].transfer_id, pay.a.transfer.id)
assert.equal(posted.hist[2].request_id, req.r.id)
// Browser save retries must see the right mixed-rate receipts on each side.
// Roll back this isolated acknowledgement so the main history checks stay exact.
await db.exec('begin')
for (const [account, dir, balance] of [['a','out',798.75], ['b','in',199.25]]) {
  const sync = async applied =>
    (await one('select cash_sync($1,0,$2::bigint[]) as s', [account, applied])).s
  const firstSync = await sync([])
  assert.equal(firstSync.balance, balance)
  assert.deepEqual(firstSync.pending.map(t => [t.dir,t.amount,t.fee,t.net]),
    [[dir,100,2,98],[dir,100,0,100],[dir,1.25,0,1.25]])
  const subset = [first.t.id, second.t.id]
  const partial = await sync(subset)
  assert.equal(partial.balance, balance)
  assert.deepEqual(partial.pending.map(t => t.id), [pay.a.transfer.id])
  assert.deepEqual(await sync(subset), partial)
  const ack = await one('select cash_sync($1,null,$2::bigint[]) as s', [account, [pay.a.transfer.id]])
  assert.deepEqual(ack.s, {balance, pending: []})
}
await db.exec('rollback')
assert.deepEqual(posted.hist[0],before.hist[0])
assert.equal(posted.accounts[0].balance,798.75)
assert.equal(posted.accounts[1].balance,199.25)
assert.deepEqual(posted.treasury,before.treasury)
await assert.rejects(one("select cash_answer('a',"+req.r.id+",true)"),/already answered/)
await assert.rejects(one("select cash_send('a','b',900)"),/not enough cash/)
await assert.rejects(one("select cash_send('a','b',0.89)"),/amount must be/)
await assert.rejects(one("select cash_send('a','a',3)"),/pick another/)
assert.deepEqual(await snap(),posted)
await assert.rejects(inTx(change),/implementation changed/)
for(let i=3;i<30;i++)await one("select cash_send('a','c',1)")
await assert.rejects(one("select cash_send('a','c',1)"),/too many transfers/)
// Created at zero; the rate at acceptance governs after rollback.
const restoredRequest = await one("select cash_request('c','b',12.50) as r")
const uploaded=await snap()
const rollback = readFileSync(new URL('./rollback.sql', import.meta.url), 'utf8')
// A helper fingerprint mismatch must abort rollback without losing any data.
await db.exec('begin')
await db.exec('alter function public.cash_transfer_fee_bps() set search_path=public')
await assert.rejects(db.exec(rollback), /Cash policy changed/)
await db.exec('rollback')
assert.deepEqual(await policy(true), proposedPolicy)
assert.deepEqual(await snap(), uploaded)
await inTx(rollback)
assert.deepEqual(await policy(false), originalPolicy)
assert.equal(await quoteExists(), false)
assert.deepEqual(await meta(),role)
assert.deepEqual(await snap(),uploaded)

// Restore behavior, not just the definition: reopen the legacy fee path with
// a second synthetic sender that has not hit the rate limit.
const restoredDirect = await one("select cash_send('b','c',1.25) as t")
assert.deepEqual({ amount: restoredDirect.t.amount, fee: restoredDirect.t.fee, net: restoredDirect.t.net },
  { amount:1.25, fee:0.03, net:1.22 })
const restoredPay = await one("select cash_answer('b',$1,true) as a", [restoredRequest.r.id])
assert.equal(restoredPay.a.status,'accepted')
assert.deepEqual({ amount:restoredPay.a.transfer.amount,fee:restoredPay.a.transfer.fee,net:restoredPay.a.transfer.net },
  { amount:12.50,fee:0.25,net:12.25 })
assert.equal((await one(fund)).n,'2.28')
const restored = await snap()
assert.deepEqual(restored.hist.slice(0,uploaded.hist.length),uploaded.hist)
assert.deepEqual(restored.requests.slice(0,-1),uploaded.requests.slice(0,-1))
assert.equal(uploaded.requests.at(-1).status,'pending')
assert.equal(restored.requests.at(-1).status,'accepted')
assert.equal(restored.requests.at(-1).transfer_id,restoredPay.a.transfer.id)
assert.equal(restored.accounts[1].balance,185.50)
assert.equal(restored.accounts[2].balance,40.47)
assert.equal(Math.round((restored.accounts.reduce((sum,a) => sum + a.balance, 0) + Number((await one(fund)).n)) * 100),100000)
console.log("PASS",JSON.stringify({first,second,pay,restoredDirect,restoredPay,legacyTreasury:'2.28',
  unchangedTreasury:true,noHistoricalMutation:true,txRejections:true,rateLimit:true,grantsUnchanged:true,atomicFailure:true,roleMatrix:true,syncRetries:true,rollbackDriftRefused:true,rollback:true,conservedCash:true}))
} catch(e){console.error(e.message);process.exitCode=1}
finally {await db.close()}
