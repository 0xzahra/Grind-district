import assert from 'node:assert/strict'
import { motorCue, recordedVehicleBed, vehicleBed, vehiclePassing } from '../src/vehicleAudio.ts'

for (const kind of ['car', 'boat'] as const) {
  for (const cab of [false, true]) {
    assert.equal(motorCue(kind, cab, 0, 1, 1).gain, 0, 'no vehicle noise at idle')
    assert.equal(motorCue(kind, cab, 0.02, 1, 1).gain, 0, 'no idle flutter')
    assert.equal(motorCue(kind, cab, 1, 0, 1).gain, 0, 'no synthetic engine under no load')
    assert.equal(motorCue(kind, cab, 1, 1, 0).gain, 0, 'City sound off mutes the motor')
    assert.equal(motorCue(kind, cab, 1, 1, NaN).gain, 0)
    const peak = motorCue(kind, cab, 1, 1, 1)
    const cap = kind === 'boat' ? 0.009 : cab ? 0.002 : 0.005
    assert(peak.gain === cap && peak.hz <= 100)
    assert.equal(motorCue(kind, cab, 1, 1, 0.5).gain, cap / 2, 'respects City sound slider')
    assert.deepEqual(motorCue(kind, cab, 9, 9, 9), peak, 'safe limits outside nominal input')
    let prior = { hz: 0, gain: -1 }
    for (let i = 0; i <= 20; i++) {
      const cue = motorCue(kind, cab, i / 20, 1, 1)
      assert(cue.gain >= prior.gain && cue.gain <= cap && cue.hz >= prior.hz)
      prior = cue
    }
  }
}
assert(motorCue('car', true, 1, 1, 1).gain < motorCue('car', false, 1, 1, 1).gain, 'passenger cab quieter than a driven car')
for (const near of [0, 0.5, 1]) {
  assert(vehicleBed(near, false) <= 0.1, 'procedural traffic stays below the rest of the city')
  assert(vehicleBed(near, true) < vehicleBed(near, false), 'no double-prominent bed once CC0 traffic loads')
  assert(recordedVehicleBed(near, 0) <= 0.155)
  assert(recordedVehicleBed(near, 1) < recordedVehicleBed(near, 0), 'still quieter at night')
}
assert(vehiclePassing(true) < vehiclePassing(false))
assert(vehiclePassing(false) <= 0.12, 'passing motors are a hint instead of a second foreground loop')
console.log('Vehicle mix: idle, speed, throttle, cab/driver, mute, volume, passing traffic and day/night caps passed')
