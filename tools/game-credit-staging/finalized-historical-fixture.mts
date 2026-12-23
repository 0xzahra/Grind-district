// Read-only public Base Sepolia receipt + fresh isolated Postgres replay fixture.
// The original ephemeral order was lost. This is deliberately not that order,
// does not create hosted entitlement and MUST NOT broadcast another transfer.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { makeStageCheckout, type StageStore } from './service.ts'
import { testnetClient, readConfirmedTestnetReceipt, BASE_SEPOLIA_USDC } from './receipt.ts'
import type { PurchaseOrder } from '../../src/gameCreditFulfillment.ts'
const {PGlite}=await import(process.env.PGLITE_MODULE!)
const receipt=await readConfirmedTestnetReceipt(testnetClient('https://sepolia.base.org'),'0x73dad04b32a53bb79ef5783370d57764f8041bfc1cc584939d1211b74aac6733')
const payer='0xfbeef4c86d6d686726c1d5abc07128cd46e21990' as const
const payee='0x3f44b9d6ec2c79f7b0e422c9a0ddc468311ad20b' as const
assert.ok(receipt.success&&receipt.finalized&&receipt.confirmations>=12)
assert.ok(receipt.transfers.some(t=>t.token.toLowerCase()===BASE_SEPOLIA_USDC&&t.from.toLowerCase()===payer&&t.to.toLowerCase()===payee&&t.amount===5000000n))
const db=new PGlite()
const q=(s:string,p:unknown[]=[])=>db.query(s,p)
await db.exec('create role anon;create role authenticated;create role service_role bypassrls;')
for(const f of ['schema.sql','test-shop.sql','receipt-finality.sql'])await db.exec(readFileSync(new URL(f,import.meta.url),'utf8'))
await db.exec('set role service_role')
const orders=new Map<string,PurchaseOrder>()
const store:StageStore={
 async create(o){await q('insert into public.studio_pack_orders(id,user_id,payer,total_cents,chain_id,token,payee,opened_after_block,created_at,expires_at) values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)',[o.id,o.userId,o.payer,o.totalCents,o.chainId,o.token,o.payee,o.openedAfterBlock.toString(),new Date(receipt.blockTimestamp-1000).toISOString(),new Date(o.expiresAt).toISOString()]);orders.set(o.id,o)},
 async get(id,uid){return orders.get(id)?.userId===uid?orders.get(id)!:null},
 async settle(p){return (await q('select studio_pack_settle_v2($1,$2,$3,$4,$5,$6,$7,$8) result',[p.orderId,p.userId,p.txHash,p.block.toString(),p.blockHash,p.finalizedBlock.toString(),new Date(p.blockTimestamp).toISOString(),p.totalCents])).rows[0].result},
 async balance(uid){return Number((await q('select game_dollars from studio_pack_balances where user_id=$1',[uid])).rows[0]?.game_dollars??0)},
 async buy(uid,sku){return (await q('select studio_pack_test_buy($1,$2) result',[uid,sku])).rows[0].result},
 async inventory(uid){return (await q('select sku from studio_pack_test_purchases where user_id=$1',[uid])).rows.map((r:{sku:string})=>r.sku)}
}
const uid='historical-receipt-replay-fixture-only'
const stage=makeStageCheckout({authenticate:async t=>t==='isolated-fixture'?{userId:uid,linkedEvmWallets:[payer]}:null,store,head:async()=>receipt.block-1n,readReceipt:async()=>receipt,now:()=>receipt.blockTimestamp-1000},payee)
const a=await stage.create('isolated-fixture',payer,500)
assert.equal((await stage.confirm('isolated-fixture',a.orderId,receipt.hash)).already,false)
assert.equal((await stage.confirm('isolated-fixture',a.orderId,receipt.hash)).already,true)
assert.equal(await stage.balance('isolated-fixture'),10000)
const b=await stage.create('isolated-fixture',payer,500)
await assert.rejects(()=>stage.confirm('isolated-fixture',b.orderId,receipt.hash),/duplicate key/)
const result=await stage.buy('isolated-fixture','boutique:watch-gold');assert.equal(result.balance,9460)
assert.equal((await stage.buy('isolated-fixture','boutique:watch-gold')).already,true)
assert.equal(await stage.balance('isolated-fixture'),9460)
console.log(JSON.stringify({verifiedReceipt:receipt.hash,block:receipt.block.toString(),finalizedBlock:receipt.finalizedBlock.toString(),confirmations:receipt.confirmations,fixtureOrder:a.orderId,credit:10000,debit:540,remaining:9460,receiptReplayRejected:true,realEntitlement:false}))
await db.close()
