import assert from 'node:assert/strict'
import {raceGear,raceHandbrake,raceLateralVelocity,raceScale,raceThrottle} from '../src/raceMotion.ts'
assert.equal(raceScale(false),.42);assert.equal(raceScale(true),.65)
assert.equal(raceLateralVelocity(0,0,0,.02,false,false),0)
const normal=raceLateralVelocity(0,20,.1,.05,false,false),drift=raceLateralVelocity(0,20,.1,.05,true,false)
assert.ok(Math.abs(normal)>0&&Math.abs(drift)>Math.abs(normal)&&Math.abs(drift)<=5)
assert.equal(raceHandbrake(2,1,true),0);assert.equal(raceHandbrake(10,.1,false),10)
assert.ok(raceHandbrake(10,.1,true)<10)
assert.equal(raceGear(0),'N');assert.equal(raceGear(-1),'R');assert.equal(raceGear(40),'6')
console.log('PASS race-only speed, lateral grip and handbrake, bounded gear indicator')

for(const dt of [1/120,1/60,1/20]){
 let throttle=0
 for(let t=0;t<.5-1e-9;t+=dt)throttle=raceThrottle(throttle,1,dt)
 assert.ok(throttle>.98&&throttle<1,'pedal ramps consistently')
 assert.equal(raceThrottle(throttle,-1,dt),0,'brake overrides gas immediately')
 assert.equal(raceThrottle(throttle,0,dt),0,'release immediately coasts')
}
