import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {randomUUID} from 'node:crypto'
const modulePath=process.env.PGLITE_MODULE;if(!modulePath)throw Error('PGLITE_MODULE required')
const {PGlite}=await import(modulePath);const db=new PGlite()
const q=(s:string,a:unknown[]=[])=>db.query(s,a)
const call=async(fn:string,args:unknown[])=> (await q('select public.'+fn+'('+args.map((_,i)=>'$'+(i+1)).join(',')+') r',args)).rows[0].r
const read=(u='a')=>call('resale_stage_preferences_read',[u])
const write=(b:number,p:number,v:unknown,u='a')=>call('resale_stage_preferences_write',[u,b,p,JSON.stringify(v)])
try {
 await db.exec('create role anon;create role authenticated;create role service_role bypassrls')
 for(const f of ['schema.sql','snapshot.sql','preferences.sql'])await db.exec(readFileSync(new URL(f,import.meta.url),'utf8'))
 await q("insert into public.resale_stage_balance(player,earned_cents,toppedup_cents) values('a',100000,20000),('b',1000,0)")
 await q("insert into public.resale_stage_catalog values('makeup:kit','makeup',1000,1,false)")
 for(const role of ['anon','authenticated']){
  await db.exec('set role '+role)
  await assert.rejects(()=>read(),/permission denied/)
  await assert.rejects(()=>write(0,0,{}),/permission denied/)
 }
 await db.exec('set role service_role')
 assert.equal((await read()).preferenceRevision,0)
 const first=await write(0,0,{graphics:'high',volume:50,hints:true})
 assert.equal(first.preferenceRevision,1);assert.equal(first.authority.earned,100000)
 await assert.rejects(()=>write(0,0,{graphics:'low'}),/stale preference/)
 for(const bad of [{ledger:999999},{ownedVehicles:['x']},{extras:{homes:{}}},{skills:{passed:true}},{graphics:'ultra'},{volume:101},{volume:0.5},{volume:'1'},{hints:null},null,[]]){
  await assert.rejects(()=>write(0,1,bad),/protected|invalid/)
 }
 const id=randomUUID()
 await call('resale_stage_buy',['a','makeup:kit',id,null,0])
 await assert.rejects(()=>write(0,1,{graphics:'low'}),/stale balance/)
 const second=await write(1,1,{graphics:'medium',reduceMotion:true})
 assert.equal(second.authority.receipts.length,1);assert.equal(second.preferenceRevision,2)
 await call('resale_stage_sell',['a',id,1])
 await assert.rejects(()=>write(1,2,{graphics:'low'}),/stale balance/)
 const last=await write(2,2,{graphics:'low'})
 assert.equal(last.authority.receipts[0].sold,true);assert.equal(last.authority.earned,99500)
 assert.equal((await read('b')).preferenceRevision,0)
 await assert.rejects(()=>read('missing'),/unknown player/)
 console.log('PASS preference schema, role restrictions, stale device rejection, purchase and sale authority isolation')
}finally{await db.close()}
