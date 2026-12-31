// The driver's own cabin, never added to traffic or parked dealership display cars.
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { cabinFit } from './finecars.ts'

export function dressDriverCar(model: THREE.Group, id: string) {
  const { half, base, roof, z, radius, bonnetZ, bonnetY } = cabinFit(id)
  const h = roof - base, dash = z + 0.70, side = half * 0.46
  const material = (c: number, m = 0, r = 0.76) => new THREE.MeshStandardMaterial({ color: c, metalness: m, roughness: r })
  const hide = new THREE.Group(); hide.name = 'driver cabin'
  const lining = material(0x17362e), stitch = material(0xd2b782, 0.4, 0.44), leather = material(0xede0c2)
  const glass = material(0x0c211e, 0.12, 0.22)
  const smoked = new THREE.MeshPhysicalMaterial({color:0x193b36,roughness:.10,metalness:.45,clearcoat:1,clearcoatRoughness:.09,side:THREE.DoubleSide})
  const speedFace = new THREE.MeshBasicMaterial({ color: 0x8ae9bc })
  const lamp = new THREE.MeshStandardMaterial({ color: 0xfc2b35, emissive: 0xd51019, emissiveIntensity: 0.7 })
  const posLamp: THREE.Mesh[] = []
  const windows: THREE.Object3D[] = []
  model.traverse(o => {
    if (o.name === 'road-glazing') { windows.push(o); (o as THREE.Mesh).material=smoked }
    if (o.name === 'road-taillamp') { const lens = o as THREE.Mesh; lens.material = lamp; posLamp.push(lens) }
  })
  const batches = new Map<THREE.Material, THREE.BufferGeometry[]>()
  function add(mat: THREE.Material, geo: THREE.BufferGeometry) { const a = batches.get(mat) ?? []; a.push(geo); batches.set(mat, a) }
  const box = (mat: THREE.Material,w:number,ySize:number,d:number,x:number,y:number,p:number,tilt=0) =>
    add(mat, new THREE.BoxGeometry(w,ySize,d).rotateX(tilt).translate(x,y,p))
  // Deep gloss binnacle, leather-wrapped brow, warm stitch line, footwell console and door armrests.
  box(lining, half*1.77, h*.37, .29, 0,base+h*.18,dash+.09)
  box(stitch,half*1.68,.012,.025,0,base+h*.33,dash-.06)
  box(glass,half*.62,h*.30,.035,side,base+h*.43,dash-.058)
  for (let i=0;i<13;i++) {
    const a=-1.1+i*2.2/12
    box(speedFace,.012,i%3===0?.026:.014,.009,side+Math.sin(a)*.103,base+h*.36+Math.cos(a)*.073,dash-.08)
  }
  // Raked windscreen posts and the overhead mirror frame the road without a texture pass.
  for (const s of [-1,1]) {
    const p=new THREE.Vector3(s*half*.83,base+h*.20,dash+.15),q=new THREE.Vector3(s*half*.75,roof,z+.14)
    const dir=q.clone().sub(p),geo=new THREE.CylinderGeometry(.022,.034,dir.length(),6)
    geo.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize()))
    const mid=p.lerp(q,.5);add(lining,geo.translate(mid.x,mid.y,mid.z))

    box(leather,half*.53,h*.48,.14,s*side,base+h*.20,z-.23,-.12)
    box(lining,half*.32,h*.21,.12,s*side,base+h*.53,z-.23)
    box(lining,.06,h*.12,.88,s*half*.89,base+h*.07,z+.18)
    box(stitch,.04,.012,.21,s*half*.86,base+h*.14,z+.33)
  }
  box(lining,.021,.065,.043,0,roof-.014,z+.58)
  box(lining,.21,.064,.029,0,roof-.06,z+.575)
  box(glass,.18,.043,.012,0,roof-.06,z+.553)
  box(lining,.18,.09,.38,0,base+.04,z+.08)
  box(stitch,.048,.07,.065,0,base+.095,z+.16)
  for (const [mat,geos] of batches) {
    const geo=mergeGeometries(geos)!; geos.forEach(g=>g.dispose())
    hide.add(new THREE.Mesh(geo,mat))
  }
  const whR = Math.min(.16, Math.max(.11,h*.36))
  const rim = new THREE.TorusGeometry(whR, .018, 5, 28)
  const hub = new THREE.BoxGeometry(.08,.045,.026)
  const cross = new THREE.BoxGeometry(whR*1.9,.016,.017)
  const bottom = new THREE.BoxGeometry(.02,whR,.017).translate(0,-whR/2,0)
  const wheel = new THREE.Mesh(mergeGeometries([rim,hub,cross,bottom])!,lining)
  ;[rim,hub,cross,bottom].forEach(g=>g.dispose())
  wheel.name='steering wheel'; wheel.position.set(side,base+h*.32,dash-.19); wheel.rotation.x=.20; hide.add(wheel)
  const needle = new THREE.Mesh(new THREE.BoxGeometry(.01,.066,.008).translate(0,.033,0),speedFace)
  needle.position.set(side,base+h*.36,dash-.094); hide.add(needle)
  hide.visible=false; model.add(hide)
  const eye=new THREE.Vector3(), aim=new THREE.Vector3()
  let inside=false
  return {
    get inside(){ return inside },
    toggle(v:boolean) { inside=v; hide.visible=v; windows.forEach(w=>{w.visible=!v}) },
    placeCamera(camera:THREE.PerspectiveCamera) {
      // Normal Three cameras face -Z; the model is built nose towards +Z.
      model.updateWorldMatrix(true,false)
      model.localToWorld(eye.set(side,roof-.055,z-.09))
      model.localToWorld(aim.set(side,roof-.055-.67,z+4.5))
      camera.position.copy(eye); camera.lookAt(aim)
    },
    placeBonnetCamera(camera:THREE.PerspectiveCamera) {
      // Look over the nose, not through the windscreen or the driver's seat.
      model.updateWorldMatrix(true,false)
      model.localToWorld(eye.set(0,bonnetY,bonnetZ))
      model.localToWorld(aim.set(0,bonnetY-.28,bonnetZ+7))
      camera.position.copy(eye); camera.lookAt(aim)
    },
    update(steer:number,sp:number,max:number,brake:boolean) {
      if(inside){wheel.rotation.z=-steer*2.8;needle.rotation.z=1.1-2.2*Math.min(1,Math.abs(sp)/Math.max(max,1))}
      if(posLamp.length) lamp.emissiveIntensity=brake?3.0:.7
    },
    radius,
    dispose() {
      hide.traverse(o=>{ if(o instanceof THREE.Mesh) o.geometry.dispose() })
      ;[lining,stitch,leather,glass,smoked,speedFace,lamp].forEach(m=>m.dispose())
    },
  }
}
