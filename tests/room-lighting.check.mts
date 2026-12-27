import assert from 'node:assert/strict'
import { roomReflectionIntensity, sceneReflectionIntensity, sceneBloom } from '../src/roomLighting.ts'
import { readFileSync } from 'node:fs'
const eps=1e-9
const approx=(x:number,y:number)=>assert.ok(Math.abs(x-y)<eps)
for (const night of [0,.3,1]) {
  const street=sceneReflectionIntensity(night)
  approx(street,.5*(1-night)+.07*night)
  approx(sceneReflectionIntensity(night,roomReflectionIntensity(.5)),.18)
  approx(sceneReflectionIntensity(night,roomReflectionIntensity(.5,.32)),.32)
  approx(sceneReflectionIntensity(night,roomReflectionIntensity(.07)),.07)
  const outdoor=sceneBloom(night),indoor=sceneBloom(night,true)
  approx(outdoor.threshold,1-night*.22)
  approx(outdoor.strength,.08+night*.34)
  approx(outdoor.radius,.5+night*.15)
  assert.ok(indoor.strength<outdoor.strength&&indoor.threshold>outdoor.threshold)
  approx(indoor.strength,.045)
}
const main=readFileSync(new URL('../src/main.ts',import.meta.url),'utf8')
const interiors=readFileSync(new URL('../src/interiors.ts',import.meta.url),'utf8')
assert.match(main,/sceneReflectionIntensity\(nightLevel, interiors\.reflectionOverride\)/)
assert.match(main,/post\.setNight\([^\n]+Boolean\(interiors\.inside\)\)/)
assert.match(interiors,/get reflectionOverride\(\) \{ return inside \? roomEnv : undefined \}/)
assert.match(interiors,/roomEnv = undefined/)
console.log('Room lighting: outdoor curves unchanged; room HDRI and highlight-only bloom stable across city clock and restored on exit.')
