import * as THREE from 'three'
import { outerDistrictPlan, type OuterBuilding } from './outerDistrictPlan.ts'
import type { Graphics } from './logic.ts'

/** Low-rise district facades have local roof caps, unlit and lit windows, and real meshes.
 * No new per-building texture, shadow, point light or draw loop. */
function blockTexture(kind:OuterBuilding['kind']){
 const cv=document.createElement('canvas');cv.width=cv.height=256
 const glow=document.createElement('canvas');glow.width=glow.height=256
 const g=cv.getContext('2d')!,e=glow.getContext('2d')!
 const commercial=kind==='commercial',service=kind==='service',civic=kind==='civic'
 g.fillStyle=service?'#d4cbbb':commercial?'#eae3d7':'#eee4d0';g.fillRect(0,0,256,256)
 e.fillStyle='#000';e.fillRect(0,0,256,256)
 const cols=service?4:commercial?6:5,rows=service?2:civic?3:4
 for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
  const bw=256/cols,rh=256/rows,px=x*bw,py=y*rh,w=bw-13,h=rh-15
  g.fillStyle='#c6bba9';g.fillRect(px,py+rh-5,bw,5)
  const grad=g.createLinearGradient(px+6,py+6,px+6,py+h)
  grad.addColorStop(0,commercial?'#719797':'#91a4a5');grad.addColorStop(1,'#394d53')
  g.fillStyle=grad;g.fillRect(px+6,py+6,w,h)
  g.fillStyle='#eee2cc';g.fillRect(px+6+w*.48,py+6,2,h)
  if(kind==='residential'&&(x+y)%2===0){g.fillStyle='#58635b';g.fillRect(px+3,py+rh-13,bw-6,6)}
  if((x*3+y*7+cols)%5===1){const grad=e.createLinearGradient(px,py+6,px,py+6+h);grad.addColorStop(0,'#e7d8b7');grad.addColorStop(1,'#766b56');e.fillStyle=grad;e.fillRect(px+7,py+7,w-2,h-2)}
 }
 const map=new THREE.CanvasTexture(cv),emissiveMap=new THREE.CanvasTexture(glow);map.colorSpace=emissiveMap.colorSpace=THREE.SRGBColorSpace
 return {map,emissiveMap}
}
type Part={x:number;y:number;z:number;w:number;h:number;d:number;color:number}
export function createOuterDistrict(scene:THREE.Scene,graphics:Graphics,blockedExtra:(x:number,z:number,w:number,d:number)=>boolean){
 const group=new THREE.Group();group.name='outer-neighborhoods';scene.add(group)
 const plan=outerDistrictPlan(graphics,blockedExtra), box=new THREE.BoxGeometry(1,1,1).translate(0,.5,0)
 const materials:THREE.MeshStandardMaterial[]=[]
 const o=new THREE.Object3D(),c=new THREE.Color()
 const roofs:Part[]=[],trim:Part[]=[],greens:Part[]=[],park:Part[]=[],lawns:Part[]=[],trees:Part[]=[],trunks:Part[]=[],equipment:Part[]=[],lights:Part[]=[]
 function batch(parts:Part[],geo:THREE.BufferGeometry,mat:THREE.Material,name:string){
  if(!parts.length)return
  const m=new THREE.InstancedMesh(geo,mat,parts.length);m.name=name
  parts.forEach((b,i)=>{o.position.set(b.x,b.y,b.z);o.scale.set(b.w,b.h,b.d);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,c.setHex(b.color))})
  m.computeBoundingSphere();m.castShadow=false;m.receiveShadow=false;m.userData.ghost=true;m.raycast=()=>undefined;group.add(m)
 }
 for(const kind of ['residential','commercial','service','civic'] as const){
  const m=new THREE.MeshStandardMaterial({...blockTexture(kind),color:0xffffff,emissive:0xffffff,emissiveIntensity:0,roughness:.85,metalness:.03});materials.push(m)
  const parts:Part[]=[]
  plan.buildings.filter(b=>b.kind===kind).forEach(b=>{
   const tint=[0xffffff,0xf2ead8,0xe6dfd2,0xf8f3e6,0xd9d5c7][b.style%5]!
   parts.push({...b,y:0,color:tint})
   roofs.push({x:b.x,y:b.h,z:b.z,w:b.w+.4,h:.28,d:b.d+.4,color:kind==='service'?0x697a77:0xcbc3b1})
   if(kind==='commercial'||kind==='civic'){
    trim.push({x:b.x,y:.1,z:b.z+b.d/2+.45,w:b.w+.35,h:2.7,d:1.1,color:0x355c50},{x:b.x,y:2.8,z:b.z+b.d/2+.75,w:b.w+.6,h:.26,d:1.5,color:0xc7ad76})
   }
   equipment.push({x:b.x+b.w*.2,y:b.h+.28,z:b.z-b.d*.2,w:b.w*.24,h:.6,d:b.d*.21,color:0x81918c})
   if(kind==='service')equipment.push({x:b.x-b.w*.2,y:b.h+.29,z:b.z+b.d*.2,w:b.w*.35,h:.12,d:b.d*.34,color:0x365d76})
  })
  batch(parts,box,m,'outer-'+kind)
 }
 for(const p of plan.plots){
  if(p.kind==='park'&&!blockedExtra(p.x,p.z,26,26)){
   lawns.push({x:p.x,y:.012,z:p.z,w:30,h:1,d:26,color:0x8b9c65});park.push({x:p.x,y:.07,z:p.z,w:25,h:.025,d:1.3,color:0xe0d3b7},{x:p.x,y:.07,z:p.z,w:1.3,h:.025,d:25,color:0xe0d3b7},{x:p.x,y:.075,z:p.z,w:4.6,h:.08,d:4.6,color:0x69979c})
   for(const dx of [-11,11])for(const dz of [-11,11]){
    trunks.push({x:p.x+dx,y:.08,z:p.z+dz,w:.45,h:2.7,d:.45,color:0x695744})
    trees.push({x:p.x+dx,y:2.6,z:p.z+dz,w:3.8,h:3.9,d:3.8,color:0x607e49})
   }
  }
  // Parcel edge public fixtures, never on the road or inside building bodies.
  const x=p.x+19,z=p.z+19
  if(!blockedExtra(x,z,2,2)&&!plan.buildings.some(b=>Math.abs(b.x-x)<b.w/2+1&&Math.abs(b.z-z)<b.d/2+1)){
   lights.push({x,y:0,z,w:.16,h:4.4,d:.16,color:0x4f5d59})
   greens.push({x,y:4.36,z,w:.58,h:.15,d:.45,color:0xfff4de})
  }
 }
 const standard=()=>new THREE.MeshStandardMaterial({color:0xffffff,roughness:.9})
 batch(roofs,box,standard(),'outer-rooflines');batch(trim,box,standard(),'outer-service-frontages')
 batch(equipment,box,standard(),'outer-roof-equipment');batch(park,box,standard(),'outer-public-parks');batch(lawns,new THREE.CircleGeometry(.5,24).rotateX(-Math.PI/2),standard(),'outer-natural-lawns')
 batch(trunks,box,standard(),'outer-park-trunks')
 batch(trees,new THREE.IcosahedronGeometry(.5,1).translate(0,.5,0),standard(),'outer-park-trees')
 batch(lights,box,standard(),'outer-light-poles')
 const bulb=new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xfff4e2,emissiveIntensity:0,roughness:.7})
 batch(greens,box,bulb,'outer-light-fixtures')
 // Decorative localized light pools for the distant streets, one instanced draw and
 // no extra point lights or shader light count. The actual walkable city is unchanged.
 const cv=document.createElement('canvas');cv.width=cv.height=64;const ctx=cv.getContext('2d')!
 const grad=ctx.createRadialGradient(32,32,0,32,32,32)
 grad.addColorStop(0,'rgba(255,255,255,.8)');grad.addColorStop(.5,'rgba(255,255,255,.15)');grad.addColorStop(1,'rgba(255,255,255,0)')
 ctx.fillStyle=grad;ctx.fillRect(0,0,64,64)
 const texture=new THREE.CanvasTexture(cv);texture.colorSpace=THREE.SRGBColorSpace
 const poolMaterial=new THREE.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,opacity:0,toneMapped:false})
 batch(lights.map(p=>({...p,y:.09,w:10,h:1,d:10,color:0xf6f8ff})),new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),poolMaterial,'outer-road-light-pools')
 return {group,plan,setNight(night:number){for(const m of materials)m.emissiveIntensity=night*.48;bulb.emissiveIntensity=night*.65;poolMaterial.opacity=night*.24}}

}
