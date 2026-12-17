// Local deterministic traffic and pedestrian simulation. No accounts or backend.
import assert from 'node:assert/strict'
import { createCanvas } from '@napi-rs/canvas'
import * as THREE from 'three'
import { ARMS, LANE_INNER, ROAD_HALF, lanePoint, ringRoute } from '../src/lanes.ts'
import { bootCitizens, stepCitizens } from '../src/citizens.ts'
import { CAMPUS_ARM, CAMPUS_CURB, CROSSING_ALONG, STOP_OFFSET, campusPedestrianAt, campusPhase, campusStopGap } from '../src/campusCrossing.ts'
import { createTraffic } from '../src/traffic.ts'

const cycle = [0, 9, 11, 12.5, 19, 21].map(campusPhase)
assert.deepEqual(cycle, ['green', 'amber', 'red', 'walk', 'red', 'green'])
assert.deepEqual(ARMS[CAMPUS_ARM], { ax: 0, az: -1 })
assert(lanePoint(CAMPUS_ARM, 0.5, true).x > 0, 'northbound uses the east side')
assert(lanePoint(CAMPUS_ARM, 0.5, false).x < 0, 'southbound uses the west side')
const near = -CROSSING_ALONG + STOP_OFFSET
const far = -CROSSING_ALONG - STOP_OFFSET
assert(Math.abs(campusStopGap('out', CAMPUS_ARM, 0, near + 2, 4, 0)) < 1e-8)
assert(Math.abs(campusStopGap('in', CAMPUS_ARM, 0, far - 2, 4, 0)) < 1e-8)
assert.equal(campusStopGap('ring', 0, CAMPUS_ARM, -17, 4, 4), 4 + CROSSING_ALONG - STOP_OFFSET - LANE_INNER - 2)
assert.equal(campusStopGap('out', 0, 0, -20, 4, 0), Infinity)
assert(!campusPedestrianAt(CAMPUS_CURB, -CROSSING_ALONG), 'sidewalk is not the crossing')
assert(!campusPedestrianAt(0, 0), 'plaza is not the crossing')
assert(campusPedestrianAt(0, -CROSSING_ALONG), 'standing player on the zebra is detected')
const person = bootCitizens().find(p => p.spec.crossesCampus)
assert(person)
const advance = (seconds, phase, occupied = false) => {
  for (let i = 0; i < Math.round(seconds * 60); i++) stepCitizens([person], 1 / 60, [], undefined, { phase, occupied })
}
advance(2, 'green')
advance(2, 'walk', true)
assert.equal(person.x, -CAMPUS_CURB, 'walker does not start until WALK and an empty zebra')
advance(2, 'walk')
assert(person.x > -ROAD_HALF && person.x < 0, 'existing walker enters the marked crossing')
advance(5, 'red')
assert(person.x > ROAD_HALF && Math.abs(person.z + CROSSING_ALONG) < 1e-8, 'walker clears the road even after WALK ends')
advance(5, 'green')
assert(person.x > ROAD_HALF, 'walker waits on the far pavement for the next WALK')

globalThis.window = { matchMedia: () => ({ matches: true }) }
globalThis.localStorage = { getItem: () => 'on' }
globalThis.document = {
  createElement: () => createCanvas(1, 1),
  // The logo texture has no effect on poses; do not fetch anything.
  createElementNS: () => ({ addEventListener() {}, removeEventListener() {} }),
}
const ringDistance = ARMS.map((_, from) => {
  if (from === CAMPUS_ARM) return 0
  const points = ringRoute(from, CAMPUS_ARM)
  return points.reduce((total, p, i) => i === 0 ? 0 : total + Math.hypot(p.x - points[i - 1].x, p.z - points[i - 1].z), 0)
})
const rng = (seed = 44143) => () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296 }
function run(mode, dt) {
  Math.random = rng()
  const fleet = createTraffic(new THREE.Scene(), { roadHalf: ROAD_HALF, walk: 1, inner: 0, outer: 0 }, 'low')
  const focus = { x: mode === 'sidewalk' ? CAMPUS_CURB : mode === 'player' ? 0 : 7, z: -CROSSING_ALONG }
  const passed = { in: 0, out: 0 }
  const stopped = { in: 0, out: 0, ring: 0 }
  let last = []
  const visited = new Set()
  for (let t = 0; t < 135; t += dt) {
    const phase = mode === 'cycle' ? campusPhase(t) : 'green'
    const ped = campusPedestrianAt(focus.x, focus.z)
    fleet.tick(dt, t, focus, [], { phase, occupied: ped })
    const now = fleet.debug()
    for (const [i, car] of now.entries()) {
      if (!car.on) continue
      const [leg, dir] = car.leg.startsWith('out3') ? ['out', 'out'] : car.leg.startsWith('in3') ? ['in','in'] :
        car.leg.endsWith('>3') ? ['ring','out'] : ['', '']
      visited.add(car.leg.replace(/([a-z]+).*/, '$1'))
      if (!dir) continue
      const before = last[i]
      if (t > 6 && before?.on && (dir === 'out' ? before.z > -CROSSING_ALONG && car.z <= -CROSSING_ALONG : before.z < -CROSSING_ALONG && car.z >= -CROSSING_ALONG)) passed[dir]++
      const gap = campusStopGap(leg, CAMPUS_ARM, CAMPUS_ARM, car.z, car.len, leg === 'ring' ? ringDistance[Number(car.leg[4])] - car.s : Infinity)
      if (gap >= -0.1 && gap < 0.5 && car.v < 0.1 && (phase !== 'green' || ped)) stopped[leg]++
    }
    last = now
  }
  return { passed, stopped, visited }
}
const originalRandom = Math.random
try {
  const busyWalk = run('cycle', 1 / 25)
  const sidewalk = run('sidewalk', 1 / 25)
  const inCrossing = run('player', 1 / 25)
  assert(busyWalk.passed.out > 0 && busyWalk.passed.in > 0, 'traffic continues both ways between signals')
  assert(busyWalk.stopped.ring > 0, 'a northbound car waiting on the exiting ring stays before the zebra')
  assert(busyWalk.stopped.in > 0, 'a southbound car waited at the stop bar on red')
  assert(sidewalk.passed.out > 0 && sidewalk.passed.in > 0, 'a sidewalk player is not a permanent stop')
  assert.deepEqual(inCrossing.passed, { out: 0, in: 0 }, 'cars yield to a player still on the zebra, even under green')
  assert(inCrossing.stopped.in > 0, 'the player holds an approaching car safely before the zebra')
  assert(busyWalk.visited.has('ring') && busyWalk.visited.has('u'), 'existing ring and turnaround routes survived')
  const slower = run('cycle', 1 / 12)
  assert(slower.passed.out > 0 && slower.passed.in > 0, 'slow frame simulation still resumes both ways')
  console.log('Campus crossing: road lanes, phased signals, sidewalk versus zebra, and actual walker/fleet runs passed.', { normal: busyWalk.passed, sidewalk: sidewalk.passed, crossingOccupied: inCrossing.passed, slower: slower.passed })
} finally { Math.random = originalRandom }
