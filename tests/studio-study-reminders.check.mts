import assert from 'node:assert/strict'
import {studyReminder} from '../api/_notify.ts'
import {lessonRoutes} from '../src/lessonLinks.ts'
import {filmFor} from '../src/studio.ts'
const user='sample_player',passed=['internet','money'],day=21000
const learn=new Set<string>(),practice=new Set<string>()
for(let d=day;d<day+12;d++){
 const am=studyReminder(user,passed,d,0,true,'am'),pm=studyReminder(user,passed,d,0,true,'pm')
 assert.equal(am.mode,'practice');assert.equal(pm.mode,'learn')
 assert.notEqual(am.title,pm.title)
 assert.deepEqual(am,studyReminder(user,passed,d,0,true,'am'))
 for(const x of [am,pm]){
   assert.ok(x.title.length<=70&&x.body.length<=120&&x.cta.length<=24)
   assert.ok(Object.hasOwn(lessonRoutes,x.course))
   assert.ok(x.course==='marketing'||filmFor(x.course),x.course)
   const u=new URL(x.path,'https://www.grinddistrict.app')
   assert.equal(u.origin,'https://www.grinddistrict.app')
   assert.equal(u.searchParams.get(x.mode==='practice'?'practice':'lesson'),x.course)
   assert.equal(u.searchParams.get('src'),'reminder')
 }
 learn.add(pm.title);practice.add(am.title)
 assert.ok(!passed.includes(pm.course))
}
assert.equal(learn.size,12);assert.equal(practice.size,12)
for(let n=0;n<4;n++){
 const x=studyReminder(user,[],day,n,false,'pm')
 assert.equal(x.mode,n%2===1?'practice':'learn')
 assert.notEqual(x.title,'Can you spot a rug pull?')
}
console.log('PASS varied daily Learn/Playground reminders, real lesson links, stable retries, novice route and length constraints; no sends')
