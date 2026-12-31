import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {randomUUID} from 'node:crypto'
import {projectResale} from './projection.ts'
const path=process.env.PGLITE_MODULE;if(!path)throw Error('PGLITE_MODULE required')
const {PGlite}=await import(path);const db=new PGlite()
const q=(s:string,a:unknown[]=[])=>db.query(s,a)
const imp=async(p:string,m:unknown)=>(await q('select public.resale_stage_import_legacy($1,$2) r',[p,JSON.stringify(m)])).rows[0].r
const snap=async(p:string)=>(await q('select public.resale_stage_snapshot($1) r',[p])).rows[0].r
try{
 await db.exec('create role anon;create role authenticated;create role service_role bypassrls;create role resale_stage_migrator')
 for(const f of ['schema.sql','snapshot.sql','legacy-import.sql'])await db.exec(readFileSync(new URL(f,import.meta.url),'utf8'))
 const catalog=JSON.parse(readFileSync(new URL('./catalog.json',import.meta.url),'utf8'))
 for(const c of catalog)await q('insert into public.resale_stage_catalog values($1,$2,$3,$4,$5)',[c.sku,c.category,c.price_cents,c.limit,c.attached])
 await q("insert into public.resale_stage_balance(player,earned_cents,toppedup_cents) values('a',10000000,2000),('b',1000000,0)")
 const home=randomUUID(),furn=randomUUID(),kit=randomUUID()
 const furniture=catalog.find((x:any)=>x.category==='furn').sku
 const manifest=[{id:furn,sku:furniture,parent:home},{id:home,sku:'home:duplex',parent:null},{id:kit,sku:'makeup:kit',parent:null}]
 await db.exec('set role service_role')
 assert.equal((await q("select public.resale_stage_account_ready('a') r")).rows[0].r,false)
 await assert.rejects(()=>imp('a',manifest),/permission denied/)
 await assert.rejects(()=>q("insert into public.resale_stage_purchases(receipt,player,sku,paid_cents,paid_earned_cents,paid_toppedup_cents,legacy) values($1,'a','makeup:kit',0,0,0,true)",[randomUUID()]),/migration authority/)
 await db.exec('set role resale_stage_migrator')
 await assert.rejects(()=>imp('a',[{id:randomUUID(),sku:'not-real'}]),/unknown legacy/)
 assert.equal((await imp('a',manifest)).already,false)
 assert.equal((await imp('a',manifest)).already,true)
 await assert.rejects(()=>imp('a',[]),/manifest mismatch/)
 await db.exec('set role service_role')
 assert.equal((await q("select public.resale_stage_account_ready('a') r")).rows[0].r,true)
 const s=await snap('a');assert.equal(s.revision,1);assert.equal(s.earned,10000000);assert.equal(s.toppedUp,2000)
 assert.equal(s.legacy.length,3);assert.equal(s.receipts.length,0)
 const projection=projectResale('a',0,s,s.legacy,catalog)
 assert(projection.makeupOwned);assert.equal(projection.homes.furn.duplex.length,1);assert.equal(projection.refundable.length,0)
 const sell=(id:string,r:number)=>(q('select public.resale_stage_sell($1,$2,$3) r',['a',id,r])).then(x=>x.rows[0].r)
 await assert.rejects(()=>sell(home,1),/no verified owned purchase/)
 await assert.rejects(()=>q('select public.resale_stage_buy($1,$2,$3,$4,$5)',['a','makeup:kit',randomUUID(),null,1]),/ownership limit/)
 const purchased=randomUUID()
 await q('select public.resale_stage_buy($1,$2,$3,$4,$5)',['a',furniture,purchased,home,1])
 const after=await snap('a');assert.equal(after.legacy.length,3);assert.equal(after.receipts.length,1)
 const sale=await sell(purchased,2);assert.equal(sale.returned,Math.floor(catalog.find((x:any)=>x.sku===furniture).price_cents/2))
 assert.equal((await snap('b')).legacy.length,0)
 await db.exec('set role resale_stage_migrator')
 assert.equal((await imp('a',manifest)).already,true)
 console.log('PASS sealed legacy import, restricted roles, no invented refunds, attachment ownership and paid child resale')
}finally{await db.close()}
