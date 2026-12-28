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
  approx(outdoor.threshold,1.45-night*.22)
  approx(outdoor.strength,.015+night*.105)
  approx(outdoor.radius,.24+night*.10)
  assert.ok(indoor.strength<=.02&&outdoor.strength<=.12&&outdoor.threshold>=1.23)
  approx(indoor.strength,.018)
}
const main=readFileSync(new URL('../src/main.ts',import.meta.url),'utf8')
const interiors=readFileSync(new URL('../src/interiors.ts',import.meta.url),'utf8')
assert.match(main,/sceneReflectionIntensity\(nightLevel, interiors\.reflectionOverride\)/)
assert.match(main,/post\.setNight\([^\n]+Boolean\(interiors\.inside \|\| homes\?\.inside\)\)/)
assert.match(interiors,/get reflectionOverride\(\) \{ return inside \? roomEnv : undefined \}/)
assert.match(interiors,/roomEnv = undefined/)
console.log('Room lighting: restrained highlight-only bloom and room HDRI stable across city clock and restored on exit.')
// Studio windows must carry the lit-window texture in the transparent pane
// layer, rather than the opaque facade whose alpha mask clips those pixels.
const architecture=readFileSync(new URL('../src/architecture.ts',import.meta.url),'utf8')
assert.match(architecture,/emissiveMap:m\.emissiveMap,emissiveIntensity:\.18/)
assert.match(architecture,/nightMats\.push\(\{m:glass,day:\.025,night:1\.65\}\)/)
assert.match(architecture,/#f7fbff/); // neutral-white lit window gradient
assert.match(architecture,/privateHouseFacade\.transparent = false/)
assert.match(architecture,/privateHouseFacade\.opacity = 1/)
assert.doesNotMatch(architecture,/new THREE\.PointLight/)
assert.match(interiors,/id !== 'house' \? STUDIO_PUBLIC_ROOM/)
console.log('Studio interiors: window glow is on the pane itself, varies with the sky clock, retains home privacy, and uses no per-window point lights.')

const skyline=readFileSync(new URL('../src/skyline.ts',import.meta.url),'utf8')
assert.match(skyline,/emissiveMap:m\.emissiveMap,emissiveIntensity:0/)
assert.match(skyline,/gdWindowNight\*lit/)
assert.match(skyline,/windowNight\.value \* 1\.10/)
assert.doesNotMatch(skyline,/new THREE\.PointLight/)
console.log('Skyline window emissions are routed through actual glass, not opaque cutouts, and remain off during the day.')

assert.match(skyline,/#f2ece1/)
assert.match(skyline,/interiorGlow/)
assert.match(skyline,/reflectedLight.indirectDiffuse/)
assert.doesNotMatch(skyline,/gdGlow=vec3\(max/)
console.log('Cream skyline surfaces use matte diffuse bounce and softly graduated interior window light, not a fully white glow.')
