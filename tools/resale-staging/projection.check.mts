import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {randomUUID} from 'node:crypto'
import {projectResale,type Snapshot,type Receipt} from './projection.ts'
const catalog=JSON.parse(readFileSync(new URL('./catalog.json',import.meta.url),'utf8'))
const modulePath=process.env.PGLITE_MODULE;if(!modulePath)throw Error('PGLITE_MODULE required')
const {PGlite}=await import(modulePath);const db=new PGlite(),q=(s:string,a:unknown[]=[])=>db.query(s,a)
try{
 await db.exec('create role anon;create role authenticated;create role service_role bypassrls')
 for(const name of ['schema.sql','snapshot.sql'])await db.exec(readFileSync(new URL(name,import.meta.url),'utf8'))
 for(const c of catalog)await q('insert into public.resale_stage_catalog values($1,$2,$3,$4,$5)',[c.sku,c.category,c.price_cents,c.limit,c.attached])
 await q("insert into public.resale_stage_balance(player,earned_cents,toppedup_cents) values('a',1000000000,500),('b',1000000000,0)")
 for(const role of ['anon','authenticated']){await db.exec('set role '+role);await assert.rejects(()=>q("select public.resale_stage_snapshot('a')"),/permission denied/)}
 await db.exec('set role service_role')
 const snap=async(u='a')=>(await q('select public.resale_stage_snapshot($1) result',[u])).rows[0].result as Snapshot
 const buy=async(sku:string,parent:string|null=null)=>{const i=randomUUID();await q('select public.resale_stage_buy($1,$2,$3,$4,$5)',['a',sku,i,parent,(await snap()).revision]);return i}
 const sell=async(i:string)=>q('select public.resale_stage_sell($1,$2,$3)',['a',i,(await snap()).revision])
 const home=await buy('home:duplex'), a=await buy('furn:f-beanbag',home), b=await buy('furn:f-beanbag',home),c=await buy('furn:f-beanbag',home)
 const droneSku=catalog.find((v:any)=>v.category==='drone').sku,drone=await buy(droneSku)
 const look=await buy('boutique:watch-gold'),floorSku=catalog.find((v:any)=>v.category==='floor').sku,floor=await buy(floorSku)
 const cosmetic={drone:droneSku.split(':')[1],wardrobe:{acc:['watch-gold']},home:{duplex:{floor:floorSku.split(':')[1]}},placements:{[a]:{x:1,z:2,r:3},[b]:{x:4,z:5,r:6},[c]:{x:7,z:8,r:9}}}
 const legacy=[{id:'legacy:kit',sku:'makeup:kit',parent:null}]
 const first=await snap(),p=projectResale('a',0,first,legacy,catalog,cosmetic);assert.equal(p.homes.furn.duplex.length,3);assert(p.makeupOwned);assert(!p.refundable.some(x=>x.id==='legacy:kit'))
 await sell(b);await sell(drone);await sell(look);await sell(floor)
 const latest=await snap();const second=projectResale('a',first.revision,latest,legacy,catalog,cosmetic)
 assert.deepEqual(second.homes.furn.duplex,['f-beanbag','f-beanbag']);assert.equal(second.placementKeys[c].key,'f-beanbag-1');assert.deepEqual(second.homes.layout.duplex['f-beanbag-1'],[7,8,9]);assert.equal(second.drone,'none');assert.equal(second.homes.floor.duplex,'oak');assert.equal(second.wardrobe.worn.acc.length,0);assert(second.makeupOwned)
 assert.throws(()=>projectResale('a',latest.revision,first,legacy,catalog,cosmetic),/stale snapshot/);assert.throws(()=>projectResale('b',0,latest,legacy,catalog,cosmetic),/wrong account/)
 assert.equal((await snap('b')).receipts.length,0);assert(!second.refundable.some(x=>x.id===b));assert.equal(second.ledger,(latest.earned+latest.toppedUp)/100)
 console.log('PASS actual snapshot, permanent sold receipt, old-device stale rejection, legacy ownership, dynamic inventory and stable purchased furniture positions')
}finally{await db.close()}
