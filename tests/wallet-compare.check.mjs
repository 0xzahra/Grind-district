import assert from 'node:assert/strict'
import { answerComparison, canApproveDemo, demoFields, deviceValue, phoneRequest, startCompare } from '../src/coldWalletPracticeModel.ts'
let state=startCompare()
for(const field of demoFields.slice(0,3)){
  state=answerComparison(state,field,true)
  assert(!canApproveDemo(state))
}
state=answerComparison(state,'fee',true)
assert(canApproveDemo(state))
assert(!canApproveDemo(startCompare()))
assert(!canApproveDemo({ ...state, scenario:'recipientMismatch' })) // no replay against a different request
// Harmless repeat cannot count as a second field.
let repeat=answerComparison(startCompare(),'network',true)
repeat=answerComparison(repeat,'network',true)
assert.deepEqual(repeat.checked,['network'])
assert(!canApproveDemo(repeat))
for (const [scenario,field] of [['amountMismatch','amount'],['recipientMismatch','recipient']]) {
  assert.notEqual(deviceValue(scenario,field),phoneRequest[field])
  let trial=answerComparison(startCompare(scenario),'network',true)
  trial=answerComparison(trial,field,true)
  assert.equal(trial.gate,'retry')
  assert.deepEqual(trial.checked,[])
  assert(!canApproveDemo(trial))
  assert.strictEqual(answerComparison(trial,field,false),trial) // can't bypass Retry
  trial=answerComparison(startCompare(scenario),field,false)
  assert.equal(trial.gate,'reject')
  assert(!canApproveDemo(trial))
}
assert.equal(answerComparison(startCompare(),'fee',false).gate,'retry')
console.log('PASS: all four values must be actively matched, wrong answers lock retry, correct mismatch rejects, no stale approvals')
