import assert from 'node:assert/strict'
import { studioVehicleExit } from '../src/studioVehicleExit.ts'
import { CITY_LIMIT } from '../src/physics.ts'

const at = { x: 0, z: 0 }
assert.deepEqual(studioVehicleExit(at, 0, 2, 4, []), { x: 1.75, z: 0.28 })
assert.deepEqual(studioVehicleExit(at, 0, 2, 4, [{ kind:'circle', x: 1.75, z: 0.28, r: .55 }]), { x: -1.75, z: 0.28 })
assert.equal(studioVehicleExit(at, 0, 2, 4, [{ kind:'circle', x: 0, z: 0, r: 8 }]), null)
assert.ok(studioVehicleExit({ x: CITY_LIMIT - 1, z: 0 }, 0, 2, 4, [])!.x < CITY_LIMIT - 1)
const north = studioVehicleExit(at, Math.PI/2, 2, 4, [])!
assert.ok(Math.abs(north.x-.28) < 0.001 && Math.abs(north.z+1.75) < 0.001)
console.log('Studio exit: driver side, opposite side, blocked vehicle, city limits and rotated car passed.')
