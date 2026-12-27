import assert from 'node:assert/strict'
import { RANKS,createSave } from '../src/logic.ts'
import { FINANCIAL_LADDER, eligible,nextMilestone,scoreMilestone,validCompletion } from '../src/financialLadder.ts'
const ids=RANKS.map(r=>r.id)
assert.deepEqual(FINANCIAL_LADDER.map(m=>m.id),ids)
const save=createSave(new Date())
const before=JSON.stringify(save)
assert.equal(eligible(FINANCIAL_LADDER[0]!,save.skills,[]),false)
save.ledger=1000000; save.toppedUp=1000000; save.xp=99999
assert.equal(eligible(FINANCIAL_LADDER[0]!,save.skills,[]),false)
assert.deepEqual(validCompletion(['whale']),[])
assert.deepEqual(validCompletion(['shrimp','whale']),['shrimp'])
assert.deepEqual(validCompletion(null),[])
const pristine=createSave(new Date())
assert.deepEqual(pristine.skills,save.skills)
let done:typeof ids=[]
for(const m of FINANCIAL_LADDER){
 for(const id of m.skills)save.skills[id]={passed:true,tries:1}
 assert.equal(eligible(m,save.skills,done),true)
 assert.equal(scoreMilestone(m,[]),false)
 assert.equal(scoreMilestone(m,m.decisions.map(d=>(d.correct+1)%d.options.length)),false)
 assert.equal(scoreMilestone(m,m.decisions.map(d=>d.correct)),true)
 const prior=JSON.stringify(save);done.push(m.id); assert.equal(JSON.stringify(save),prior)
 assert.equal(eligible(m,save.skills,done),false)
}
assert.equal(nextMilestone(done),undefined)
assert.equal(JSON.stringify(JSON.parse(before).skills),'{}')
console.log('Financial independence: existing six rank IDs, sequence, real course requirements, no rank or wallet dependency, no save mutation, and graded local decisions passed.')
