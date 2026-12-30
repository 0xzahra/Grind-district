import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

export const STUDIO_STONE = 0xf2ece1
export const STUDIO_BRASS = 0xd9b878
export const STUDIO_GLASS = 0x468770
export const STUDIO_FRAME = 0x0f261b

/** Small deterministic travertine grain shared by the civic kit. No extra draw calls,
 * no network asset, no animated noise; roughness variation is baked into its own map. */
let limestoneMaps: { map: THREE.CanvasTexture; roughnessMap: THREE.CanvasTexture } | undefined
export function studioLimestoneMaps(anisotropy = 2) {
  if (limestoneMaps) return limestoneMaps
  const size = 128
  const make = (roughness: boolean) => {
    const c = document.createElement('canvas'); c.width = c.height = size
    const g = c.getContext('2d')!
    const pixels = g.createImageData(size,size)
    for (let y=0; y<size; y++) for (let x=0; x<size; x++) {
      const i = (y*size+x)*4
      const n = ((Math.imul(x+37,73856093)^Math.imul(y+19,19349663))>>>0)%101 / 100
      // Periodic soft bedding and tiny pores, not uniform glossy plastic.
      const band = Math.sin(y*Math.PI/16 + Math.sin(x*Math.PI/32)*.9)
      const pore = n < .045 ? 15 : 0
      const shade = roughness ? 217 + band*8 + n*15 : 246 + band*4 + n*5 - pore
      pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=shade; pixels.data[i+3]=255
    }
    g.putImageData(pixels,0,0)
    const t = new THREE.CanvasTexture(c)
    if (!roughness) t.colorSpace=THREE.SRGBColorSpace
    t.wrapS=t.wrapT=THREE.RepeatWrapping
    t.anisotropy=anisotropy
    return t
  }
  limestoneMaps={ map:make(false), roughnessMap:make(true) }
  return limestoneMaps
}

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
    limestone.push(new RoundedBoxGeometry(thickness, pierHeight, .29, 1, .018).translate(at, base + pierHeight / 2, -0.015))
    limestone.push(new RoundedBoxGeometry(.33, .16, .32, 1, .014).translate(at, spring - 0.08, 0))
    gold.push(new THREE.BoxGeometry(0.037, pierHeight - 0.16, 0.025).translate(side * (radius + 0.0935), base + (pierHeight - 0.16) / 2, 0.143))
  }
  for (const [pieces, color, metallic] of [[limestone, STUDIO_STONE, false], [gold, STUDIO_BRASS, true]] as const) {
    const geometry = mergeGeometries(pieces.map(p => p.index ? p.toNonIndexed() : p))!
    const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color, ...(metallic ? {} : studioLimestoneMaps()), roughness: metallic ? 0.46 : 1, metalness: metallic ? 0.42 : 0, emissive: metallic ? 0x31240f : 0x1d160e, emissiveIntensity: .17 }))
    mesh.receiveShadow = true
    group.add(mesh)
  }
  return group
}

/** Staggered limestone slabs. Drawing bounds are clipped so no stones spill over the kerbs. */
export function paintStudioPavers(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, unit: number) {
  if (w <= 0 || h <= 0) return
  const row = unit * 0.56
  const colors = ['#d8c9b1', '#e3d8c5', '#d0c2ad', '#e9dfcd', '#dfd1ba', '#d8cab9', '#eee4d4']
  g.save()
  g.beginPath(); g.rect(x, y, w, h); g.clip()
  g.fillStyle = '#9e907b'; g.fillRect(x, y, w, h)
  for (let j = Math.floor(y / row); j * row < y + h; j++) {
    const offset = j % 2 * unit / 2
    for (let i = Math.floor((x - offset) / unit); i * unit + offset < x + w; i++) {
      const atX = i * unit + offset, atY = j * row
      const hash = ((Math.imul(i+111,73856093) ^ Math.imul(j+137,19349663))>>>0)
      g.fillStyle = colors[hash % colors.length]!
      g.fillRect(atX, atY, unit - 0.74, row - 0.74)
      g.fillStyle = '#fff4d54a'; g.fillRect(atX, atY, unit - 0.74, Math.min(0.65,row*.14))
      g.fillStyle = '#65513b18'; g.fillRect(atX, atY+row-.95, unit-.74, .45)
    }
  }
  g.restore()
}

/** One reusable ringed trunk and pinnate crown, drawn in two instanced batches.
 * Individual palms vary in rotation, tint and proportion; only crown matrices sway. */
export function studioPalms(scene: THREE.Object3D, spots: ReadonlyArray<readonly [number, number, number]>) {
  if (!spots.length) return { sway: (_time:number, _active=true) => {} }
  const bark: THREE.BufferGeometry[] = []
  const vertices: number[] = [], colors: number[] = []
  const leafTones = [0x1f492c, 0x365f37, 0x4c793c, 0x71934a, 0x526b38].map(c => new THREE.Color(c))
  type P=readonly [number,number,number]
  const tri=(a:P,b:P,c:P,tint:THREE.Color)=>{vertices.push(...a,...b,...c);for(let k=0;k<3;k++)colors.push(tint.r,tint.g,tint.b)}
  const h=5.45
  for (let i=0;i<18;i++) {
    const t=i/18,radius=.185-.070*t
    const drift=Math.sin(t*1.4)*.10
    const ring=new THREE.CylinderGeometry(radius*(1.035+(i%3)*.009),radius,h/18+.01,10).translate(drift,h*(i+.5)/18,0)
    const uv=ring.getAttribute('uv')
    for(let k=0;k<uv.count;k++) uv.setY(k,(i+uv.getY(k))/18*3)
    bark.push(ring)
  }
  bark.push(new THREE.CylinderGeometry(.22,.16,.36,10).translate(.10,h-.12,0))
  // 13 fronds, individually varied arch, droop, lengths and angular spacing.
  // The crown's origin is at the top of its trunk, so wind cannot slide the trunk or feet.
  for(let i=0;i<13;i++) {
    const a=i*2.39996+Math.sin(i*2.14)*.11,dx=Math.cos(a),dz=Math.sin(a)
    const outer=i<8,variation=1+Math.sin(i*4.27)*.115
    const length=(outer?2.42:1.80)*variation
    const arch=(outer?.76:1.40)*(1+Math.cos(i*2.77)*.13)
    const droop=(outer?1.18:.27)*(1+Math.sin(i*1.8)*.12)
    const spine=(t:number):P=>[dx*length*t,Math.sin(t*Math.PI*.86)*arch-t*t*droop,dz*length*t]
    for(let j=0;j<13;j++){
      const t=.08+j*.064,center=spine(t),ahead=spine(t+.031),back=spine(t+.065)
      const f=Math.sin(t*Math.PI)*.58*variation,c=leafTones[(i+j)%leafTones.length]!,ridge=leafTones[(i+j+1)%leafTones.length]!
      tri([center[0]-dz*.017,center[1],center[2]+dx*.017],[center[0]+dz*.017,center[1],center[2]-dx*.017],back,ridge)
      for(const side of [-1,1]){
        const mid:P=[ahead[0]+dx*.13-dz*side*f*.53,ahead[1]-f*.13,ahead[2]+dz*.13+dx*side*f*.53]
        const tip:P=[back[0]+dx*.15-dz*side*f,back[1]-f*.94,back[2]+dz*.15+dx*side*f]
        const edge:P=[back[0]-dx*.09-dz*side*f*.52,back[1]-f*.28,back[2]-dz*.09+dx*side*f*.52]
        tri(center,mid,edge,c);tri(mid,tip,edge,ridge)
      }
    }
  }
  const barkMap=new THREE.TextureLoader().load('/tex/nature/bark.webp');barkMap.colorSpace=THREE.SRGBColorSpace;barkMap.wrapS=barkMap.wrapT=THREE.RepeatWrapping;barkMap.anisotropy=4
  const barkParts=bark.map(g=>g.index?g.toNonIndexed():g)
  const trunks=new THREE.InstancedMesh(mergeGeometries(barkParts)!,new THREE.MeshStandardMaterial({color:0xb39a76,map:barkMap,roughness:.94}),spots.length)
  for(const geo of new Set([...bark,...barkParts]))geo.dispose()
  const fronds=new THREE.BufferGeometry()
  fronds.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3))
  fronds.setAttribute('color',new THREE.Float32BufferAttribute(colors,3))
  fronds.computeVertexNormals()
  const foliage=new THREE.InstancedMesh(fronds,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.86,side:THREE.DoubleSide}),spots.length)
  trunks.name='studio-palm-trunks';foliage.name='studio-palm-crowns'
  foliage.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  const dummy=new THREE.Object3D(), tint=new THREE.Color()
  const placeCrown=(i:number,time:number,active:boolean)=>{
    const [x,z,scale]=spots[i]!,yaw=(x*17+z*31)%7
    dummy.position.set(x+Math.cos(yaw)*.10*scale,h*scale,z-Math.sin(yaw)*.10*scale)
    dummy.rotation.set(active?Math.sin(time*.92+i*.61)*.021:0,yaw,active?Math.cos(time*.83+i*.93)*.019:0)
    dummy.scale.set(scale*(.93+(i%4)*.035),scale,scale*(.95+(i%3)*.04))
    dummy.updateMatrix();foliage.setMatrixAt(i,dummy.matrix)
  }
  for(let i=0;i<spots.length;i++){
    const [x,z,scale]=spots[i]!,yaw=(x*17+z*31)%7
    dummy.position.set(x,0,z);dummy.rotation.set(0,yaw,0);dummy.scale.setScalar(scale);dummy.updateMatrix()
    trunks.setMatrixAt(i,dummy.matrix);placeCrown(i,0,false)
    tint.setHSL(.23+((i*7)%5)*.011,.13,.82+((i*11)%6)*.027)
    foliage.setColorAt(i,tint)
  }
  for(const mesh of [trunks,foliage]){
    mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere()
    // Allow for slight animated crown displacement without rebuilding culling bounds.
    if(mesh===foliage && mesh.boundingSphere) mesh.boundingSphere.radius+=.25
    mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh)
  }
  if(foliage.instanceColor)foliage.instanceColor.needsUpdate=true
  let moving=false
  return { sway(time:number,active=true){
    if(!active&&!moving)return
    for(let i=0;i<spots.length;i++)placeCrown(i,time,active)
    foliage.instanceMatrix.needsUpdate=true;moving=active
  }}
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
    [stone, new THREE.MeshStandardMaterial({ color: STUDIO_STONE, ...studioLimestoneMaps(), roughness:1 })],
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

/**
 * Daylight palm silhouettes for touch hardware that does not render a shadow map.
 * One shared small alpha texture and two instanced meshes, no extra lighting,
 * no collision shapes, no per-frame texture uploads. Fade smoothly into night.
 */
export function studioPalmShadows(scene:THREE.Object3D,spots:ReadonlyArray<readonly [number,number,number]>) {
  if(!spots.length)return undefined
  const c=document.createElement('canvas');c.width=c.height=256
  const g=c.getContext('2d')
  if(!g)return undefined
  g.translate(128,128)
  g.filter='blur(1.6px)'
  g.fillStyle='rgba(26,34,25,.65)';g.strokeStyle='rgba(26,34,25,.65)'
  for(let i=0;i<13;i++){
    g.save();g.rotate(i*2.399963+.18);g.scale(1,i<8?1:.76)
    g.lineWidth=2.4;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(72,1,99,-9);g.stroke()
    for(let j=1;j<=11;j++){
      const t=j/12,x=6+92*t,len=Math.sin(t*Math.PI)*22
      for(const side of [-1,1]){
        g.beginPath();g.moveTo(x,0);g.quadraticCurveTo(x-4,side*len*.62,x+7,side*len);g.lineTo(x+4,side*len*.35);g.closePath();g.fill()
      }
    }
    g.restore()
  }
  g.beginPath();g.arc(0,0,11,0,Math.PI*2);g.fill()
  const texture=new THREE.CanvasTexture(c)
  texture.colorSpace=THREE.SRGBColorSpace
  const crownMat=new THREE.MeshBasicMaterial({map:texture,transparent:true,opacity:0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2,toneMapped:false})
  const trunkMat=new THREE.MeshBasicMaterial({color:0x2b3429,transparent:true,opacity:0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2,toneMapped:false})
  const plane=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2)
  const crown=new THREE.InstancedMesh(plane,crownMat,spots.length),trunk=new THREE.InstancedMesh(plane,trunkMat,spots.length)
  for(const m of [crown,trunk]){m.name='studio-mobile-palm-shadow';m.userData.ghost=true;m.raycast=()=>undefined;m.frustumCulled=false;m.renderOrder=2;scene.add(m)}
  const o=new THREE.Object3D()
  let prevX=Infinity,prevZ=Infinity
  return {update(sun:THREE.Vector3,day:number){
    const visible=day>.10
    crown.visible=trunk.visible=visible
    if(!visible)return
    const opacity=THREE.MathUtils.smoothstep(day,.10,.75)*.46
    crownMat.opacity=opacity;trunkMat.opacity=opacity*.72
    const sx=THREE.MathUtils.clamp(-sun.x/Math.max(9,sun.y),-1.35,1.35),sz=THREE.MathUtils.clamp(-sun.z/Math.max(9,sun.y),-1.35,1.35)
    if(Math.abs(sx-prevX)+Math.abs(sz-prevZ)<.015)return
    prevX=sx;prevZ=sz
    for(let i=0;i<spots.length;i++){
      const [x,z,scale]=spots[i]!,dx=sx*5.45*scale,dz=sz*5.45*scale
      o.position.set(x+dx,.045,z+dz);o.rotation.set(0,Math.atan2(sx,sz),0);o.scale.set(5.3*scale,1,5.3*scale*(1+Math.hypot(sx,sz)*.15));o.updateMatrix();crown.setMatrixAt(i,o.matrix)
      o.position.set(x+dx/2,.044,z+dz/2);o.rotation.set(0,Math.atan2(dx,dz),0);o.scale.set(.22*scale,1,Math.max(.01,Math.hypot(dx,dz)));o.updateMatrix();trunk.setMatrixAt(i,o.matrix)
    }
    crown.instanceMatrix.needsUpdate=trunk.instanceMatrix.needsUpdate=true
  }}
}
