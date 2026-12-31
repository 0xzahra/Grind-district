import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const path=process.env.PGLITE_MODULE;if(!path)throw Error('PGLITE_MODULE required')
const {PGlite}=await import(path);const db=new PGlite()
const q=(s:string,a:unknown[]=[])=>db.query(s,a)
const claim=async(p:string,c:string,r:number)=>(await q('select public.resale_stage_claim_course($1,$2,$3) r',[p,c,r])).rows[0].r
try {
 await db.exec('create role anon;create role authenticated;create role service_role bypassrls;create role resale_stage_grader')
 for(const f of ['schema.sql','settlement.sql','course-rewards.sql'])await db.exec(readFileSync(new URL(f,import.meta.url),'utf8'))
 await q("insert into public.resale_stage_balance(player,earned_cents,toppedup_cents) values('a',1000,500),('b',1000,0)")
 await db.exec('set role resale_stage_grader')
 await q("insert into public.resale_stage_course_grades values('a','internet',true,900),('a','money',false,1500),('b','spot',true,0)")
 await assert.rejects(()=>q("update public.resale_stage_course_grades set bonus_cents=1500"),/permission denied/)
 await db.exec('set role authenticated')
 await assert.rejects(()=>claim('a','internet',0),/permission denied/)
 await assert.rejects(()=>q("insert into public.resale_stage_course_grades values('b','internet',true,1500)"),/permission denied/)
 await db.exec('set role service_role')
 await assert.rejects(()=>q("insert into public.resale_stage_course_grades values('b','internet',true,1500)"),/permission denied/)
 await assert.rejects(()=>q("insert into public.resale_stage_event_proofs(event_id,player,kind,amount_cents) values('fake','a','course',1500)"),/permission denied/)
 await assert.rejects(()=>claim('a','money',0),/no verified pass/)
 await assert.rejects(()=>claim('b','internet',0),/no verified pass/)
 await assert.rejects(()=>claim('a','internet',7),/stale revision/)
 const first=await claim('a','internet',0);assert.equal(first.earned,1900);assert.equal(first.toppedUp,500);assert.equal(first.already,false)
 const retry=await claim('a','internet',0);assert.equal(retry.already,true);assert.equal(retry.earned,1900)
 assert.equal((await claim('b','spot',0)).noReward,true)
 console.log('PASS server-graded course rewards, restricted proof creation, bounded bonus, ownership, replay and stale rollback')
}finally{await db.close()}
