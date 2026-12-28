import assert from 'node:assert/strict'
import { realityCases, createRealityProgress } from '../src/careerRealityData.ts'
import { playgroundSpaces } from '../src/playgroundCatalogue.ts'
import { standalonePracticeProps } from '../src/standalonePracticeModel.ts'
assert.equal(realityCases.length,4)
const p=createRealityProgress()
assert.equal(p.select('missing'),false)
assert.equal(p.next(),false)
for(const c of realityCases){
 assert.equal(p.select(c.id),true)
 assert.equal(c.decisions.length,3)
 for(const d of c.decisions){
  assert.equal(d.choices.filter(o=>o.correct).length,1)
  assert.equal(p.answer(d.choices.findIndex(o=>!o.correct))?.correct,false)
  assert.equal(p.next(),false)
  assert.equal(p.answer(d.choices.findIndex(o=>o.correct))?.correct,true)
  assert.equal(p.answer(0),null)
  assert.equal(p.next(),true)
 }
 assert.equal(p.finished,true)
 assert.equal(p.next(),false)
}
assert.equal(p.completed.length,4)
assert.equal(p.select(realityCases[0]!.id),true)
assert.equal(p.completed.length,4)
assert.ok(playgroundSpaces.some(s=>s.id==='careerReality'))
assert.deepEqual(standalonePracticeProps('careerReality'),{lab:'careerReality',course:'corporateRecords'})
console.log('PASS 4 cases, 12 evidence decisions, retry and no premature completion')
