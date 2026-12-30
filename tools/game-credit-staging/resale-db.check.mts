import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const path=process.env.PGLITE_MODULE
if(!path)throw Error('Provide PGLITE_MODULE')
const {PGlite}=await import(path)
const db=new PGlite()
const q=(sql:string,args:unknown[]=[])=>db.query(sql,args)
try{
 await db.exec('create role anon; create role authenticated; create role service_role bypassrls;')
 for(const file of ['schema.sql','test-shop.sql','test-resale.sql'])await db.exec(readFileSync(new URL(file,import.meta.url),'utf8'))
 const dummy='00000000-0000-0000-0000-000000000000'
 for(const role of ['anon','authenticated']){
  await db.exec('set role '+role)
  await assert.rejects(()=>q('select public.studio_pack_test_sell($1,$2)',['a',dummy]),/permission denied/)
  await assert.rejects(()=>q('select * from public.studio_pack_test_resales'),/permission denied/)
 }
 await db.exec('set role service_role')
 await q('insert into public.studio_pack_balances(user_id,game_dollars) values ($1,20000),($2,20000)',['a','b'])
 const buy=async(user:string,sku:string)=>(await q('select public.studio_pack_test_buy($1,$2) result',[user,sku])).rows[0].result
 const sell=async(user:string,id:string)=>(await q('select public.studio_pack_test_sell($1,$2) result',[user,id])).rows[0].result
 const id=async(user:string,sku:string)=>(await q('select purchase_id from public.studio_pack_test_purchases where user_id=$1 and sku=$2',[user,sku])).rows[0]?.purchase_id
 const balance=async(user:string)=>Number((await q('select game_dollars from public.studio_pack_balances where user_id=$1',[user])).rows[0].game_dollars)
 for(const [sku,cost] of [['boutique:run-abaya-emerald',480],['boutique:watch-gold',540],['realty:duplex',9500]] as const){
  const before=await balance('a');await buy('a',sku)
  const first=await id('a',sku);assert(first)
  await assert.rejects(()=>sell('b',first),/not owned/)
  assert.equal(await balance('b'),20000)
  const [one,two]=await Promise.all([sell('a',first),sell('a',first)])
  assert.equal(one.returned,cost/2);assert.equal(two.returned,cost/2)
  assert.equal(Number(one.already)+Number(two.already),1)
  assert.equal(await balance('a'),before-cost/2)
  assert.equal(await id('a',sku),undefined)
  await buy('a',sku)
  const again=await id('a',sku);assert.notEqual(first,again)
  const pre=await balance('a');const replay=await sell('a',first)
  assert.equal(replay.already,true);assert.equal(await balance('a'),pre)
  assert.equal(await id('a',sku),again)
  await sell('a',again);assert.equal(await balance('a'),before-cost)
  console.log('PASS',sku,'half purchase price, atomic sale, account isolation, retry and repurchase')
  // Reset test balances for the next SKU; only fixture, not a real account.
  await q('update public.studio_pack_balances set game_dollars=20000 where user_id=$1',['a'])
 }
 await assert.rejects(()=>sell('a',dummy),/not owned/)
 const oldSales=(await q('select count(*) as n from public.studio_pack_test_resales')).rows[0].n
 assert.equal(Number(oldSales),6);assert.equal(await balance('a'),20000)
 console.log('PASS all three existing isolated test SKUs; no live city entitlement or balance changed')
}finally{await db.close()}
