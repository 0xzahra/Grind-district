import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {EVENT_WEEK} from '../../src/events.ts'
import {dispatchResale} from './dispatch.ts'
const modulePath=process.env.PGLITE_MODULE;if(!modulePath)throw Error('PGLITE_MODULE required')
const {PGlite}=await import(modulePath);const db=new PGlite()
const q=(s:string,a:unknown[]=[])=>db.query(s,a)
const at=async(p:string,id:string,t:string)=>(await q('select public.resale_stage_register_event_at($1,$2,$3) r',[p,id,t])).rows[0].r
try {
 await db.exec('create role anon;create role authenticated;create role service_role bypassrls')
 for(const f of ['schema.sql','settlement.sql','event-registration.sql'])await db.exec(readFileSync(new URL(f,import.meta.url),'utf8'))
 const rows=(await q('select * from public.resale_stage_event_programme order by weekday')).rows
 assert.equal(rows.length,7)
 for(const row of rows){
  const e=EVENT_WEEK[row.weekday]![0]!
  assert.deepEqual([row.kind,row.title,row.hour,row.reward_cents,row.reputation],[e.kind,e.title,e.hour,e.xp*100,e.rep])
 }
 await q("insert into public.resale_stage_balance(player) values('a'),('b')")
 // Friday 1 January 2027, 16:00 Lagos = 15:00 UTC.
 const id='2027-01-01-Demo day'
 await assert.rejects(()=>at('a',id,'2027-01-01T12:59:59.999Z'),/event closed/)
 const first=await at('a',id,'2027-01-01T13:00:00Z')
 assert.equal(first.already,false);assert.equal(first.earned,3000);assert.equal(first.reputation,2)
 const replay=await at('a',id,'2027-01-02T00:00:00Z')
 assert.equal(replay.already,true);assert.equal(replay.earned,3000)
 assert.equal((await at('b',id,'2027-01-01T16:00:00Z')).earned,3000)
 await assert.rejects(()=>at('b','2027-01-02-Panel','2027-01-02T15:00:00Z'),/invalid event/)
 await assert.rejects(()=>at('b','2027-02-30-AMA','2027-01-02T15:00:00Z'),/invalid event/)
 await db.exec('set role service_role')
 await assert.rejects(()=>at('a',id,'2027-01-01T15:00:00Z'),/permission denied/)
 await assert.rejects(()=>q("insert into public.resale_stage_event_registrations values('a','fake','fake',1,now())"),/permission denied/)
 await db.exec('set role authenticated')
 await assert.rejects(()=>q('select public.resale_stage_register_event($1,$2)',['a',id]),/permission denied/)
 const ctx={player:'a',rpc:async(name:string,args:Record<string,unknown>)=>({name,args}),authorize:async()=>false}
 await assert.rejects(()=>dispatchResale(ctx,{op:'event-join',event:id}),/not_eligible/)
 await assert.rejects(()=>dispatchResale({...ctx,authorize:async()=>true},{op:'event-join',event:id,reward:9999}),/invalid_request/)
 const calls:Array<[string,Record<string,unknown>]>=[]
 await dispatchResale({...ctx,authorize:async(a,r)=>a==='event'&&r===id,rpc:async(name,args)=>{calls.push([name,args]);return {ok:true}}},{op:'event-join',event:id})
 assert.deepEqual(calls[0],['resale_stage_register_event',{p_player:'a',p_id:id}])
 assert.equal(calls[1]![0],'resale_stage_preferences_read')

 console.log('PASS canonical schedule, Lagos boundaries, replay, isolated rewards and permissions')
}finally{await db.close()}
