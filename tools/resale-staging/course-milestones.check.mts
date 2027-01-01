import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {courseById} from '../../src/courses.ts'
const modulePath=process.env.PGLITE_MODULE;if(!modulePath)throw Error('PGLITE_MODULE required')
const {PGlite}=await import(modulePath);const db=new PGlite()
const q=(s:string,a:unknown[]=[])=>db.query(s,a)
const step=async(player:string,id:string,i:number,correct:boolean,total:number)=>
 (await q('select public.resale_stage_course_step_with_milestones($1,$2,$3,$4,$5) r',[player,id,total,i,correct])).rows[0].r
try {
 await db.exec('create role anon;create role authenticated;create role service_role bypassrls;create role resale_stage_grader')
 for(const f of ['schema.sql','settlement.sql','course-rewards.sql','course-step.sql','course-milestones.sql'])
  await db.exec(readFileSync(new URL(f,import.meta.url),'utf8'))
 await q("insert into public.resale_stage_balance(player) values('a'),('b')")
 await db.exec('set role authenticated')
 await assert.rejects(()=>step('a','internet',0,true,1),/permission denied/)
 await db.exec('set role service_role')
 let courseBonuses=0
 for(const id of ['internet','money','webEras']) {
  const c=courseById(id as never);assert.ok(c,id)
  let last:any
  for(let i=0;i<c.questions.length;i++)last=await step('a',id,i,true,c.questions.length)
  assert.equal(last.complete,true)
  courseBonuses+=1500
  if(id==='internet')assert.equal(last.milestones.stipend.already,false)
  if(id==='money')assert.equal(last.milestones.world1,null)
  if(id==='webEras')assert.equal(last.milestones.world1.already,false)
 }
 const earned=async(p:string)=>Number((await q('select earned_cents from public.resale_stage_balance where player=$1',[p])).rows[0].earned_cents)
 assert.equal(await earned('a'),courseBonuses+2500+5000)
 const again=(await q("select public.resale_stage_course_milestones('a') r")).rows[0].r
 assert.equal(again.stipend.already,true);assert.equal(again.world1.already,true)
 assert.equal(await earned('a'),courseBonuses+7500)
 const other=(await q("select public.resale_stage_course_milestones('b') r")).rows[0].r
 assert.equal(other.stipend,null);assert.equal(other.world1,null);assert.equal(await earned('b'),0)
 const spot=courseById('spot' as never)!;assert.ok(spot)
 for(let i=0;i<spot.questions.length;i++)await step('b','spot',i,true,spot.questions.length)
 assert.equal(await earned('b'),4000)
 console.log('PASS verified course milestones: stipend, world completion, replay, account isolation and permissions')
} finally {await db.close()}
