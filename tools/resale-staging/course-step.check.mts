import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const path=process.env.PGLITE_MODULE;if(!path)throw Error('PGLITE_MODULE required')
const {PGlite}=await import(path);const db=new PGlite()
const q=(s:string,a:unknown[]=[])=>db.query(s,a)
const step=async(p:string,c:string,n:number,i:number,ok:boolean)=>(await q('select public.resale_stage_course_step($1,$2,$3,$4,$5) r',[p,c,n,i,ok])).rows[0].r
try{
 await db.exec('create role anon;create role authenticated;create role service_role bypassrls;create role resale_stage_grader')
 for(const f of ['schema.sql','settlement.sql','course-rewards.sql','course-step.sql'])await db.exec(readFileSync(new URL(f,import.meta.url),'utf8'))
 await q("insert into public.resale_stage_balance(player,earned_cents,toppedup_cents) values('a',1000,500),('b',1000,0)")
 await db.exec('set role authenticated');await assert.rejects(()=>step('a','internet',3,0,true),/permission denied/)
 await db.exec('set role service_role')
 assert.equal((await step('a','internet',3,0,false)).complete,false)
 assert.equal((await step('a','internet',3,0,true)).solved,1)
 assert.equal((await step('a','internet',3,0,false)).solved,1)
 await assert.rejects(()=>step('a','internet',4,1,true),/version changed/)
 await assert.rejects(()=>step('a','internet',3,3,true),/invalid step/)
 await step('a','internet',3,1,true)
 const final=await step('a','internet',3,2,true)
 assert.equal(final.settlement.earned,2000);assert.equal(final.settlement.toppedUp,500)
 assert.equal((await step('a','internet',3,2,true)).settlement.already,true)
 assert.equal((await step('b','internet',3,2,true)).complete,false)
 await step('b','marketing',7,0,false)
 for(let i=0;i<7;i++){const r=await step('b','marketing',7,i,true);if(i===6)assert.equal(r.settlement.earned,2286)}
 await assert.rejects(()=>q('insert into public.resale_stage_course_steps values($1,$2,$3,$4,$5)',['a','internet',9,false,true]),/permission denied/)
 console.log('PASS persistent first-miss tracking, exact reward, isolation, replay, bounds and permissions')
}finally{await db.close()}
