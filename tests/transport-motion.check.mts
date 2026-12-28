import assert from 'node:assert/strict'
import {METRO_CRUISE,METRO_ACCEL,METRO_BRAKE,curveRailLimit,approachRailLimit,roadCruise} from '../src/transportMotion.ts'
assert.ok(METRO_CRUISE>25)
assert.equal(curveRailLimit(0,0,8),METRO_CRUISE)
assert.ok(curveRailLimit(0,Math.PI/2,8)<9)
assert.ok(curveRailLimit(-Math.PI+.01,Math.PI-.01,8)>20)
assert.ok(approachRailLimit(6,10)>6&&approachRailLimit(6,10)<METRO_CRUISE)
for(let i=0;i<22;i++)assert.ok(roadCruise(i)>=8&&roadCruise(i)<10.1)
assert.ok(METRO_ACCEL>0&&METRO_BRAKE>METRO_ACCEL)
console.log('PASS faster straight-line rail and street traffic, bounded curves and anticipatory braking')
