import assert from 'node:assert/strict'
import { transferQuote } from '../src/economy.ts'

// Positive numeric values use half-up rounding in the current cash_send SQL.
for (const cents of [100, 101, 124, 125, 126, 175, 199, 200, 249, 250, 9999, 10000, 100000000]) {
  const fee = Math.floor((cents * 200 + 5000) / 10000)
  assert.deepEqual(transferQuote(cents / 100), {fee: fee / 100, net: (cents - fee) / 100})
}
console.log('PASS cash quote matches server cents including half-cent fees')
