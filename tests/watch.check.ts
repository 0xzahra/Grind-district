import assert from 'node:assert/strict'
import * as THREE from 'three'
import { createWatch } from '../src/watch.ts'

for (const count of [1, 3]) {
  const scene = new THREE.Scene()
  const watch = createWatch(scene, count)
  assert.equal(scene.children.length, count, 'all orbiting drones retained on both quality tiers')
  const nav = scene.children.map(drone => drone.children.filter((child): child is THREE.Mesh => child instanceof THREE.Mesh && child.geometry.type === 'SphereGeometry'))
  assert(nav.every(pair => pair.length === 2), 'preserve red and green lights')
  scene.traverse(object => {
    if (object instanceof THREE.Mesh) {
      assert.notEqual(object.geometry.type, 'ConeGeometry', 'no player-follow scan cone in the city')
      assert.equal((object.material as THREE.Material).transparent, false, 'no translucent overlay on aircraft that reaches terrain')
    }
    if (object !== scene) assert(object.userData.ghost, 'the drone stays out of player and camera hit tests')
  })
  watch.tick(0); const start = scene.children.map(drone => drone.position.clone())
  assert(nav.every(pair => pair.filter(light => light.visible).length === 1))
  watch.tick(0.32)
  assert(nav[0]?.[0]?.visible && !nav[0]?.[1]?.visible, 'the original light blink still animates')
  assert(scene.children.every((drone, i) => drone.position.distanceTo(start[i]!) > 0 && drone.position.y > 20), 'sky orbits continue')
}
console.log('Security drones still orbit and blink; no tracking cone or terrain overlay; non-interactive hit tests')
