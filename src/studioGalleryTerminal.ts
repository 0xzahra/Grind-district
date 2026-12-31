import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

export type GalleryTerminalKind = 'chains' | 'memes'
// These are the existing authored exhibits, not live prices or wallet data.
const entries:Record<GalleryTerminalKind,readonly string[]> = {
  chains:['NEAR','Base','Solana'],
  memes:['DOGE','SHIB','PEPE'],
}
export function galleryTerminalCopy(kind:GalleryTerminalKind) {
  return {
    title:kind==='chains'?'Chain Atlas':'Meme Gallery',
    entries:entries[kind],
    action:kind==='chains'?'Browse at the host desk':'Explore the exhibits',
  }
}
export function paintGalleryTerminal(g:CanvasRenderingContext2D,kind:GalleryTerminalKind) {
  const c=galleryTerminalCopy(kind)
  g.fillStyle='#102c24';g.fillRect(0,0,512,320)
  g.fillStyle='#cdb17a';g.fillRect(24,65,464,2)
  g.textAlign='left';g.textBaseline='alphabetic'
  g.fillStyle='#f8f0dc';g.font='700 32px system-ui';g.fillText(c.title,24,46)
  for (const [i,name] of c.entries.entries()) {
    const x=24+i*157
    g.fillStyle='#275344';g.fillRect(x,90,148,115)
    g.fillStyle='#a9dfba';g.beginPath();g.arc(x+74,127,15,0,Math.PI*2);g.fill()
    g.fillStyle='#f8f0dc';g.font='600 22px system-ui'
    g.textAlign='center';g.fillText(name,x+74,182,140)
  }
  g.textAlign='left';g.fillStyle='#cdb17a';g.font='600 21px system-ui'
  g.fillText(c.action,24,270,464)
}
/** A physical read-only monitor within the existing reception counter. The host
 * interaction remains the single way to open the actual gallery interface. */
export function addGalleryTerminal(parent:THREE.Group,kind:GalleryTerminalKind) {
  const unit=new THREE.Group()
  unit.name='Gallery '+kind+' reception monitor'
  unit.position.set(.99,1.05,.52)
  parent.add(unit)
  const shell=new THREE.MeshStandardMaterial({color:0x193a30,roughness:.59,metalness:.17})
  const brass=new THREE.MeshStandardMaterial({color:0xbda16e,roughness:.46,metalness:.48})
  const add=(geo:THREE.BufferGeometry,mat:THREE.Material,group:THREE.Group,x:number,y:number,z:number)=>{
    const mesh=new THREE.Mesh(geo,mat);mesh.position.set(x,y,z);group.add(mesh);return mesh
  }
  add(new RoundedBoxGeometry(.38,.025,.23,2,.01),shell,unit,0,.0125,0)
  add(new THREE.CylinderGeometry(.025,.035,.16,10),brass,unit,0,.10,-.015)
  const display=new THREE.Group();display.position.y=.29;display.rotation.x=-.18;unit.add(display)
  add(new RoundedBoxGeometry(.53,.35,.035,2,.012),shell,display,0,0,0)
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=320
  paintGalleryTerminal(canvas.getContext('2d')!,kind)
  const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace
  add(new THREE.PlaneGeometry(.496,.31),new THREE.MeshBasicMaterial({map:tex,toneMapped:false}),display,0,0,.019)
  add(new THREE.SphereGeometry(.006,8,6),new THREE.MeshBasicMaterial({color:0x72e7a2}),display,.247,-.163,.019)
  return unit
}
