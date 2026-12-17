import assert from 'node:assert/strict'
import { transferQuote } from '../src/economy.ts'
import { cashRate } from '../api/_cash.ts'

assert.deepEqual(cashRate({ data: null, error: { code: 'PGRST202' } }), { bps: 200, legacy: true })
assert.deepEqual(cashRate({ data: 0, error: null }), { bps: 0, legacy: false })
assert.deepEqual(cashRate({ data: 200, error: null }), { bps: 200, legacy: false })
for (const data of [null, undefined, false, '0', -1, 33]) assert.equal(cashRate({ data, error: null }), null)
for (const code of ['42501', 'ETIMEDOUT', '500']) assert.equal(cashRate({ data: 0, error: { code } }), null)
for (const cents of [100, 101, 124, 125, 126, 175, 199, 200, 249, 250, 9999, 10000, 100000000]) {
  const fee = Math.floor((cents * 200 + 5000) / 10000)
  assert.deepEqual(transferQuote(cents / 100, 200), {fee: fee / 100, net: (cents - fee) / 100})
  assert.deepEqual(transferQuote(cents / 100, 0), {fee: 0, net: cents / 100})
}
console.log('PASS cash quote: legacy fees, zero rates, outage and invalid responses')
