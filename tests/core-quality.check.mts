import { clampRoomCameraEye } from '../src/roomCameraBounds.ts'
import assert from 'node:assert/strict'
import { dailyCareerAdvance } from '../src/careerPracticeProgress.ts'
import { sectionCredential, topicCredentialNote } from '../src/campusSections.ts'
import { readPracticeEvidence,savePracticeEvidence,deletePracticeEvidence } from '../src/portfolioEvidence.ts'
let count=0,last:string|undefined
for(let n=1;n<=10;n++){
 const today='2026-12-'+String(n).padStart(2,'0')
 assert.equal(dailyCareerAdvance(count,last,today,false),null)
 const next=dailyCareerAdvance(count,last,today,true)!
 count=next.count;last=next.day
 assert.equal(count,n)
 assert.equal(dailyCareerAdvance(count,last,today,true),null)
}
assert.equal(sectionCredential('section-career-web3')!.required.length,9)
assert.match(topicCredentialNote(5,{}),/0\/9/)
assert.equal(sectionCredential('section-7')!.required.length,5)
assert.match(topicCredentialNote(7,{}),/0\/5/)
const storage=new Map<string,string>()
Object.assign(globalThis,{localStorage:{getItem:(k:string)=>storage.get(k)??null,setItem:(k:string,v:string)=>storage.set(k,v),removeItem:(k:string)=>storage.delete(k)}})
const sample={id:'drill-1',title:'A',at:'2026-12-23T12:00:00Z',rubric:'Practice score 8/10',work:'Actual typed reasoning',source:'local-practice-v1' as const}
assert.equal(savePracticeEvidence('account-a',sample),true)
assert.deepEqual(readPracticeEvidence('account-a'),[sample])
assert.deepEqual(readPracticeEvidence('account-b'),[])
assert.equal(savePracticeEvidence('account-a',{...sample,rubric:'Updated'}),true)
assert.equal(readPracticeEvidence('account-a').length,1)
assert.equal(deletePracticeEvidence('account-a'),true)
assert.deepEqual(readPracticeEvidence('account-a'),[])
console.log('PASS ten distinct career days, replays and failures rejected; certificate requirements; private portfolio account isolation and deletion')

const clamped=clampRoomCameraEye({x:437,z:60},{x:460,z:60,hw:19.5,hd:14.5});assert.ok(clamped.x>440 && clamped.x<442);assert.equal(clamped.z,60)
assert.deepEqual(clampRoomCameraEye({x:460,z:60},{x:460,z:60,hw:19.5,hd:14.5}),{x:460,z:60})
console.log('PASS camera stays within outer-room walls while centred camera stays unchanged')
import { ASSIGNMENTS, assignmentFor,scoreAssignment,scheduleReview } from '../src/careerAssignments.ts'
for(const track of ['investing','jobs']){
 assert.equal(ASSIGNMENTS[track]!.length,3)
 assert.notEqual(assignmentFor(track,0)!.id,assignmentFor(track,2)!.id)
 for(const a of ASSIGNMENTS[track]!){assert.equal(scoreAssignment(a,a.questions.map(q=>q.correct)).passed,true);assert.equal(scoreAssignment(a,[]).passed,false);assert.equal(scoreAssignment(a,a.questions.map(q=>(q.correct+1)%q.choices.length)).passed,false)}
}
const first=scheduleReview(undefined,true,'2026-12-23');assert.deepEqual(first,{attempts:1,due:'2026-12-24'})
assert.deepEqual(scheduleReview(first,true,'2026-12-24'),{attempts:2,due:'2026-12-27'})
assert.deepEqual(scheduleReview(first,false,'2026-12-24'),{attempts:0,due:'2026-12-25'})
console.log('PASS six independent career cases, answer grading, seven-day review progression and failed-review reset')
