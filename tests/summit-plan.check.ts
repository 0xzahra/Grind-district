import { strict as assert } from 'node:assert'
import { SUMMIT_TARGET, SUMMIT_ROWS, SUMMIT_ROOM, summitSeatCount, SUMMIT_VENUE } from '../src/summitPlan.ts'
assert.equal(summitSeatCount(),1008)
assert.ok(summitSeatCount()>=SUMMIT_TARGET)
assert.ok(SUMMIT_ROWS.front-SUMMIT_ROWS.rowD*SUMMIT_ROWS.rows > -SUMMIT_ROOM.d/2)
assert.ok((SUMMIT_ROWS.rows-1)*SUMMIT_ROWS.rise+2 < SUMMIT_ROOM.H)
assert.ok(SUMMIT_VENUE.x-SUMMIT_VENUE.w/2>8)
console.log('Summit geometry: 1008 modeled seats with aisle and head clearance; no network capacity claim')
