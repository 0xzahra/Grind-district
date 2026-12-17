// Deterministic, local comparison. Review every supported size, exit and venue.
import assert from 'node:assert/strict'
import { replay, repricePool, walkBids } from '../src/labReplay.ts'
import { practicalCourses, simulate } from '../api/_practice.ts'
const money = (v:number) => '$' + v.toFixed(2)
let count = 0
for (const control of [true,false]) for (let units=1; units<=10; units++) {
  const a = Object.freeze({units,control})
  const graded = simulate('risk',a)
  const target = control ? 48 : 45
  const pool = repricePool(units,target)
  for (const variant of [0,1,2] as const) {
    const x = replay('risk',a,variant)
    const report = x.breakdown
    assert.ok(report)
    const rows = report.rows.map(([,amount])=>amount)
    assert.equal(rows.length,4)
    if (variant === 2) {
      assert.deepEqual(rows,[pool.initial.out,pool.floor,pool.updated.out,Math.abs(pool.updated.out-pool.floor)].map(money))
      assert.match(report.comparison,new RegExp(Math.min(6,units) + '/' + units))
      if (pool.filled) {
        assert.match(report.headline,/whole swap clears/)
        assert.match(report.reason,/not the \$10 loss budget/)
      } else {
        assert.match(report.headline,/stops the swap/)
        assert.match(report.reason,/not charged/)
        assert.doesNotMatch(x.line,/loss|sold/)
      }
    } else {
      const best = target - 3 * variant
      const book = walkBids(units,best), sold = units-book.remaining
      assert.deepEqual(rows,[sold*(50-target),sold*(target-best),sold*best-book.proceeds,50*sold-book.proceeds].map(money))
      assert.ok(report.comparison.includes(pool.filled ? 'fills the whole' : 'rejects the whole'))
      if (units > 6) {
        assert.match(report.headline,/part of the order/)
        assert.doesNotMatch(report.headline,/limit/)
        assert.match(report.reason,/Unsold units/)
      }
    }
    assert.deepEqual(simulate('risk',a),graded)
    count++
  }
  for (const other of practicalCourses) if (other !== 'risk') assert.ok(!replay(other,a,0).breakdown)
}
console.log('PASS',count,'Quantum comparisons: complete, partial and gap fills, pool thresholds, blocked fees and unchanged grades')
