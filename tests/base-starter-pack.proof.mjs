// Run with NODE_PATH=/tmp/gd-starter-proof-tools/node_modules node tests/base-starter-pack.proof.mjs.
// All commerce calls use localhost + memory-only PostgreSQL. Cannot reach a wallet, chain, Supabase or production.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { createServer } from 'node:http'
import { randomUUID } from 'node:crypto'
import { once } from 'node:events'
import { offer, fixtureMode, displayQuote, verifiedQuote, orderLifeMs } from './fixtures/base-starter-pack/offer.mjs'
import { syntheticCheckout, syntheticUsdc, syntheticMerchant } from './fixtures/base-starter-pack/service.mjs'
const require = createRequire(import.meta.url)
const { PGlite } = require('@electric-sql/pglite')
const pg = new PGlite()
await pg.exec(await readFile(new URL('./fixtures/base-starter-pack/ledger.sql',import.meta.url),'utf8'))
await pg.query("insert into starter_fixture.balances values ('fixture:owner',85),('fixture:other',73)")
await pg.exec('set role fixture_player')
await assert.rejects(pg.query('select * from starter_fixture.orders'), /permission denied/)
await assert.rejects(pg.query("update starter_fixture.balances set play_credits=10000 where account_id='fixture:other'"),/permission denied/)
await pg.exec('reset role; set role fixture_server')

const payer = '0x'+'4'.repeat(40), otherPayer = '0x'+'5'.repeat(40)
const auth = {
  owner:{id:'fixture:owner',verifiedPayer:payer,adult:true},
  other:{id:'fixture:other',verifiedPayer:otherPayer,adult:true},
  under13:{id:'fixture:under13',verifiedPayer:payer,adult:false},
}
let clock = Date.parse('2026-12-17T09:00:00Z'), mode = 'off', failRead = false, loseGrantReply = false
const receipts = new Map()
let reads = 0
const serverDb = {async query(sql,params) {
  const result = await pg.query(sql,params)
  if (loseGrantReply && sql.includes('.post_grant')) { loseGrantReply = false; throw new Error('synthetic connection lost after successful commit') }
  return result
}}
const checkout = syntheticCheckout(serverDb,{mode:()=>mode,now:()=>clock,cap:10_000,async receipt(hash) {
  reads++
  if(failRead) { failRead=false; throw new Error('synthetic stalled RPC') }
  return receipts.get(hash)
}})
const api = createServer(async (req,res)=>{
  try {
    const actor=auth[String(req.headers.authorization??'').replace(/^Fixture /,'')]
    const route=new URL(req.url,'http://localhost').pathname
    let body={}
    if(req.method==='POST'){const parts=[];for await(const d of req)parts.push(d);body=JSON.parse(Buffer.concat(parts).toString())}
    const choices={
      'GET /quote':()=>checkout.quote(actor),
      'GET /wallet':()=>checkout.wallet(actor),
      'POST /order':()=>checkout.open(actor,body),
      'POST /cancel':()=>checkout.cancel(actor,body.id),
      'POST /receipt':()=>checkout.check(actor,body.id,body.tx),
      'POST /synthetic-spend':()=>checkout.buy(actor,body.id),
    }
    const f=choices[req.method+' '+route]
    const out=f?await f():{status:404,body:{state:'not_found'}}
    res.writeHead(out.status,{'content-type':'application/json','cache-control':'no-store'})
    res.end(JSON.stringify(out.body))
  } catch(e) {
    res.writeHead(500,{'content-type':'application/json'})
    res.end(JSON.stringify({state:'test_server_error',detail:e.message}))
  }
})
api.listen(0,'127.0.0.1')
await once(api,'listening')
const origin='http://127.0.0.1:'+api.address().port
async function request(route,actor='owner',body) {
  const r=await fetch(origin+route,{
    method:body?'POST':'GET',
    headers:{authorization:'Fixture '+actor,...(body?{'content-type':'application/json'}:{})},
    ...(body?{body:JSON.stringify(body)}:{})
  })
  return {status:r.status,...await r.json()}
}
function expectState(result,state,status) {
  assert.equal(result.state,state,JSON.stringify(result))
  if(status) assert.equal(result.status,status,JSON.stringify(result))
  assert.equal('depositAddress' in result,false)
  return result
}
const count = async table => Number((await pg.query('select count(*) n from starter_fixture.'+table)).rows[0].n)
const hash = n => '0x'+Number(n).toString(16).padStart(64,'0')
const start = (who='owner',wallet=payer) => request('/order',who,{packageId:offer.packageId,mode:fixtureMode,payer:wallet})
const check = (order,tx,who='owner') => request('/receipt',who,{id:order.id,tx})
const fund = (n,order,overrides={}) => {
  const tx=hash(n)
  const from = overrides.payer??payer
  receipts.set(tx,{
    hash:tx,chainId:8453,confirmations:2,success:true,checkout:syntheticMerchant,order:order.id,
    payer:from,paidAt:clock,transfers:[{asset:syntheticUsdc,payer:from,receiver:syntheticMerchant,micro:5_100_000}],...overrides,
  })
  return tx
}
const wallet = async actor => expectState(await request('/wallet',actor),'ready',200).balance
try {
  assert.equal(await wallet('owner'),85)
  assert.equal(await wallet('other'),73)
  assert.equal(offer.totalMicro,offer.subtotalMicro+offer.feeMicro)
  assert.equal(offer.feeMicro,Math.floor(offer.subtotalMicro*0.02))
  const closed=expectState(await request('/quote'),'unavailable',503)
  assert.equal(verifiedQuote(closed.offer),null)
  assert.equal(displayQuote(closed.offer),'Starter pack unavailable. Do not send funds.')
  expectState(await start(),'unavailable',503)
  assert.equal(await count('orders'),0)
  mode=fixtureMode
  const shown = expectState(await request('/quote'),'available',200)
  assert.match(displayQuote(shown.offer),/\$5\.00 \+ \$0\.10 \(2%\) = 5\.10 USDC.*Base gas is separate.*10,000 non-withdrawable play credits/)
  assert.equal(verifiedQuote({...shown.offer,totalMicro:5_000_000}),null)
  assert.equal(verifiedQuote({...shown.offer,testOnly:false}),null)
  assert.equal(verifiedQuote({...shown.offer,mode:'preview-other'}),null)
  expectState(await request('/quote','guest'),'unavailable',503)
  expectState(await request('/quote','under13'),'unavailable',503)
  expectState(await start('guest'),'sign_in_required',401)
  expectState(await start('under13'),'sign_in_required',401)
  expectState(await start('owner',otherPayer),'wallet_not_verified',403)
  expectState(await request('/order','owner',{packageId:offer.packageId,mode:fixtureMode,payer,totalMicro:1}),'quote_changed',400)
  console.log('PASS disabled and mismatched modes hide checkout; signed-in adult + verified payer; immutable $5 + 2% = 5.10 native USDC before gas')

  const cancelled=expectState(await start(),'awaiting',200)
  expectState(await request('/cancel','other',{id:cancelled.id}),'not_found',404)
  expectState(await request('/cancel','owner',{id:cancelled.id}),'cancelled',200)
  expectState(await check(cancelled,hash(1)),'cancelled',200)
  expectState(await check(cancelled,fund(2,cancelled)),'review',409)
  assert.equal(await wallet('owner'),85)
  assert.equal(await count('grants'),0)
  console.log('PASS cancel before payment; late synthetic receipt needs review, not a silent charge or credit')

  const order=expectState(await start(),'awaiting',200)
  expectState(await check(order,hash(3),'other'),'not_found',404)
  expectState(await check(order,hash(3),'guest'),'not_found',404)
  assert.equal(reads,2)
  failRead=true
  expectState(await check(order,hash(3)),'pending',503)
  expectState(await request('/cancel','owner',{id:order.id}),'pending',409)
  expectState(await check(order,hash(3)),'pending',202)
  expectState(await check(order,fund(3,order,{success:false})),'failed',400)
  assert.equal(await count('grants'),0)
  const tx=fund(4,order,{confirmations:1})
  expectState(await check(order,tx),'pending',202)
  assert.equal(await wallet('owner'),85)
  receipts.get(tx).confirmations=2
  loseGrantReply=true
  const paused=expectState(await check(order,tx),'pending',503)
  assert.match(paused.note,/without paying again/)
  assert.equal(await count('grants'),1)
  for(const result of await Promise.all([check(order,tx),check(order,tx),check(order,tx)])){
    assert.equal(expectState(result,'confirmed',200).balance,10_085)
  }
  assert.equal(await count('grants'),1)
  assert.equal(await wallet('other'),73)
  assert.equal((await pg.query('select paid_micro,play_credits from starter_fixture.grants')).rows.map(x=>Number(x.paid_micro))[0],5_100_000)
  const item=randomUUID()
  assert.equal(expectState(await request('/synthetic-spend','owner',{id:item}),'purchased',200).balance,9_925)
  assert.equal(expectState(await request('/synthetic-spend','owner',{id:item}),'purchased',200).balance,9_925)
  expectState(await request('/synthetic-spend','other',{id:item}),'not_found',200)
  assert.equal(await count('spends'),1)
  assert.equal(await wallet('other'),73)
  console.log('PASS confirmation threshold, network outage, reverted retry, 10,000 server-side credit once after a lost reply; 160-credit synthetic watch purchase once; other account isolated')

  const wrongCases=[
    {chainId:1},
    {payer:otherPayer},
    {checkout:'0x'+'7'.repeat(40)},
    {order:randomUUID()},
    {paidAt:clock-orderLifeMs},
    {paidAt:clock+orderLifeMs+1},
    {transfers:[{asset:syntheticUsdc,payer,receiver:syntheticMerchant,micro:5_000_000}]},
    {transfers:[{asset:syntheticUsdc,payer,receiver:syntheticMerchant,micro:5_100_001}]},
    {transfers:[{asset:'0x'+'8'.repeat(40),payer,receiver:syntheticMerchant,micro:5_100_000}]},
    {transfers:[{asset:syntheticUsdc,payer,receiver:otherPayer,micro:5_100_000}]},
  ]
  for(const [i,overrides] of wrongCases.entries()) {
    const wrong=expectState(await start(),'awaiting',200)
    expectState(await check(wrong,fund(20+i,wrong,overrides)),'review',409)
  }
  const noBinding=expectState(await start(),'awaiting',200)
  expectState(await check(noBinding,tx),'review',409)
  assert.equal(await count('grants'),1)
  assert.equal(await wallet('owner'),9_925)
  console.log('PASS wrong chain, payer, order/asset/recipient, stale payment time, underpayment, overpayment, receipt replay to second order: no grants')

  const capped=expectState(await start('other',otherPayer),'awaiting',200)
  const owed=fund(99,capped,{payer:otherPayer})
  expectState(await check(capped,owed,'other'),'pending',202)
  assert.equal(await wallet('other'),73)
  assert.equal(await count('grants'),1)
  mode='off'
  expectState(await start(),'unavailable',503)
  clock+=86_400_000
  for(const result of await Promise.all([check(capped,owed,'other'),check(capped,owed,'other')])) {
    assert.equal(expectState(result,'confirmed',200).balance,10_073)
  }
  assert.equal(await wallet('owner'),9_925)
  assert.equal(await count('grants'),2)
  console.log('PASS local cap defers credit without asking for another payment; disabling new quotes still lets an existing funded test order recover')
} finally {
  await new Promise(r=>api.close(r))
  await pg.close()
}
