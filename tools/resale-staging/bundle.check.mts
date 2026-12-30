import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {featured} from '../../src/featured.ts'
import {bundlePrice} from './receipt-allocation.ts'
const mod=process.env.PGLITE_MODULE;if(!mod)throw Error('PGLITE_MODULE required')
const {PGlite}=await import(mod);const db=new PGlite(),q=(s:string,a:unknown[]=[])=>db.query(s,a)
const data=JSON.parse(readFileSync(new URL('./catalog.json',import.meta.url),'utf8'))
try{
 await db.exec('create role anon; create role authenticated; create role service_role bypassrls')
 for(const name of ['schema.sql','bundle-schema.sql'])await db.exec(readFileSync(new URL(name,import.meta.url),'utf8'))
 for(const c of data) await q('insert into public.resale_stage_catalog values($1,$2,$3,$4,$5)',[c.sku,c.category,c.price_cents,c.limit,c.attached])
 const offers=[...featured(true,new Date(2026,11,30)),...featured(false,new Date(2026,11,30))]
 assert.equal(offers.length,4)
 for(const x of offers)await q('insert into public.resale_stage_bundle_offers(offer,look_sku,jewel_sku,look_list,jewel_list,expires) values($1,$2,$3,$4,$5,now()+interval \'1 hour\')',[x.id,'boutique:'+x.look.id,'boutique:'+x.jewel.id,x.look.usd*100,x.jewel.usd*100])
 await q("insert into public.resale_stage_bundle_offers(offer,look_sku,jewel_sku,look_list,jewel_list,expires) select 'expired',look_sku,jewel_sku,look_list,jewel_list,now()-interval '1 hour' from public.resale_stage_bundle_offers limit 1")
 await q("insert into public.resale_stage_balance(player,earned_cents,toppedup_cents) values('a',25000,10000000),('b',25000,10000000),('poor',1,0)")
 const ids=()=>[randomUUID(),randomUUID(),randomUUID()]
 const buy=async(u:string,o:string,i:string[],r:number)=>(await q('select public.resale_stage_buy_bundle($1,$2,$3,$4,$5,$6) result',[u,o,...i,r])).rows[0].result
 for(const role of ['anon','authenticated']){await db.exec('set role '+role);await assert.rejects(()=>buy('a',offers[0].id,ids(),0),/permission denied/)}
 await db.exec('set role service_role')
 const bal=async(u:string)=>(await q('select earned_cents,toppedup_cents,credits_cents,revision from public.resale_stage_balance where player=$1',[u])).rows[0]
 await assert.rejects(()=>buy('a','expired',ids(),0),/no current authorized offer/)
 await assert.rejects(()=>buy('poor',offers[0].id,ids(),0),/insufficient/)
 for(const x of offers){
  const initial=await bal('a'),r=Number(initial.revision),i=ids()
  const [a,b]=await Promise.all([buy('a',x.id,i,r),buy('a',x.id,i,r)])
  assert.equal(Number(a.already)+Number(b.already),1);assert.equal(a.paid,x.price*100)
  assert.equal(Number((await bal('a')).credits_cents),Number(initial.credits_cents)-x.price*100)
  await assert.rejects(()=>buy('b',x.id,i,0),/bundle request mismatch/)
  await assert.rejects(()=>buy('a',x.id,ids(),r),/stale revision/)
  await assert.rejects(()=>buy('a',x.id,ids(),r+1),/already own/)
  const rows=(await q('select sku,paid_cents,paid_earned_cents,paid_toppedup_cents from public.resale_stage_purchases where receipt in ($1,$2)',[i[1],i[2]])).rows
  const expected=bundlePrice(x.price*100,[{sku:'boutique:'+x.look.id,list:x.look.usd*100},{sku:'boutique:'+x.jewel.id,list:x.jewel.usd*100}])
  let refund=0
  for(let j=1;j<=2;j++){const row=rows.find((v:any)=>v.sku===('boutique:'+(j===1?x.look.id:x.jewel.id)))!;assert.equal(Number(row.paid_cents),expected.find(e=>e.sku===row.sku)!.paid);const s=(await q('select public.resale_stage_sell($1,$2,$3) result',['a',i[j],r+j])).rows[0].result;assert.equal(s.returned,Math.floor(Number(row.paid_cents)/2));refund+=s.returned}
  const final=await bal('a');assert.equal(Number(final.credits_cents),Number(initial.credits_cents)-x.price*100+refund)
  assert.equal((await buy('a',x.id,i,r)).already,true);assert.deepEqual(await bal('a'),final)
 }
 console.log('PASS four actual daily featured offers, discounted component receipts, total and funding, concurrent replay, stale/expired and cross-player rejection')
}finally{await db.close()}
