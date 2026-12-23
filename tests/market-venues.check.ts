import assert from 'node:assert/strict'
import { bookQuote, orderSizes, poolQuote, referencePrice } from '../src/marketVenues.ts'

const quotes = orderSizes.map(s => ({ s, book: bookQuote(s)!, pool: poolQuote(s)! }))
assert.deepEqual(quotes.map(q => q.book.levels), [1, 2, 3])
for (const { s, book, pool } of quotes) {
  assert.ok(book.total > s * referencePrice)
  assert.ok(pool.total > s * referencePrice)
  assert.equal(book.fee.toFixed(4), (book.subtotal * .001).toFixed(4))
  assert.equal(pool.fee.toFixed(4), (pool.total * .003).toFixed(4))
}
for (const key of ['book', 'pool'] as const) {
  const impacts = quotes.map(q => q[key].total / q.s)
  assert.ok(impacts[0]! < impacts[1]! && impacts[1]! < impacts[2]!)
}
for (const value of [0, -1, 1.5, NaN, Infinity]) {
  assert.equal(bookQuote(value), null)
  assert.equal(poolQuote(value), null)
}
assert.equal(bookQuote(101), null)
assert.equal(poolQuote(1_000), null)
console.log('PASS: depth, pool price impact, fees and invalid quotes')
