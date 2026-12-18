import assert from 'node:assert/strict'
import {review} from '../scripts/founder-review.mjs'
const row={week:'2026-W51',channel:'campus-whatsapp',starters:5,firstWins:3,priceConversations:2,bookings:1,paid:0,delivered:0,d1Observed:3,d1Returned:1,d7Observed:0,d7Returned:0,medianUnassistedSeconds:100}
assert.match(review([row]),/60% \(3\/5\)/)
assert.match(review([row]),/D7.*unknown; unknown: 5/)
assert.match(review([]),/No cohorts recorded/)
for(const invalid of [[{...row,paid:2}], [{...row,phone:'private'}],[{...row,d1Observed:6}],[{...row,d7Returned:1}], [row,row], [{...row,medianUnassistedSeconds:-2}]]) assert.throws(()=>review(invalid))
console.log('PASS: aggregate cohorts, unknown data, explicit denominators, gated funnel and privacy input.')
