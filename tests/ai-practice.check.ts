import assert from 'node:assert/strict'
import { newDesk, reviewCases, reviewDraft, runNotice, signals, type Desk, type Signal } from '../src/aiPractice.ts'

assert.equal(reviewCases.length, 8)
assert.equal(new Set(reviewCases.map(x => x.skill)).size, reviewCases.length)
for (const item of reviewCases) {
  assert.equal(new Set(item.choices).size, 3)
  assert.ok(item.choices[item.preferred] && item.example && item.reflection && item.inspect)
  for (const reason of item.rationale) assert.ok(reason.length > 24)
}
assert.match(reviewCases[2]!.choices[reviewCases[2]!.preferred], /unconfirmed/)
assert.match(reviewCases[1]!.choices[reviewCases[1]!.preferred], /2 of 3/)
assert.ok(reviewCases[7]!.source.includes('Zahra says'))

const fresh = newDesk()
assert.equal(runNotice(fresh, 'event').outcome, 'denied')
const live = { ...fresh, source: true }
const first = runNotice(live, 'event')
assert.equal(first.outcome, 'queued')
assert.equal(first.desk.remaining, 2)
assert.equal(first.desk.approved.length, 0)
assert.equal(first.desk.pending?.key, 'clinic:1')
assert.equal(runNotice(first.desk, 'extra').outcome, 'busy')
assert.equal(runNotice(first.desk, 'event').outcome, 'duplicate')
const corrected = runNotice(first.desk, 'update')
assert.equal(corrected.desk.remaining, 0)
assert.match(corrected.desk.pending!.text, /Hall D/)
assert.equal(runNotice(corrected.desk, 'event').outcome, 'superseded')
assert.equal(reviewDraft({ ...corrected.desk, source: false }, true).outcome, 'stopped')
const reviewed = reviewDraft(corrected.desk, true)
assert.equal(reviewed.desk.approved.length, 1)
assert.equal(reviewDraft(reviewed.desk, true).outcome, 'empty')
assert.equal(runNotice(reviewed.desk, 'extra').outcome, 'limit')
assert.equal(reviewDraft(first.desk, false).desk.approved.length, 0)
const low = runNotice({ ...first.desk, remaining: 0 }, 'update')
assert.equal(low.outcome, 'limit')
assert.equal(low.desk.pending, null)
assert.equal(runNotice(live, 'restricted').outcome, 'denied')
assert.equal(runNotice(live, 'timeout').outcome, 'unavailable')
assert.equal(runNotice(live, 'stale').outcome, 'expired')
assert.deepEqual(newDesk(), fresh)

// Exhaust every reachable state and every action in this finite model.
const inbox: Desk[] = [fresh]
const visited = new Set<string>()
let transitions = 0
while (inbox.length) {
  const d = inbox.pop()!, signature = JSON.stringify(d)
  if (visited.has(signature)) continue
  visited.add(signature)
  assert.ok(d.remaining >= 0 && d.remaining <= 4 && d.remaining + 2 * d.seen.length === 4)
  assert.equal(new Set(d.seen).size, d.seen.length)
  assert.ok(d.approved.every(x => d.seen.includes(x.key)))
  assert.ok(!d.pending || d.seen.includes(d.pending.key))
  inbox.push({ ...d, enabled: !d.enabled }, { ...d, source: !d.source })
  for (const signal of Object.keys(signals) as Signal[]) {
    const { desk, outcome } = runNotice(d, signal)
    if (outcome === 'queued') {
      assert.ok(d.enabled && d.source && ['event','update','extra'].includes(signal))
      assert.ok(!d.seen.includes(signals[signal].key))
      assert.equal(desk.remaining, d.remaining - 2)
    } else assert.equal(desk.remaining, d.remaining)
    assert.deepEqual(d.approved, desk.approved)
    assert.equal(JSON.stringify(d), signature)
    if (d.seen.includes('clinic:2')) assert.notEqual(desk.pending?.key, 'clinic:1')
    transitions++
    inbox.push(desk)
  }
  for (const approve of [false, true]) {
    const { desk } = reviewDraft(d, approve)
    assert.equal(desk.approved.length, d.approved.length + Number(approve && !!d.pending && d.enabled && d.source))
    assert.equal(desk.remaining, d.remaining)
    assert.equal(JSON.stringify(d), signature)
    transitions++
    inbox.push(desk)
  }
}
console.log('PASS', reviewCases.length, 'review cases,', visited.size, 'states,', transitions, 'dry-run and review transitions; no course or account dependencies')
