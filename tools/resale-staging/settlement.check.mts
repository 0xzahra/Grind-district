import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {randomUUID} from 'node:crypto'
const modulePath=process.env.PGLITE_MODULE;if(!modulePath)throw Error('PGLITE_MODULE required')
const {PGlite}=await import(modulePath);const db=new PGlite(),q=(s:string,a:unknown[]=[])=>db.query(s,a)
try{
 await db.exec('create role anon;create role authenticated;create role service_role bypassrls')
 for(const n of ['schema.sql','snapshot.sql','settlement.sql'])await db.exec(readFileSync(new URL(n,import.meta.url),'utf8'))
 await q("insert into public.resale_stage_catalog values('boutique:test','boutique',600,1,false)")
 await q("insert into public.resale_stage_balance(player,earned_cents,toppedup_cents) values('a',200,700),('b',100,0)")
 await q("insert into public.resale_stage_event_proofs(event_id,player,kind,amount_cents) values('pass:1','a','course',300),('provider:1','a','topup',500),('service:1','a','service',400),('tax:1','a','tax',5000),('grant:b','b','grant',50)")
 for(const role of ['anon','authenticated']){await db.exec('set role '+role);await assert.rejects(()=>q("select public.resale_stage_settle_event('a','pass:1',0)"),/permission denied/)}
 await db.exec('set role service_role')
 await assert.rejects(()=>q("insert into public.resale_stage_event_proofs(event_id,player,kind,amount_cents) values('fake','a','topup',999)"),/permission denied/)
 const settle=async(id:string,rev:number,player='a')=>(await q('select public.resale_stage_settle_event($1,$2,$3) r',[player,id,rev])).rows[0].r
 const snap=async(p='a')=>(await q('select public.resale_stage_snapshot($1) r',[p])).rows[0].r
 await assert.rejects(()=>settle('fake',0),/no verified event/);await assert.rejects(()=>settle('grant:b',0),/no verified event/)
 const pass=await settle('pass:1',0);assert.equal(pass.earned,500);assert.equal(pass.toppedUp,700)
 const p=await settle('provider:1',1);assert.equal(p.earned,500);assert.equal(p.toppedUp,1200)
 const repeats=await Promise.all([settle('provider:1',1),settle('provider:1',1)]);assert(repeats.every(r=>r.already&&r.toppedUp===1200))
 await assert.rejects(()=>settle('service:1',0),/stale revision/)
 const c=await settle('service:1',2);assert.equal(c.earned,100);assert.equal(c.toppedUp,1200)
 const id=randomUUID();await q('select public.resale_stage_buy($1,$2,$3,$4,$5)',['a','boutique:test',id,null,3])
 const owned=await snap();assert.equal(owned.earned,0);assert.equal(owned.toppedUp,700)
 await assert.rejects(()=>settle('tax:1',4),/insufficient/)
 await q('select public.resale_stage_sell($1,$2,$3)',['a',id,4]);const sold=await snap();assert.equal(sold.earned,50);assert.equal(sold.toppedUp,950);assert.equal(sold.revision,5)
 assert.equal((await settle('pass:1',0)).earned,50);assert.equal((await snap('b')).earned,100)
 console.log('PASS one shared revision: verified lesson grant, topup, service spend, bought asset, 50% resale, no duplicate credit, no wrong-owner event or forged browser proof')
}finally{await db.close()}
