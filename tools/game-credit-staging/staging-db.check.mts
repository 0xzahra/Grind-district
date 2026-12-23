// Run with Node 24 and PGLITE_MODULE=file:///.../@electric-sql/pglite/dist/index.js.
// An ephemeral PostgreSQL WASM instance. NO production DB, real crypto or network access.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { makeStageCheckout, type StageStore } from './service.ts'
import { BASE_SEPOLIA_USDC } from './receipt.ts'
import type { PurchaseOrder,VerifiedReceipt } from '../../src/gameCreditFulfillment.ts'
const modulePath=process.env.PGLITE_MODULE
if(!modulePath)throw new Error('Provide local PGLite module path')
const {PGlite}=await import(modulePath)
const db=new PGlite()
await db.exec('create role anon; create role authenticated; create role service_role bypassrls;')
await db.exec(readFileSync(new URL('./schema.sql',import.meta.url),'utf8'));await db.exec(readFileSync(new URL('./test-shop.sql',import.meta.url),'utf8'));await db.exec(readFileSync(new URL('./receipt-finality.sql',import.meta.url),'utf8'))
const payer='0x1111111111111111111111111111111111111111' as const
const other='0x4444444444444444444444444444444444444444' as const
const payee='0x2222222222222222222222222222222222222222' as const
const hash='0x'+'ab'.repeat(32)
const second='0x'+'cd'.repeat(32)
const now=Date.now()
const orderRows=new Map<string,PurchaseOrder>()
const q=(sql:string,params:unknown[]=[])=>db.query(sql,params)
await db.exec('set role anon')
await assert.rejects(()=>q('select * from public.studio_pack_orders'),/permission denied/)
await assert.rejects(()=>q('select public.studio_pack_settle($1,$2,$3)', ['11111111-1111-1111-1111-111111111111','test',hash]),/permission denied/)
await assert.rejects(()=>q('select public.studio_pack_test_buy($1,$2)',['test','boutique:watch-gold']),/permission denied/)
await db.exec('set role authenticated')
await assert.rejects(()=>q('select * from public.studio_pack_receipts'),/permission denied/)
await assert.rejects(()=>q('select public.studio_pack_settle($1,$2,$3)', ['11111111-1111-1111-1111-111111111111','test',hash]),/permission denied/)
await assert.rejects(()=>q('select * from public.studio_pack_test_purchases'),/permission denied/)
await assert.rejects(()=>q('select public.studio_pack_test_buy($1,$2)',['test','boutique:watch-gold']),/permission denied/)
await assert.rejects(()=>q('select public.studio_pack_settle_v2($1,$2,$3,$4,$5,$6,$7,$8)', ['11111111-1111-1111-1111-111111111111','test',hash,'100','0x'+'ee'.repeat(32),'120',new Date(now).toISOString(),500]),/permission denied/)
await db.exec('set role service_role')
await assert.rejects(()=>q('select public.studio_pack_settle($1,$2,$3)', ['11111111-1111-1111-1111-111111111111','test',hash]),/permission denied/)
const store:StageStore={
 async create(o){await q('insert into public.studio_pack_orders(id,user_id,payer,total_cents,chain_id,token,payee,opened_after_block,expires_at) values($1,$2,$3,$4,$5,$6,$7,$8,$9)',[o.id,o.userId,o.payer,o.totalCents,o.chainId,o.token,o.payee,o.openedAfterBlock.toString(),new Date(o.expiresAt).toISOString()]);orderRows.set(o.id,o)},
 async get(id,userId){const r=await q('select id from public.studio_pack_orders where id=$1 and user_id=$2',[id,userId]);return r.rows.length?orderRows.get(id)!:null},
 async settle(proof){const r=await q('select public.studio_pack_settle_v2($1,$2,$3,$4,$5,$6,$7,$8) as result',[proof.orderId,proof.userId,proof.txHash,proof.block.toString(),proof.blockHash,proof.finalizedBlock.toString(),new Date(proof.blockTimestamp).toISOString(),proof.totalCents]);return r.rows[0].result},
 async buy(uid,sku){const r=await q('select public.studio_pack_test_buy($1,$2) as result',[uid,sku]);return r.rows[0].result},
 async inventory(uid){const r=await q('select sku from public.studio_pack_test_purchases where user_id=$1',[uid]);return r.rows.map((r:{sku:string})=>r.sku)},
 async balance(id){const r=await q('select game_dollars from public.studio_pack_balances where user_id=$1',[id]);return Number(r.rows[0]?.game_dollars??0)}
}
let validReceipt:VerifiedReceipt={hash,chainId:84532,block:101n,confirmations:12,finalized:true,blockHash:'0x'+'ef'.repeat(32),finalizedBlock:112n,blockTimestamp:now+1000,success:true,transfers:[{token:BASE_SEPOLIA_USDC,from:payer,to:payee,amount:5000000n}]}
const stage=makeStageCheckout({authenticate:async t=>t==='one'?{userId:'player-one',linkedEvmWallets:[payer]}:t==='two'?{userId:'player-two',linkedEvmWallets:[other]}:null,store,head:async()=>100n,readReceipt:async()=>validReceipt,now:()=>now},payee)
await assert.rejects(()=>stage.create('',payer,500),/Sign in/)
await assert.rejects(()=>stage.create('two',payer,500),/payer/)
const a=await stage.create('one',payer,500)
assert.deepEqual(await stage.resume('one',a.orderId),a);await assert.rejects(()=>stage.resume('two',a.orderId),/not found/);assert.equal(a.quote.gameDollars,10000);assert.equal(a.amountRaw,'5000000');assert.equal(a.quote.feeCents,10)
await assert.rejects(()=>stage.confirm('two',a.orderId,hash),/not found/)
validReceipt={...validReceipt,confirmations:11};await assert.rejects(()=>stage.confirm('one',a.orderId,hash),/confirmations/)
validReceipt={...validReceipt,confirmations:12,finalized:false};await assert.rejects(()=>stage.confirm('one',a.orderId,hash),/finality/);validReceipt={...validReceipt,finalized:true};assert.equal((await stage.confirm('one',a.orderId,hash)).already,false)
assert.equal((await stage.confirm('one',a.orderId,hash)).already,true)
assert.equal(await stage.balance('one'),10000);assert.equal(await stage.balance('two'),0)
const b=await stage.create('one',payer,500)
await assert.rejects(()=>stage.confirm('one',b.orderId,hash),/duplicate key/)
assert.equal(await stage.balance('one'),10000)
validReceipt={...validReceipt,hash:second}
const race=await Promise.all([stage.confirm('one',b.orderId,second),stage.confirm('one',b.orderId,second)])
assert.deepEqual(race.map(r=>r.already).sort(),[false,true]);assert.equal(await stage.balance('one'),20000)
assert.equal((await q('select count(*) as n from public.studio_pack_receipts')).rows[0].n,2);assert.equal((await q('select count(*) as n from public.studio_pack_receipts where block_number=101 and finalized_block=112')).rows[0].n,2)
await assert.rejects(()=>stage.buy('two','boutique:watch-gold'),/Insufficient/);await assert.rejects(()=>stage.buy('one','bad-sku'),/Unknown/);const purchases=await Promise.all([stage.buy('one','boutique:watch-gold'),stage.buy('one','boutique:watch-gold')]);assert.deepEqual(purchases.map(x=>x.already).sort(),[false,true]);assert.equal(await stage.balance('one'),19460);assert.deepEqual(await stage.inventory('one'),['boutique:watch-gold']);assert.deepEqual(await stage.inventory('two'),[]);assert.equal(await stage.balance('two'),0);const home=await stage.buy('one','realty:duplex');assert.equal(home.balance,9960);assert.equal(home.cost,9500);assert.equal((await stage.buy('one','realty:duplex')).already,true);assert.equal(await stage.balance('one'),9960);await db.close()
console.log('PASS: actual isolated Postgres schema, RLS/role privileges, authenticated checkout, exact packs, confirmations, same-receipt retry, cross-order replay rejection, concurrent settlement and atomic 20,000 test credits, concurrent test purchases once, exact existing prices, user inventory isolation and final 9,960 test credits. No actual payment or live entitlement.')
