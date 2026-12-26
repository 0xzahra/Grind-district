import assert from 'node:assert/strict'
import { acceptedAnalyticsReceipt, parseAnalyticsReceipt, ANALYTICS_NOTICE_VERSION } from '../src/analyticsConsentCore.ts'
const at = new Date().toISOString()
const accepted = { version: ANALYTICS_NOTICE_VERSION, at, choice: 'yes' }
assert.deepEqual(acceptedAnalyticsReceipt(accepted), accepted)
assert.equal(acceptedAnalyticsReceipt({ ...accepted, choice: 'no' }), null)
assert.equal(acceptedAnalyticsReceipt({ ...accepted, version: 0 }), null)
assert.equal(acceptedAnalyticsReceipt({ ...accepted, at: 'invalid' }), null)
assert.equal(acceptedAnalyticsReceipt({ ...accepted, at: new Date(Date.now() + 10e6).toISOString() }), null)
assert.equal(acceptedAnalyticsReceipt(undefined), null)
assert.equal(parseAnalyticsReceipt(null), null)
assert.equal(parseAnalyticsReceipt({ ...accepted, choice: 'no' })?.choice, 'no')
console.log('analytics receipt: 8 cases passed')
