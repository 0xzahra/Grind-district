import { hallCrowd, ATTENDEES, type CrowdSpot } from './hallCrowd.ts'
// The Grind Metro: a raised line round the city with branches out to Grind Park and the airport, and a three-car
// train that runs all day, stopping at six stations. Board at a station entrance in the street (a $2 fare), ride above the city
// with the camera following, and the gold button gets you off at the next stop. Loaded after the city opens.
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

import { STATIONS, CTRL, AWAY, type StationId } from './metroRoute.ts'
import type { Obstacle, Pocket } from './physics.ts'
import { coachKit,platformKit } from './metroCoach.ts'
import { METRO_CRUISE, METRO_ACCEL, METRO_BRAKE, curveRailLimit, approachRailLimit } from './transportMotion.ts'
import { posedHuman } from './humans.ts'
export { STATIONS, type StationId }
const DECK = 7.2 // top of the viaduct
const CAR = 10.4, CARS = 3, CRUISE = METRO_CRUISE, ACC = METRO_ACCEL, BRAKE = METRO_BRAKE, DWELL = 5

export function createMetro(scene: THREE.Scene, deps: { onArrive: (s: StationId) => void; onView?: (inside: boolean) => void }) {
  const curve = new THREE.CatmullRomCurve3(CTRL.map(([x, z]) => new THREE.Vector3(x, 0, z)), true, 'centripetal')
  const L = curve.getLength()
  const N = Math.round(L)
  const pts = curve.getSpacedPoints(N).slice(0, N).map((v) => ({ x: v.x, z: v.z }))
  const at = (s: number) => { const f = (((s % N) + N) % N), i = Math.floor(f), j = (i + 1) % N, u = f - i; const a = pts[i]!, b = pts[j]!; return { x: a.x + (b.x - a.x) * u, z: a.z + (b.z - a.z) * u, h: Math.atan2(b.x - a.x, b.z - a.z) } }
  const stops = STATIONS.map((st) => { let best = 0, bd = Infinity; pts.forEach((p, i) => { const d = Math.hypot(p.x - st.at[0], p.z - st.at[1]); if (d < bd) { bd = d; best = i } }); return { ...st, s: __STUDIO_TITLE__ ? (best + CAR*CARS/2) % N : best, platformS: best } }).sort((a, b) => a.s - b.s)

  // Precompute safe curve speed without a per-frame curve allocation. The forward envelope also slows the train before bends.
  const limits=pts.map((_,i)=>curveRailLimit(at(i-8).h,at(i+8).h,16))
  const group = new THREE.Group(); group.name = 'metro'
  const concrete = new THREE.MeshStandardMaterial({ color: 0xcfcac0, roughness: 0.85 })
  const steel = new THREE.MeshStandardMaterial({ color: 0x8a8f96, roughness: 0.35, metalness: 0.8 })
  // Viaduct: a beam every 2 m along the line, a pillar every 16 m, two rails.
  const beamGeo = new THREE.BoxGeometry(3.4, 1.1, 2.06)
  const nB = Math.floor(N / 2)
  const beams = new THREE.InstancedMesh(beamGeo, concrete, nB)
  const rails = new THREE.InstancedMesh(new THREE.BoxGeometry(0.12, 0.16, 2.06), steel, nB * 2)
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), one = new THREE.Vector3(1, 1, 1), v = new THREE.Vector3()
  for (let k = 0; k < nB; k++) {
    const p = at(k * 2 + 1)
    q.setFromAxisAngle(Y, p.h)
    beams.setMatrixAt(k, m.compose(v.set(p.x, DECK - 0.55, p.z), q, one))
    for (const s of [-1, 1]) rails.setMatrixAt(k * 2 + (s > 0 ? 1 : 0), m.compose(v.set(p.x + Math.cos(p.h) * 0.72 * s, DECK + 0.08, p.z - Math.sin(p.h) * 0.72 * s), q, one))
  }
  if (__STUDIO_TITLE__) {
    const ties = new THREE.InstancedMesh(new THREE.BoxGeometry(2.18,.10,.24),new THREE.MeshStandardMaterial({color:0x64594b,roughness:.93}),N*2)
    ties.name='Metro rail ties'
    for(let i=0;i<N*2;i++){const p=at(i/2);q.setFromAxisAngle(Y,p.h);ties.setMatrixAt(i,m.compose(v.set(p.x,DECK+.045,p.z),q,one))}
    ties.userData.ghost=true;ties.raycast=()=>undefined;group.add(ties)
    // Continuous side barriers on curves and a dark ballast bed beneath sleepers (two additional instanced draws).
    const barriers=new THREE.InstancedMesh(new THREE.BoxGeometry(.13,.46,2.15),concrete,nB*2)
    const ballast=new THREE.InstancedMesh(new THREE.BoxGeometry(2.5,.055,2.14),new THREE.MeshStandardMaterial({color:0x555957,roughness:1}),nB)
    for(let i=0;i<nB;i++){const p=at(i*2+1);q.setFromAxisAngle(Y,p.h);ballast.setMatrixAt(i,m.compose(v.set(p.x,DECK+.015,p.z),q,one));for(const side of [-1,1])barriers.setMatrixAt(i*2+(side>0?1:0),m.compose(v.set(p.x+Math.cos(p.h)*1.61*side,DECK+.23,p.z-Math.sin(p.h)*1.61*side),q,one))}
    for(const ob of [barriers,ballast]){ob.userData.ghost=true;ob.raycast=()=>undefined;group.add(ob)}
  }
  const nP = Math.floor(N / 16)
  const pillars = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.55, 0.7, DECK - 1.1, 12).translate(0, (DECK - 1.1) / 2, 0), concrete, nP)
  const pillarSpots: Array<{ x: number; z: number }> = []
  for (let k = 0; k < nP; k++) { const p = at(k * 16 + 8); pillarSpots.push({ x: p.x, z: p.z }); pillars.setMatrixAt(k, m.makeTranslation(p.x, 0, p.z)) }
  for (const im of [beams, rails, pillars]) { im.castShadow = true; im.receiveShadow = true; im.userData.ghost = true; im.raycast = () => undefined; group.add(im) }
  // Stations: a platform, a metal canopy and the name on a sign, beside the line; a totem at the street entrance.
  const signTex = (txt: string) => {
    const c = document.createElement('canvas'); c.width = 512; c.height = 112
    const g = c.getContext('2d')!
    g.fillStyle = '#0f1a14'; g.fillRect(0, 0, 512, 112)
    g.fillStyle = '#2bd46b'; g.beginPath(); g.arc(56, 56, 38, 0, Math.PI * 2); g.fill()
    g.fillStyle = '#0f1a14'; g.font = '900 52px "Inter Variable", Inter, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('M', 56, 60)
    g.fillStyle = '#ffffff'; g.font = '700 46px "Inter Variable", Inter, system-ui, sans-serif'; g.textAlign = 'left'; g.fillText(txt, 112, 60)
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.5, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.3 })
  }
  // A sign face on both sides, back to back in one mesh, so the name reads the right way round from behind too
  // (a single double-sided face shows it mirrored).
  const twoFace = (w: number, h: number) => mergeGeometries([new THREE.PlaneGeometry(w, h), new THREE.PlaneGeometry(w, h).rotateY(Math.PI)])!
  // The big M on the ticket hall's totem, both faces, merged for every hall into one draw.
  const mFaces: THREE.BufferGeometry[] = []
  const mMat = (() => {
    const c = document.createElement('canvas'); c.width = 128; c.height = 128
    const g = c.getContext('2d')!
    g.fillStyle = '#1fb85a'; g.fillRect(0, 0, 128, 128)
    g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 6; g.strokeRect(9, 9, 110, 110)
    g.fillStyle = '#ffffff'; g.font = '900 84px "Inter Variable", Inter, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('M', 64, 70)
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.45, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.35 })
  })()
  // Platform canopies and ticket-hall roofs are solid light metal: see-through glass read as a blue slab floating over the sea.
  const roofM = new THREE.MeshStandardMaterial({ color: 0xe6e9ec, roughness: 0.45, metalness: 0.35 })
  // Street entrances (in the city): a ticket hall at the foot of a real staircase up to the platform, with ticket
  // machines and gates. All the stations' pieces are merged by material, so they cost a handful of draws in all.
  const parts: Record<'stone' | 'metal' | 'glass' | 'lit' | 'green', THREE.BufferGeometry[]> = { stone: [], metal: [], glass: [], lit: [], green: [] }
  const entrances: Array<{ id: StationId; title: string; x: number; z: number }> = []
  const pockets: Pocket[] = []
  const solid: Obstacle[] = []
  const entrance = (p: { x: number; z: number; h: number }, id: StationId, title: string) => {
    const c = Math.cos(p.h), sn = Math.sin(p.h)
    const put = (k: keyof typeof parts, w: number, hgt: number, d: number, lx: number, y: number, lz: number, tilt = 0) => {
      const g = new THREE.BoxGeometry(w, hgt, d)
      if (tilt) g.rotateX(tilt)
      g.rotateY(p.h).translate(p.x + lx * c + lz * sn, y, p.z - lx * sn + lz * c)
      parts[k].push(g)
    }
    // the stairs: 24 steps from the street up to the platform's end, a landing and two handrails
    const STEPS = 24, run = 0.46, rise = DECK / STEPS, x0 = 6.4, z0 = -3.4
    for (let i = 0; i < STEPS; i++) put('stone', 1.9, rise * (i + 1), run, x0, (rise * (i + 1)) / 2, z0 - (STEPS - 1 - i) * run - run / 2 - 0.6)
    put('stone', 1.9, 0.3, 1.2, x0, DECK - 0.15, z0)
    const len = STEPS * run, ang = Math.atan2(DECK, len)
    for (const sx of [-1, 1]) {
      put('metal', 0.06, 0.06, Math.hypot(len, DECK), x0 + sx * 0.98, DECK / 2 + 0.95, z0 - 0.6 - len / 2, -ang)
      for (let k = 0; k <= 4; k++) { const f = k / 4; put('metal', 0.05, 0.95, 0.05, x0 + sx * 0.98, DECK * (1 - f) + 0.47, z0 - 0.6 - len * f) }
    }
    // the ticket hall at the foot: a canopy on four posts, two lit ticket machines, three gates, a big M
    const fz = z0 - 0.6 - len - 2.4
    put('glass', 4.6, 0.1, 3.8, x0, 3.2, fz)
    for (const sx of [-2.2, 2.2]) for (const sz of [-1.8, 1.8]) put('metal', 0.12, 3.2, 0.12, x0 + sx, 1.6, fz + sz)
    put('stone', 4.6, 0.05, 3.8, x0, 0.025, fz)
    for (const sx of [-1.6, -0.95]) { put('metal', 0.55, 1.6, 0.4, x0 + sx, 0.8, fz + 1.2); put('lit', 0.42, 0.5, 0.02, x0 + sx, 1.25, fz + 0.99) }
    for (const sx of [-0.2, 0.55, 1.3]) { put('metal', 0.18, 1.0, 0.7, x0 + sx, 0.5, fz + 0.1); put('green', 0.2, 0.05, 0.3, x0 + sx, 1.02, fz - 0.05) }
    put('metal', 0.14, 4.2, 0.14, x0 + 2.9, 2.1, fz - 2.2)
    put('green', 0.9, 0.9, 0.12, x0 + 2.9, 4.4, fz - 2.2)
    for (const side of [1, -1]) {
      const g = new THREE.PlaneGeometry(0.84, 0.84)
      if (side < 0) g.rotateY(Math.PI)
      const lx = x0 + 2.9, lz = fz - 2.2 + side * 0.065
      g.rotateY(p.h).translate(p.x + lx * c + lz * sn, 4.4, p.z - lx * sn + lz * c)
      mFaces.push(g)
    }
    // the station's name over the hall's front, lit, readable from the street
    const board = new THREE.Mesh(twoFace(3.4, 0.74), signTex(`${title} · Tickets`))
    board.position.set(p.x + x0 * c + (fz - 1.92) * sn, 3.62, p.z - x0 * sn + (fz - 1.92) * c); board.rotation.y = p.h + Math.PI
    board.userData.ghost = true; board.raycast = () => undefined; group.add(board)
    // where the hall's door is, in the world: the spot players walk up to
    const lx = x0, lz = fz - 1.6
    entrances.push({ id, title, x: p.x + lx * c + lz * sn, z: p.z - lx * sn + lz * c })
    // The ground players can walk on out here (past the city's edge): from the street stop under the viaduct to
    // the ticket hall and the foot of the stairs. The stairs, the hall's posts and machines are solid.
    const w = (ax: number, az: number) => ({ x: p.x + ax * c + az * sn, z: p.z - ax * sn + az * c })
    const st = STATIONS.find((q) => q.id === id)
    const pts = [w(-2, -17), w(-2, 17), w(9.5, -17), w(9.5, 17), w(x0 - 3.2, fz - 3.4), w(x0 + 3.2, fz - 3.4), w(x0 - 3.2, fz + 2), w(x0 + 3.2, fz + 2)]
    if (st) pts.push({ x: st.street[0], z: st.street[1] })
    pockets.push({ minX: Math.min(...pts.map((q) => q.x)), maxX: Math.max(...pts.map((q) => q.x)), minZ: Math.min(...pts.map((q) => q.z)), maxZ: Math.max(...pts.map((q) => q.z)) })
    for (let t = 1.2; t <= len + 0.6; t += 1.4) { const q = w(x0, z0 - 0.6 - len + t); solid.push({ kind: 'circle', x: q.x, z: q.z, r: 1.0 }) }
    { const q = w(x0, z0); solid.push({ kind: 'circle', x: q.x, z: q.z, r: 1.0 }) }
    for (const sx of [-2.2, 2.2]) for (const sz of [-1.8, 1.8]) { const q = w(x0 + sx, fz + sz); solid.push({ kind: 'circle', x: q.x, z: q.z, r: 0.18 }) }
    { const q = w(x0 - 1.28, fz + 1.2); solid.push({ kind: 'circle', x: q.x, z: q.z, r: 0.6 }) }
    { const q = w(x0 + 2.9, fz - 2.2); solid.push({ kind: 'circle', x: q.x, z: q.z, r: 0.2 }) }
  }
  const platformFurniture=__STUDIO_TITLE__?platformKit():null
  const platformSeats:CrowdSpot[]=[]
  for (const st of stops) {
    const p = at(st.platformS)
    const sg = new THREE.Group()
    const plat = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.35, 34), concrete); plat.position.set(3.6, DECK - 0.15, 0); plat.receiveShadow = true; sg.add(plat)
    const edge = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.02, 34), new THREE.MeshStandardMaterial({ color: 0xf2c230, roughness: 0.6 })); edge.position.set(1.95, DECK + 0.04, 0); sg.add(edge)
    const roof = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.12, 30), roofM); roof.position.set(3.4, DECK + 3.3, 0); sg.add(roof)
    for (const z of [-13, -4, 5, 13]) { const c = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.3, 0.14), steel); c.position.set(5.2, DECK + 1.65, z); sg.add(c) }
    const sign = new THREE.Mesh(twoFace(3.6, 0.8), signTex(st.title)); sign.position.set(5.12, DECK + 2.4, 0); sign.rotation.y = -Math.PI / 2; sg.add(sign)
    if(platformFurniture){
      const f=platformFurniture.clone();f.position.y=DECK;sg.add(f)
      const c=Math.cos(p.h),sn=Math.sin(p.h)
      for(const lz of [-9.9,8.2])platformSeats.push({x:p.x+4.57*c+lz*sn,y:DECK+.03,z:p.z-4.57*sn+lz*c,yaw:p.h-Math.PI/2})
    }
    sg.position.set(p.x, 0, p.z); sg.rotation.y = p.h
    sg.traverse((o) => { o.userData.ghost = true; o.castShadow = true })
    group.add(sg)
    if (!AWAY.includes(st.id)) entrance(p, st.id, st.title)
    if (!AWAY.includes(st.id)) {
      // The station's stop on the street, at the city's edge where players can reach it: the name, a "Tickets"
      // board and a lit ticket machine (players stood by the Raceway sign not knowing where to buy a ticket or how
      // to get up, 2 Dec). The machine joins the merged station parts, so it adds no draws.
      const totem = new THREE.Group()
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.8, 0.16), steel); post.position.y = 1.4; totem.add(post)
      const board = new THREE.Mesh(twoFace(1.8, 0.4), signTex(st.title)); board.position.y = 2.6; totem.add(board)
      const tix = new THREE.Mesh(twoFace(1.8, 0.4), signTex('Tickets & stairs · $2')); tix.position.y = 2.12; totem.add(tix)
      const tx = st.street[0] + 1.4, tz = st.street[1]
      totem.position.set(tx, 0, tz); totem.lookAt(0, 0, 0); totem.position.y = 0
      totem.traverse((o) => { o.userData.ghost = true })
      group.add(totem)
      const yaw = Math.atan2(-tx, -tz), c = Math.cos(yaw), sn = Math.sin(yaw)
      const put = (k: keyof typeof parts, w: number, hgt: number, d: number, lx: number, y: number, lz: number) => {
        parts[k].push(new THREE.BoxGeometry(w, hgt, d).rotateY(yaw).translate(tx + lx * c + lz * sn, y, tz - lx * sn + lz * c))
      }
      put('metal', 0.62, 1.55, 0.42, 0.95, 0.775, 0)
      put('lit', 0.46, 0.4, 0.02, 0.95, 1.18, 0.22)
      put('green', 0.3, 0.05, 0.03, 0.95, 0.78, 0.22)
      put('green', 0.62, 0.12, 0.44, 0.95, 1.6, 0)
      solid.push({ kind: 'circle', x: tx + 0.95 * c, z: tz - 0.95 * sn, r: 0.45 })
    }
  }

  {
    const mats: Record<keyof typeof parts, THREE.Material> = {
      stone: concrete, metal: steel, glass: roofM,
      lit: new THREE.MeshStandardMaterial({ color: 0x9fe8ff, emissive: 0x4fc8ff, emissiveIntensity: 0.9, roughness: 0.3 }),
      green: new THREE.MeshStandardMaterial({ color: 0x1fb85a, emissive: 0x1fb85a, emissiveIntensity: 0.5, roughness: 0.4 }),
    }
    for (const k of Object.keys(parts) as Array<keyof typeof parts>) {
      if (!parts[k].length) continue
      const mesh = new THREE.Mesh(mergeGeometries(parts[k]), mats[k])
      for (const g of parts[k]) g.dispose()
      mesh.castShadow = true; mesh.receiveShadow = true; mesh.userData.ghost = true; mesh.raycast = () => undefined
      group.add(mesh)
    }
    if (mFaces.length) {
      const mesh = new THREE.Mesh(mergeGeometries(mFaces), mMat)
      for (const g of mFaces) g.dispose()
      mesh.userData.ghost = true; mesh.raycast = () => undefined
      group.add(mesh)
    }
  }

  // The train: three cars, white with a green band and a dark window strip, rounded noses at both ends.
  const white = new THREE.MeshStandardMaterial({ color: __STUDIO_TITLE__?0xece4d2:0xf3f3ef, roughness: __STUDIO_TITLE__?.22:.3, metalness: __STUDIO_TITLE__?.27:.15 })
  const band = new THREE.MeshStandardMaterial({ color: __STUDIO_TITLE__?0x174e40:0x1fb85a, roughness: __STUDIO_TITLE__?.29:.4, metalness:__STUDIO_TITLE__?.2:0 })
  const win = new THREE.MeshStandardMaterial({ color: 0x0f1820, roughness: 0.08, metalness: 0.5, emissive: 0x2a3a48, emissiveIntensity: 0.25 })
  const cars: THREE.Group[] = []
  // The legacy exterior is three solid boxes. Its horizontal faces are visible from
  // inside at seat height and fill the cabin with a solid green slab. Studio renders
  // the authored cabin shell and its genuine window openings while seated.
  const middleSkin: THREE.Object3D[] = []
  const doors: (readonly [THREE.Mesh,THREE.Mesh])[]=[]
  const coach=__STUDIO_TITLE__?coachKit(CAR):null
  let doorFraction=-1
  for (let k = 0; k < CARS; k++) {
    const c = new THREE.Group()
    const body = new THREE.Mesh((__STUDIO_TITLE__?new RoundedBoxGeometry(2.7,2.6,CAR-.6,2,.16):new THREE.BoxGeometry(2.7, 2.6, CAR - 0.6)), white); body.position.y = 1.55; c.add(body)
    const w = new THREE.Mesh((__STUDIO_TITLE__?new RoundedBoxGeometry(2.74,.85,CAR-1.4,2,.06):new THREE.BoxGeometry(2.74, 0.85, CAR - 1.4)), win); w.position.y = 1.95; c.add(w)
    const b = new THREE.Mesh(new THREE.BoxGeometry(2.74, 0.22, CAR - 0.7), band); b.position.y = 1.2; c.add(b)
    const skirt = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.5, CAR - 0.8), new THREE.MeshStandardMaterial({ color: 0x3a3d42, roughness: 0.6 })); skirt.position.y = 0.25; c.add(skirt)
    if (k === 1) { body.name="metro-middle-exterior-body";w.name="metro-middle-exterior-window-strip";b.name="metro-middle-exterior-band";middleSkin.push(body,w,b) }
    if (coach) {
      body.position.y+=.11; skirt.scale.set(.68,.66,.63); skirt.position.y=.39
      const exteriorFittings=coach.fixed.clone();c.add(exteriorFittings)
      const a=coach.leaves[0].clone(),d=coach.leaves[1].clone();c.add(a,d);doors.push([a,d])
      // The exterior plug-door recesses are opaque geometry. From inside the
      // actual cabin has its own door/window frames, so hide the exterior
      // fittings too (not just the shell) to expose the real scenery.
      if(k===1){
        exteriorFittings.name='metro-middle-exterior-fittings'
        a.name='metro-middle-exterior-door-a';d.name='metro-middle-exterior-door-b'
        middleSkin.push(exteriorFittings,a,d)
      }
    }
    if (k === 0 || k === CARS - 1) {
      const nose = new THREE.Mesh(new THREE.SphereGeometry(1.35, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), white); nose.rotation.x = k === 0 ? Math.PI / 2 : -Math.PI / 2; nose.scale.set(1, __STUDIO_TITLE__?2.05:1.6, .95); nose.position.set(0, 1.5, (k === 0 ? 1 : -1) * (CAR / 2 - 0.3)); c.add(nose)
      const screen = new THREE.Mesh(new THREE.SphereGeometry(1.37, 18, 8, 0, Math.PI * 2, 0.25, 0.7), win); screen.rotation.x = k === 0 ? Math.PI / 2 : -Math.PI / 2; screen.scale.set(1, __STUDIO_TITLE__?2.05:1.6, .95); screen.position.copy(nose.position); c.add(screen)
      if(__STUDIO_TITLE__){const direction=k===0?1:-1;const lampMat=new THREE.MeshStandardMaterial({color:0xe8f4fa,emissive:0xf4fbff,emissiveIntensity:.45,roughness:.28});for(const side of [-1,1]){const lamp=new THREE.Mesh(new THREE.SphereGeometry(.13,12,8),lampMat);lamp.scale.set(1.8,.50,.76);lamp.position.set(side*.62,1.27,direction*(CAR/2+1.74));c.add(lamp)}}
    }
    c.traverse((o) => { o.castShadow = true; o.userData.ghost = true; o.raycast = () => undefined })
    group.add(c)
    cars.push(c)
  }
  if(__STUDIO_TITLE__){
    const commuters=new THREE.Group();commuters.name='metro-platform-commuters';group.add(commuters)
    hallCrowd(commuters,platformSeats,ATTENDEES.slice(0,2),{cap:platformSeats.length,seatY:.61})
  }
  scene.add(group)

  // Inside the middle car (2 Dec: riders wanted to sit in the train and look out, not chase it from outside):
  // a floor, wall panels under and over the windows, a lit ceiling, bench seats down both sides, grab poles,
  // end walls with the route map, and a few seated passengers. The car's own body is a box seen only from outside
  // (its faces cull from within), so from a seat the city shows through the window band. Drawn only while you
  // ride inside: a handful of merged draws.
  const inner = new THREE.Group(); inner.visible = false; cars[1]!.add(inner)
  {
    const FL = 0.56, CE = 2.8, HW = 1.28, HL = (CAR - 1.2) / 2
    const bag: Record<'wall' | 'floor' | 'seat' | 'metal' | 'light' | 'trim', THREE.BufferGeometry[]> = { wall: [], floor: [], seat: [], metal: [], light: [], trim: [] }
    const bx = (k: keyof typeof bag, w: number, h: number, d: number, x: number, y: number, z: number) => bag[k].push(new THREE.BoxGeometry(w, h, d).translate(x, y, z))
    bx('floor', HW * 2, 0.04, HL * 2, 0, FL - 0.02, 0)
    bx('wall', HW * 2, 0.04, HL * 2, 0, CE + 0.02, 0)
    for (const sx of [-1, 1]) {
      bx('wall', 0.05, 1.525 - FL + 0.1, HL * 2, sx * HW, (FL + 1.525 + 0.1) / 2, 0) // under the windows
      bx('wall', 0.05, CE - 2.375 + 0.05, HL * 2, sx * HW, (2.375 + CE) / 2, 0) // over them
      for (let z = -HL; z <= HL + 0.01; z += 1.5) bx('metal', 0.08, 0.86, 0.1, sx * (HW - 0.02), 1.95, z) // window pillars
      bx('metal', 0.08, 0.05, HL * 2, sx * (HW - 0.03), 1.53, 0) // sill
      for (const [z0, z1] of [[-HL + 0.3, -0.9], [0.9, HL - 0.3]] as const) {
        if(__STUDIO_TITLE__) {
          // Rounded, individually upholstered seats. Merge with the existing seat batch, not one draw per chair.
          const n=Math.max(1,Math.round((z1-z0)/.54)), sw=(z1-z0)/n
          for(let j=0;j<n;j++){
            const z=z0+(j+.5)*sw, x=sx*(HW-.30)
            bag.seat.push(new RoundedBoxGeometry(.53,.125,sw-.018,2,.045).translate(x,FL+.426,z))
            bag.seat.push(new RoundedBoxGeometry(.125,.54,sw-.018,2,.052).rotateZ(sx*.11).translate(sx*(HW-.09),FL+.74,z))
            bx('trim',.024,.014,sw-.060,sx*(HW-.55),FL+.445,z)
            if(j===0||j===n-1)bx('trim',.45,.029,.024,x,FL+.65,z+(j===0?-1:1)*(sw*.43))
          }
        } else {
          bx('seat', 0.5, 0.12, z1 - z0, sx * (HW - 0.3), FL + 0.42, (z0 + z1) / 2) // cushion
          bx('seat', 0.1, 0.5, z1 - z0, sx * (HW - 0.07), FL + 0.72, (z0 + z1) / 2) // back
        }
        bx('metal', 0.42, 0.4, z1 - z0, sx * (HW - 0.3), FL + 0.18, (z0 + z1) / 2) // base
      }
      if(__STUDIO_TITLE__){
        for(let z=-3.6;z<4;z+=1.05) {
          bag.metal.push(new THREE.CylinderGeometry(.012,.012,.16,6).translate(sx*.62,CE-.33,z))
          bag.seat.push(new THREE.TorusGeometry(.069,.014,4,12).rotateY(Math.PI/2).translate(sx*.62,CE-.48,z))
          if(Math.abs(z)>1.1)bx('metal',.42,.012,.014,sx*(HW-.3),FL+.486,z)
        }
        bx('light',.025,.015,HL*2-.3,sx*.7,FL+.02,0)
        // Brass jambs, dark wainscot and slim integrated ceiling lighting give the coach a consistent design.
        bx('trim',.024,.038,HL*2-.06,sx*(HW-.065),1.49,0)
        bx('trim',.032,.031,HL*2-.06,sx*(HW-.065),2.39,0)
        bx('trim',.022,.035,HL*2-.06,sx*.49,CE-.045,0)
        for(const z of [-.91,.91])bx('trim',.029,1.66,.033,sx*(HW-.049),FL+.83,z)
      }
      bx('metal', 0.04, 0.04, HL * 2, sx * 0.62, CE - 0.25, 0) // grab rail
      bx('light', 0.22, 0.03, HL * 2 - 0.6, sx * 0.55, CE - 0.01, 0) // light strip
      for (const z of [-2.6, 0, 2.6]) bag.metal.push(new THREE.CylinderGeometry(0.025, 0.025, CE - FL, 8).translate(sx * 0.52, (FL + CE) / 2, z))
    }
    const mats = {
      wall: new THREE.MeshStandardMaterial({ color: __STUDIO_TITLE__?0xf5ebd9:0xeef1f2, roughness: 0.55, emissive: __STUDIO_TITLE__?0x82725e:0x8a9298, emissiveIntensity: 0.35 }),
      floor: new THREE.MeshStandardMaterial({ color: __STUDIO_TITLE__?0x545b55:0x4a5058, roughness: 0.8, emissive: 0x1a1d21, emissiveIntensity: 0.4 }),
      seat: new THREE.MeshStandardMaterial({ color: __STUDIO_TITLE__?0x236047:0x1f9a58, roughness: 0.75, emissive: 0x0b3a20, emissiveIntensity: 0.45 }),
      metal: new THREE.MeshStandardMaterial({ color: 0xc9ced4, roughness: 0.3, metalness: 0.7, emissive: 0x3a3f45, emissiveIntensity: 0.4 }),
      light: new THREE.MeshBasicMaterial({ color: 0xfff8e6 }),
      trim: new THREE.MeshStandardMaterial({color:0xc8ab75,roughness:.34,metalness:.64,emissive:0x493620,emissiveIntensity:.2}),
    }
    for (const k of Object.keys(bag) as Array<keyof typeof bag>) {
      if(!bag[k].length)continue
      // RoundedBoxGeometry is non-indexed; normalize only the mixed Studio seat batch.
      const parts=__STUDIO_TITLE__&&k==='seat'?bag[k].map(g=>g.index?g.toNonIndexed():g):bag[k]
      const mesh = new THREE.Mesh(mergeGeometries(parts), mats[k]); for (const g of new Set([...bag[k],...parts])) g.dispose()
      mesh.userData.ghost = true; mesh.raycast = () => undefined; inner.add(mesh)
    }
    // End walls: the door to the next car and the line map.
    const endTex = (() => {
      const c = document.createElement('canvas'); c.width = 512; c.height = 448
      const g = c.getContext('2d')!
      g.fillStyle = __STUDIO_TITLE__?'#f5ebd9':'#eef1f2'; g.fillRect(0, 0, 512, 448)
      g.fillStyle = __STUDIO_TITLE__?'#174e40':'#2b3138'; g.fillRect(176, 40, 160, 408) // the door
      if(__STUDIO_TITLE__){g.strokeStyle='#c8ab75';g.lineWidth=6;g.strokeRect(176,40,160,408);g.fillStyle='#d4c0a0';g.fillRect(186,246,140,8)}
      g.fillStyle = '#8fb6c8'; g.fillRect(196, 70, 120, 150) // its window
      g.fillStyle = '#0f1a14'; g.fillRect(12, 40, 150, 160); g.fillRect(350, 40, 150, 160)
      g.fillStyle = '#2bd46b'; g.font = '900 30px "Inter Variable", Inter, system-ui, sans-serif'; g.textAlign = 'center'
      g.fillText('GRIND', 87, 82); g.fillText('METRO', 87, 116); g.fillStyle = '#ffffff'; g.font = '700 20px "Inter Variable", Inter, system-ui, sans-serif'; g.fillText('Mind the gap', 87, 160)
      g.strokeStyle = '#2bd46b'; g.lineWidth = 6; g.beginPath(); g.moveTo(370, 70); g.lineTo(370, 180); g.stroke()
      g.fillStyle = '#ffffff'; g.textAlign = 'left'; g.font = '700 18px "Inter Variable", Inter, system-ui, sans-serif'
      STATIONS.slice(0, 6).forEach((st, i) => { g.beginPath(); g.arc(370, 74 + i * 21, 6, 0, Math.PI * 2); g.fill(); g.fillText(st.title, 384, 80 + i * 21) })
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t
    })()
    const endMat = new THREE.MeshStandardMaterial({ map: endTex, roughness: 0.6, emissive: 0xffffff, emissiveMap: endTex, emissiveIntensity: 0.35 })
    for (const sz of [-1, 1]) {
      const e = new THREE.Mesh(new THREE.PlaneGeometry(HW * 2, CE - FL), endMat)
      e.position.set(0, (FL + CE) / 2, sz * HL); e.rotation.y = sz > 0 ? Math.PI : 0
      e.userData.ghost = true; e.raycast = () => undefined; inner.add(e)
    }
    // A faint tint on the glass, so the windows read as windows.
    const glassMat = new THREE.MeshBasicMaterial({ color: 0xcfe8ff, transparent: true, opacity: 0.08, depthWrite: false })
    for (const sx of [-1, 1]) {
      const gl = new THREE.Mesh(new THREE.PlaneGeometry(HL * 2, 0.86), glassMat)
      gl.position.set(sx * (HW + 0.02), 1.95, 0); gl.rotation.y = sx > 0 ? -Math.PI / 2 : Math.PI / 2
      gl.userData.ghost = true; gl.raycast = () => undefined; inner.add(gl)
    }
  }
  // Fellow passengers, drawn the first time you ride inside.
  let people = false
  const addPeople = () => {
    if (people) return
    people = true
    const seats: Array<[string, number, number, number]> = [['woman2', 1, 2.4, 0x2f6fe4], ['man3', 1, -3.4, 0xd8a03a], ['woman4', -1, 3.2, 0xb03a6a], ['man1', -1, 1.6, 0x3a8a5a]]
    for (const [model, sx, z, top] of seats) {
      const h = posedHuman(model as Parameters<typeof posedHuman>[0], { pose: 'sit', seatY: 0.48, look: { top }, detail: 0.5, restHands: __STUDIO_TITLE__ })
      h.name = 'metro-passenger'
      h.position.set(sx * 0.95, 0.56, z); h.rotation.y = sx > 0 ? -Math.PI / 2 : Math.PI / 2
      h.traverse((o) => { o.userData.ghost = true; o.raycast = () => undefined })
      inner.add(h)
    }
  }
  let inside = true
  const syncCabin = () => {
    const seated = riding && inside
    inner.visible = seated
    if (__STUDIO_TITLE__) for (const skin of middleSkin) skin.visible = !seated
    if (seated) addPeople()
  }
  const eyeV = new THREE.Vector3()

  // Running: cruise, brake into each stop, wait, go again. s is the head of the train along the line.
  let s = stops[0]!.s - 120
  let speed = CRUISE
  let wait = 0
  let next = 0
  let riding = false
  let stopAt: StationId | null = null
  const nextStop = () => stops[next % stops.length]!
  const ahead = (target: number) => (((target - s) % N) + N) % N
  // Which stop comes first from here.
  const pickNext = () => { let best = 0, bd = Infinity; stops.forEach((st, i) => { const d = ahead(st.s); if (d > 1 && d < bd) { bd = d; best = i } }); next = best }
  pickNext()

  const place = () => {
    if(doors.length){
      const raw=THREE.MathUtils.clamp(Math.min(DWELL-wait, wait)/.85,0,1), f=raw*raw*(3-2*raw)
      if(f!==doorFraction){doorFraction=f;for(const [a,b] of doors){a.position.z=-.418-.78*f;b.position.z=.418+.78*f}}
    }
    for (let k = 0; k < CARS; k++) {
      const center=s - k * CAR - CAR / 2, p=at(center)
      if(coach){
        // The body spans the two bogies; a single sampled point made the nose snap on curves.
        const front=at(center+CAR*.31), back=at(center-CAR*.31)
        p.x=(front.x+back.x)*.5;p.z=(front.z+back.z)*.5
        p.h=Math.atan2(front.x-back.x,front.z-back.z)
      }
      cars[k]!.position.set(p.x, DECK + 0.1, p.z)
      cars[k]!.rotation.y = p.h
    }
  }
  place()

  // HUD while riding: the next stop and how to get off.
  const hud = document.createElement('div'); hud.id = 'ride-hud'; hud.className = 'metro-hud'; hud.hidden = true
  const hb = document.createElement('b'); hb.className = 'rh-speed'; hb.textContent = 'M'
  const hl = document.createElement('span'); hl.className = 'rh-line'
  // Window seat or outside: one key on the ride bar.
  const viewKey = document.createElement('button'); viewKey.type = 'button'; viewKey.className = 'rh-view'
  if(coach){viewKey.style.minHeight='44px';hl.style.flexShrink='1'}
  const paintView = () => { viewKey.textContent = inside ? 'Outside view' : 'Window seat'; viewKey.setAttribute('aria-label', inside ? 'See the train from outside' : 'Sit inside by the window') }
  viewKey.onclick = () => { inside = !inside; syncCabin(); paintView(); deps.onView?.(inside) }
  paintView()
  const exitKey = document.createElement('button'); exitKey.type='button'; exitKey.className='rh-exit'; exitKey.hidden=!__STUDIO_TITLE__
  exitKey.onclick=()=>{if(riding&&!stopAt){stopAt=nextStop().id;paint()}}
  hud.append(hb, hl, viewKey, exitKey)
  document.body.append(hud)
  const paint = () => { const st = nextStop(); if(__STUDIO_TITLE__){hb.textContent=Math.round(speed*3.6)+' km/h'}; hl.textContent = wait > 0 ? `At ${stops[(next - 1 + stops.length) % stops.length]!.title}` : `Next: ${st.title}`; if (__STUDIO_TITLE__) { const label=stopAt===st.id?`Exiting at ${st.title}`:`Get off at ${st.title}`; if(exitKey.textContent!==label)exitKey.textContent=label;exitKey.disabled=!!stopAt }}

  let turbo = 1
  return {
    get riding() { return riding },
    get speed(){return speed},
    /** Tests only: run the line faster. */
    set turbo(n: number) { turbo = Math.max(1, Math.min(20, n)) },
    pillars: pillarSpots,
    /** Walkable ground past the city's edge at each city station, and what stands solid on it (with the viaduct's
     *  pillars inside those pockets). */
    pockets,
    solid: [...solid, ...pillarSpots.filter((q) => pockets.some((k) => q.x >= k.minX - 1 && q.x <= k.maxX + 1 && q.z >= k.minZ - 1 && q.z <= k.maxZ + 1)).map((q) => ({ kind: 'circle' as const, x: q.x, z: q.z, r: 0.85 }))],
    /** The ticket halls at the foot of each city station's stairs. */
    entrances,
    /** Get on at a station: the train pulls in there (or is already standing at it) and waits for you. */
    board(id: StationId) {
      const st = stops.find((x) => x.id === id)!
      s = st.s
      speed = 0
      wait = DWELL
      next = (stops.indexOf(st) + 1) % stops.length
      riding = true
      stopAt = null
      place()
      hud.hidden = false
      document.body.classList.add('riding', 'on-metro')
      syncCabin()
      paintView()
      paint()
    },
    /** Riding inside the car (a window seat) rather than watching from outside. */
    get inside() { return inside },
    /** The rider's eyes inside the middle car, and the car's heading. */
    eye(): { x: number; y: number; z: number; heading: number } {
      const c = cars[1]!; c.updateMatrixWorld(true)
      eyeV.set(-0.85, 1.72, __STUDIO_TITLE__ ? -1.45 : -2.4); c.localToWorld(eyeV)
      return { x: eyeV.x, y: eyeV.y, z: eyeV.z, heading: c.rotation.y }
    },
    /** Where to put the camera: the middle car. */
    view(): { x: number; z: number; y: number; heading: number } { const c=cars[1]!; return { x: c.position.x, z: c.position.z, y: DECK + 1.0, heading: c.rotation.y } },
    nextTitle: () => nextStop().title,
    nextId: () => nextStop().id,
    /** Get off at the next stop. */
    requestStop() { if (!stopAt) stopAt = nextStop().id; paint() },
    alight() { riding = false; stopAt = null; hud.hidden = true; syncCabin(); document.body.classList.remove('riding', 'on-metro') },
    tick(dt: number) {
      dt *= turbo
      if (wait > 0) {
        wait -= dt
        if (wait <= 0) { speed = 0.5 }
      } else {
        const st = nextStop()
        const d = ahead(st.s)
        const limit = Math.sqrt(2 * BRAKE * Math.max(0, d - 0.5))
        let curveLimit=limits[((Math.round(s)%N)+N)%N]!
        if(__STUDIO_TITLE__)for(let offset=5;offset<=105;offset+=5){const i=(((Math.round(s)+offset)%N)+N)%N;curveLimit=Math.min(curveLimit,approachRailLimit(limits[i]!,offset))}
        const want = Math.min(CRUISE, limit, __STUDIO_TITLE__?curveLimit:CRUISE)
        speed = speed < want ? Math.min(want, speed + ACC * dt) : Math.max(want, speed - BRAKE * dt)
        const travel=Math.max(0.2,speed)*dt
        s += Math.min(travel,d)
        if (travel >= d || d < 0.6) {
          // Arrived.
          s = st.s; speed = 0; wait = DWELL
          next = (next + 1) % stops.length
          if (riding && stopAt === st.id) { riding = false; stopAt = null; hud.hidden = true; syncCabin(); document.body.classList.remove('riding', 'on-metro'); deps.onArrive(st.id) }
        }
      }
      if (riding) paint()
      place()
    },
  }
}
export type Metro = ReturnType<typeof createMetro>
