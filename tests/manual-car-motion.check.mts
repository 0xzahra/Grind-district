import assert from 'node:assert/strict'
import { manualBrake, manualSteer, REVERSE_HOLD } from '../src/manualCarMotion.ts'
const wb = 2.6
for (const dt of [1/120, 1/60, 1/20]) {
  for (const circuit of [false, true]) for (const grass of [false,true]) {
    for (const v of [0, 2, 5, 10, 20, 35, -5]) {
      for (const input of [-1,1]) {
        // Include the previous frame at full lock before a sudden speed change.
        const s = manualSteer(v, -input * .72, input, wb, dt, circuit, grass)
        assert.ok(Math.abs(v*v*Math.tan(s)/wb) <= (circuit?12.5:9)*(grass?.8:1)+1e-9)
      }
    }
  }
  let state = {speed:6,held:0}
  let t=0
  for (; t+dt <= .4+REVERSE_HOLD+1e-10; t+=dt) {
    state = manualBrake(state.speed,state.held,-1,dt)
    assert.ok(state.speed >= -1e-8, 'a braking hold must not immediately reverse')
  }
  for (;t<1.4-1e-10;t+=dt) state=manualBrake(state.speed,state.held,-1,dt)
  assert.ok(Math.abs(state.speed-(-4*(1.4-.4-REVERSE_HOLD)))<.21, 'reverse rate is near invariant by frame step')
  assert.equal(manualBrake(0,.2,0,dt).held,0)
  assert.ok(Math.abs(manualSteer(0,0,1,wb,1,false,false))>.7,'tight steering at parking speeds')
}
console.log('manual car motion: grip, brake hold, release, parking and frame-rate checks passed')
