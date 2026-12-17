import assert from 'node:assert/strict'
import { practicalCourses, simulate, validPractice } from '../api/_practice.ts'
import { projects, experiment } from '../src/labScenarios.ts'

assert.equal(Object.keys(projects).length, 9)
let checks = 0
for (const id of practicalCourses) {
  const spec = projects[id]
  assert.equal(new Set(spec.options).size, 3)
  assert.notEqual(spec.plain, spec.technical)
  for (let units = 1; units <= 10; units++) for (const control of [true, false]) {
    const plan = Object.freeze({units, control})
    const expected = simulate(id, plan)
    const outcomes = new Set()
    for (const option of [0, 1, 2] as const) {
      const run = experiment(id, plan, option)
      assert.ok(run.line && run.explanation && run.trace)
      assert.doesNotMatch(JSON.stringify(run), /undefined|NaN|Infinity/)
      outcomes.add(run.explanation + run.line + run.trace)
      assert.equal(expected.pass, validPractice(id, plan))
      assert.deepEqual(simulate(id, plan), expected)
      checks++
    }
    assert.equal(outcomes.size, 3)
  }
}
const mock = { units: 2, control: true }
assert.match(experiment('risk', mock, 1).line, /10.00/)
assert.match(experiment('risk', mock, 2).line, /5.00/)
assert.match(experiment('p2pSharks', mock, 2).line, /pending/)
assert.match(experiment('community', mock, 1).explanation, /Reject/)
assert.match(experiment('scams', mock, 0).line, /5 private/)
assert.match(experiment('airdrops', mock, 2).explanation, /appeal/)
assert.match(experiment('agents', mock, 2).trace, /writes: 0/)
assert.match(experiment('nfts', mock, 1).line, /rights needed/)
assert.match(experiment('daos', mock, 2).trace, /55.6%/)
assert.match(experiment('builderPaths', mock, 2).line, /prototype/)
console.log('PASS', checks, 'scenario variants, nine different sensitivity tests, unchanged course eligibility')
