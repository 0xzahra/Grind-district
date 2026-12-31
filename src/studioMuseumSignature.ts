import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

/** An original suspended glass-and-brass artwork. All surfaces stay above
 * head height, so the existing visitor routes and exhibits remain clear. */
export function museumLantern(parent:THREE.Group,x:number,y:number,z:number,scale=1) {
 const g=new THREE.Group();g.name='Tidal Fold · suspended glass sculpture'
 g.position.set(x,y,z);g.scale.setScalar(scale);parent.add(g)
 const brass=new THREE.MeshStandardMaterial({color:0xbda06a,metalness:.62,roughness:.32})
 const glass=new THREE.MeshPhysicalMaterial({color:0x429d88,metalness:.22,roughness:.27,
  clearcoat:1,side:THREE.DoubleSide,transparent:true,opacity:.84,depthWrite:false})
 const light=new THREE.MeshBasicMaterial({color:0xffe1a5,toneMapped:false})
 const add=(geo:THREE.BufferGeometry,mat:THREE.Material)=>{const m=new THREE.Mesh(geo,mat);g.add(m);return m}
 const rod=(a:THREE.Vector3,b:THREE.Vector3,r:number,mat=brass)=>{
  const d=b.clone().sub(a),m=add(new THREE.CylinderGeometry(r,r,d.length(),6),mat)
  m.position.copy(a).lerp(b,.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize())
 }
 // Two folded ribbons with physical edge rails, rather than a flat sign.
 for(let band=0;band<2;band++){
  const points:number[]=[],idx:number[]=[],edges=[[],[]] as THREE.Vector3[][]
  for(let i=0;i<=64;i++){
   const a=i/64*Math.PI*2,rad=1.05+band*.34
   for(let side=0;side<2;side++){
    const r=rad+(side-.5)*.16
    const p=new THREE.Vector3(Math.cos(a)*r,Math.sin(a*2+band*.8)*.31+(side-.5)*.24,
      Math.sin(a)*r*.63+band*.12)
    points.push(p.x,p.y,p.z);edges[side]!.push(p)
   }
   if(i<64){const k=i*2;idx.push(k,k+1,k+2,k+1,k+3,k+2)}
  }
  const geo=new THREE.BufferGeometry();geo.setIndex(idx);geo.setAttribute('position',new THREE.Float32BufferAttribute(points,3));geo.computeVertexNormals();add(geo,glass)
  for(const edge of edges)add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(edge),64,.014,5,false),brass)
 }
 for(const dx of [-.65,.65]){
  rod(new THREE.Vector3(dx,.18,0),new THREE.Vector3(dx,1.15,0),.012)
  const cap=add(new THREE.CylinderGeometry(.07,.07,.055,12),brass);cap.position.set(dx,1.15,0)
 }
 const lamp=add(new THREE.SphereGeometry(.045,10,8),light);lamp.position.y=.10
 return g
}

/** Curved, fluted counter; local front faces +Z. Collision remains owned by
 * the caller's existing reception footprint. */
export function museumReception(parent:THREE.Group,x:number,y:number,z:number,width=3.25) {
 const g=new THREE.Group();g.name='Museum welcome counter';g.position.set(x,y,z);parent.add(g)
 const stone=new THREE.MeshStandardMaterial({color:0xf0e4cd,roughness:.63})
 const green=new THREE.MeshStandardMaterial({color:0x174536,roughness:.72})
 const brass=new THREE.MeshStandardMaterial({color:0xbfa16a,roughness:.4,metalness:.46})
 const ink=new THREE.MeshStandardMaterial({color:0x263c35,roughness:.48})
 function band(w:number,d:number,bow:number,base:number,h:number,mat:THREE.Material){
  const shape=new THREE.Shape()
  shape.moveTo(-w/2,d/2);shape.lineTo(w/2,d/2)
  for(let i=32;i>=0;i--){const t=i/32,xx=(t-.5)*w;shape.lineTo(xx,-d/2-bow*(1-(2*t-1)**2))}
  shape.closePath()
  const geo=new THREE.ExtrudeGeometry(shape,{depth:h,bevelEnabled:false,steps:1})
  geo.rotateX(-Math.PI/2);const m=new THREE.Mesh(geo,mat);m.position.y=base;g.add(m)
 }
 band(width,.60,.12,.04,.08,brass)
 band(width-.08,.58,.12,.12,.78,green)
 band(width+.15,.77,.15,.90,.12,stone)
 band(width+.10,.73,.15,.88,.026,brass)
 for(let i=0;i<21;i++){
  const t=(i+.5)/21,xx=(t-.5)*(width-.16),zz=.29+.12*(1-(2*t-1)**2)
  const m=new THREE.Mesh(new THREE.BoxGeometry(.022,.63,.026),brass);m.position.set(xx,.49,zz);g.add(m)
 }
 const screen=new THREE.Mesh(new RoundedBoxGeometry(.48,.30,.038,2,.018),ink)
 screen.position.set(-width*.28,1.21,-.12);screen.rotation.x=-.14;g.add(screen)
 const stand=new THREE.Mesh(new THREE.CylinderGeometry(.028,.04,.18,8),brass);stand.position.set(-width*.28,1.08,-.12);g.add(stand)
 const book=new THREE.Mesh(new RoundedBoxGeometry(.42,.036,.28,2,.015),stone)
 book.position.set(width*.28,1.045,0);book.rotation.y=.13;g.add(book)
 return g
}
