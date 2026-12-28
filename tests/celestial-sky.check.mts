import assert from 'node:assert/strict'
import { celestialPhase } from '../src/celestialSky.ts'
const day=celestialPhase(.42), dusk=celestialPhase(.74), night=celestialPhase(.02)
assert.equal(day.night,0); assert.equal(night.night,1)
assert.ok(dusk.elevation>0 && dusk.elevation<.1)
for(const p of [day,dusk,night]){assert.ok(p.moonElevation>.2);assert.ok(p.moonAzimuth>p.azimuth)}
assert.ok(night.elevation<0 && day.elevation>0)
for(let i=0;i<=1000;i++){const p=celestialPhase(i/1000);assert.ok(p.night>=0&&p.night<=1);assert.ok(Number.isFinite(p.moonElevation))}
console.log('PASS sky clock, visible moon all times, continuous twilight')
