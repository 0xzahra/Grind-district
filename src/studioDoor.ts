import * as THREE from 'three'
import { STUDIO_BRASS, STUDIO_STONE } from './studioStreets.ts'
import type { Box, Obstacle, Vec } from './physics.ts'

type DoorUpdate = (position: Vec, dt: number) => void
const active = new WeakMap<Obstacle, DoorUpdate>()

/** All the door panes and side windows share their visible geometry and physical footprint.
 * Update from gameplay before resolving movement, not from camera render callbacks. */
export function updateStudioDoors(obstacles: readonly Obstacle[], position: Vec, dt: number) {
  for (const obstacle of obstacles) active.get(obstacle)?.(position, dt)
}

/** Architectural circular canopy over a sensor-operated sliding glass entrance.
 * Stationary side panes remain solid; the glass leaves move aside before a walker crosses. */
export function studioRevolvingDoor(x: number, z: number, yaw: number, radius: number, height: number, obstacles: Obstacle[], openingHalf = radius + .72, floor = .14) {
  const root = new THREE.Group()
  root.name = 'studio-automatic-glass-door'
  root.position.set(x, floor, z)
  root.rotation.y = yaw
  const brass = new THREE.MeshStandardMaterial({ color: STUDIO_BRASS, roughness: .4, metalness: .43, emissive: 0x44300f, emissiveIntensity: .15 })
  const limestone = new THREE.MeshStandardMaterial({ color: STUDIO_STONE, roughness: .6 })
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xa1c6b5, transparent: true, opacity: .32, roughness: .15, side: THREE.DoubleSide, depthWrite: false })
  const light = new THREE.MeshBasicMaterial({ color: 0xe9e0cc })
  const place = (host: THREE.Group, geometry: THREE.BufferGeometry, material: THREE.Material, px: number, py: number, pz: number) => {
    const mesh = new THREE.Mesh(geometry, material)
    mesh.position.set(px, py, pz)
    mesh.userData.ghost = true
    mesh.raycast = () => undefined
    host.add(mesh)
    return mesh
  }
  const panelH = height - .13
  const half = Math.min(radius * .53, openingHalf * .47)
  const travel = half + .04
  const sideWidth = openingHalf - half
  const c = Math.cos(yaw), s = Math.sin(yaw)
  const sync = (o: Box, localX: number, localZ: number, w: number, d: number) => {
    o.x = x + localX * c + localZ * s
    o.z = z - localX * s + localZ * c
    o.hx = (Math.abs(c)*w + Math.abs(s)*d) / 2
    o.hz = (Math.abs(s)*w + Math.abs(c)*d) / 2
  }
  const collider = (localX: number, localZ: number, w: number, d: number) => {
    const o: Box = {kind:'box',x,z,hx:0,hz:0}
    sync(o,localX,localZ,w,d); obstacles.push(o); return o
  }
  const frame = (host: THREE.Group, width: number) => {
    place(host, new THREE.BoxGeometry(width, panelH, .052), glass, 0, panelH/2+.055, 0)
    for (const y of [.055, panelH+.055]) place(host,new THREE.BoxGeometry(width,.045,.085),brass,0,y,0)
    for (const dx of [-width/2,width/2]) place(host,new THREE.BoxGeometry(.045,panelH,.085),brass,dx,panelH/2+.055,0)
  }
  place(root, new THREE.CylinderGeometry(radius+.1,radius+.1,.12,40), brass,0,height+.06,0)
  place(root, new THREE.CylinderGeometry(radius*.75,radius*.75,.015,32), light,0,height-.005,0)
  place(root, new THREE.BoxGeometry(openingHalf*2,.07,.17), limestone,0,height-.027,0)
  const leaves: {group:THREE.Group; obstacle:Box; sign:number}[] = []
  for (const sign of [-1,1]) {
    const fixed=new THREE.Group(), fixedX=sign*(half+sideWidth/2)
    fixed.position.set(fixedX,0,-.075);root.add(fixed);frame(fixed,sideWidth)
    collider(fixedX,-.075,sideWidth+.045,.12)
    const moving=new THREE.Group();root.add(moving);frame(moving,half)
    const o=collider(sign*half/2,.075,half+.045,.12)
    leaves.push({group:moving,obstacle:o,sign})
  }
  let open=0
  const set=(v:number)=>{
    open=v
    for(const leaf of leaves){
      const lx=leaf.sign*(half/2+open*travel)
      leaf.group.position.set(lx,0,.075)
      sync(leaf.obstacle,lx,.075,half+.045,.12)
    }
  }
  set(0)
  const update:DoorUpdate=(p,dt)=>{
    const dx=p.x-x,dz=p.z-z
    const across=dx*c-dz*s,through=dx*s+dz*c
    // Two-sided approach sensor, with enough clearance to finish opening at normal walking speed.
    // Do not close around a player standing in the opening.
    const near=Math.abs(across)<half+.85&&Math.abs(through)<3.15
    const target=near?1:0
    const step=Math.max(0,Math.min(.15,dt))*3.8
    set(target?Math.min(1,open+step):Math.max(0,open-step))
  }
  active.set(leaves[0]!.obstacle,update)
  return root
}
