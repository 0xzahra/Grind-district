import * as THREE from 'three'
import { type CarKind } from './cars.ts'
import { createFineFleet } from './fineFleet.ts'
import type { Graphics } from './logic.ts'
import type { Obstacle } from './physics.ts'
import { FLARE, MOUTH, MOUTH_ANG, MOUTH_R, RING_IN, RING_OUT, ROAD_HALF, TURN_C, TURN_R } from './lanes.ts'
import { pbrSet } from './pbrTex.ts'
import { CAMPUS_ARM, CROSSING_ALONG, STOP_OFFSET, type CampusPhase } from './campusCrossing.ts'

/**
 * Street infrastructure, all instanced and sharing a few materials: granite kerbs, paver sidewalks (CC0 Poly Haven
 * concrete_pavers), zebra crossings + stop lines, traffic lights, street name signs, bus shelters, bollards,
 * manholes, kerb drains, timber power poles with wires, park grass (CC0 leafy_grass), hedges, flower beds,
 * a railing round the basin, roundabout kerbs and a few parked cars (instanced car kit). Original geometry, no brands.
 */
export function createStreetscape(scene: THREE.Scene, o: { obstacles: Obstacle[]; graphics: Graphics }): (phase: CampusPhase) => void {
  const { obstacles, graphics } = o
  const low = graphics === 'low'
  const free = (x: number, z: number, r: number) => o.obstacles.every((b) => b.kind === 'circle' ? Math.hypot(x - b.x, z - b.z) > b.r + r : Math.abs(x - b.x) > b.hx + r || Math.abs(z - b.z) > b.hz + r)
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0)
  type T = { x: number; y?: number; z: number; ry?: number; sx?: number; sy?: number; sz?: number }
  const inst = (g: THREE.BufferGeometry, m: THREE.Material, list: T[], cast = false) => {
    if (!list.length) return
    const im = new THREE.InstancedMesh(g, m, list.length)
    list.forEach((t, i) => im.setMatrixAt(i, m4.compose(v.set(t.x, t.y ?? 0, t.z), q.setFromAxisAngle(Y, t.ry ?? 0), sc.set(t.sx ?? 1, t.sy ?? 1, t.sz ?? 1))))
    im.castShadow = cast && graphics === 'high'
    im.receiveShadow = !low
    im.userData.ghost = true
    im.raycast = () => undefined
    im.computeBoundingSphere()
    scene.add(im)
    return im
  }
  const paint = new THREE.MeshStandardMaterial({ color: 0x2d3133, roughness: 0.45, metalness: 0.6 })
  const granite = new THREE.MeshStandardMaterial({ color: 0x9c9890, roughness: 0.85 })
  const white = new THREE.MeshStandardMaterial({ color: 0xe9e7df, roughness: 0.75, polygonOffset: true, polygonOffsetFactor: -2 })
  const pavers = new THREE.MeshStandardMaterial({ ...pbrSet('concrete_pavers', 1), color: 0xd0cbc2, roughness: 1, polygonOffset: true, polygonOffsetFactor: -1 })
  const timber = new THREE.MeshStandardMaterial({ ...pbrSet('brown_planks_03', 1), color: 0x9a8670, roughness: 1 })
  const glass = new THREE.MeshStandardMaterial({ color: 0x9fb4bd, roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.28, depthWrite: false })

  // Arms of the cross road, from the roundabout's outer edge to where each turning circle flares out.
  const arms = [[1, 0], [-1, 0], [0, 1], [0, -1]] as const
  const A0 = RING_OUT + 1.6, A1 = FLARE
  // Kerbs and pavements run from the curved corner at the ring (MOUTH) out to the turning circle.
  const LEN = A1 - MOUTH, MID = (MOUTH + A1) / 2
  const along = (dx: number, dz: number, t: number, side: number) => ({ x: dx * t - dz * side, z: dz * t + dx * side, ry: dx ? 0 : Math.PI / 2 })

  // Kerbs (granite, 15 cm) and paver sidewalks on both sides of every arm.
  const kerbs: T[] = [], walks: T[] = []
  for (const [dx, dz] of arms) for (const s of [-1, 1]) {
    const k = along(dx, dz, MID, s * (ROAD_HALF + 0.08)); kerbs.push({ ...k, sx: LEN, y: 0.07 })
    const w = along(dx, dz, MID, s * (ROAD_HALF + 0.8)); walks.push({ ...w, sx: LEN, y: 0.02 })
  }
  inst(new THREE.BoxGeometry(1, 0.15, 0.18), granite, kerbs)
  {
    const g = new THREE.PlaneGeometry(1, 1.3).rotateX(-Math.PI / 2)
    const uv = g.getAttribute('uv') as THREE.BufferAttribute
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * LEN / 1.6, uv.getY(i) * 1.3 / 1.6)
    // Scale only x in the instance: pre-bake the UV for the full length so tiles stay square.
    inst(g, pavers, walks)
  }

  // Roundabout: granite kerbs on both edges of the ring (gaps where the arms join), dashed give-way lines at
  // every entry, zebra crossings on each arm just outside the ring, pedestrian signals beside them.
  const ringKerb: T[] = []
  const arc = (cx: number, cz: number, r: number, from: number, to: number, n: number) => {
    for (let k = 0; k < n; k++) {
      const ang = from + ((k + 0.5) / n) * (to - from)
      ringKerb.push({ x: cx + Math.cos(ang) * r, z: cz + Math.sin(ang) * r, y: 0.07, ry: -ang, sx: 0.18, sz: (Math.abs(to - from) * r) / n + 0.02 })
    }
  }
  arc(0, 0, RING_IN - 0.05, 0, Math.PI * 2, 72)
  // The outer kerb runs unbroken from one junction's curved corner to the next (no gaps, no stray asphalt).
  for (let q = 0; q < 4; q++) arc(0, 0, RING_OUT + 0.05, q * Math.PI / 2 + MOUTH_ANG, (q + 1) * Math.PI / 2 - MOUTH_ANG, 18)
  // The curved corners: each turns from the ring's edge into the arm's straight kerb.
  for (const [dx, dz] of arms) for (const sgn of [-1, 1]) {
    const cs = ROAD_HALF + MOUTH_R, cx = dx * MOUTH - dz * cs * sgn, cz = dz * MOUTH + dx * cs * sgn
    const k = RING_OUT / (RING_OUT + MOUTH_R), px = dx * MOUTH * k - dz * cs * k * sgn, pz = dz * MOUTH * k + dx * cs * k * sgn
    const lx = dx * MOUTH - dz * ROAD_HALF * sgn, lz = dz * MOUTH + dx * ROAD_HALF * sgn
    let a0 = Math.atan2(pz - cz, px - cx), a1 = Math.atan2(lz - cz, lx - cx)
    while (a1 - a0 > Math.PI) a1 -= Math.PI * 2
    while (a0 - a1 > Math.PI) a1 += Math.PI * 2
    arc(cx, cz, MOUTH_R - 0.08, a0, a1, 8)
  }
  // Turning circles at the arm ends: the kerb follows the circle round its far side, from one straight kerb to
  // the other, so each road visibly ends in a drop-off loop in front of the paved forecourt.
  const sweep = Math.acos((FLARE - TURN_C) / TURN_R) // half the arc, measured from straight outwards
  for (const [dx, dz] of arms) {
    const out = Math.atan2(dz, dx), n = 22, r = TURN_R + 0.05
    for (let k = 0; k < n; k++) {
      const ang = out - sweep + ((k + 0.5) / n) * sweep * 2
      ringKerb.push({ x: dx * TURN_C + Math.cos(ang) * r, z: dz * TURN_C + Math.sin(ang) * r, y: 0.07, ry: -ang, sx: 0.18, sz: (sweep * 2 * r) / n + 0.02 })
    }
  }
  inst(new THREE.BoxGeometry(1, 0.15, 1), granite, ringKerb)
  const stripes: T[] = [], stops: T[] = [], lights: T[] = [], campusLights: T[] = []
  for (const [a, [dx, dz]] of arms.entries()) {
    if (a === CAMPUS_ARM) {
      for (let k = -3; k <= 3; k++) stripes.push({ ...along(dx, dz, CROSSING_ALONG, k * 0.92), y: 0.014, sx: 0.53, sz: 2.2, ry: 0 })
      for (const dir of [-1, 1]) {
        stops.push({ ...along(dx, dz, CROSSING_ALONG - dir * STOP_OFFSET, dir * ROAD_HALF / 2), y: 0.014, sx: ROAD_HALF - 0.3, sz: 0.2, ry: 0 })
        // A slim lane arrow makes the right-hand traffic legible in both directions.
        const x = dir * ROAD_HALF / 2, z = -(CROSSING_ALONG + 4.7)
        stops.push({ x, z, y: 0.013, sx: 0.11, sz: 1.17 })
        for (const side of [-1, 1]) stops.push({ x: x + side * 0.18, z: z - dir * 0.49, y: 0.013, ry: side * dir * 0.66, sx: 0.12, sz: 0.59 })
        // Poles stand on opposite kerbs, facing the corresponding approaching lane.
        const options = [0, 0.45, -0.4, 0.92].map(dt => along(dx, dz, CROSSING_ALONG + dir * 1.9 + dt, dir * (ROAD_HALF + 0.48)))
        const p = options.find(p => free(p.x, p.z, 0.28))
        if (p) campusLights.push({ ...p, ry: dir > 0 ? 0 : Math.PI })
      }
    } else {
      for (let k = -2; k <= 2; k++) stripes.push({ ...along(dx, dz, A0 + 1.6, k * 1.1), y: 0.012, sx: dx ? 2.2 : 0.55, sz: dx ? 0.55 : 2.2, ry: 0 })
      for (const side of [-1, 1]) {
        const p = along(dx, dz, A0 + 3.2, side * (ROAD_HALF + 0.45))
        if (free(p.x, p.z, 0.3)) lights.push({ ...p, ry: Math.atan2(-dx, -dz) })
      }
    }
    for (let k = 0; k < 4; k++) stops.push({ ...along(dx, dz, RING_OUT + 0.5, -0.4 - k * 0.8), y: 0.012, sx: dx ? 0.25 : 0.5, sz: dx ? 0.5 : 0.25, ry: 0 })
  }
  const poles = [...lights, ...campusLights]
  const crossingPaint = inst(new THREE.BoxGeometry(1, 0.01, 1), white, [...stripes, ...stops])
  if (crossingPaint) crossingPaint.name = 'City crosswalk markings'
  inst(new THREE.CylinderGeometry(0.06, 0.07, 3.32, 8).translate(0, 1.66, 0), paint, poles, true)
  inst(new THREE.BoxGeometry(0.37, 0.96, 0.26).translate(0, 2.85, 0.12), paint, poles, true)
  const lens = (y: number) => new THREE.CircleGeometry(0.115, 12).translate(0, y, 0.252)
  const off = [0x511715, 0x614b18, 0x154f39]
  const lit = [0xff4b3e, 0xffc443, 0x40eb8e]
  const elevations = [3.15, 2.85, 2.55]
  const active = elevations.map((y, i) => {
    const steady = i === 2 ? lit[i] : off[i]
    const g = lens(y)
    inst(g, new THREE.MeshBasicMaterial({ color: steady, toneMapped: false }), lights)
    const m = new THREE.MeshBasicMaterial({ color: off[i], toneMapped: false })
    const mesh = inst(g, m, campusLights)
    if (mesh) mesh.name = 'Campus traffic ' + ['red', 'amber', 'green'][i]
    return m
  })
  // Small walk/wait icons face the two pavements; visible in daylight with no point lights or flashing.
  const pedMounts = campusLights.map(p => ({ ...p, ry: p.x > 0 ? -Math.PI / 2 : Math.PI / 2 }))
  // Move the pedestrian head toward the stripe so a walker can see it before stepping off the kerb.
  for (const p of pedMounts) p.z += p.z < -CROSSING_ALONG ? 0.24 : -0.24
  inst(new THREE.BoxGeometry(0.37, 0.35, 0.24).translate(0, 2.02, 0.1), paint, pedMounts, true)
  const signalCards = [false, true].map(walk => {
    const c = document.createElement('canvas'); c.width = 96; c.height = 96
    const ctx = c.getContext('2d')!
    ctx.fillStyle = '#182125'; ctx.fillRect(0, 0, 96, 96)
    ctx.strokeStyle = ctx.fillStyle = walk ? '#74ffc2' : '#ff6a53'
    ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.lineJoin = 'round'
    if (walk) {
      ctx.beginPath(); ctx.arc(51, 22, 6, 0, 2 * Math.PI); ctx.fill()
      ctx.beginPath(); ctx.moveTo(28, 47); ctx.lineTo(47, 34); ctx.lineTo(61, 44); ctx.lineTo(71, 43)
      ctx.moveTo(47, 34); ctx.lineTo(43, 55); ctx.lineTo(57, 66); ctx.lineTo(64, 79)
      ctx.moveTo(43, 55); ctx.lineTo(35, 70); ctx.lineTo(24, 78); ctx.stroke()
    } else {
      ctx.beginPath(); ctx.moveTo(34, 45); ctx.lineTo(34, 65); ctx.quadraticCurveTo(34, 77, 47, 77); ctx.lineTo(53, 77)
      ctx.quadraticCurveTo(67, 77, 67, 62); ctx.lineTo(67, 37)
      ctx.moveTo(58, 47); ctx.lineTo(58, 26); ctx.moveTo(49, 47); ctx.lineTo(49, 20)
      ctx.moveTo(41, 47); ctx.lineTo(41, 27); ctx.stroke()
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace
    return t
  })
  const pedestrianFace = new THREE.MeshBasicMaterial({ map: signalCards[0], toneMapped: false })
  const pedestrianSign = inst(new THREE.PlaneGeometry(0.29, 0.29).translate(0, 2.02, 0.224), pedestrianFace, pedMounts)
  if (pedestrianSign) pedestrianSign.name = 'Campus pedestrian signal'
  for (const l of poles) obstacles.push({ kind: 'circle', x: l.x, z: l.z, r: 0.2 })
  let previousPhase: CampusPhase | undefined
  const showCampusSignal = (phase: CampusPhase) => {
    if (phase === previousPhase) return
    previousPhase = phase
    const l = phase === 'green' ? 2 : phase === 'amber' ? 1 : 0
    active.forEach((m, i) => m.color.setHex((l === i ? lit : off)[i]!))
    pedestrianFace.map = signalCards[phase === 'walk' ? 1 : 0]!
  }
  showCampusSignal('green')

  // Street name signs (generic names) on a post at each crossing.
  const names = ['Ledger Ave', 'Harbour St', 'Campus Rd', 'Market Way']
  arms.forEach(([dx, dz], i) => {
    const p = along(dx, dz, A0 + 0.3, ROAD_HALF + 0.5)
    if (!free(p.x, p.z, 0.2)) return
    const c = document.createElement('canvas'); c.width = 256; c.height = 64
    const g = c.getContext('2d')!; g.fillStyle = '#1f4d3a'; g.fillRect(0, 0, 256, 64); g.strokeStyle = '#e8e8e0'; g.lineWidth = 4; g.strokeRect(4, 4, 248, 56)
    g.fillStyle = '#f2f2ea'; g.font = '600 34px -apple-system, BlinkMacSystemFont, "Inter Variable", Inter, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(names[i]!, 128, 34)
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.6, 6).translate(0, 1.3, 0), paint)
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.22, 0.02), [paint, paint, paint, paint, new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 }), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 })])
    plate.position.y = 2.5; plate.rotation.y = dx ? 0 : Math.PI / 2
    const gr = new THREE.Group(); gr.add(post, plate); gr.position.set(p.x, 0, p.z); scene.add(gr)
    obstacles.push({ kind: 'circle', x: p.x, z: p.z, r: 0.12 })
  })

  // Bus shelters: steel frame, glass back and sides, timber bench, slim roof.
  for (const [x, z, ry] of [[26, -5.6, 0], [-5.6, 26, Math.PI / 2]] as const) {
    if (!free(x, z, 1.2)) continue
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry
    const add = (geo: THREE.BufferGeometry, m: THREE.Material, px: number, py: number, pz: number) => { const me = new THREE.Mesh(geo, m); me.position.set(px, py, pz); me.castShadow = graphics === 'high'; me.receiveShadow = !low; g.add(me) }
    for (const px of [-1.4, 1.4]) for (const pz of [-0.5, 0.5]) add(new THREE.BoxGeometry(0.06, 2.3, 0.06), paint, px, 1.15, pz)
    add(new THREE.BoxGeometry(3.1, 0.08, 1.4), paint, 0, 2.32, 0)
    add(new THREE.BoxGeometry(2.8, 1.9, 0.02), glass, 0, 1.15, -0.5)
    for (const px of [-1.4, 1.4]) add(new THREE.BoxGeometry(0.02, 1.9, 0.9), glass, px, 1.15, 0)
    add(new THREE.BoxGeometry(2.2, 0.06, 0.38), timber, 0, 0.46, -0.28)
    add(new THREE.BoxGeometry(2.0, 0.42, 0.06), paint, 0, 0.22, -0.3)
    scene.add(g)
    obstacles.push({ kind: 'box', x, z, hx: ry ? 0.7 : 1.55, hz: ry ? 1.55 : 0.7 })
  }

  // Bollards ring the plaza where the arms meet it (keeps cars off the paving visually).
  const bollards: T[] = []
  for (let a = 0; a < 64; a++) {
    const ang = (a / 64) * Math.PI * 2, x = Math.cos(ang) * 15.3, z = Math.sin(ang) * 15.3
    if (Math.abs(x) < ROAD_HALF + 0.3 || Math.abs(z) < ROAD_HALF + 0.3) continue
    if (a % 2 === 0 && free(x, z, 0.15)) bollards.push({ x, z })
  }
  // And a row round the far side of each turning circle, where the forecourt begins.
  for (const [dx, dz] of arms) {
    const out = Math.atan2(dz, dx), r = TURN_R + 1.1
    for (let k = -5; k <= 5; k++) {
      const ang = out + k * 0.26, x = dx * TURN_C + Math.cos(ang) * r, z = dz * TURN_C + Math.sin(ang) * r
      if (free(x, z, 0.15)) bollards.push({ x, z })
    }
  }
  inst(new THREE.CylinderGeometry(0.09, 0.1, 0.8, 10).translate(0, 0.4, 0), paint, bollards, true)
  inst(new THREE.CylinderGeometry(0.1, 0.1, 0.05, 10).translate(0, 0.66, 0), new THREE.MeshStandardMaterial({ color: 0xd8d6cf, roughness: 0.5 }), bollards)

  // Manholes in the lanes, kerb drains along the gutter.
  const holes: T[] = [], drains: T[] = []
  for (const [dx, dz] of arms) for (let t = A0 + 3; t < A1 - 2; t += 9) {
    holes.push({ ...along(dx, dz, t, (t % 2 ? 1 : -1) * ROAD_HALF * 0.5), y: 0.013 })
    for (const s of [-1, 1]) drains.push({ ...along(dx, dz, t + 3, s * (ROAD_HALF - 0.25)), y: 0.013 })
  }
  // Covers are painted so they read as what they are: a cast manhole lid with a ring and treads, a slotted kerb drain.
  const cover = (draw: (g: CanvasRenderingContext2D) => void) => {
    const c = document.createElement('canvas'); c.width = c.height = 128
    const g = c.getContext('2d')!; draw(g)
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.7, metalness: 0.35, transparent: true, alphaTest: 0.5, polygonOffset: true, polygonOffsetFactor: -3 })
  }
  const lid = cover((g) => {
    g.fillStyle = '#5f6266'; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill()
    g.strokeStyle = '#3d4043'; g.lineWidth = 7; g.beginPath(); g.arc(64, 64, 54, 0, 7); g.stroke()
    g.lineWidth = 5; for (let i = -3; i <= 3; i++) { const w = Math.sqrt(1 - (i / 4) ** 2) * 40; g.beginPath(); g.moveTo(64 - w, 64 + i * 11); g.lineTo(64 + w, 64 + i * 11); g.stroke() }
  })
  const grate = cover((g) => {
    g.fillStyle = '#5f6266'; g.fillRect(2, 34, 124, 60)
    g.fillStyle = '#26282a'; for (let x = 12; x < 116; x += 15) g.fillRect(x, 42, 8, 44)
  })
  inst(new THREE.PlaneGeometry(0.8, 0.8).rotateX(-Math.PI / 2), lid, holes)
  inst(new THREE.PlaneGeometry(0.8, 0.8).rotateX(-Math.PI / 2), grate, drains.map((d) => ({ ...d, ry: (d.ry ?? 0) })))

  // Park (basin at -40,40): real grass, a clipped hedge ring, flower beds and a steel railing round the water.
  const grassSet = pbrSet('leafy_grass', 9)
  const grass = new THREE.Mesh(new THREE.RingGeometry(6.7, 14, 48).rotateX(-Math.PI / 2),
    new THREE.MeshStandardMaterial({ ...grassSet, color: 0xb6c79a, roughness: 1, polygonOffset: true, polygonOffsetFactor: -1 }))
  grass.position.set(-40, 0.01, 40); grass.receiveShadow = !low; grass.userData.ghost = true; grass.raycast = () => undefined
  scene.add(grass)
  const hedge = new THREE.MeshStandardMaterial({ ...pbrSet('leafy_grass', 1), color: 0x5c7a45, roughness: 1 })
  const hedges: T[] = [], flowers: T[] = [], rails: T[] = []
  for (let a = 0; a < 24; a++) {
    const ang = (a / 24) * Math.PI * 2, x = -40 + Math.cos(ang) * 13.4, z = 40 + Math.sin(ang) * 13.4
    if (a % 6 === 0 || !free(x, z, 0.6)) continue
    hedges.push({ x, z, y: 0.35, ry: -ang, sx: 0.6, sy: 0.7, sz: 3.2 })
  }
  const fr = (s: number) => { s = Math.sin(s * 91.7) * 43758.5; return s - Math.floor(s) }
  for (let i = 0; i < (low ? 60 : 160); i++) {
    const ang = fr(i) * Math.PI * 2, r = 8 + fr(i + 50) * 1.2
    flowers.push({ x: -40 + Math.cos(ang) * r, z: 40 + Math.sin(ang) * r, y: 0.12, sx: 0.12, sy: 0.12, sz: 0.12 })
  }
  for (let a = 0; a < 40; a++) { if (a % 10 === 0) continue; const ang = (a / 40) * Math.PI * 2; rails.push({ x: -40 + Math.cos(ang) * 6.9, z: 40 + Math.sin(ang) * 6.9, ry: -ang }) }
  inst(new THREE.BoxGeometry(1, 1, 1), hedge, hedges, true)
  {
    const g = new THREE.IcosahedronGeometry(1, 0)
    const col = new Float32Array(g.getAttribute('position').count * 3)
    g.setAttribute('color', new THREE.BufferAttribute(col.fill(1), 3))
    const im = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ roughness: 0.8 }), flowers.length)
    const palette = [0xd9534f, 0xf0c419, 0xe7e2f0, 0xc56cd6, 0xf08a4b].map((c) => new THREE.Color(c))
    flowers.forEach((t, i) => { im.setMatrixAt(i, m4.compose(v.set(t.x, t.y!, t.z), q.identity(), sc.set(t.sx!, t.sy!, t.sz!))); im.setColorAt(i, palette[i % palette.length]!) })
    im.userData.ghost = true; im.raycast = () => undefined; scene.add(im)
  }
  inst(new THREE.BoxGeometry(0.04, 0.9, 1.1).translate(0, 0.45, 0), paint, rails)
  inst(new THREE.BoxGeometry(0.06, 0.05, 1.1).translate(0, 0.92, 0), paint, rails)

  // Parked cars in kerbside bays at the far end of each arm (lazy: after first paint, medium/high only).
  if (!low) {
    const bays: T[] = []
    for (const [dx, dz] of arms) { const p = along(dx, dz, 31, ROAD_HALF + 2.6); if (free(p.x, p.z, 1.3)) bays.push({ ...p, ry: (dx ? Math.PI / 2 : 0) }) }
    const kinds: CarKind[] = ['sedan', 'suv', 'hatchback', 'van']
    const go = () => {
      const fleet = createFineFleet(scene, bays.map((_, i) => kinds[i % kinds.length]!), { shadows: graphics === 'high', colours: bays.map((_, i) => [0x2b2e33, 0xc8b48f, 0x8e1b22, 0xf1f1ee, 0x1b2a4a][i % 5]!) })
      bays.forEach((b, i) => fleet.set(i, b.x, b.z, b.ry!, 0))
      fleet.commit()
      for (const b of bays) obstacles.push({ kind: 'box', x: b.x, z: b.z, hx: b.ry ? 2.3 : 1.0, hz: b.ry ? 1.0 : 2.3 })
    }
    ;(window.requestIdleCallback ?? ((f: () => void) => window.setTimeout(f, 1500)))(go)
  }
  return showCampusSignal
}
