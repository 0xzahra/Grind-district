import assert from 'node:assert/strict'
import {fdvAtMax, marketCap, tokenSamples, unlockShare,researchQuestions} from '../src/tokenResearchFacts.ts'
import {valuationReadings} from '../src/marketEvidenceReadings.ts'
const [a,b]=tokenSamples
assert.equal(marketCap(a),500000);assert.equal(marketCap(b),1500000)
assert.equal(fdvAtMax(a),null);assert.equal(fdvAtMax(b),2250000)
assert.equal(unlockShare(a),.6);assert.equal(unlockShare(b),.05)
assert.equal(researchQuestions.length,4)
for(const q of researchQuestions)assert.equal(q.options.filter(x=>x.correct).length,1)
assert.deepEqual(valuationReadings({cap:0,fdv:0,circ:0,supply:0,max:0,vol24:0}),{fdvRatio:null,basis:null,circulation:null,turnover:null})
assert.deepEqual(valuationReadings({cap:100,fdv:200,circ:10,supply:15,max:20,vol24:10}),{fdvRatio:2,basis:'maximum',circulation:50,turnover:10})
assert.deepEqual(valuationReadings({cap:100,fdv:0,circ:10,supply:20,max:0,vol24:0}),{fdvRatio:null,basis:'total',circulation:50,turnover:null})
assert.equal(valuationReadings({cap:100,fdv:80,circ:30,supply:20,max:0,vol24:10}).circulation,null)
console.log('Token research calculations, evidence questions and unknown-data handling: PASS')
