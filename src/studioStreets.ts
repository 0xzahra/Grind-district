import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

export const STUDIO_STONE = 0xe9d8bc
export const STUDIO_BRASS = 0xd4b475
export const STUDIO_GLASS = 0x468770
export const STUDIO_FRAME = 0x18392e

/** Face-local arched masonry and a fine inset, turned to any entrance. Each material is batched. */
export function studioPortal(x: number, z: number, yaw: number, radius: number, spring: number, base = 0) {
  const group = new THREE.Group()
  group.name = 'studio-limestone-portal'
  group.position.set(x, 0, z)
  group.rotation.y = yaw
  const thickness = 0.24
  const arch = (inner: number, outer: number, depth: number, front: number) => {
    const shape = new THREE.Shape().absarc(0, spring, outer, 0, Math.PI, false)
    shape.lineTo(-inner, spring)
    shape.absarc(0, spring, inner, Math.PI, 0, true)
    shape.closePath()
    return new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 22 }).translate(0, 0, front)
  }
  const pierHeight = spring - base
  const limestone: THREE.BufferGeometry[] = [arch(radius, radius + thickness, 0.29, -0.16)]
  const gold: THREE.BufferGeometry[] = [arch(radius + 0.075, radius + 0.112, 0.025, 0.13)]
  for (const side of [-1, 1]) {
    const at = side * (radius + thickness / 2)
    limestone.push(new THREE.BoxGeometry(thickness, pierHeight, 0.29).translate(at, base + pierHeight / 2, -0.015))
    limestone.push(new THREE.BoxGeometry(0.33, 0.16, 0.32).translate(at, spring - 0.08, 0))
    gold.push(new THREE.BoxGeometry(0.037, pierHeight - 0.16, 0.025).translate(side * (radius + 0.0935), base + (pierHeight - 0.16) / 2, 0.143))
  }
  for (const [pieces, color, metallic] of [[limestone, STUDIO_STONE, false], [gold, STUDIO_BRASS, true]] as const) {
    const geometry = mergeGeometries(pieces.map(p => p.index ? p.toNonIndexed() : p))!
    const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color, roughness: metallic ? 0.46 : 0.83, metalness: metallic ? 0.42 : 0, emissive: metallic ? 0x31240f : 0x1d160e, emissiveIntensity: .17 }))
    mesh.receiveShadow = true
    group.add(mesh)
  }
  return group
}

/** Staggered limestone slabs. Drawing bounds are clipped so no stones spill over the kerbs. */
export function paintStudioPavers(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, unit: number) {
  if (w <= 0 || h <= 0) return
  const row = unit * 0.56
  const colors = ['#d9c7aa', '#deceb3', '#d4c3aa', '#e3d4ba', '#dcc9ae', '#d5c7b2', '#e5d7c0']
  g.save()
  g.beginPath(); g.rect(x, y, w, h); g.clip()
  g.fillStyle = '#aea08b'; g.fillRect(x, y, w, h)
  for (let j = Math.floor(y / row); j * row < y + h; j++) {
    const offset = j % 2 * unit / 2
    for (let i = Math.floor((x - offset) / unit); i * unit + offset < x + w; i++) {
      const atX = i * unit + offset, atY = j * row
      g.fillStyle = colors[(Math.abs(Math.imul(i, 4057) ^ Math.imul(j, 2833)) % colors.length)]!
      g.fillRect(atX, atY, unit - 0.74, row - 0.74)
      g.fillStyle = '#fff4d540'; g.fillRect(atX, atY, unit - 0.74, 0.65)
    }
  }
  g.restore()
}

/** Palm silhouettes reuse existing tree positions/colliders; the whole avenue costs two draws. */
export function studioPalms(scene: THREE.Object3D, spots: ReadonlyArray<readonly [number, number, number]>) {
  if (!spots.length) return
  const bark: THREE.BufferGeometry[] = []
  const vertices: number[] = [], colors: number[] = []
  const leafTones = [0x20492a, 0x326138, 0x457943, 0x648a48].map(c => new THREE.Color(c))
  for (const [x, z, scale] of spots) {
    const h = 5.05 * scale
    const phase = (x * 17 + z * 31) % 7
    for (let i = 0; i < 12; i++) {
      const t = i / 12, radius = (.17 - .061 * t) * scale
      bark.push(new THREE.CylinderGeometry(radius * 1.06, radius, h / 12 + .012, 9).translate(x, h * (i + .5) / 12, z))
    }
    for (let i = 0; i < 11; i++) {
      const angle = phase + i * 2.39996, dx = Math.cos(angle), dz = Math.sin(angle)
      const length = (i < 7 ? 2.08 : 1.54) * scale
      const spine = (t: number) => [x + dx * length * t, h + Math.sin(t * Math.PI * .82) * scale * (i < 7 ? .8 : 1.22) - t * t * scale * (i < 7 ? .91 : .24), z + dz * length * t] as const
      for (let j = 0; j < 9; j++) {
        const t = .16 + j * .083, a = spine(t), b = spine(t + .104)
        const f = Math.sin(t * Math.PI) * .42 * scale
        for (const side of [-1, 1]) {
          vertices.push(...a, ...b, b[0] + dx * .15 - dz * side * f, b[1] - f * .82, b[2] + dz * .15 + dx * side * f)
          const c = leafTones[(i + j + (side === 1 ? 1 : 0)) % leafTones.length]!
          for (let k = 0; k < 3; k++) colors.push(c.r, c.g, c.b)
        }
      }
    }
  }
  const trunks = new THREE.Mesh(mergeGeometries(bark.map(g => g.toNonIndexed()))!, new THREE.MeshStandardMaterial({ color: 0x9b805c, roughness: .94 }))
  const fronds = new THREE.BufferGeometry()
  fronds.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3))
  fronds.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  fronds.computeVertexNormals()
  const foliage = new THREE.Mesh(fronds, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .86, side: THREE.DoubleSide }))
  for (const mesh of [trunks, foliage]) { mesh.castShadow = true; mesh.receiveShadow = true; scene.add(mesh) }
}

/** The academy's crown is modeled, not drawn on the glass: drum, ribbed copper dome and lantern. */
export function studioCampusCrown(x: number, y: number, z: number) {
  const group = new THREE.Group()
  group.name = 'studio-campus-cupola'
  group.position.set(x, y, z)
  const stone: THREE.BufferGeometry[] = []
  const trim: THREE.BufferGeometry[] = []
  const patina: THREE.BufferGeometry[] = []
  const panes: THREE.BufferGeometry[] = []
  const round = (radius: number, h: number, level: number, n = 32) =>
    new THREE.CylinderGeometry(radius, radius, h, n).translate(0, level, 0)
  stone.push(round(3.21,.28,.14, 16), round(2.88,2.44,1.58,16), round(3.02,.3,2.83,16), round(.71,.82,6.21,12))
  trim.push(round(3.11,.08,.32,32), round(3,.11,3.01), round(.85,.14,6.63,16))
  const R = 2.89, H = 2.86, base = 3.05
  const profile = Array.from({ length: 19 }, (_, i) => {
    const t = i / 18 * Math.PI / 2
    return new THREE.Vector2(Math.max(.03, R * Math.cos(t)), Math.sin(t) * H)
  })
  patina.push(new THREE.LatheGeometry(profile, 48).translate(0, base, 0), new THREE.ConeGeometry(.85,.95,16).translate(0,7.11,0))
  trim.push(new THREE.CylinderGeometry(.02,.076,.79,10).translate(0,7.93,0),new THREE.SphereGeometry(.13,12,8).translate(0,7.91,0))
  for (let i = 0; i < 16; i++) {
    const a = i * Math.PI / 8 + Math.PI / 16
    const face = (g: THREE.BufferGeometry, r: number, yy: number, ang = a) =>
      g.rotateY(ang).translate(r*Math.sin(ang), yy, r*Math.cos(ang))
    stone.push(face(new THREE.BoxGeometry(.24,2.35,.23),2.88,1.59,a + Math.PI/16))
    const arch = new THREE.Shape().moveTo(-.31,-.67).lineTo(.31,-.67).lineTo(.31,.35)
    arch.absarc(0,.35,.31,0,Math.PI,false).lineTo(-.31,-.67).closePath()
    panes.push(face(new THREE.ShapeGeometry(arch),2.841,1.64))
    trim.push(face(new THREE.BoxGeometry(.77,.095,.21),2.865, .88))
    const rib = profile.slice(0, -1).map(p => new THREE.Vector3((p.x+.045)*Math.sin(a), p.y+base, (p.x+.045)*Math.cos(a)))
    trim.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rib), 17,.037,5,false))
  }
  for (const [parts,m] of [
    [stone, new THREE.MeshStandardMaterial({ color: STUDIO_STONE, roughness:.69 })],
    [trim, new THREE.MeshStandardMaterial({ color: STUDIO_BRASS, roughness:.42, metalness:.45 })],
    [patina, new THREE.MeshStandardMaterial({ color:0x294c42, roughness:.51, metalness:.45 })],
    [panes, new THREE.MeshStandardMaterial({ color:0x3b6c59, roughness:.26, metalness:.39, emissive:0x322612, emissiveIntensity:.35 })],
  ] as const) {
    const normalized = parts.map(p => p.index ? p.toNonIndexed() : p)
    const g = mergeGeometries(normalized)!
    const mesh = new THREE.Mesh(g,m)
    mesh.castShadow = true
    mesh.receiveShadow = true
    group.add(mesh)
    for (const p of new Set([...parts, ...normalized])) p.dispose()
  }
  return group
}

/** Distant city across the north bay, for the opening establishing shot. No gameplay objects or loads. */
export function studioTitleHorizon(scene: THREE.Scene) {
  const district = new THREE.Group()
  district.name = 'studio-distant-skyline'
  const solid: THREE.BufferGeometry[] = [], crown: THREE.BufferGeometry[] = []
  const slots: Array<readonly [number, number, number, number]> = []
  let seed = 1234
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  for (let layer = 0; layer < 2; layer++) {
    const far = layer === 1
    for (let i = 0; i < 29; i++) {
      const zx = -177 + i * 11.5 + rand()*3.5, zz = (far ? -214 : -161) + rand()*9
      const w = 5 + rand()*4.6, d = 6 + rand()*6
      const accent = i % 5 === 2 || i === 17
      const h = 10 + rand()*11 + (accent ? 9 + rand()*11 : rand()*4)
      solid.push(new THREE.BoxGeometry(w,h,d).translate(zx,h/2 - 1.5,zz))
      if (far || i % 4 === 0 || accent) {
        crown.push(new THREE.BoxGeometry(w*.71,2.5,d*.73).translate(zx,h-.25,zz))
        if (accent) {
          crown.push(new THREE.BoxGeometry(w*.36,3.1,d*.43).translate(zx,h+2.45,zz))
          crown.push(new THREE.ConeGeometry(.55, 5.5 + rand()*3, 6).translate(zx,h+6.5,zz))
        }
      }
      if (!far) for (let j = 1; j < h/2.55; j++) for (let k = -1; k <= 1; k++) {
        if (rand() < .15) continue
        slots.push([zx + k*w*.26, j*2.55, zz+d/2+.01, w*.13])
      }
    }
  }
  solid.push(new THREE.BoxGeometry(360,2.15,65).translate(-9,-1.45,-187))
  for (const [parts, color] of [[solid,0x8b8570],[crown,0xc4af88]] as const) {
    const g = mergeGeometries(parts)!
    const mesh = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color, roughness:.92, emissive:0x271c0e, emissiveIntensity:.34 }))
    district.add(mesh)
    for (const p of parts) p.dispose()
  }
  const lights = new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1), new THREE.MeshBasicMaterial({ color:0xb89c6f }), slots.length)
  const m = new THREE.Matrix4()
  slots.forEach(([x,y,z,w],i) => { m.makeScale(w,.74,1); m.setPosition(x,y,z); lights.setMatrixAt(i,m) })
  district.add(lights)
  // Fill the space between the district and the distant towers with a park belt, not a flat skyline card.
  const ridge = new THREE.Mesh(new THREE.BoxGeometry(370,2,90), new THREE.MeshStandardMaterial({ color:0x5f693a, roughness:1 }))
  ridge.position.set(-10,-1.12,-117)
  district.add(ridge)
  // Native silhouettes, not a wall of round blobs. Batched low-poly branches and
  // staggered, flatter leafy crowns make gaps any camera can see through.
  const count = 155
  const bark = new THREE.InstancedMesh(new THREE.CylinderGeometry(.10,.2,1,6),new THREE.MeshStandardMaterial({color:0x5c4933,roughness:1}),count*4)
  const grove = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,1),new THREE.MeshStandardMaterial({roughness:.94,flatShading:true}),count*6)
  const transforms = new THREE.Object3D()
  const greens = [0x364f27,0x465f2b,0x58723c,0x2d4829,0x607749,0x344c33].map(c=>new THREE.Color(c))
  const up = new THREE.Vector3(0,1,0), tip = new THREE.Vector3(), start = new THREE.Vector3(), delta = new THREE.Vector3()
  const branch = (i:number, x:number, y:number, z:number, tx:number, ty:number, tz:number, width:number) => {
    start.set(x,y,z);tip.set(tx,ty,tz);delta.subVectors(tip,start)
    transforms.position.copy(start).lerp(tip,.5)
    transforms.quaternion.setFromUnitVectors(up,tip.copy(delta).normalize())
    transforms.scale.set(width,delta.length(),width)
    transforms.updateMatrix();bark.setMatrixAt(i,transforms.matrix)
  }
  const palms: Array<readonly [number,number,number]> = []
  for(let i=0;i<count;i++){
    const x=-112+(i%31)*6.75+(rand()-.5)*5.9, z=-81-Math.floor(i/31)*15.6-rand()*10.8
    const trunk=2+rand()*3.5, radius=1.08+rand()*1.38
    const phase=rand()*6.28, swayX=(rand()-.5)*.72,swayZ=(rand()-.5)*.72
    if(i%11===3) palms.push([x+1.4,z+.7,.70+rand()*.44])
    branch(i*4,x,-.13,z,x+swayX,trunk,z+swayZ,1.1+radius*.34)
    for(let j=0;j<6;j++){
      const a=phase+j*2.39996, reach=j===0?.15:radius*(.4+rand()*.55)
      const rx=x+swayX+Math.cos(a)*reach, rz=z+swayZ+Math.sin(a)*reach
      const y=trunk+radius*(j===0?.8:.22+rand()*.61)
      if(j<3)branch(i*4+1+j,x+swayX,trunk*.54,z+swayZ,rx,y-.15,rz,.63)
      transforms.position.set(rx,y,rz)
      transforms.rotation.set(.15+rand()*.39,a,rand()*.48-.24)
      transforms.scale.set(radius*(.66+rand()*.34),radius*(.26+rand()*.32),radius*(.55+rand()*.39))
      transforms.updateMatrix()
      grove.setMatrixAt(i*6+j,transforms.matrix);grove.setColorAt(i*6+j,greens[(i+j)%greens.length]!)
    }
  }
  district.add(bark,grove)
  studioPalms(district,palms)
  scene.add(district)
}
