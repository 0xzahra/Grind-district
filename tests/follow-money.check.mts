import assert from 'node:assert/strict'
import {walletCase,linkedShare,walletQuestions} from '../src/followMoneyFacts.ts'
import {standalonePracticeProps,createStandaloneTracker} from '../src/standalonePracticeModel.ts'
assert.equal(linkedShare,.25);assert.equal(walletCase.snapshots[2].volume/walletCase.snapshots[0].volume,31)
assert(walletQuestions.every(q=>q.choices.filter(c=>c.correct).length===1))
assert.deepEqual(standalonePracticeProps('followMoney'),{lab:'followMoney',course:'memes'})
const results:string[]=[];const t=createStandaloneTracker((e,p)=>results.push(e+':'+p.lab));assert.equal(t.complete('followMoney'),false);assert(t.start('followMoney'));assert(t.complete('followMoney'));assert.equal(t.complete('followMoney'),false)
assert.deepEqual(results,['practice_start:followMoney','practice_complete:followMoney'])
console.log('PASS fictional cluster computation, evidence decisions, event gating')
