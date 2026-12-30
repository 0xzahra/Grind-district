// Local PGlite only. No network, account or real money.
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
const p=process.env.PGLITE_MODULE;if(!p)throw Error('Provide PGLITE_MODULE')
const {PGlite}=await import(p)
const db=new PGlite();const q=(s:string,a:unknown[]=[])=>db.query(s,a)
const data=JSON.parse(readFileSync(new URL('./catalog.json',import.meta.url),'utf8'))
try{
 await db.exec('create role anon; create role authenticated; create role service_role bypassrls;')
 await db.exec(readFileSync(new URL('./schema.sql',import.meta.url),'utf8'))
 for(const c of data) await q('insert into public.resale_stage_catalog(sku,category,price_cents,item_limit,attached) values($1,$2,$3,$4,$5)',[c.sku,c.category,c.price_cents,c.limit,c.attached])
 await q('insert into public.resale_stage_balance(player,earned_cents) values ($1,1000000000),($2,1000000000)',['a','b'])
 for(const role of ['anon','authenticated']){
  await db.exec('set role '+role);await assert.rejects(()=>q('select public.resale_stage_sell($1,$2,$3)',['a',randomUUID(),0]),/permission denied/)
  await assert.rejects(()=>q('select public.resale_stage_buy($1,$2,$3,$4,$5)',['a','home:duplex',randomUUID(),null,0]),/permission denied/)
 }
 await db.exec('set role service_role')
 const bal=async(u='a')=>{const t=(await q('select credits_cents,revision from public.resale_stage_balance where player=$1',[u])).rows[0];return {balance:Number(t.credits_cents),revision:Number(t.revision)}}
 const buy=async(sku:string,id:string,parent:string|null=null,u='a',rev?:number)=>(await q('select public.resale_stage_buy($1,$2,$3,$4,$5) result',[u,sku,id,parent,rev??(await bal(u)).revision])).rows[0].result
 const sell=async(id:string,u='a',rev?:number)=>(await q('select public.resale_stage_sell($1,$2,$3) result',[u,id,rev??(await bal(u)).revision])).rows[0].result
 let parent=randomUUID();await buy('home:duplex',parent)
 const child=randomUUID();await buy('furn:f-beanbag',child,parent)
 await assert.rejects(()=>sell(parent),/attached purchases/)
 await assert.rejects(()=>sell(child,'b'),/no verified/)
 await assert.rejects(()=>buy('furn:f-beanbag',randomUUID(),parent,'b'),/own a home first/)
 await sell(child)
  let tested=0;const categories=new Set<string>()
 for(const item of data){
  const id=randomUUID(),initial=await bal()
  if(item.sku==='home:duplex'){const prior=await sell(parent);assert.equal(prior.returned,item.price_cents/2);await buy(item.sku,parent=randomUUID());continue}
  const home=item.attached?parent:null
  const b=await buy(item.sku,id,home);assert.equal(b.paid,item.price_cents)
  const repeat=await buy(item.sku,id,home,'a',initial.revision);assert.equal(repeat.already,true)
  assert.equal((await bal()).balance,initial.balance-item.price_cents)
  await assert.rejects(()=>sell(id,'a',initial.revision),/stale revision/)
  const revision=(await bal()).revision
  const [a,b2]=await Promise.all([sell(id,'a',revision),sell(id,'a',revision)])
  assert.equal(a.returned,Math.floor(item.price_cents/2));assert.equal(b2.returned,a.returned);assert.equal(Number(a.already)+Number(b2.already),1)
  assert.equal((await bal()).balance,initial.balance-item.price_cents+a.returned)
  tested++;categories.add(item.category)
 }
 // Home was independently bought/sold above; repeat replay/repurchase explicitly for a scoped item.
 const a=randomUUID();await buy('furn:f-beanbag',a,parent);await sell(a);const b=randomUUID();await buy('furn:f-beanbag',b,parent);const before=await bal();assert.equal((await sell(a)).already,true);assert.deepEqual(await bal(),before);await sell(b)
 const id=randomUUID();await buy('boutique:watch-gold',id);const original=data.find((x:any)=>x.sku==='boutique:watch-gold').price_cents
 await db.exec('reset role');await q('update public.resale_stage_catalog set price_cents=price_cents+101 where sku=$1',['boutique:watch-gold']);await db.exec('set role service_role')
 assert.equal((await sell(id)).returned,Math.floor(original/2))
 await assert.rejects(()=>buy('free-shirt',randomUUID()),/eligible/)
 await assert.rejects(()=>sell(randomUUID()),/no verified/)
 assert.equal((await bal('b')).balance,1000000000)
 assert.equal(tested+1,data.length);await sell(parent);
 await db.exec('reset role');await q('insert into public.resale_stage_balance(player,earned_cents,toppedup_cents) values($1,20000,50000)',['c']);await db.exec('set role service_role');const funded=randomUUID();const fundedPrice=data.find((x:any)=>x.sku==='boutique:watch-gold').price_cents+101;await buy('boutique:watch-gold',funded,null,'c');const snap=()=>q('select earned_cents,toppedup_cents from public.resale_stage_balance where player=$1',['c']);const d=(await snap()).rows[0];assert.equal(Number(d.earned_cents),0);assert.equal(Number(d.toppedup_cents),70000-fundedPrice);await sell(funded,'c');const e=(await snap()).rows[0];assert.equal(Number(e.earned_cents),10000);assert.equal(Number(e.toppedup_cents),70000-fundedPrice+Math.floor(fundedPrice/2)-10000);console.log('PASS',data.length,'actual positive-price catalog SKUs;',categories.size,'categories; original paid price, stale revision, double sale, repurchase, attached home, cross-player and free-item checks')
}finally{await db.close()}
