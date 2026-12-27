import { strict as assert } from 'node:assert'
import { SUMMIT_RECEPTION, SUMMIT_TARGET, SUMMIT_ROWS, SUMMIT_ROOM, summitSeatCount, SUMMIT_VENUE } from '../src/summitPlan.ts'
assert.equal(summitSeatCount(),1008)
assert.ok(summitSeatCount()>=SUMMIT_TARGET)
assert.ok(SUMMIT_ROWS.front-SUMMIT_ROWS.rowD*SUMMIT_ROWS.rows > -SUMMIT_ROOM.d/2)
assert.ok((SUMMIT_ROWS.rows-1)*SUMMIT_ROWS.rise+2 < SUMMIT_ROOM.H)
assert.ok(SUMMIT_VENUE.x-SUMMIT_VENUE.w/2>8)
console.log('Summit geometry: 1008 modeled seats with aisle and head clearance; no network capacity claim')

const exterior = SUMMIT_RECEPTION.exterior, room = SUMMIT_RECEPTION.room
assert.ok(exterior.x-exterior.width/2>=1.7, 'outside reception leaves middle door approach clear')
assert.ok(exterior.z+exterior.depth/2<SUMMIT_VENUE.d/2, 'desk remains behind front glazing')
assert.ok(exterior.staffZ<exterior.z-exterior.depth/2, 'outside receptionist stays behind desk')
assert.ok(room.x-room.width/2>-SUMMIT_ROOM.w/2, 'room reception inside west wall')
assert.ok(room.staffZ>room.z+room.depth/2 && room.interactZ<room.z-room.depth/2, 'staff and visitor on opposite sides')
assert.ok(room.z-room.depth/2-room.interactZ<1.5, 'visitor can stand near desk and interact')
console.log('Reception plan: entrance clearance, desk bounds, staff placement and visitor interaction')
