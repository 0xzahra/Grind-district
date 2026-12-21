import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type { Obstacle } from './physics.ts'

// A furnished recess, not a partition: the existing entrances and exhibit aisles stay clear.
export function studioGalleryLounge(parent: THREE.Group, obstacles: Obstacle[], x: number, z: number, yaw: number, chain: boolean) {
  const room = new THREE.Group()
  room.name = chain ? 'Chain Gallery reception' : 'Meme Gallery reception'
  room.position.set(x, 0.145, z)
  room.rotation.y = yaw
  parent.add(room)
  const mats = [
    new THREE.MeshStandardMaterial({ color: 0xf4e7ce, roughness: .56 }),
    new THREE.MeshStandardMaterial({ color: 0x174638, roughness: .89 }),
    new THREE.MeshStandardMaterial({ color: 0xc9a96a, roughness: .43, metalness: .32 }),
    new THREE.MeshBasicMaterial({ color: 0xffe7bd, toneMapped: false }),
    new THREE.MeshStandardMaterial({ color: 0x45744b, roughness: .9 }),
  ]
  const bins: THREE.BufferGeometry[][] = mats.map(() => [])
  const shape = (m: number, g: THREE.BufferGeometry, sx: number, sy: number, sz: number) => bins[m].push((g.index ? g.toNonIndexed() : g).translate(sx, sy, sz))
  const box = (m: number, x: number, y: number, z: number, w: number, h: number, d: number) => shape(m, new THREE.BoxGeometry(w,h,d), x,y,z)
  const cylinder = (m: number, x: number, y: number, z: number, a: number, b: number, h: number) => shape(m, new THREE.CylinderGeometry(a,b,h,16), x,y,z)
  // A bordered woven rug anchors the seating area without changing the floor height.
  box(1,-1.72,.006,.54,3.04,.012,2.29)
  for (const offset of [-1,1]) {
    box(2,-1.72,.014,.54+offset*1.071,2.87,.005,.015)
    box(2,-1.72+offset*1.434,.014,.54,.015,.005,2.14)
  }
  // Wide banquette with individually upholstered cushions, brass shoe and reading table.
  box(0,-1.77,.18,.46,2.12,.36,.72)
  box(2,-1.77,.32,.47,2.17,.05,.77)
  box(1,-1.77,.64,.15,2.1,.56,.17)
  for (const dx of [-2.45,-1.77,-1.09]) box(1,dx,.432,.50,.64,.18,.66)
  cylinder(2,-1.8,.26,1.31,.045,.18,.52)
  cylinder(0,-1.8,.53,1.31,.40,.40,.072)
  box(1,-1.88,.582,1.28,.28,.035,.18)
  box(0,-1.88,.60,1.28,.26,.012,.168)
  cylinder(2,-1.60,.651,1.39,.042,.067,.152)
  // Limestone reception desk, inset fluted emerald panelling, brass desk lamp.
  box(0,1.22,.48,.53,1.67,.96,.68)
  box(0,1.22,1,.52,1.84,.10,.80)
  box(1,1.22,.48,.879,1.52,.78,.035)
  for (let i=0; i<11; i++) box(2,.56 + .132*i,.48,.902,.026,.73,.019)
  box(2,1.22,.085,.91,1.59,.06,.03)
  cylinder(2,1.73,1.08,.62,.14,.14,.05)
  cylinder(2,1.73,1.28,.62,.027,.027,.38)
  cylinder(0,1.73,1.50,.62,.15,.27,.22)
  cylinder(3,1.73,1.385,.62,.244,.245,.018)
  // Planter and glowing opal wall fixtures (emissive geometry, no extra dynamic lights).
  cylinder(0,-3.21,.235,.39,.27,.19,.47)
  for (let i=0; i<9; i++) {
    const a = i * 2.4
    shape(4, new THREE.SphereGeometry(1, 7, 5).scale(.105,.27,.11).rotateZ(Math.sin(a)*.7),
      -3.21+Math.sin(a)*.14,.59+(i%3)*.14,.39+Math.cos(a)*.15)
  }
  for (const dx of [-2.62,0,2.22]) {
    cylinder(2,dx,2.29,-.81,.10,.10,.05)
    cylinder(3,dx,2.43,-.81,.08,.08,.27)
    cylinder(2,dx,2.57,-.81,.10,.10,.05)
  }
  for (const [i, list] of bins.entries()) {
    const merged = mergeGeometries(list)
    list.forEach(g => g.dispose())
    if (merged) { const mesh = new THREE.Mesh(merged,mats[i]); mesh.receiveShadow = i < 3; room.add(mesh) }
  }
  const point = (dx: number,dz: number) => ({ x:x+dx*Math.cos(yaw)+dz*Math.sin(yaw), z:z-dx*Math.sin(yaw)+dz*Math.cos(yaw) })
  // Furniture gets collision; the host stands behind the desk out of the aisle.
  for (const [dx,dz,hx,hz] of [[-1.77,.46,1.10,.42],[-1.8,1.31,.40,.40],[1.22,.53,.92,.50],[-3.21,.39,.27,.27]]) {
    const quarterTurn = Math.abs(Math.sin(yaw)) > .5
    obstacles.push({ kind:'box',...point(dx,dz), hx:quarterTurn?hz:hx, hz:quarterTurn?hx:hz })
  }
  // Defer the rig until the playable world opens. The title needs neither a skin texture nor an extra avatar.
  return { ...point(1.22, 1.86), placeHost: () => {
    void import('./humans.ts').then(({posedHuman}) => {
      const host = posedHuman(chain ? 'woman2' : 'man2', {
        pose:'stand', height: chain ? 1.68 : 1.78, detail:.35,
        look: { top:chain ? 0x41695a : 0xe3d6b5, bottom:0x133a2f, shoes:0x17291e },
      })
      host.name = chain ? 'Chain Gallery host' : 'Meme Gallery host'
      host.position.set(1.22,0,-.27)
      host.userData.camPass = true
      room.add(host)
    }).catch(() => { /* Furniture and the host prompt still work when a model cannot load. */ })
  } }
}
