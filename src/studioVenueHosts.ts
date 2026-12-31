import * as THREE from 'three'
import type { ShrimpAvatar } from './shrimp.ts'

type Host = { avatar: ShrimpAvatar; room: THREE.Group; lastNear: boolean; lastGreet: number }
const hosts: Host[] = []
const point = new THREE.Vector3()
const roomPosition = new THREE.Vector3()

// Hosts stand behind the desk. Only the head and idle rig turn toward a visitor.
export async function addStudioVenueHost(room: THREE.Group, chain: boolean): Promise<void> {
  const [{ createZuri }, { upgradeToHuman }] = await Promise.all([import('./zuri.ts'), import('./humans.ts')])
  const avatar = createZuri()
  const root = avatar.object
  root.name = chain ? 'Chain Gallery host' : 'Meme Gallery host'
  root.position.set(1.22, 0, -.27)
  root.userData.camPass = true
  room.add(root)
  upgradeToHuman(avatar, chain ? 'woman2' : 'man2', {
    height: chain ? 1.68 : 1.78, detail: .35,
    look: { top: chain ? 0x41695a : 0xe3d6b5, bottom: 0x133a2f, shoes: 0x17291e },
  })
  hosts.push({ avatar, room, lastNear: false, lastGreet: -Infinity })
}

export function updateStudioVenueHosts(dt: number, x: number, z: number): void {
  const now = performance.now()
  for (const host of hosts) {
    const { avatar, room } = host
    // Gallery rooms are static; convert the visitor into the desk's local space.
    room.worldToLocal(point.set(x, room.getWorldPosition(roomPosition).y, z))
    const dx = point.x - avatar.object.position.x
    const dz = point.z - avatar.object.position.z
    const distance = Math.hypot(dx, dz)
    if (distance > 24) { host.lastNear = false; continue }
    const near = distance < 4 && dz > -.5
    if (near && !host.lastNear && now - host.lastGreet > 12000) {
      avatar.object.userData.talkUntil = now + 1600
      host.lastGreet = now
    }
    host.lastNear = near
    avatar.face(near ? dx : 0, near ? dz : 1, dt, true)
    avatar.step(dt, false, 0)
  }
}
