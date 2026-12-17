// Run with node --experimental-strip-types tests/lab-replay.check.ts
import assert from 'node:assert/strict'
import { practicalCourses, simulate, validPractice } from '../api/_practice.ts'
import { experiment } from '../src/labScenarios.ts'
import { replay, replayActions, walkBids, repricePool } from '../src/labReplay.ts'

let checks = 0
for (const id of practicalCourses) {
  assert.ok(replayActions[id])
  for (let units = 1; units <= 10; units++) for (const control of [true,false]) {
    const a = Object.freeze({ units, control })
    const original = simulate(id,a)
    for (const option of [0,1,2] as const) {
      const first = experiment(id,a,option)
      const next = replay(id,a,option)
      assert.ok(next.line && next.trace && next.explanation)
      assert.notDeepEqual(first,next)
      assert.deepEqual(replay(id,a,option),next)
      assert.deepEqual(experiment(id,a,option),first)
      assert.doesNotMatch(JSON.stringify(next),/undefined|NaN|Infinity/)
      assert.equal(validPractice(id,a),original.pass)
      assert.deepEqual(simulate(id,a),original)
      checks++
    }
  }
}

assert.deepEqual(walkBids(4,48), {fills:['2 × $48','2 × $47'], proceeds:190, remaining:0})
assert.equal(walkBids(9,48).remaining,3)
assert.equal(walkBids(9,48).proceeds,280)
for (const p of [45,48]) {
  for (let n = 1; n <= 10; n++) {
    const {initial,floor,updated,filled} = repricePool(n,p)
    assert.ok(initial.out > updated.out && updated.out > 0)
    assert.ok(Math.abs(updated.feeUsd - n * p * 0.003) < 1e-8)
    assert.ok(Math.abs(updated.out - 10_000 * n * p * 0.997 / (10_000 + n * p * 0.997)) < 1e-8)
    assert.equal(filled, updated.out >= floor)
    assert.equal(filled,n <= 3)
    const result = replay('risk',{units:n,control:p === 48},2)
    if (!filled) assert.doesNotMatch(result.line,/loss/)
  }
}

const a = Object.freeze({units:4,control:true})
assert.match(replay('risk',a,0).line,/10.00/)
assert.match(replay('risk',a,1).line,/22.00/)
assert.match(replay('nfts',a,0).line,/21\/20/)
assert.match(replay('nfts',a,2).line,/missing/)
assert.match(replay('daos',a,2).line,/27 present/)
assert.match(replay('daos',{...a,units:5},2).explanation,/motion passes/)
assert.match(replay('agents',a,1).line,/1 draft · 0 sent/)
assert.match(replay('agents',a,0).line,/0 drafts · 0 sent/)
assert.match(replay('airdrops',{...a,units:8},2).line,/1 waiting/)
assert.match(replay('airdrops',{...a,units:8},1).line,/0 waiting/)
assert.match(replay('p2pSharks',a,0).line,/−\$4.00/)
assert.match(replay('p2pSharks',a,2).line,/Hold/)
assert.match(replay('community',a,1).explanation,/Reject/)
assert.match(replay('community',a,2).line,/20 attended/)
assert.match(replay('scams',{...a,units:7},2).line,/1 private/)
assert.match(replay('scams',{...a,units:8},0).line,/0 private · 2 safe/)
assert.match(replay('builderPaths',a,2).explanation,/practice, not employment/)
assert.match(replay('builderPaths',{...a,units:5},2).explanation,/Trim/)
console.log('PASS', checks, 'local replays: fill depth, pool minimum, rights, quorum, retries, appeals, settlement, attendance, privacy, career evidence. No grade changes.')
