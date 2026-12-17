import * as THREE from 'three'

/** Decorative aircraft: slow orbits and blinking nav lights, with no player or terrain overlay. */
export function createWatch(scene: THREE.Scene, count: number) {
  const body = new THREE.MeshStandardMaterial({ color: 0x15181a, roughness: 0.35, metalness: 0.8 })
  const red = new THREE.MeshBasicMaterial({ color: 0xff2a2a })
  const green = new THREE.MeshBasicMaterial({ color: 0x3ad06a })
  const hull = new THREE.BoxGeometry(1.4, 0.32, 0.9)
  const arm = new THREE.BoxGeometry(2.6, 0.08, 0.12)
  const dot = new THREE.SphereGeometry(0.09, 6, 4)
  const drones = Array.from({ length: count }, (_, i) => {
    const g = new THREE.Group()
    g.add(new THREE.Mesh(hull, body))
    const a1 = new THREE.Mesh(arm, body); a1.rotation.y = Math.PI / 4; g.add(a1)
    const a2 = new THREE.Mesh(arm, body); a2.rotation.y = -Math.PI / 4; g.add(a2)
    const l = new THREE.Mesh(dot, red); l.position.set(-0.75, 0, 0); g.add(l)
    const r = new THREE.Mesh(dot, green); r.position.set(0.75, 0, 0); g.add(r)
    // The aircraft are decorative; they never interrupt the camera or steal a tap.
    g.traverse((o) => { o.userData.ghost = true; o.raycast = () => undefined })
    scene.add(g)
    return { g, l, r, radius: 30 + i * 18, speed: 0.05 - i * 0.012, phase: i * 2.1, h: 26 + i * 4 }
  })
  return {
    tick(t: number) {
      for (const d of drones) {
        const a = t * d.speed + d.phase
        d.g.position.set(Math.cos(a) * d.radius, d.h + Math.sin(t * 0.7 + d.phase) * 0.5, Math.sin(a) * d.radius)
        d.g.rotation.y = -a
        const blink = Math.sin(t * 5 + d.phase) > 0.6
        d.l.visible = blink
        d.r.visible = !blink
      }
    },
  }
}
