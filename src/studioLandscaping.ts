import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { paintStudioPavers } from './studioStreets.ts'
import { ROAD_HALF, RING_IN, ROAD_END, TURN_C, TURN_R } from './lanes.ts'
import type { Obstacle } from './physics.ts'

export type StudioBed = { x: number; z: number; hx: number; hz: number; palm?: boolean }

type Approach = { x: number; z: number; r: number }
const overlapsCircle = (b: StudioBed, p: Approach) => Math.hypot(
  Math.max(0, Math.abs(b.x - p.x) - b.hx),
  Math.max(0, Math.abs(b.z - p.z) - b.hz),
) < p.r

/** One matching clearance check for rendering, placement and physics. */
export function studioBedFits(b: StudioBed, paths: ReadonlyArray<StudioBed>, obstacles: ReadonlyArray<Obstacle>, approaches: ReadonlyArray<Approach>) {
  if (b.palm ? (Math.abs(b.x) - b.hx < ROAD_HALF + 1.65
    || overlapsCircle(b, { x: 0, z: -TURN_C, r: TURN_R + 1.3 })) :
    Math.hypot(Math.abs(b.x) + b.hx, Math.abs(b.z) + b.hz) > RING_IN - 1.2) return false
  const overlaps = (p: StudioBed, margin: number) =>
    Math.abs(b.x - p.x) < b.hx + p.hx + margin && Math.abs(b.z - p.z) < b.hz + p.hz + margin
  return !paths.some(p => overlaps(p, .38)) && !approaches.some(p => overlapsCircle(b, { ...p, r: p.r + .35 }))
    && !obstacles.some(o => o.kind === 'box' ? overlaps(o, .25) :
      // A bed can enclose the trunk it was designed for, but not another fixture.
      (!b.palm || o.x !== b.x || o.z !== b.z) && overlapsCircle(b, { ...o, r: o.r + .25 }))
}

const radii = (p: THREE.Path, hx: number, hz: number, r: number) => {
  p.moveTo(-hx + r, -hz); p.lineTo(hx - r, -hz)
  p.quadraticCurveTo(hx, -hz, hx, -hz + r); p.lineTo(hx, hz - r)
  p.quadraticCurveTo(hx, hz, hx - r, hz); p.lineTo(-hx + r, hz)
  p.quadraticCurveTo(-hx, hz, -hx, hz - r); p.lineTo(-hx, -hz + r)
  p.quadraticCurveTo(-hx, -hz, -hx + r, -hz); p.closePath()
}
const tones = (g: THREE.BufferGeometry, color: number, fade = .06) => {
  const source = g.index ? g.toNonIndexed() : g
  const pos = source.getAttribute('position'), normal = source.getAttribute('normal')
  const rgb = new Float32Array(pos.count * 3)
  const c = new THREE.Color(color)
  for (let i = 0; i < pos.count; i++) {
    // A physical stone cap catches the light more strongly than wall faces.
    const level = 1 + normal.getY(i) * fade
    rgb.set([c.r * level, c.g * level, c.b * level], i * 3)
  }
  source.setAttribute('color', new THREE.BufferAttribute(rgb, 3))
  source.deleteAttribute('uv')
  if (source !== g) g.dispose()
  return source
}

/** Two shared material batches, no lights, image requests, transparency or animation. */
export function addStudioLandscaping(scene: THREE.Object3D, beds: ReadonlyArray<StudioBed>) {
  if (!beds.length) return
  const masonry: THREE.BufferGeometry[] = []
  const foliage: THREE.BufferGeometry[] = []
  const leaves: number[] = [], rgb: number[] = []
  const greens = [0x203b2b, 0x34543b, 0x496d4e, 0x66875e, 0x859670, 0x527240].map(n => new THREE.Color(n))
  beds.forEach(({x,z,hx,hz,palm}, k) => {
    const height = palm ? .37 : .43
    const rim = (dx: number, dz: number, y: number, d: number, inset: number, color: number) => {
      const shape = new THREE.Shape()
      radii(shape, dx, dz, .30)
      const hole = new THREE.Path()
      radii(hole, dx-inset, dz-inset, .19)
      shape.holes.push(hole)
      masonry.push(tones(new THREE.ExtrudeGeometry(shape, { depth:d, bevelEnabled:false, curveSegments:3 })
        .rotateX(Math.PI/2).translate(x,y,z),color))
    }
    const tray = new THREE.Shape()
    radii(tray,hx-.145,hz-.145,.19)
    masonry.push(tones(new THREE.ShapeGeometry(tray,3).rotateX(-Math.PI/2).translate(x,height-.08,z),0x574937))
    rim(hx-.025,hz-.025,.09,.09,.145,0xa28c70)
    rim(hx-.045,hz-.045,height-.065,height-.102,.14,0xd5c1a3)
    rim(hx-.015,hz-.015,height-.056,.037,.145,0xb9a17d)
    rim(hx,hz,height,.062,.145,0xe5d6b9)
    // Hairline masonry joints just on the front and sides, never extending into the path.
    for (const side of [-1,1]) for (const cross of [-.29,.31]) {
      masonry.push(tones(new THREE.BoxGeometry(.004,height-.157,.019).translate(x+side*(hx-.044),height*.45,z+hz*cross),0xb49e81))
      masonry.push(tones(new THREE.BoxGeometry(.019,height-.157,.004).translate(x+hx*cross,height*.45,z+side*(hz-.044)),0xb49e81))
    }
    let state = k + 159
    const rand = () => ((state = (Math.imul(state,1664525)+1013904223) >>> 0) / 4294967296)
    for (let i = 0; i < 7; i++) {
      const ring = i === 6 && !palm ? 0 : .6
      const a = i * (Math.PI/3) + (k%4)*.28
      const sx = x + Math.cos(a)*hx*ring, sz = z + Math.sin(a)*hz*ring
      const heightOfPlant = i === 6 && !palm ? .68 : (i%2===0 ? .28 + rand()*.25 : .45 + rand()*.24)
      // Compact mounds underneath longer leaves read as well planted even on Low.
      foliage.push(tones(new THREE.IcosahedronGeometry(1,0).scale(hx*.24,.13+heightOfPlant*.22,hz*.20)
        .rotateY(a).translate(sx,height+.055,sz),[0x2b4b34,0x436546,0x729067][i%3]!))
      for (let j = 0; j < 8; j++) {
        const angle = a + j*2.39996, dx=Math.cos(angle), dz=Math.sin(angle)
        const len = (.16+rand()*.23) * (i === 6 && !palm ? 1.18 : 1)
        const lift = heightOfPlant*(.64+rand()*.58)
        const w = .035+rand()*.047
        const edge = (t: number, side = 0) => {
          const y = height-.005+Math.sin(t*Math.PI*.71)*lift + (side===0 ? Math.sin(t*Math.PI)*.052 : 0)
          const shoulder = side*w*Math.sin(t*Math.PI)
          return [sx + dx*len*t - dz*shoulder,y,sz + dz*len*t + dx*shoulder] as const
        }
        const color = greens[(i + j + k) % greens.length]!
        for (const side of [-1,1]) {
          const root=edge(0), a0=edge(.36), a1=edge(.72), b0=edge(.36,side), b1=edge(.72,side), tip=edge(1)
          leaves.push(...root,...a0,...b0,...a0,...a1,...b1,...a0,...b1,...b0,...a1,...tip,...b1)
          const c=side===1?.90:1.08
          for (let v=0;v<12;v++) rgb.push(color.r*c,color.g*c,color.b*c)
        }
      }
    }
  })
  const planted = new THREE.BufferGeometry()
  planted.setAttribute('position', new THREE.Float32BufferAttribute(leaves,3))
  planted.setAttribute('color', new THREE.Float32BufferAttribute(rgb,3))
  planted.computeVertexNormals()
  foliage.push(planted)
  for (const [parts, name, sides] of [[masonry,'studio-planter-limestone',THREE.FrontSide],[foliage,'studio-planter-greenery',THREE.DoubleSide]] as const) {
    const geometry=mergeGeometries(parts)!
    geometry.computeBoundingSphere()
    const mesh = new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9,side:sides}))
    mesh.name=name
    mesh.receiveShadow=true
    scene.add(mesh)
    for(const part of parts) part.dispose()
  }
}

export function paintStudioWalk(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, scale: number) {
  g.fillStyle='#ac9b80'; g.fillRect(x,y,w,h)
  const edge=.16*scale
  paintStudioPavers(g,x+edge,y+edge,w-edge*2,h-edge*2,1.25*scale)
}

/** Flush bands and a stone arrival medallion, painted on the existing atlas outside the car turnaround. */
export function paintStudioCampusArrival(g: CanvasRenderingContext2D, mid: number, scale: number) {
  const x = (n: number) => mid+n*scale, z=x
  g.save()
  // The north forecourt crosses no asphalt: stay beyond the curb and start on the actual doors' side.
  const from = -42.0, to = -ROAD_END-.42
  const y=z(from), h=(to-from)*scale
  paintStudioWalk(g,x(-3.45),y,6.9*scale,h,scale)
  for (const dir of [-1,1]) {
    g.fillStyle='#ab9380'; g.fillRect(x(dir*3.21)-scale*.045,y,scale*.09,h)
    g.fillStyle='#eae1cd'; g.fillRect(x(dir*3.0)-scale*.024,y,scale*.048,h)
  }
  const cy=z((from+to)/2), r=1.14*scale
  g.beginPath();g.arc(mid,cy,r,0,Math.PI*2);g.fillStyle='#d3bd9f';g.fill()
  g.strokeStyle='#99764e';g.lineWidth=Math.max(1,scale*.07);g.stroke()
  g.beginPath();g.arc(mid,cy,r*.83,0,Math.PI*2);g.strokeStyle='#f4e7cc';g.stroke()
  for(let i=0;i<8;i++) {
    const a=i*Math.PI/4, dx=Math.cos(a), dz=Math.sin(a), l=(i%2===0?.71:.51)*r, wing=r*.11
    g.beginPath();g.moveTo(mid+dx*l,cy+dz*l);g.lineTo(mid-dz*wing,cy+dx*wing)
    g.lineTo(mid+dz*wing,cy-dx*wing);g.closePath()
    g.fillStyle=i%2===0?'#aa8560':'#b79d79';g.fill()
  }
  g.restore()
}
