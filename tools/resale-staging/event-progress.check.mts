import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {RANKS} from '../../src/logic.ts'
import {projectEventProgress} from './event-progress.ts'
import {dispatchResale} from './dispatch.ts'
const modulePath=process.env.PGLITE_MODULE
if(!modulePath)throw Error('PGLITE_MODULE required')
const {PGlite}=await import(modulePath)
const db=new PGlite()
const q=(sql:string,args:unknown[]=[])=>db.query(sql,args)
try{
 await db.exec('create role anon;create role authenticated;create role service_role bypassrls')
 for(const f of ['schema.sql','settlement.sql','event-registration.sql','event-progress.sql'])
  await db.exec(readFileSync(new URL(f,import.meta.url),'utf8'))
 await q("insert into public.resale_stage_balance(player) values('a'),('b')")
 const id='2027-01-01-Demo day'
 await q('select public.resale_stage_register_event_at($1,$2,$3)',['a',id,'2027-01-01T14:00:00Z'])
 await q('select public.resale_stage_register_event_at($1,$2,$3)',['a',id,'2027-01-02T00:00:00Z'])
 const read=async(player:string)=>(await q('select public.resale_stage_event_progress($1) r',[player])).rows[0].r
 const snap=await read('a')
 assert.deepEqual(snap.events,[{id,xp:30,reputation:2}])
 assert.deepEqual((await read('b')).events,[])
 await assert.rejects(()=>read('unknown'),/unknown player/)
 await db.exec('set role authenticated')
 await assert.rejects(()=>read('a'),/permission denied/)
 await db.exec('reset role;set role service_role')
 assert.deepEqual((await read('a')).events,snap.events)
 await db.exec('reset role')
 const calls:Array<[string,Record<string,unknown>]>=[]
 const ctx={player:'a',authorize:async()=>false,rpc:async(name:string,args:Record<string,unknown>)=>{calls.push([name,args]);return snap}}
 assert.deepEqual(await dispatchResale(ctx,{op:'event-progress'}),snap)
 assert.deepEqual(calls,[['resale_stage_event_progress',{p_player:'a'}]])
 await assert.rejects(()=>dispatchResale(ctx,{op:'event-progress',player:'b'}),/invalid_request/)
 const base={player:'a',xp:RANKS[1]!.xp-20,reputation:10,accountedEventIds:[]}
 const projected=projectEventProgress('a',0,base,snap)
 assert.equal(projected.xp,base.xp+30)
 assert.equal(projected.reputation,12)
 assert.equal(projected.rank,RANKS[1]!.id)
 assert.equal(projectEventProgress('a',0,{...base,accountedEventIds:[id]},snap).xp,base.xp)
 assert.throws(()=>projectEventProgress('b',0,base,snap),/authority/)
 assert.throws(()=>projectEventProgress('a',snap.revision+1,base,snap),/authority/)
 assert.throws(()=>projectEventProgress('a',0,base,{...snap,events:[...snap.events,...snap.events]}),/receipt/)
 assert.throws(()=>projectEventProgress('a',0,{...base,reputation:1_000_000},snap),/overflow/)
 console.log('PASS verified event progress, replay, baseline deduplication, rank boundary and role isolation')
}finally{await db.close()}
