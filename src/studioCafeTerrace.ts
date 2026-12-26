import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { STUDIO_BRASS, STUDIO_STONE } from './studioStreets.ts'

type XYZ = readonly [number, number, number]
type PatioPoint = readonly [number, number]

/** Same scale, seats and table positions as the original terrace. The caller owns all colliders
 * and the door routes; the fabric and facade fixtures begin well above player height. */
export function studioCafeTerrace(
  group: THREE.Group, tables: ReadonlyArray<PatioPoint>, facade: PatioPoint,
) {
  const opaque: THREE.BufferGeometry[] = [], fabric: THREE.BufferGeometry[] = [], bulbs: THREE.BufferGeometry[] = []
  const stone = STUDIO_STONE, champagne = STUDIO_BRASS, trim = 0x9a784d
  const frame = 0x213a31, fabricGreen = 0x153c2e, seat = 0x254f3e, cushion = 0xd9ba89
  function piece(g: THREE.BufferGeometry, color: number, bin = opaque) {
    const geo = g.index ? g.toNonIndexed() : g
    geo.deleteAttribute('uv')
    const c = new THREE.Color(color)
    const rgb = new Float32Array(geo.getAttribute('position').count * 3)
    for (let i = 0; i < rgb.length; i += 3) { rgb[i] = c.r; rgb[i+1] = c.g; rgb[i+2] = c.b }
    geo.setAttribute('color', new THREE.BufferAttribute(rgb, 3))
    bin.push(geo)
    if (g !== geo) g.dispose()
  }
  const box = (w: number, h: number, d: number, x: number, y: number, z: number, c: number) =>
    piece(new THREE.BoxGeometry(w,h,d).translate(x,y,z),c)
  const column = (a: number, b: number, h: number, x: number, y: number, z: number, c: number, n=12) =>
    piece(new THREE.CylinderGeometry(a,b,h,n).translate(x,y,z),c)
  function rod(a: XYZ, b: XYZ, r: number, c: number) {
    const av=new THREE.Vector3(...a), bv=new THREE.Vector3(...b), dir=bv.clone().sub(av)
    const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),dir.clone().normalize())
    const pos=av.lerp(bv,.5)
    piece(new THREE.CylinderGeometry(r,r,dir.length(),5).applyQuaternion(q).translate(pos.x,pos.y,pos.z),c)
  }
  function skin(points: readonly XYZ[], color: number, bin = fabric) {
    const values: number[] = []
    for (const i of (points.length===3 ? [0,1,2] : [0,1,2,0,2,3])) values.push(...points[i]!)
    const geo=new THREE.BufferGeometry()
    geo.setAttribute('position',new THREE.Float32BufferAttribute(values,3))
    geo.computeVertexNormals()
    piece(geo,color,bin)
  }
  function chair(x: number, z: number, sign: number) {
    // Splayed frame, sculpted back and upholstery inside the existing .23m half-extents.
    for(const side of [-1,1]) for(const end of [-1,1])
      rod([x+.203*side,.025,z+.209*end],[x+.149*side,.43,z+.141*end],.019,frame)
    column(.224,.214,.055,x,.416,z,frame,12)
    column(.206,.222,.055,x,.458,z,cushion,12)
    const p=(u:number,y:number,depth:number)=>new THREE.Vector3(x+u,y,z+sign*depth)
    const rail=new THREE.CatmullRomCurve3([p(-.17,.42,.142),p(-.17,.73,.188),p(0,.86,.194),p(.17,.73,.188),p(.17,.42,.142)])
    piece(new THREE.TubeGeometry(rail,10,.021,5,false),frame)
    box(.316,.175,.04,x,.718,z+sign*.180,seat)
    box(.298,.014,.044,x,.806,z+sign*.182,trim)
  }
  for(const [x,z] of tables) {
    // Stepped limestone café top over a single finial-collared post; still .90m wide.
    column(.22,.33,.055,x,.032,z,frame)
    column(.063,.106,.60,x,.351,z,frame)
    column(.077,.081,.043,x,.635,z,champagne)
    column(.445,.417,.049,x,.727,z,trim,16)
    column(.441,.445,.046,x,.770,z,stone,16)
    for(const side of [-1,1]) chair(x,z+.75*side,side)
    for(const [dx,dz] of [[-.18,-.14],[.19,.13]] as const) {
      column(.077,.078,.012,x+dx,.797,z+dz,stone,10)
      column(.051,.038,.099,x+dx,.852,z+dz,0xf3e5ca,10)
      column(.043,.043,.008,x+dx,.904,z+dz,0x5f3924,10)
    }
    column(.023,.033,2.26,x,1.92,z,trim,8)
    column(.028,.030,.075,x,2.24,z,champagne,8)
    column(.028,.044,.09,x,3.04,z,champagne,8)
    // Slight curve along the canvas, a shadowed underside and a crisp warm stitched edge.
    const rim=(i:number,r:number,y:number): XYZ => {
      const theta=(i+.5)*Math.PI/4
      return [x+Math.cos(theta)*r,y,z+Math.sin(theta)*r]
    }
    for(let i=0;i<8;i++) {
      const top:XYZ=[x,3.035,z], a=rim(i,.72,2.80), b=rim(i+1,.72,2.80), c=rim(i,1.25,2.57), d=rim(i+1,1.25,2.57)
      const cloth=i%2?0x234939:fabricGreen
      skin([top,b,a],cloth); skin([a,b,d,c],cloth)
      skin([c,d,rim(i+1,1.233,2.47),rim(i,1.233,2.47)],0x1a4537)
      rod(rim(i,1.237,2.48),rim(i+1,1.237,2.48),.009,champagne)
      rod([x,2.63,z],rim(i,1.21,2.548),.010,trim)
    }
  }
  // Wall-mounted linen, limited to the west display bay. No posts in the route;
  // its edge stops over the window, clear of the central door and coffee pickup.
  const [cx, face] = facade, width = 2.77, x0=cx-width/2, x1=cx+width/2
  const lip=face+1.59, aY=3.26, bY=2.68
  box(width+.13,.09,.13,cx,aY+.018,face+.10,stone)
  box(width+.07,.046,.056,cx,bY+.026,lip+.006,champagne)
  for(let i=0;i<8;i++) {
    const xa=x0+i*width/8, xb=xa+width/8
    const linen=i%2?0xe0c494:0xe8d0a3
    skin([[xa,aY,face+.10],[xb,aY,face+.10],[xb,bY,lip],[xa,bY,lip]],linen)
    const xm=(xa+xb)/2
    skin([[xa,bY,lip],[xm,bY,lip],[xm,bY-.14,lip+.015],[xa,bY-.083,lip+.015]],linen)
    skin([[xm,bY,lip],[xb,bY,lip],[xb,bY-.083,lip+.015],[xm,bY-.14,lip+.015]],linen)
  }
  for(const x of [x0+.14,x1-.14]) {
    rod([x,2.82,face+.09],[x,bY,lip],.021,trim)
    rod([x,2.82,face+.09],[x,3.00,face+.64],.019,trim)
  }
  const lightY=(f:number)=>bY-.13-Math.sin(Math.PI*f)*.053
  for(let i=0;i<8;i++) {
    const a=i/8,b=(i+1)/8
    rod([x0+width*a,lightY(a),lip-.075],[x0+width*b,lightY(b),lip-.075],.008,frame)
    const x=x0+width*(i+.5)/8, y=lightY((i+.5)/8)
    rod([x,bY,lip-.075],[x,y,lip-.075],.008,trim)
    piece(new THREE.IcosahedronGeometry(.047,0).scale(.82,1.05,.82).translate(x,y-.024,lip-.075),0xffda95,bulbs)
  }

  // Three small geometry batches; no photo requests, light objects or per-frame work.
  const items = [
    [opaque, new THREE.MeshStandardMaterial({vertexColors:true,roughness:.79}), 'furniture'],
    [fabric, new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.94}), 'textile'],
    [bulbs, new THREE.MeshBasicMaterial({vertexColors:true}), 'lanterns'],
  ] as const
  for(const [parts,mat,name] of items) {
    const mesh = new THREE.Mesh(mergeGeometries(parts)!,mat)
    mesh.name = 'studio-cafe-'+name
    mesh.castShadow = name!=='lanterns'; mesh.receiveShadow = name!=='lanterns'
    mesh.userData.ghost = true; mesh.raycast = () => undefined
    group.add(mesh)
    for(const p of parts) p.dispose()
  }
}
