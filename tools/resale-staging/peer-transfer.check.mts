import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {randomUUID} from 'node:crypto'
const modulePath=process.env.PGLITE_MODULE;if(!modulePath)throw Error('PGLITE_MODULE required')
const {PGlite}=await import(modulePath);const db=new PGlite(),q=(s:string,a:unknown[]=[])=>db.query(s,a)
try {
 await db.exec('create role anon;create role authenticated;create role service_role bypassrls')
 for(const n of ['schema.sql','snapshot.sql','settlement.sql','peer-transfer.sql'])await db.exec(readFileSync(new URL(n,import.meta.url),'utf8'))
 await q("insert into public.resale_stage_catalog values('boutique:test','boutique',300,1,false)")
 await q("insert into public.resale_stage_balance(player,earned_cents,toppedup_cents) values('a',500,1000),('b',100,0),('c',5000,0)")
 const send=async(p:string,r:string,id:string,amount:number,rev:number)=>(await q('select public.resale_stage_peer_send($1,$2,$3,$4,$5) r',[p,r,id,amount,rev])).rows[0].r
 const snap=async(p:string)=>(await q('select public.resale_stage_snapshot($1) r',[p])).rows[0].r
 const id=randomUUID();for(const role of ['anon','authenticated']){await db.exec('set role '+role);await assert.rejects(()=>send('a','b',id,750,0),/permission denied/)}
 await db.exec('set role service_role')
 const first=await send('a','b',id,750,0);assert.equal(first.fee,15);assert.equal(first.net,735);assert.equal(first.earned,0);assert.equal(first.toppedUp,750);assert.equal(first.revision,1)
 const recipient=await snap('b');assert.equal(recipient.earned,590);assert.equal(recipient.toppedUp,245);assert.equal(recipient.revision,1)
 const repeated=await Promise.all([send('a','b',id,750,0),send('a','b',id,750,0)]);assert(repeated.every(r=>r.already&&r.revision===1))
 await assert.rejects(()=>send('a','c',id,750,0),/transfer mismatch/);await assert.rejects(()=>send('c','b',id,750,0),/transfer mismatch/)
 await assert.rejects(()=>send('a','b',randomUUID(),100,0),/stale revision/);await assert.rejects(()=>send('a','b',randomUUID(),751,1),/insufficient/)
 const purchase=randomUUID();await q('select public.resale_stage_buy($1,$2,$3,$4,$5)',['b','boutique:test',purchase,null,1]);await q('select public.resale_stage_sell($1,$2,$3)',['b',purchase,2]);
 assert.equal((await snap('b')).earned,440);assert.equal((await snap('b')).toppedUp,245);assert.equal((await snap('b')).revision,3)
 await assert.rejects(()=>send('b','a',randomUUID(),100,1),/stale revision/)
 // Fixed ordering and the shared version prevent races with a recipient spending against an old snapshot.
 const next=await send('b','a',randomUUID(),201,3);assert.equal(next.fee,4);assert.equal(next.net,197);assert.equal((await snap('a')).earned,197);assert.equal((await snap('a')).toppedUp,750)
 const fees=(await q('select sum(earned_fee)::int e,sum(toppedup_fee)::int t from public.resale_stage_peer_transfers')).rows[0];assert.deepEqual(fees,{e:14,t:5})
 const a=await snap('a'),b=await snap('b');assert.equal(a.earned+b.earned+fees.e+150,600);assert.equal(a.toppedUp+b.toppedUp+fees.t,1000)
 for(let i=0;i<30;i++)await send('c','a',randomUUID(),100,i)
 await assert.rejects(()=>send('c','a',randomUUID(),100,30),/rate limit/)
 assert.equal((await snap('c')).earned,2000)
 console.log('PASS peer send: role isolation, source conservation incl 2% fee, shared revisions, idempotent replay, recipient purchase/resale, stale/forged/insufficient rejection, rate limit')
}finally{await db.close()}
