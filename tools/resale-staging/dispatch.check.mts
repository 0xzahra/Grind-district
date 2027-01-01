import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {randomUUID} from 'node:crypto'
import {dispatchResale,RequestError,type Rpc} from './dispatch.ts'
import {courseById} from '../../src/courses.ts'
const modulePath=process.env.PGLITE_MODULE;if(!modulePath)throw Error('PGLITE_MODULE required')
const {PGlite}=await import(modulePath);const db=new PGlite()
const q=(s:string,a:unknown[]=[])=>db.query(s,a)
const allowed=new Set(['resale_stage_preferences_read','resale_stage_preferences_write','resale_stage_buy','resale_stage_sell','resale_stage_buy_bundle','resale_stage_course_step_with_milestones','resale_stage_checkpoint_read','resale_stage_checkpoint_write'])
const rpc:Rpc=async(name,args)=>{
 if(!allowed.has(name))throw Error('unexpected RPC')
 const keys=Object.keys(args)
 if(keys.some(k=>!/^p_[a-z_]+$/.test(k)))throw Error('unexpected argument')
 const values=keys.map(k=>['p_prefs','p_checkpoint'].includes(k)?JSON.stringify(args[k]):args[k])
 return (await q('select public.'+name+'('+keys.map((k,i)=>k+' => $'+(i+1)).join(',')+') result',values)).rows[0].result
}
const ctx={player:'a',rpc,authorize:async()=>true}
const run=(v:unknown)=>dispatchResale(ctx,v)
try{
 await db.exec('create role anon;create role authenticated;create role service_role bypassrls;create role resale_stage_grader')
 for(const f of ['schema.sql','snapshot.sql','settlement.sql','course-rewards.sql','course-step.sql','course-milestones.sql','preferences.sql','bundle-schema.sql','checkpoint.sql'])await db.exec(readFileSync(new URL(f,import.meta.url),'utf8'))
 const catalog=JSON.parse(readFileSync(new URL('catalog.json',import.meta.url),'utf8'))
 for(const c of catalog)await q('insert into public.resale_stage_catalog values($1,$2,$3,$4,$5)',[c.sku,c.category,c.price_cents,c.limit,c.attached])
 await q("insert into public.resale_stage_balance(player,earned_cents,toppedup_cents) values('a',10000000,50000),('b',1000000,0)")
 const boutique=catalog.filter((x:any)=>x.category==='boutique')
 const offer='2026-12-30:look-gala+jewel-gold'
 await q("insert into public.resale_stage_bundle_offers(offer,look_sku,jewel_sku,look_list,jewel_list,expires) values($1,$2,$3,$4,$5,now()+interval '1 hour')",[offer,boutique[0].sku,boutique[1].sku,boutique[0].price_cents,boutique[1].price_cents])
 await db.exec('set role service_role')
 const initial:any=await run({op:'read'});assert.equal(initial.authority.player,'a')
 await assert.rejects(()=>run({op:'read',player:'b'}),/invalid_request/)
 await assert.rejects(()=>run({op:'buy',sku:'makeup:kit',receipt:randomUUID(),revision:0,price:1}),/invalid_request/)
 await assert.rejects(()=>dispatchResale({...ctx,authorize:async()=>false},{op:'buy',sku:'makeup:kit',receipt:randomUUID(),revision:0}),/not_eligible/)
 const receipt=randomUUID()
 const bought:any=await run({op:'buy',sku:'makeup:kit',receipt,revision:0});assert.equal(bought.snapshot.authority.revision,1)
 const sold:any=await run({op:'sell',receipt,revision:1});assert.equal(sold.snapshot.authority.receipts[0].sold,true)
 const other={...ctx,player:'b'}
 await assert.rejects(()=>dispatchResale(other,{op:'sell',receipt,revision:0}),/no verified owned purchase/)
 await assert.rejects(()=>run({op:'preferences',balanceRevision:0,preferenceRevision:0,preferences:{graphics:'high'}}),/stale balance/)
 const prefs:any=await run({op:'preferences',balanceRevision:2,preferenceRevision:0,preferences:{graphics:'high'}});assert.equal(prefs.snapshot.preferenceRevision,1)
 const checkpoint:any=await run({op:'checkpoint-read'});assert.equal(checkpoint.balanceRevision,2)
 const savedPoint={posX:12,posZ:-8,seenIntro:true}
 const written:any=await run({op:'checkpoint-write',balanceRevision:2,checkpointRevision:0,checkpoint:savedPoint})
 assert.equal(written.checkpointRevision,1);assert.deepEqual(written.checkpoint,savedPoint)
 await assert.rejects(()=>run({op:'checkpoint-write',balanceRevision:2,checkpointRevision:0,checkpoint:savedPoint}),/stale checkpoint/)
 await assert.rejects(()=>run({op:'checkpoint-read',player:'b'}),/invalid_request/)
 await assert.rejects(()=>run({op:'checkpoint-write',balanceRevision:2,checkpointRevision:1,checkpoint:{...savedPoint,ledger:100}}),/protected/)
 const c=courseById('internet' as never)!;assert(c)
 await assert.rejects(()=>dispatchResale({...ctx,authorize:async()=>false},{op:'course-step',course:c.id,question:0,choice:c.questions[0]!.answer}),/not_eligible/)
 for(const [i,question] of c.questions.entries()){
  const result:any=await run({op:'course-step',course:c.id,question:i,choice:question.answer})
  assert.equal(result.result.correct,true)
  if(i===c.questions.length-1)assert.equal(result.result.complete,true)
 }
 await assert.rejects(()=>run({op:'course-step',course:'not-real',question:0,choice:0}),/invalid_request/)
 await assert.rejects(()=>run({op:'course-step',course:c.id,question:0,choice:0,correct:true}),/invalid_request/)
 const beforeBundle:any=await run({op:'read'})
 const bundle={op:'bundle',offer,request:randomUUID(),look:randomUUID(),jewel:randomUUID(),revision:beforeBundle.authority.revision}
 const purchased:any=await run(bundle);assert.equal(purchased.result.already,false)
 const replay:any=await run(bundle);assert.equal(replay.result.already,true)
 assert.equal((await q("select earned_cents from public.resale_stage_balance where player='b'")).rows[0].earned_cents,1000000)
 console.log('PASS authenticated dispatch contract, real course bank, buy/sell, permissions, stale writes and account isolation')
}finally{await db.close()}
