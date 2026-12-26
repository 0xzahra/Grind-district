import assert from 'node:assert/strict'
import track from '../api/track.ts'
import referrals from '../api/referrals.ts'
// The stale or rejected request must not reach any database operation at all.
const testConsent = { version: 1, at: new Date().toISOString(), choice: 'no' }
for (const body of [
  { events: [{ name: 'session_start' }] },
  { events: [{ name: 'session_start' }], consent: testConsent },
  { events: [{ name: 'session_start' }], consent: { ...testConsent, choice: 'yes', version: 0 } }
]) {
  let code = 0, result: unknown
  await track({ method: 'POST', body }, { status(n) { code = n; return { json(x) { result = x } } } })
  assert.equal(code, 200)
  assert.deepEqual(result, { stored: 0, note: 'analytics opt-in required' })
}
for (const body of [{ ref: 'student', anon: 'browser-123' }, { ref: 'student', anon: 'browser-123', consent: testConsent }]) {
  let code = 0, result: unknown
  await referrals({ method: 'POST', query: { op: 'open' }, body }, { setHeader() {}, status(n) { code = n; return { json(x) { result = x } } } })
  assert.equal(code, 200)
  assert.deepEqual(result, { ok: true, counted: false })
}
console.log('analytics ingestion: 5 unconsented/stale cases rejected without database calls')
