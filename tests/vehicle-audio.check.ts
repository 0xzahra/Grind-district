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

// Settings pause animation frames. These notifications cannot depend on another engine tick.
const ambient = await import('../src/ambient-audio.ts')
const received: Array<{ volume: number; wanted: boolean }> = []
const stop = ambient.onAmbientLevelChange(() => {
  const { volume, wanted } = ambient.ambientState()
  received.push({ volume, wanted })
})
ambient.setAmbientVolume(27)
const disable = ambient.setAmbientEnabled(false)
assert.deepEqual(received, [{ volume: 27, wanted: true }, { volume: 27, wanted: false }], 'slider and mute update listeners synchronously')
await disable
stop()
ambient.setAmbientVolume(42)
assert.equal(received.length, 2, 'disposed engines stop listening')
console.log('City sound mute and volume notify immediately, including while the game is paused')
