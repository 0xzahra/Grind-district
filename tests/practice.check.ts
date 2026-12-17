import assert from 'node:assert/strict'
import { practicalCourses, validPractice, simulate } from '../api/_practice.ts'
import { COURSES } from '../src/courses.ts'
import { WORLD_ORDER } from '../src/worlds.ts'
assert.equal(new Set(practicalCourses).size, 9)
assert.equal(WORLD_ORDER.filter(id => validPractice(id, undefined)).length, 40)
assert.equal(validPractice('internet', undefined), true)
for (const id of practicalCourses) {
  assert.ok(COURSES.some(c => c.id === id))
  for (const invalid of [null, {}, true, [], {pass:true}, {units:0,control:true}, {units:1.5,control:true}, {units:11,control:true}, {units:5,control:'true'}]) {
    assert.equal(validPractice(id, invalid), false)
  }
  let wins = 0
  for (let units=1; units<=10; units++) {
    assert.equal(validPractice(id,{units,control:false}), false)
    const attempt = {units, control:true}
    const result = simulate(id,attempt)
    assert.equal(validPractice(id,attempt),result.pass)
    assert.ok(Number.isFinite(result.value))
    if (result.pass) wins++
  }
  assert.ok(wins > 0 && wins < 10)
}
console.log('PASS nine bounded simulations, malformed input rejection, 40 theory courses')
