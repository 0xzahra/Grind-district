import { hallCrowd, STUDENTS } from './hallCrowd.ts'
import { studioGalleryLounge } from './studioGalleryLounge.ts'
import { studioRevolvingDoor } from './studioDoor.ts'
import { STUDIO_BRASS, STUDIO_STONE, studioPortal } from './studioStreets.ts'
import * as THREE from 'three'
import { buildGalleryExhibit } from './galleryExhibit.ts'
import type { Obstacle } from './physics.ts'
import { MEME_GALLERY_FLOOR } from './galleryPlan.ts'

export const MEME_GALLERY_FOOT = { x: 48, z: 0, hx: 6.25, hz: 8.25 }

const exhibits = [
  ['doge', 'DOGE', 'Kabosu’s reaction photo', 0xd6ad60],
  ['shib', 'SHIB', 'A different dog token', 0xf29272],
  ['pepe', 'PEPE', 'From comic to reaction', 0x91ca82],
  ['wif', 'WIF', 'The dog in a knitted hat', 0xf4b3d3],
  ['bonk', 'BONK', 'From remix to airdrop', 0xffc878],
] as const

/** Open west entrance; full-length display glazing and short exhibit plinths. */
export function buildMemeGallery(scene: THREE.Scene, obstacles: Obstacle[], playable = false) {
  const hall = new THREE.Group(); hall.name = 'Meme Gallery'; scene.add(hall)
  const frame = new THREE.MeshStandardMaterial({color:0x183e34, roughness:.62})
  const floor = new THREE.MeshStandardMaterial({color:__STUDIO_TITLE__ ? 0xece1c8 : 0xe5d8b6, roughness:.85, emissive:__STUDIO_TITLE__ ? 0x786141 : 0, emissiveIntensity:.23})
  const glass = __STUDIO_TITLE__ ? new THREE.MeshStandardMaterial({color:0xc9e5dc,roughness:.14,emissive:0xf5faff,emissiveIntensity:.12,opacity:.15,transparent:true,depthWrite:false}) : new THREE.MeshBasicMaterial({color:0x8cddc9,opacity:.16,transparent:true,depthWrite:false})
  const lighting = new THREE.MeshBasicMaterial({color:__STUDIO_TITLE__ ? 0xf5faff : 0xc5ffe1})
  function box(x:number,y:number,z:number,w:number,h:number,d:number,m:THREE.Material) {
    const o = new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m); o.position.set(x,y,z); hall.add(o); return o
  }
  const wall = (x:number,z:number,w:number,d:number) => {
    box(x,2.2,z,w,4.4,d,glass)
    box(x,.17,z,w,.34,d,frame); box(x,4.15,z,w,.14,d,frame)
    obstacles.push({kind:'box',x,z,hx:w/2,hz:d/2})
  }
  box(MEME_GALLERY_FLOOR.x,(MEME_GALLERY_FLOOR.y-.005)/2,MEME_GALLERY_FLOOR.z,MEME_GALLERY_FLOOR.hx*2,MEME_GALLERY_FLOOR.y-.005,MEME_GALLERY_FLOOR.hz*2,floor)
  box(48,4.49,0,12.15,.23,16.2,frame)
  box(48,4.36,0,9,.05,.17,lighting)
  wall(48,-8,12,.14); wall(48,8,12,.14); wall(54,0,.14,16)
  wall(42,-4.95,.14,6.1); wall(42,4.95,.14,6.1)
  for (const x of [42,54]) for (const z of [-8,-1.9,1.9,8]) box(x,2.22,z,.23,4.44,.23,frame)
  const limestone = new THREE.MeshStandardMaterial({color: STUDIO_STONE, roughness: .8})
  const brass = new THREE.MeshStandardMaterial({color: STUDIO_BRASS, roughness: .46, metalness: .36, emissive: 0x31240f, emissiveIntensity: .26})
  if (__STUDIO_TITLE__) {
    box(48,4.61,0,12.6,.24,16.54,limestone)
    // A softly lit interior soffit; no extra scene lights or mobile shadow passes.
    const plaster = new THREE.MeshStandardMaterial({ color:0xf8f4e8, roughness:.92, emissive:0xb8a789, emissiveIntensity:.31 })
    box(48,4.30,0,11.76,.12,15.72,plaster)
    for (const x of [44.35,51.65]) for (const z of [-5,0,5]) {
      box(x,4.22,z,2.1,.055,.43,brass)
      box(x,4.18,z,1.96,.035,.31,lighting)
    }
    for (const z of [-4.65,0,4.65]) {
      box(53.97,2.1,z,.07,3.62,3.15,plaster)
    }
    for (const x of [41.79,54.21]) {
      box(x,4.43,0,.046,.05,16.38,brass)
      for (const z of [-7.86,-4.65,4.65,7.86]) box(x,2.25,z,.42,4.49,.42,limestone)
    }
    hall.add(studioPortal(41.72, 0, -Math.PI / 2, 1.87, 1.64))
    hall.add(studioRevolvingDoor(42.17, 0, -Math.PI / 2, 1.18, 2.79, obstacles, 1.9))
  }
  const placard = (title:string, line:string, x:number,y:number,z:number,w:number,h:number) => {
    const c=document.createElement('canvas'); c.width=768; c.height=256
    const g=c.getContext('2d')!
    const light = __STUDIO_TITLE__ && title !== 'MEME GALLERY'
    g.fillStyle=light ? '#f8f4e8' : '#092c23'; g.fillRect(0,0,768,256)
    if (__STUDIO_TITLE__) { g.strokeStyle='#d4b475'; g.lineWidth=8; g.strokeRect(10,10,748,236) }
    g.fillStyle=light ? '#0a2c21' : __STUDIO_TITLE__ ? '#f5dfad' : '#06ed79'; g.font='bold 72px system-ui'; g.textAlign='center'; g.fillText(title,384,114,705)
    g.fillStyle=light ? '#345742' : '#f7f1e2'; g.font='500 36px system-ui'; g.fillText(line,384,190,705)
    const map=new THREE.CanvasTexture(c); map.colorSpace=THREE.SRGBColorSpace
    const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map,side:THREE.DoubleSide})); o.rotation.y=-Math.PI/2; o.position.set(x,y,z); hall.add(o)
  }
  if (__STUDIO_TITLE__) placard('MEME GALLERY','INTERNET CULTURE  /  ON-CHAIN HISTORY',41.68,4.01,0,4.04,.76)
  else placard('MEME GALLERY','INTERNET CULTURE  /  ON-CHAIN HISTORY',41.85,3.5,0,4.2,1.4)
  const loader=new THREE.TextureLoader()
  for (const [z, art] of [[-4.65,'one-lesson'],[0,'urgent-dm'],[4.65,'touch-grass']] as const) {
    const texture = loader.load('/memes/'+art+'.jpg'); texture.colorSpace = THREE.SRGBColorSpace
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(1.32,1.65),new THREE.MeshBasicMaterial({map:texture}))
    panel.rotation.y=-Math.PI/2; panel.position.set(53.79,2.87,z); hall.add(panel)
    box(53.87,2.87,z,.12,1.79,1.46,__STUDIO_TITLE__ ? brass : frame)
  }
  // Mempool is no longer a separate building. Its existing synthetic order
  // book is accessible at this working desk inside the Meme Gallery.
  box(47.7,.51,6.67,2.65,.84,.82,frame)
  box(47.7,.96,6.67,2.76,.11,.94,limestone)
  box(47.7,1.46,6.92,1.65,.83,.07,frame)
  placard('MEME MARKET','PRACTICE ORDER BOOK',46.38,1.7,6.63,1.85,.60)
  obstacles.push({kind:'box',x:47.7,z:6.67,hx:1.38,hz:.48})
  const lounge = __STUDIO_TITLE__ ? studioGalleryLounge(hall, obstacles, 45.28, -5.28, Math.PI / 2, false) : null
  if (playable) lounge?.placeHost()
  if (__STUDIO_TITLE__) {
    const visitors=new THREE.Group();visitors.name='meme-gallery-visitors';hall.add(visitors)
    // Look at two exhibits from the sides with the central route unobstructed.
    hallCrowd(visitors,[{x:49.3,y:.14,z:-4.75,yaw:Math.PI/2},{x:49.3,y:.14,z:2.9,yaw:Math.PI/2},{x:49.45,y:.14,z:1.42,yaw:1.04}],STUDENTS.slice(2,5),{cap:3,pose:'stand'})
  }
  const exhibitsInHall = exhibits.map(([id,ticker,caption,color],i) => {
    const z=(i-2)*2.75, x=51.45
    const base=new THREE.MeshStandardMaterial({color,roughness:.68})
    box(x,.52,z,1.65,.85,1.7,__STUDIO_TITLE__ ? limestone : frame); box(x,.95,z,1.76,.12,1.82,__STUDIO_TITLE__ ? brass : base)
    const tex=loader.load('/coins/'+id+'.png'); tex.colorSpace=THREE.SRGBColorSpace
    const badge=new THREE.Mesh(new THREE.CircleGeometry(.57,32),new THREE.MeshBasicMaterial({map:tex,transparent:true,side:THREE.DoubleSide}))
    badge.rotation.y=-Math.PI/2; badge.position.set(x-.08,1.72,z); hall.add(badge)
    placard(ticker,caption,x-.95,1.02,z,1.68,.56)
    obstacles.push({kind:'box',x,z,hx:.88,hz:.91})
    return {id,x:x-1.75,z,ticker,caption}
  })
  const catalog = buildGalleryExhibit(hall, 'memes', 48, -7.76, 0, 6.0)
  return {catalogSpots:catalog.spots,exhibitsInHall, host: lounge ? { x: lounge.x, z: lounge.z } : null, marketDesk:{x:47.7,z:5.42}}
}
