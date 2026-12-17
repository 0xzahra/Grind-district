import assert from 'node:assert/strict'
import { fdvAtMax, marketCap, researchQuestions, tokenSamples, unlockShare } from '../src/tokenResearchFacts.ts'

const [canopy, jetty] = tokenSamples
assert.equal(canopy.price, jetty.price)
assert.equal(marketCap(canopy), 500_000)
assert.equal(marketCap(jetty), 1_500_000)
assert.equal(fdvAtMax(canopy), null, 'unknown max is not zero, current supply or the team’s target')
assert.equal(fdvAtMax(jetty), 2_250_000)
assert.equal(unlockShare(canopy), .60)
assert.equal(unlockShare(jetty), .05)
assert.ok(jetty.depth < canopy.depth, 'higher market cap does not imply deeper liquidity')
assert.ok(canopy.mint && canopy.freeze && canopy.audit)
assert.ok(jetty.mint === null && jetty.freeze === null && jetty.audit === null)
assert.match(canopy.audit.exclusions, /Token permissions/)

for (const sample of tokenSamples) {
  assert.ok(sample.price > 0 && sample.circulating > 0 && sample.circulating <= sample.total)
  if (sample.max !== null) assert.ok(sample.total <= sample.max)
  assert.ok(sample.unlock.units > 0 && sample.unlock.units <= sample.total - sample.circulating)
  assert.ok(sample.depth > 0 && sample.unlock.inDays > 0)
}

assert.equal(researchQuestions.length, 4)
for (const item of researchQuestions) {
  assert.equal(item.options.length, 3)
  assert.equal(item.options.filter(choice => choice.correct).length, 1)
  assert.ok(item.options.every(choice => choice.evidence.length > choice.label.length))
}
console.log('PASS token research: same quote, different supplies, audit distinction, missing max, depth, unlock ratios and evidence notes')
