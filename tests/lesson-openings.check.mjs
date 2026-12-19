import assert from 'node:assert/strict'
import {PATH_LESSONS, WORLD_ORDER} from '../src/worlds.ts'
import {filmFor} from '../src/studio.ts'
import {lessonOpenings} from '../src/lessonOpenings.ts'

const keys=Object.keys(lessonOpenings)
assert.equal(keys.length,49)
assert.deepEqual([...keys].sort(),[...PATH_LESSONS].sort())
assert.deepEqual([...keys].sort(),[...WORLD_ORDER].sort())
assert.equal(new Set(Object.values(lessonOpenings).map(x=>x.decision)).size,49)
const scenes=new Set()
for(const [id,opening] of Object.entries(lessonOpenings)){
 const f=filmFor(id)
 assert.equal(f.id,id)
 assert(f.beats.length&&f.checks.length)
 for(const [key,size] of [['subject',36],['change',36],['decision',100],['status',27]]){
  const text=opening[key]
  if(key==='status'&&text===undefined)continue
  assert.equal(text.trim(),text,id+' '+key)
  assert(text.length>0&&text.length<=size,id+' '+key)
 }
 assert.equal(opening.decision.at(-1),'?',id)
 assert(!f.checks.some(q=>q.prompt===opening.decision||q.choices.some(c=>c===opening.decision)),id)
 scenes.add(opening.scene)
}
assert.deepEqual([...scenes].sort(),['device','exchange','group','measure','notice','verify'])
console.log('49 original visual starts for the complete Campus path; six prop sets, unchanged first-course contract')
