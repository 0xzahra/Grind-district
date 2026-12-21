// Rolling stock and station fittings: welded by palette so the whole train adds a fixed
// number of draws, not a new draw for every window, axle, light, vent or grab handle.
import * as THREE from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
const cream=0xe9e3d4, brass=0xc8ab75, steel=0x263c38, emerald=0x174e40, rubber=0x26302e, glass=0x305054
function kit(){
  const parts:THREE.BufferGeometry[]=[]
  function add(geo:THREE.BufferGeometry,col:number) {
    const n=geo.getAttribute('position').count,c=new THREE.Color(col),rgb=new Float32Array(n*3)
    for(let i=0;i<n;i++){rgb[i*3]=c.r;rgb[i*3+1]=c.g;rgb[i*3+2]=c.b}
    geo.setAttribute('color',new THREE.BufferAttribute(rgb,3));parts.push(geo)
  }
  function box(x:number,y:number,z:number,w:number,h:number,d:number,col:number){add(new THREE.BoxGeometry(w,h,d).translate(x,y,z),col)}
  function finish(name:string){const m=new THREE.Mesh(mergeGeometries(parts)!,kitMat); m.name=name;m.userData.ghost=true;m.raycast=()=>undefined;parts.forEach(g=>g.dispose());return m}
  return {add,box,finish}
}
const kitMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.53,metalness:.22})
export function coachKit(length:number){
  const k=kit(), zWheel=length*.31
  for(const side of [-1,1]){
    const x=side*1.385
    k.box(x,1.37,0,.026,.033,length-.76,brass)
    k.box(x,2.53,0,.026,.096,length-.76,emerald)
    for(const z of [-3.93,-2.45,-1.03,1.03,2.45,3.93]) k.box(x,1.97,z,.04,.86,.09,cream)
    // Recess behind the two plug-door leaves; the platform-facing leaves slide apart at stops.
    k.box(x,1.59,0,.031,2.14,1.83,rubber)
    k.box(x+side*.019,1.60,0,.018,1.91,1.62,0x364844)
    k.box(x+side*.025,.66,0,.035,.07,1.67,brass)
    if(side<0){
      for(const sign of [-1,1]){
        k.box(x-.035,1.58,sign*.42,.042,2.02,.80,emerald)
        k.box(x-.065,1.95,sign*.42,.021,.68,.62,glass)
      }
    }
    for(const z of [-zWheel,zWheel]){
      k.box(side*.91,.30,z,.28,.36,1.7,steel)
      for(const d of [-.50,.50]) {
        const g=new THREE.CylinderGeometry(.27,.27,.21,12).rotateZ(Math.PI/2)
        k.add(g.translate(side*.75,.265,z+d),rubber)
      }
    }
    // Fluted roof ventilation; the equipment stays above the passenger ceiling.
    for (const z of [-3.05,3.05]) {
      k.box(side*.38,2.91,z,.66,.15,1.65,steel)
      for(let a=-.62;a<.7;a+=.21)k.box(side*.38,2.993,z+a,.53,.023,.07,cream)
    }
  }
  const fixed=k.finish('Studio carriage fittings')
  const leaf=kit()
  leaf.box(0,1.58,0,.045,2.02,.80,emerald)
  leaf.box(.03,1.95,0,.025,.68,.62,glass)
  leaf.box(.034,1.26,0,.019,.026,.73,brass)
  leaf.box(.037,1.42,.24,.023,.11,.044,cream)
  const a=leaf.finish('Platform plug door'),b=a.clone()
  a.position.set(1.438,0,-.418);b.position.set(1.438,0,.418)
  return { fixed, leaves:[a,b] as const }
}
export function platformKit(){
  const k=kit()
  for (const z of [-9.6,8.4]){
    for(const d of [-.70,.70])k.box(4.62,.28,z+d,.58,.47,.095,steel)
    k.box(4.62,.56,z,.61,.11,2.15,emerald);k.box(4.89,.81,z,.08,.52,2.15,emerald)
    for(let t=-.8;t<=.81;t+=.4)k.box(4.6,.622,z+t,.51,.008,.019,brass)
  }
  k.box(1.33,3.32,0,.06,.10,29.9,brass); k.box(5.46,3.32,0,.06,.10,29.9,brass)
  for (let z=-16;z<=16;z+=.42)k.box(2.12,.051,z,.15,.033,.062,brass)
  return k.finish('Platform seating and tactile edge')
}
