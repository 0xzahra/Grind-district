import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const modulePath=process.env.PGLITE_MODULE;if(!modulePath)throw Error('PGLITE_MODULE required')
const {PGlite}=await import(modulePath);const db=new PGlite()
const q=(s:string,a:unknown[]=[])=>db.query(s,a)
const call=async(fn:string,args:unknown[])=> (await q('select public.'+fn+'('+args.map((_,i)=>'$'+(i+1)).join(',')+') r',args)).rows[0].r
const read=(p='a')=>call('resale_stage_checkpoint_read',[p])
const write=(b:number,c:number,v:unknown,p='a')=>call('resale_stage_checkpoint_write',[p,b,c,JSON.stringify(v)])
try{
 await db.exec('create role anon;create role authenticated;create role service_role bypassrls')
 for(const f of ['schema.sql','checkpoint.sql'])await db.exec(readFileSync(new URL(f,import.meta.url),'utf8'))
 await q("insert into public.resale_stage_balance(player,earned_cents,toppedup_cents) values('a',100000,20000),('b',1000,0)")
 for(const role of ['anon','authenticated']){
  await db.exec('set role '+role)
  await assert.rejects(()=>read(),/permission denied/)
  await assert.rejects(()=>write(0,0,{posX:0,posZ:0,seenIntro:true}),/permission denied/)
 }
 await db.exec('set role service_role')
 assert.deepEqual(await read(),{balanceRevision:0,checkpointRevision:0,checkpoint:{}})
 const point={posX:12.25,posZ:-42,seenIntro:true}
 assert.equal((await write(0,0,point)).checkpointRevision,1)
 await assert.rejects(()=>write(0,0,point),/stale checkpoint/)
 for(const bad of [null,[],{}, {...point,ledger:999}, {...point,extras:{}},{...point,posX:'1'}, {...point,posZ:10001},{...point,seenIntro:1}]){
  await assert.rejects(()=>write(0,1,bad),/protected|invalid/)
 }
 await q("update public.resale_stage_balance set revision=1 where player='a'")
 await assert.rejects(()=>write(0,1,point),/stale balance/)
 assert.deepEqual((await read()).checkpoint,point)
 assert.equal((await read('b')).checkpointRevision,0)
 await assert.rejects(()=>read('missing'),/unknown player/)
 console.log('PASS isolated checkpoint permissions, validation, concurrent revisions and account isolation')
}finally{await db.close()}
