import {marketContinuity} from './marketProviderUI.ts'
// Estate quarter: architect-style villas, a penthouse tower, waterfront marina with promenade + yacht deck,
// a members' lounge, a plaza and a classic stone quad for the campus. Generic designs, no real buildings.
// Geometry is merged per material (about a dozen draw calls); pools and yacht detail only on medium/high.
import * as THREE from 'three'
import { ownsHome } from './homesShop.ts'
import { foliageMaterial, shrubGeometry } from './trees.ts'
import { pbrSet } from './pbrTex.ts'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { itemModel } from './showcase.ts'
import type { Obstacle } from './physics.ts'
import type { Hotspot } from './world.ts'
import type { Graphics } from './logic.ts'
import { unlocked, UNLOCKS } from './luxury.ts'
import { getSave } from './state.ts'
import { posedHuman } from './humans.ts'
import { RANKS } from './logic.ts'
import { studioRevolvingDoor } from './studioDoor.ts'
import { ART_PAVILION } from './galleryPlan.ts'
import gallerySnapshot from './galleryExhibitSnapshot.json'

/** Footprints kept clear of random trees (centre + half extents). */
export const ESTATE_ZONES = [
  { x: 42, z: -50, hx: 20, hz: 12 }, // marina + promenade + lounge
  { x: 40, z: -34, hx: 6, hz: 6 }, // plaza
  { x: 40, z: -25, hx: 4.5, hz: 4 }, // Realty property display stand
  { x: 54, z: -32, hx: 5, hz: 5 }, // penthouse tower
  { x: -45, z: -50, hx: 13, hz: 10 }, // villa row
  { x: 0, z: -40, hx: 11, hz: 4 }, // campus quad
  ART_PAVILION, // glass Art Gallery waterfront pavilion
]
export const ESTATE_PINS: Array<[number, number, string]> = [[44, -53, 'Y'], [54, -32, 'P'], [-45, -50, 'V'], [40, -34, '◆'], [0, -57, 'U']]

type Bag = Map<THREE.Material, THREE.BufferGeometry[]>

export function createEstate(scene: THREE.Scene, o: { graphics: Graphics; obstacles: Obstacle[]; hotspots: Hotspot[]; toast: (m: string) => void }): void {
  const hi = o.graphics !== 'low'
  const M = {
    stone: new THREE.MeshStandardMaterial({ color: 0xd9cfbd, roughness: 0.9 }),
    stoneWarm: new THREE.MeshStandardMaterial({ color: 0xc8b391, roughness: 0.92 }),
    plaster: new THREE.MeshStandardMaterial({ color: 0xf1eee8, roughness: 0.85 }),
    timber: new THREE.MeshStandardMaterial({ ...pbrSet('brown_planks_03', 1), color: 0xc9a27e, roughness: 1 }),
    deck: new THREE.MeshStandardMaterial({ ...pbrSet('brown_planks_03', 1), color: 0xd8b48e, roughness: 1 }),
    privateGlass: new THREE.MeshStandardMaterial({color:0x97b6bd,emissive:__STUDIO_TITLE__?0xffe4bb:0,emissiveIntensity:.26,roughness:.11,metalness:.34,envMapIntensity:1.1,transparent:false,opacity:1,depthWrite:true}),
    glass: new THREE.MeshStandardMaterial({ color: 0xc8e4df, emissive:__STUDIO_TITLE__?0xffe5c0:0,emissiveIntensity:.28,roughness: 0.14, metalness: 0.04, envMapIntensity: 0.35, transparent:true, opacity:.14, depthWrite:false, side:THREE.DoubleSide }),
    dark: new THREE.MeshStandardMaterial({ color: 0x2a2a2c, roughness: 0.6, metalness: 0.4 }),
    brass: new THREE.MeshStandardMaterial({ color: 0xb8975a, roughness: 0.4, metalness: 0.8 }),
    lawn: new THREE.MeshStandardMaterial({ ...pbrSet('leafy_grass', 1), color: 0xb6c79a, roughness: 1 }),
    water: new THREE.MeshStandardMaterial({ color: 0x1d4f60, roughness: 0.08, metalness: 0.55, envMapIntensity: 1.4, normalMap: waveNormals(), normalScale: new THREE.Vector2(0.35, 0.35) }),
    pool: new THREE.MeshStandardMaterial({ color: 0x5fb3c8, roughness: 0.1, metalness: 0.1 }),
    hull: new THREE.MeshStandardMaterial({ color: 0xf6f5f2, roughness: 0.35, metalness: 0.1 }),
    leaf: new THREE.MeshStandardMaterial({ color: 0x3f6b3a, roughness: 0.95 }),
  }
  const bag: Bag = new Map()
  const put = (m: THREE.Material, g: THREE.BufferGeometry, x: number, y: number, z: number, ry = 0) => {
    g = g.index ? g.toNonIndexed() : g
    g.rotateY(ry); g.translate(x, y, z)
    if (!bag.has(m)) bag.set(m, [])
    bag.get(m)!.push(g)
  }
  const box = (m: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number, ry = 0) => put(m, new THREE.BoxGeometry(w, h, d), x, y + h / 2, z, ry)
  // A small furniture kit for the visible estate shells; all pieces join
  // the existing material batches. It is descriptive geometry, not extra rewards.
  const upholstery=new THREE.MeshStandardMaterial({color:0xdcccb4,roughness:.9,...pbrSet('fabric_pattern_07',2)})
  const emerald=new THREE.MeshStandardMaterial({color:0x426d5d,roughness:.84,...pbrSet('fabric_pattern_07',2)})
  const loungeFit=(x:number,z:number,y:number)=>{
    box(upholstery,2.0,.33,.8,x,y+.10,z)
    box(emerald,2.0,.49,.16,x,y+.43,z-.32)
    for(const s of [-1,1]){box(upholstery,.16,.24,.8,x+s*.93,y+.43,z);box(M.brass,.08,.10,.08,x+s*.76,y,z)}
    box(M.plaster,1.4,.08,.62,x,y+.43,z+.95)
    for(const s of [-1,1])box(M.brass,.065,.43,.065,x+s*.53,y,z+.95)
    box(M.brass,.035,1.45,.035,x+1.25,y,z-.1)
    box(M.plaster,.40,.23,.40,x+1.25,y+1.35,z-.1)
  }
  const cyl = (m: THREE.Material, r: number, h: number, x: number, y: number, z: number, seg = 10) => put(m, new THREE.CylinderGeometry(r, r, h, seg), x, y + h / 2, z)
  const block = (x: number, z: number, hx: number, hz: number) => o.obstacles.push({ kind: 'box', x, z, hx, hz })
  const tree = (x: number, z: number, s = 1) => { cyl(M.timber, 0.12 * s, 1.6 * s, x, 0, z, 5); put(foliageMaterial(), shrubGeometry(Math.round(x * 7 + z * 3) & 63, 30).scale(1.15 * s, 1.0 * s, 1.15 * s), x, 2.25 * s, z); o.obstacles.push({ kind: 'circle', x, z, r: 0.35 }) }
  const statusSpot = (id: string, unlock: string, x: number, z: number, title: string, open: string) => {
    const u = UNLOCKS.find((k) => k.id === unlock)!
    o.hotspots.push({ id, x, z, r: 2.4, title, body: `${u.where}. Unlocks at ${RANKS[u.rank].label} rank with $${u.cash.toLocaleString()} in-game cash.`, enter: 'Visit', use: () => {
      if (unlocked().includes(unlock)) { o.toast(open); return }
      const s = getSave()
      o.toast(`Locked · needs ${RANKS[u.rank].label} rank and $${u.cash.toLocaleString()} held (you have $${Math.floor(s.ledger).toLocaleString()}).`)
    } })
  }

  // --- Waterfront marina (north-east): basin, timber promenade with a tree boulevard, pier, yacht.
  box(M.water, 36, 0.02, 12.4, 42, 0.02, -53.8)
  box(M.stone, 36, 0.35, 0.6, 42, 0, -47.4) // quay edge
  box(M.deck, 36, 0.12, 4, 42, 0, -45.2) // promenade
  for (let x = 26; x <= 58; x += 4) { tree(x, -42.6, 0.9); if (hi) cyl(M.dark, 0.12, 0.5, x + 2, 0, -47) }
  box(M.deck, 2.2, 0.14, 4.4, 44, 0, -49.6) // pier to the yacht
  block(42, -54, 18, 6.4)
  // Yacht: layered white hull, tinted glass bands, teak deck.
  const yx = 44, yz = -54.6
  box(M.hull, 15, 1.4, 3.8, yx, 0.1, yz)
  put(M.hull, new THREE.ConeGeometry(1.9, 3, 4, 1).rotateZ(-Math.PI / 2).rotateX(Math.PI / 4).scale(1, 0.5, 1), yx + 8.9, 0.85, yz)
  box(M.deck, 14, 0.06, 3.4, yx, 1.5, yz)
  box(M.hull, 8.5, 1.1, 3.0, yx - 1, 1.56, yz)
  box(M.glass, 8.6, 0.45, 3.06, yx - 1, 1.9, yz)
  box(M.hull, 5, 0.9, 2.5, yx - 1.6, 2.66, yz)
  box(M.glass, 5.1, 0.35, 2.56, yx - 1.6, 2.95, yz)
  if (hi) { box(M.brass, 14, 0.05, 0.05, yx, 2.2, yz + 1.85); box(M.brass, 14, 0.05, 0.05, yx, 2.2, yz - 1.85); cyl(M.dark, 0.06, 1.6, yx - 2, 3.5, yz, 6) }
  statusSpot('yacht-deck', 'yacht', 44, -47.2, 'Yacht deck', 'Welcome aboard. The yacht deck is yours to enjoy.')
  // The harbour launch: a day cruiser out on the bay, free for everyone (ride.ts).
  o.hotspots.push({ id: 'cruise', x: 36, z: -45.2, r: 2.4, title: 'Harbour launch', body: 'Take the day cruiser out on the bay, round the buoys and the lighthouse. Free.', enter: 'Cast off',
    use: () => window.dispatchEvent(new CustomEvent('gd:ride', { detail: { kind: 'boat', model: 'cruiser', label: 'Day cruiser', mode: 'cruise', temp: true } })) })
  // Signature three-storey, glass-fronted art museum on a raised waterfront podium.
  // The doorway retains its original accessible landing and leads to the full-size interior.
  {
    const ax=ART_PAVILION.x,az=ART_PAVILION.z,w=25,d=12,h=15.9
    const opal=new THREE.MeshBasicMaterial({color:0xfffbef,toneMapped:false})
    // Six representative NFT collection covers, identified by exact CoinGecko IDs.
    // One texture and one merged draw call across all visible window displays.
    const curatedCovers=[{id:'punk-5822',name:'CryptoPunks'},{id:'bayc-8817',name:'Bored Ape Yacht Club'},{id:'mayc-2',name:'Mutant Ape Yacht Club'},{id:'pudgy-6873',name:'Pudgy Penguins'},{id:'azuki-9605',name:'Azuki'},{id:'doodles-1',name:'Doodles'}]
    const coverEntries=marketContinuity?curatedCovers:gallerySnapshot.nfts.filter((n)=>'image' in n&&typeof n.image==='string').slice(0,6)
    const cv=document.createElement('canvas');cv.width=768;cv.height=512;const c2=cv.getContext('2d')!
    const coverMap=new THREE.CanvasTexture(cv);coverMap.colorSpace=THREE.SRGBColorSpace
    const coverGeos:THREE.BufferGeometry[]=[]
    for(let i=0;i<6;i++){
      const x=(i%3)*256,z=Math.floor(i/3)*256
      c2.fillStyle='#f8f3e8';c2.fillRect(x,z,256,256);c2.fillStyle='#143b2d';c2.font='600 17px system-ui';c2.textAlign='center';c2.fillText(coverEntries[i]?.name??'Collection exhibit',x+128,z+242,245)
    }
    coverMap.needsUpdate=true
    let requested=false
    function requestCovers(){
      if(requested)return;requested=true
      if(marketContinuity){
        void fetch('/api/track?op=gallery',{signal:AbortSignal.timeout(15000)}).then(r=>r.ok?r.json():null).then(j=>{
          if(!Array.isArray(j?.items))return
          curatedCovers.forEach((entry,i)=>{
            const item=j.items.find((v:{id?:string})=>v.id===entry.id)
            if(!item)return
            let source=''
            if(typeof item.svg==='string'&&item.svg.startsWith('data:image/svg+xml')&&item.svg.length<2_000_000){
             const comma=item.svg.indexOf(',');source=comma>=0?(/;base64,/.test(item.svg)||!/[#<]/.test(item.svg.slice(comma+1))?item.svg:'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(item.svg.slice(comma+1))):''
            }else if(typeof item.img==='string'){try{const u=new URL(item.img);if(u.protocol==='https:'&&u.hostname==='wsrv.nl'&&!u.username&&!u.password&&!u.port)source=u.href}catch{/* no verified artwork */}}
            if(!source)return
            const img=new Image();if(!source.startsWith('data:'))img.crossOrigin='anonymous';img.referrerPolicy='no-referrer';img.onload=()=>{const cx=(i%3)*256,cz=Math.floor(i/3)*256,k=Math.min(220/img.naturalWidth,220/img.naturalHeight);const iw=img.naturalWidth*k,ih=img.naturalHeight*k;c2.drawImage(img,cx+(256-iw)/2,cz+8+(220-ih)/2,iw,ih);coverMap.needsUpdate=true};img.src=source
          })
        }).catch(()=>{/* display names when genuine art is unavailable */})
        return
      }
      coverEntries.forEach((entry,i)=>{
        if(!('image' in entry)||typeof entry.image!=='string')return
        let u:URL;try{u=new URL(entry.image)}catch{return}
        if(u.protocol!=='https:'||u.hostname!=='coin-images.coingecko.com'||!u.pathname.startsWith('/nft_contracts/images/'))return
        const img=new Image();img.crossOrigin='anonymous';img.referrerPolicy='no-referrer';img.onload=()=>{const cx=(i%3)*256,cz=Math.floor(i/3)*256,k=Math.min(220/img.naturalWidth,220/img.naturalHeight);const iw=img.naturalWidth*k,ih=img.naturalHeight*k;c2.drawImage(img,cx+(256-iw)/2,cz+8+(220-ih)/2,iw,ih);coverMap.needsUpdate=true};img.src=u.href
      })
    }
    function cover(idx:number,x:number,y:number,z:number,side:number){
      const geom=new THREE.PlaneGeometry(2.35,2.35),uv=geom.getAttribute('uv'),cx=idx%3,cy=Math.floor(idx/3)
      for(let k=0;k<uv.count;k++)uv.setXY(k,(cx+uv.getX(k))/3,1-(cy+1-uv.getY(k))/2)
      if(side<0)geom.rotateY(Math.PI)
      coverGeos.push(geom.translate(x,y,z).toNonIndexed())
    }
    box(M.stone,w+1.6,.44,d+1.6,ax,0,az)
    for(let l=0;l<3;l++){
      const y=.44+l*5.2
      box(M.plaster,w+.35,.22,d+.35,ax,y,az)
      box(M.brass,w+.48,.06,d+.48,ax,y+.23,az)
      // Clear glass curtain walls: generous bays, slender champagne mullions and an open showglass entrance.
      for(const side of [-1,1]){
        const z=az+side*d/2
        if(l===0&&side===1){
          for(const dx of [-(w+5)/4,(w+5)/4])box(M.glass,(w-5)/2,4.9,.07,ax+dx,y+.28,z)
        }else box(M.glass,w,4.9,.07,ax,y+.28,z)
        box(M.glass,.07,4.9,d,ax+side*w/2,y+.28,az)
        for(const dx of [-12.4,-10,-7.5,-5,-2.5,2.5,5,7.5,10,12.4])box(M.brass,.09,4.95,.12,ax+dx,y+.25,z)
        for(const tz of [-5.9,-2.9,0,2.9,5.9])box(M.brass,.11,4.95,.09,ax+side*w/2,y+.25,az+tz)
      }
      // Visible curated white gallery partitions, with premium interior lighting and artwork-like frame silhouettes.
      for(const px of [-4.2,4.2]){
        box(M.plaster,3.2,3.65,.18,ax+px,y+.28,az-1.1)
        for(const side of [-1,1])cover(l*2+(px>0?1:0),ax+px,y+2.25,az-1.1+side*.105,side)
        box(M.brass,2.8,.07,.42,ax+px,y+4.64,az+1.2)
        box(opal,2.54,.035,.28,ax+px,y+4.60,az+1.2)
      }
    }
    const covers=new THREE.Mesh(mergeGeometries(coverGeos)!,new THREE.MeshBasicMaterial({map:coverMap,toneMapped:false}))
    covers.name='art-gallery-collection-window-previews';covers.onBeforeRender=(_r,_s,camera)=>{if((camera.position.x-ax)**2+(camera.position.z-az)**2<2500)requestCovers()};scene.add(covers)
    box(M.plaster,w+1,.48,d+1,ax,h,az)
    // Faceted canopy and a distinctive full-height revolving glass portal.
    for(const dx of [-3.05,3.05])box(M.brass,.25,5.45,.34,ax+dx,.38,az+d/2+.26)
    box(M.plaster,7.2,.32,2.2,ax,5.42,az+d/2+.58)
    box(M.brass,7.25,.07,2.24,ax,5.35,az+d/2+.58)
    scene.add(studioRevolvingDoor(ax,az+d/2+.24,0,2.1,4.65,o.obstacles,2.5,.44))
    const c=document.createElement('canvas');c.width=1024;c.height=256
    const g=c.getContext('2d')!;g.fillStyle='#102e25';g.fillRect(0,0,1024,256);g.strokeStyle='#c9a96a';g.lineWidth=7;g.strokeRect(10,10,1004,236)
    g.fillStyle='#f8f4e8';g.textAlign='center';g.textBaseline='middle';g.font='800 84px system-ui';g.fillText('GRIND ART GALLERY',512,100,940);g.fillStyle='#d6b776';g.font='600 36px system-ui';g.fillText('ART · COLLECTIONS · COMMUNITIES',512,186,920)
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace
    const sign=new THREE.Mesh(new THREE.PlaneGeometry(8.4,1.5),new THREE.MeshBasicMaterial({map:t,toneMapped:false}));sign.position.set(ax,6.52,az+d/2+.12);scene.add(sign)
    const rear=sign.clone();rear.position.set(ax,6.52,az-d/2-.12);rear.rotation.y=Math.PI;scene.add(rear)
    // Only the museum structure itself is non-walkable. Promenade and original entry remain clear.
    block(ax,az,w/2,d/2)
  }
  o.hotspots.push({ id: 'art-gallery', x: 10, z: -58.2, r: 1.8, title: 'Grind NFT Art Gallery', body: 'Three glass floors of original works and indexed NFT communities. Free. Take the glass elevator inside.', enter: 'Visit the gallery',
    use: () => window.dispatchEvent(new CustomEvent('gd:home', { detail: { op: 'enter', id: 'gallery', viewing: true } })) })
  // Grind Surf School: steps from the promenade down to the shack on the sand (surf.ts).
  {
    const c = document.createElement('canvas'); c.width = 512; c.height = 128
    const g = c.getContext('2d')!
    g.fillStyle = '#0d4a5c'; g.fillRect(0, 0, 512, 128)
    g.fillStyle = '#ffe7a3'; g.font = '800 50px "Inter Variable", Inter, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'
    g.fillText('SURF SCHOOL', 256, 46)
    g.fillStyle = '#ffffff'; g.font = '600 30px "Inter Variable", Inter, system-ui, sans-serif'; g.fillText('boards · coach · waves', 256, 98)
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace
    // Readable from both sides: a front face and a turned back face (one double-sided plane reads mirrored).
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 0.58), new THREE.MeshStandardMaterial({ map: t, roughness: 0.5, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.35 }))
    sign.position.set(-24, 1.75, -59.78)
    const back = sign.clone(); back.rotation.y = Math.PI; back.position.z = -59.82
    scene.add(sign, back)
    box(M.dark, 0.1, 2.0, 0.1, -25.1, 0, -59.8); box(M.dark, 0.1, 2.0, 0.1, -22.9, 0, -59.8)
  }
  o.hotspots.push({ id: 'surf-school', x: -24, z: -58.2, r: 1.8, title: 'Grind Surf School', body: 'Down the steps to the sand: grab a board, paddle out past the break and ride a wave back in. $20 a session.', enter: 'Go to the surf school',
    use: () => window.dispatchEvent(new CustomEvent('gd:home', { detail: { op: 'surf' } })) })
  // Party cruises: a board by the harbour; the yacht itself waits at a jetty off the beach (travel.ts).
  box(M.dark, 0.1, 2.0, 0.1, 29.4, 0, -46.6); box(M.dark, 0.1, 2.0, 0.1, 31.6, 0, -46.6)
  {
    const c = document.createElement('canvas'); c.width = 512; c.height = 128
    const g = c.getContext('2d')!
    g.fillStyle = '#10213a'; g.fillRect(0, 0, 512, 128)
    g.fillStyle = '#ffd36b'; g.font = '800 50px "Inter Variable", Inter, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'
    g.fillText('PARTY CRUISES', 256, 46)
    g.fillStyle = '#ffffff'; g.font = '600 30px "Inter Variable", Inter, system-ui, sans-serif'; g.fillText('DJ · guests · the bay', 256, 98)
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 0.58), new THREE.MeshStandardMaterial({ map: t, roughness: 0.5, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.35, side: THREE.DoubleSide }))
    sign.position.set(30.5, 1.75, -46.6)
    scene.add(sign)
  }
  o.hotspots.push({ id: 'party-cruise', x: 30.5, z: -45.0, r: 1.6, title: 'Party yacht', body: 'A 30 m yacht with a DJ, a dance floor and a crowd on the aft deck: out past the lighthouse and back along the beach. About a minute and a half.', enter: 'Party cruise · $150',
    use: () => window.dispatchEvent(new CustomEvent('gd:home', { detail: { op: 'yacht' } })) })
  // Members' lounge pavilion: glass box under a floating timber roof.
  box(M.stone, 7, 0.3, 5, 28.5, 0, -39.5)
  box(M.glass, 6, 2.8, 4, 28.5, 0.3, -39.5)
  box(M.timber, 8, 0.3, 6, 28.5, 3.1, -39.5)
  loungeFit(28.5,-40.1,.30)
  block(28.5, -39.5, 3.5, 2.5)
  statusSpot('lounge', 'lounge', 28.5, -36.4, 'Members\u2019 lounge', 'Lounge access confirmed. Take a seat, the view is on the house.')

  // --- Plaza: stone paving, a low round fountain, benches, four trees.
  put(M.stoneWarm, new THREE.CylinderGeometry(5.6, 5.6, 0.06, 28), 40, 0.03, -34)
  cyl(M.stone, 1.6, 0.5, 40, 0, -34, 20); put(M.pool, new THREE.CylinderGeometry(1.35, 1.35, 0.05, 20), 40, 0.5, -34)
  o.obstacles.push({ kind: 'circle', x: 40, z: -34, r: 1.7 })
  for (const [dx, dz] of [[4, 4], [-4, 4], [4, -4], [-4, -4]]) tree(40 + dx, -34 + dz, 1.1)

  // --- Penthouse tower: slim stone frame, glass floors, cantilevered glass crown.
  const px = 54, pz = -32
  box(M.stone, 6, 1, 6, px, 0, pz)
  for (let f = 0; f < 7; f++) {
    const y=1+f*3.2
    box(M.privateGlass,5.4,2.8,5.4,px,y,pz);box(M.plaster,5.9,.4,5.9,px,y+2.8,pz)
    // Private exterior: no concealed duplicate furniture or central core.
  }
  box(M.privateGlass, 7.4, 3, 6.2, px - 0.7, 23.4, pz)
  box(M.timber, 8, 0.35, 6.8, px - 0.7, 26.4, pz)
  block(px, pz, 3.2, 3.2)
  statusSpot('penthouse', 'penthouse', px - 4.4, pz + 2, 'Sky penthouse', 'Lift to the crown. Your penthouse looks over the whole district.')

  // Luxury homes (homesShop.ts, homes.ts): the crown penthouse's glass pavilion and terrace pool on this tower, and
  // the Sky Tower at the west edge with the sky house on top. Each shell hides while you are inside that home.
  {
    const shell = (name: string) => { const g = new THREE.Group(); g.name = name; scene.add(g); return g }
    // Visual shells only: the camera and taps pass through them (a hidden mesh would still stop a ray).
    const add = (g: THREE.Group, m: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number) => { const me = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); me.position.set(x, y + h / 2, z); me.castShadow = !m.transparent; me.receiveShadow = !m.transparent; me.userData.ghost = true; me.raycast = () => undefined; g.add(me) }
    const pen = shell('shell-penthouse')
    add(pen, M.plaster, 18, 0.3, 13, 51, 26.5, -32)
    add(pen, M.privateGlass, 13.5, 3.1, 13, 53.25, 26.8, -32)
    add(pen, M.plaster, 14, 0.25, 13.5, 53.25, 29.9, -32)
    add(pen, M.pool, 2.5, 0.05, 9, 43.55, 26.75, -32)
    const sky = shell('shell-skyhouse')
    const SX = -80, SZ = -18
    add(sky,M.stone,14,7,14,SX,0,SZ)
    add(sky,M.privateGlass,11.2,42,11.2,SX,7,SZ)
    add(sky,M.privateGlass,10,37,10,SX,49,SZ)
    add(sky,M.privateGlass,8.7,21.7,8.7,SX,86,SZ)
    // A slender, fully glazed exterior lift core and warm limestone architectural ribs.
    add(sky,M.glass,2.1,107.7,2.1,SX+5.75,0,SZ)
    for(const z of [SZ-.95,SZ+.95])add(sky,M.brass,.10,107.7,.10,SX+6.75,0,z)
    // Delicate exterior floor bands give the private tower a readable scale.
    // No transparent core, furniture or interiors are rendered in the street scene.
    const facadeWindow=new THREE.MeshStandardMaterial({color:0x75a3ab,metalness:.23,roughness:.16,emissive:0xdceff1,emissiveIntensity:.045})
    const count=30,bands=new THREE.InstancedMesh(new THREE.BoxGeometry(1,.14,1),M.brass,count)
    const panes=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,.08),facadeWindow,count*12)
    const mullions=new THREE.InstancedMesh(new THREE.BoxGeometry(.10,1.9,.12),M.stone,count*16)
    const marker=new THREE.Object3D()
    for(let f=0;f<count;f++){
      const y=7.4+f*3.3,w=y<49?11.2:y<86?10:8.7
      marker.position.set(SX,y,SZ);marker.rotation.set(0,0,0);marker.scale.set(w+.22,1,w+.22);marker.updateMatrix();bands.setMatrixAt(f,marker.matrix)
      for(let side=0;side<4;side++){
        const a=side*Math.PI/2,nx=Math.sin(a),nz=Math.cos(a),tx=Math.cos(a),tz=-Math.sin(a)
        for(let k=0;k<3;k++){
          const u=(k-1)*w*.26;marker.position.set(SX+nx*(w/2+.035)+tx*u,y+1.47,SZ+nz*(w/2+.035)+tz*u);marker.rotation.set(0,a,0);marker.scale.set(w*.23,1.85,1);marker.updateMatrix();panes.setMatrixAt(f*12+side*3+k,marker.matrix)
        }
        for(let k=0;k<4;k++){
          const u=(k-1.5)*w*.26;marker.position.set(SX+nx*(w/2+.08)+tx*u,y+1.47,SZ+nz*(w/2+.08)+tz*u);marker.rotation.set(0,a,0);marker.scale.set(1,1,1);marker.updateMatrix();mullions.setMatrixAt(f*16+side*4+k,marker.matrix)
        }
      }
    }
    for(const m of [bands,panes,mullions]){m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere();m.userData.ghost=true;m.raycast=()=>undefined;sky.add(m)}
    // Warm limestone corner ribs and glass-pane rhythm keep the tower distinct without exposing private rooms.
    for(const [lo,hi,w] of [[7,49,11.2],[49,86,10],[86,107.7,8.7]] as const)for(const dx of [-1,1])for(const dz of [-1,1])add(sky,M.stone,.50,hi-lo,.50,SX+dx*w/2,lo,SZ+dz*w/2)
    add(sky, M.plaster, 28, 0.3, 16, -78, 107.7, SZ)
    add(sky, M.privateGlass, 21.4, 3.4, 16, -81.3, 108, SZ)
    for(const z of [SZ-8.035,SZ+8.035])for(let k=0;k<5;k++)add(sky,facadeWindow,3.68,2.8,.07,-81.3+(k-2)*4.0,108.25,z)
    add(sky, M.pool, 4.3, 0.05, 12, -66.45, 107.95, SZ)
    add(sky, M.plaster, 16, 0.3, 16, -84, 112.3, SZ)
    add(sky, M.privateGlass, 16, 3.2, 16, -84, 112.6, SZ)
    for(const z of [SZ-8.035,SZ+8.035])for(let k=0;k<4;k++)add(sky,facadeWindow,3.35,2.65,.07,-84+(k-1.5)*3.75,112.85,z)
    add(sky,M.plaster,22.4,.30,16.4,-81,115.9,SZ)
    add(sky,M.pool,4.7,.05,12.8,-72.65,116.18,SZ)
    for(const z of [SZ-8,SZ+8])add(sky,M.glass,22,1.05,.045,-81,116.2,z)
    add(sky,M.glass,.045,1.05,16,-92,116.2,SZ)
    add(sky,M.plaster,4.4,.18,3.4,-83.4,118.75,SZ)
    for(const x of [-85.4,-81.4])for(const z of [SZ-1.5,SZ+1.5])add(sky,M.brass,.10,2.6,.10,x,116.2,z)

    o.hotspots.push({ id: 'crown-lift', x: px - 4.4, z: pz - 2.2, r: 1.6, title: 'Crown penthouse', body: 'A glass crown with an infinity pool, 27 m up. Free viewing if it is not yours yet.', enter: 'Lift to the crown',
      use: () => window.dispatchEvent(new CustomEvent('gd:home', { detail: { op: 'enter', id: 'penthouse', viewing: !ownsHome('penthouse') } })) })
  }
  // Grind Realty: a premium OPEN-AIR property sales stand, not an office or building.
  if (__STUDIO_TITLE__) {
    const rx=40, rz=-25.5
    const green = new THREE.MeshStandardMaterial({color:0x164f3b,roughness:.54,metalness:.08,emissive:0x153a28,emissiveIntensity:.18})
    box(M.stone,5.6,.075,3.2,rx,0,rz)
    // Slim champagne frame and ivory canopy; all four sides remain open.
    for(const x of [rx-2.55,rx+2.55]) for(const z of [rz-1.35,rz+1.35]) {
      box(M.brass,.095,2.72,.095,x,.075,z);block(x,z,.08,.08)
    }
    box(M.plaster,5.65,.18,3.3,rx,2.78,rz)
    box(green,5.55,.34,.10,rx,2.44,rz-1.66)
    box(M.brass,5.6,.035,.14,rx,2.42,rz-1.68)
    // Broad sales counter with a marble-look top; the display faces the accessible plaza.
    box(green,4.40,.88,.92,rx,.075,rz-.30)
    box(M.brass,4.48,.04,.98,rx,.94,rz-.30)
    box(M.plaster,4.52,.07,1.01,rx,.98,rz-.30)
    block(rx,rz-.30,2.26,.505)
    // Inset limestone panels and a fine gold reveal make the counter legible in shade.
    for(const x of [rx-1.35,rx,rx+1.35]){
      box(M.brass,1.22,.54,.028,x,.23,rz-.78)
      box(M.stone,1.16,.48,.035,x,.26,rz-.797)
    }
    // Four architectural scale models: duplex, hillside mansion, crown penthouse, sky home.
    for(const [i,x] of [rx-1.62,rx-.54,rx+.54,rx+1.62].entries()){
      const z=rz-.31
      box(M.stone,.92,.04,.62,x,1.05,z)
      if(i<2){
        box(M.plaster,.62,.19,.43,x,1.09,z)
        box(M.glass,.50,.15,.055,x,1.12,z-.242)
        box(M.timber,.69,.15,.36,x+.03,1.28,z+.05)
        box(M.plaster,.74,.045,.40,x+.03,1.43,z+.05)
        if(i===1)box(M.pool,.31,.018,.13,x,1.103,z-.24)
      }else{
        box(M.glass,.26,i===2?.32:.55,.27,x,1.09,z+.04)
        box(M.plaster,.67,.05,.43,x,i===2?1.41:1.64,z)
        box(M.glass,.54,.12,.32,x,i===2?1.46:1.69,z)
        box(M.plaster,.63,.04,.40,x,i===2?1.58:1.81,z)
      }
    }
    // One attentive sales adviser behind the counter. No enclosed office or idle desk.
    const advisor=posedHuman('look_navy',{pose:'stand',height:1.73})
    advisor.position.set(rx,.079,rz+.64);advisor.rotation.y=Math.PI;advisor.name='Realty sales adviser';scene.add(advisor)
    const c=document.createElement('canvas');c.width=1024;c.height=192
    const g=c.getContext('2d')!;g.fillStyle='#123f32';g.fillRect(0,0,1024,192);g.fillStyle='#f0d7a2';g.textAlign='center';g.font='800 74px system-ui';g.fillText('GRIND REALTY',512,88);g.font='500 30px system-ui';g.fillText('PREMIUM HOMES  ·  FREE VIEWINGS',512,145)
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace
    const sign=new THREE.Mesh(new THREE.PlaneGeometry(5.1,.56),new THREE.MeshBasicMaterial({map:t}));sign.position.set(rx,2.59,rz-1.81);sign.rotation.y=Math.PI;scene.add(sign);sign.name='Open-air property stand sign'
    const back=sign.clone();back.rotation.y=0;back.position.z=rz+1.77;scene.add(back)
    const tags=document.createElement('canvas');tags.width=1024;tags.height=96;const tg=tags.getContext('2d')!;tg.fillStyle='#f8f4e8';tg.fillRect(0,0,1024,96);tg.fillStyle='#123f32';tg.font='bold 30px system-ui';tg.textAlign='center';for(const [i,label] of ['Sky house','Crown','Mansion','Duplex'].entries())tg.fillText(label,128+i*256,56)
    const tm=new THREE.CanvasTexture(tags);tm.colorSpace=THREE.SRGBColorSpace;const tag=new THREE.Mesh(new THREE.PlaneGeometry(4.28,.15),new THREE.MeshBasicMaterial({map:tm}));tag.rotation.y=Math.PI;tag.position.set(rx,.91,rz-.82);scene.add(tag)
    o.hotspots.push({id:'realty',x:rx,z:rz-1.72,r:1.85,title:'Grind Realty',body:'A property display stand for four premium homes. Browse the listings, arrange a free viewing, or discover whole-room looks and furnishings.',action:'homes',enter:'Browse homes'})
  } else {
    // Grind Realty: a glass desk on the estate plaza. Homes, looks and premium pieces (the Homes panel).
    box(M.dark, 2.2, 1.0, 0.7, 40, 0, -25.6)
    box(M.brass, 2.3, 0.06, 0.8, 40, 1.0, -25.6)
    box(M.dark, 0.1, 2.2, 0.1, 38.9, 0, -25.9); box(M.dark, 0.1, 2.2, 0.1, 41.1, 0, -25.9)
    {
      const c = document.createElement('canvas'); c.width = 512; c.height = 96
      const g = c.getContext('2d')!
      g.fillStyle = '#121418'; g.fillRect(0, 0, 512, 96)
      g.fillStyle = '#d9b45a'; g.font = '800 54px "Inter Variable", Inter, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'
      g.fillText('GRIND REALTY', 256, 52)
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace
      const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 0.43), new THREE.MeshStandardMaterial({ map: t, roughness: 0.5, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.3, side: THREE.DoubleSide }))
      sign.position.set(40, 2.0, -25.9)
      scene.add(sign)
    }
    block(40, -25.6, 1.2, 0.45)
    o.hotspots.push({ id: 'realty', x: 40, z: -27.1, r: 2.2, title: 'Grind Realty', body: 'A garden duplex, a hillside mansion, the crown penthouse and the sky house. Free viewings, whole-room looks and premium pieces.', action: 'homes', enter: 'Browse homes' })
  
  }

  // --- Villa row (north-west): stone plinth, glass ground floor, timber-clad cantilevered upper box, pools.
  const villa = (x: number, z: number, flip: number) => {
    box(M.stoneWarm, 10, 0.4, 8, x, 0, z)
    box(M.privateGlass, 6.5, 2.6, 5.5, x - 1.2 * flip, 0.4, z)

    box(M.stone, 1.2, 2.6, 5.5, x + 2.6 * flip, 0.4, z)
    box(M.timber, 9.5, 2.4, 4.6, x + 1.0 * flip, 3.0, z - 0.6) // upper box cantilevers past the base
    box(M.privateGlass, 9.6, 1.4, 0.05, x + 1.0 * flip, 3.5, z + 1.72)
    box(M.plaster, 10.2, 0.25, 5.2, x + 1.0 * flip, 5.4, z - 0.6)
    if (hi) { box(M.stone, 5.2, 0.2, 2.6, x - 1.2 * flip, 0, z + 5.2); box(M.pool, 4.6, 0.06, 2.0, x - 1.2 * flip, 0.2, z + 5.2) }
    block(x, z, 5, 4)
  }
  villa(-52, -54, 1); villa(-38, -54, -1)
  // Supercar garage pad: timber canopy and a low grand tourer.
  box(M.stoneWarm, 6, 0.1, 4, -45, 0, -45)
  for (const [dx, dz] of [[-2.8, -1.8], [2.8, -1.8], [-2.8, 1.8], [2.8, 1.8]]) cyl(M.dark, 0.08, 2.8, -45 + dx, 0, -45 + dz, 6)
  box(M.timber, 6.4, 0.2, 4.4, -45, 2.8, -45)
  block(-45, -45, 2.6, 1.4)
  statusSpot('supercar', 'supercar', -45, -42, 'Supercar garage', 'Keys are yours. Your grand tourer waits under the canopy.')
  // Villa row is lived in: the west villa is the Mensahs' home (ring the bell), the east one is for sale (tour it).
  o.hotspots.push({ id: 'villas', x: -45, z: -48.5, r: 2.2, title: 'Villa row', body: 'Architect villas: stone, glass and timber, cantilevered upper floors and pools. The east villa is for sale: tour it free, buy at Grind Realty.', enter: 'Tour the villa for sale',
    use: () => window.dispatchEvent(new CustomEvent('gd:home', { detail: { op: 'enter', id: 'duplex', viewing: true } })) })
  const hello = ['Kofi Mensah opens the door: "Welcome, neighbour! Come by for jollof on Sunday."', 'Ama Mensah waves from the terrace: "The pool is lovely in the evening. Say hi anytime."', '"Ah, the new face on the row! We built this place on patience, not hype. Keep grinding."']
  o.hotspots.push({ id: 'villa-mensah', x: -52, z: -48.2, r: 1.8, title: 'The Mensah villa', body: 'Home of the Mensah family: Kofi, an architect, and Ama, a retired trader.', enter: 'Ring the bell',
    use: () => o.toast(hello[Math.floor(Math.random() * hello.length)]!) })
  o.hotspots.push({ id: 'villa-sale', x: -38, z: -48.2, r: 1.8, title: 'Villa for sale', body: 'An architect villa on the market: two floors, a glass lift and a garden pool. Tour it free.', enter: 'Tour the villa',
    use: () => window.dispatchEvent(new CustomEvent('gd:home', { detail: { op: 'enter', id: 'duplex', viewing: true } })) })
  { // The same grand tourer the dealership shows, from the city's own car kit.
    const car = itemModel('tourer')
    car.position.set(-45, 0.1, -45); car.rotation.y = Math.PI / 2
    scene.add(car)
  }

  // --- Campus quad: classic stone portico on the hall, arcades to the wings, clock tower, lawns.
  for (let x = -7; x <= 7; x += 2) if (Math.abs(x) > 2) { cyl(M.stone, 0.28, 4.6, x, 0, -41.9, 12); o.obstacles.push({ kind: 'circle', x, z: -41.9, r: 0.3 }) }
  if (__STUDIO_TITLE__) {
    // Side loggias sit on the same six columns. Leave the middle bay completely open:
    // the traditional full-width pediment blocked the academy's arch and name on approach.
    for (const s of [-1,1]) {
      const x=s*5.15
      box(M.timber,5.45,.10,1.44,x,4.60,-41.89)
      box(M.stone,5.54,.19,1.54,x,4.70,-41.89)
      box(M.brass,5.51,.038,.05,x,4.73,-41.11)
    }
  } else {
    box(M.stone, 15.6, 0.6, 1.2, 0, 4.6, -41.9)
    put(M.stone, new THREE.CylinderGeometry(0.01, 8.2, 1.4, 3, 1).rotateY(Math.PI / 6).scale(1, 1, 0.12), 0, 5.9, -41.9)
  }
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++) { const x = s * (8.6 + i * 1.4); cyl(M.stone, 0.22, 3, x, 0, -49.6, 10) }
    box(M.stone, 4.2, 0.7, 1.4, s * 10, 3, -49.6)
    box(M.lawn, 4.8, 0.04, 9, s * 7.6, 0, -34)
  }
  box(M.stone, 3.6, 16, 3.6, 0, 0, -57.4)
  box(M.stoneWarm, 4.2, 0.5, 4.2, 0, 16, -57.4)
  put(M.stone, new THREE.ConeGeometry(2.6, 4.5, 4).rotateY(Math.PI / 4), 0, 18.75, -57.4)
  block(0, -57.4, 1.8, 1.8)
  // Clock faces (canvas, drawn once).
  const cv = document.createElement('canvas'); cv.width = cv.height = 128
  const g2 = cv.getContext('2d')!
  g2.fillStyle = '#f3efe4'; g2.beginPath(); g2.arc(64, 64, 60, 0, 7); g2.fill()
  g2.strokeStyle = '#2a2418'; g2.lineWidth = 4; g2.stroke()
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; g2.fillStyle = '#2a2418'; g2.fillRect(64 + Math.sin(a) * 48 - 2, 64 - Math.cos(a) * 48 - 2, 4, 4) }
  g2.lineWidth = 5; g2.beginPath(); g2.moveTo(64, 64); g2.lineTo(64, 28); g2.moveTo(64, 64); g2.lineTo(88, 70); g2.stroke()
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace
  const faceMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 })
  for (let k = 0; k < 4; k++) { const f = new THREE.Mesh(new THREE.CircleGeometry(1.3, 24), faceMat); const a = (k * Math.PI) / 2; f.position.set(Math.sin(a) * 1.82, 13.5, -57.4 + Math.cos(a) * 1.82); f.rotation.y = a; scene.add(f) }
  o.hotspots.push({ id: 'quad', x: 0, z: -38, r: 2.6, title: 'The quad', body: 'Stone portico, arcades and the clock tower. The old-university heart of the campus.' })

  for (const [mat, list] of bag) {
    const merged = mergeGeometries(list.map((g) => { g.deleteAttribute('uv'); return g }), false)
    if (!merged) continue
    worldUV(merged, mat === M.water ? 0.25 : mat === M.lawn ? 0.5 : 0.6)
    const mesh = new THREE.Mesh(merged, mat)
    mesh.castShadow = hi && !mat.transparent && mat !== M.water && mat !== M.lawn && mat !== M.pool
    mesh.receiveShadow = !mat.transparent
    mesh.matrixAutoUpdate = false
    scene.add(mesh)
  }
}

/** Small tiling wave normal map (painted once) so the marina water breaks up its sky reflection. */
function waveNormals(): THREE.Texture {
  const S = 128, c = document.createElement('canvas'); c.width = c.height = S
  const g = c.getContext('2d')!, img = g.createImageData(S, S)
  const h = (x: number, y: number) => Math.sin((x / S) * Math.PI * 2 * 3 + Math.sin((y / S) * Math.PI * 2 * 2) * 1.5) + 0.6 * Math.sin((y / S) * Math.PI * 2 * 5 + (x / S) * Math.PI * 2)
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const dx = h(x + 1, y) - h(x - 1, y), dy = h(x, y + 1) - h(x, y - 1)
    const n = new THREE.Vector3(-dx, -dy, 2).normalize(), k = (y * S + x) * 4
    img.data[k] = (n.x * 0.5 + 0.5) * 255; img.data[k + 1] = (n.y * 0.5 + 0.5) * 255; img.data[k + 2] = (n.z * 0.5 + 0.5) * 255; img.data[k + 3] = 255
  }
  g.putImageData(img, 0, 0)
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 1)
  return t
}

/** World-space box-projected UVs (merged geometry is already in world space), metres * scale. */
function worldUV(g: THREE.BufferGeometry, scale: number): void {
  const p = g.getAttribute('position'), n = g.getAttribute('normal')
  if (!p || !n) return
  const uv = new Float32Array(p.count * 2)
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i))
    const [u, w] = ax >= ay && ax >= az ? [p.getZ(i), p.getY(i)] : ay >= az ? [p.getX(i), p.getZ(i)] : [p.getX(i), p.getY(i)]
    uv[i * 2] = u * scale; uv[i * 2 + 1] = w * scale
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
}
