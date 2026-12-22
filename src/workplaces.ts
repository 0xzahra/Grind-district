// Inside McGrind and the Grind Market hall (rooms built by interiors.ts on the first visit).
// McGrind: a customer counter under green menu boards, a queue and diners, and a kitchen behind the counter with
// a fryer, a grill, a shawarma spit, a drinks machine and boba jars. Order a meal, or go round the counter and
// work a shift (mcgrind.ts). Grind Market: 28 stalls under coloured awnings in four rows; the 14 on the centre
// aisle are for players (market.ts) and show who runs them, the rest have traders. Shoppers fill the aisles.
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { sayLine, selfTalker } from './gestures.ts'
import { speakNpc } from './speech.ts'
import { boxes, sign, type Floor, type HallCtx } from './halls.ts'
import { hallCrowd, standing, ATTENDEES, STUDENTS, type CrowdSpot } from './hallCrowd.ts'
import { drawMcGrindMark } from './brandFronts.ts'
import { GOODS, priceOf, type Market } from './market.ts'
import { DISH_FOR_LABEL, drawDishTile } from './menuArt.ts'
import { PLACES } from './places.ts'

type B6 = [number, number, number, number, number, number]

export function buildMcGrind(c: HallCtx, h: { shift: () => void; order: () => void }): Floor {
  const green = c.std(0x0f7a48, 0.55), cream = c.std(0xfff4dc, 0.6), steel = c.std(0xb9c0c6, 0.3, 0.7), dark = c.std(0x23262a, 0.5, 0.3)
  const brown = c.std(0x6b3a1f, 0.8), gold = c.std(0xd9a83a, 0.35, 0.2)
  const bright = new THREE.MeshStandardMaterial({ color: 0x17f790, emissive: 0x17f790, emissiveIntensity: 0.5, roughness: 0.4 })
  if (__STUDIO_TITLE__) {
    const champagne = c.std(0xd3af73, .30, .52), timber = c.std(0x6e412a,.65)
    const glow = new THREE.MeshBasicMaterial({color: 0xffedc0})
    // Brass-edged walnut baffles and warm opal strips carry the same canopy through the restaurant.
    for (const z of [-5.7, -2.9, 2.9, 5.7]) {
      c.box(6.8,.09,.36,timber,-5.3,z,3.37,false)
      c.box(6.7,.028,.22,champagne,-5.3,z,3.35,false)
      c.box(6.1,.023,.10,glow,-5.3,z,3.32,false)
    }
    // Booth backs are away from the central aisle, window and existing NPC seats.
    for (const z of [-6.65, 6.65]) {
      c.box(4.4,.88,.34,green,-6.2,z,.09)
      c.box(4.43,.045,.36,champagne,-6.2,z,.98,false)
    }
  }
  // Counter across the room; the wide gap at its north end, under the Staff sign, is the way into the kitchen.
  c.box(0.9, 1.05, 10.1, green, 1.2, 1.0)
  c.box(1.05, 0.05, 10.2, cream, 1.2, 1.0, 1.05, false)
  c.box(1.06, 0.06, 10.2, bright, 1.2, 1.0, 0.95, false)
  const staff = c.canvasTex(512, 160, (g) => {
    g.fillStyle = '#0f7a48'; g.fillRect(0, 0, 512, 160); g.strokeStyle = '#17f790'; g.lineWidth = 6; g.strokeRect(6, 6, 500, 148)
    g.fillStyle = '#fff4dc'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 54px "Inter Variable", Inter, sans-serif'
    g.fillText('Staff · Kitchen  →', 256, 62, 480); g.font = '600 30px "Inter Variable", Inter, sans-serif'; g.fillStyle = '#c8f5dc'; g.fillText('Walk round to work a shift', 256, 118, 480)
  })
  const staffSign = c.add(new THREE.PlaneGeometry(1.6, 0.5), new THREE.MeshStandardMaterial({ map: staff, emissiveMap: staff, emissive: 0xffffff, emissiveIntensity: 0.3, roughness: 0.6 }), 1.2, 2.25, -6.0)
  staffSign.rotation.y = -Math.PI / 2; staffSign.castShadow = false
  // a swing flap at the end of the counter, held open
  c.box(0.06, 0.9, 0.7, green, 1.6, -4.55, 0.1, false)
  for (const z of [-1.5, 2.5]) c.box(0.4, 0.3, 0.35, dark, 1.2, z, 1.1, false)
  // Kitchen along the east wall.
  c.box(1.6, 0.9, 1.0, steel, 9.1, -5.0); c.box(1.3, 0.02, 0.7, gold, 9.1, -5.0, 0.9, false)
  c.box(2.0, 0.9, 1.0, steel, 9.1, -2.4); c.box(1.9, 0.04, 0.9, dark, 9.1, -2.4, 0.9, false)
  boxes(c, brown, [[8.7, 0.94, -2.7, 0.3, 0.05, 0.3], [9.2, 0.94, -2.2, 0.3, 0.05, 0.3], [9.5, 0.94, -2.7, 0.3, 0.05, 0.3]])
  c.box(1.2, 0.9, 1.0, steel, 9.1, 0.4)
  const meat = c.add(new THREE.ConeGeometry(0.3, 0.95, 14), brown, 9.1, 1.45, 0.4); meat.rotation.x = Math.PI
  c.add(new THREE.CylinderGeometry(0.02, 0.02, 1.4, 6), steel, 9.1, 1.55, 0.4)
  c.box(1.9, 1.9, 0.8, green, 9.2, 3.2)
  for (const dz of [-0.5, 0, 0.5]) c.add(new THREE.CylinderGeometry(0.06, 0.06, 0.25, 8), bright, 8.75, 1.15, 3.2 + dz)
  c.box(1.2, 0.9, 0.9, steel, 9.1, 5.4)
  ;[0xf3e6cf, 0x5a3a2a, 0xe89ab0].forEach((col, k) => c.add(new THREE.CylinderGeometry(0.16, 0.16, 0.45, 12), c.std(col, 0.3), 8.8 + k * 0.32, 1.12, 5.4))
  c.box(1.0, 0.9, 6.0, steel, 5.0, -0.5)
  // Menu boards over the counter, facing the customers.
  const legacyMenus: Array<(g: CanvasRenderingContext2D) => void> = [
    (g) => { g.fillStyle = '#fff4dc'; g.font = '800 60px "Inter Variable", Inter, sans-serif'; g.fillText('Burgers & Fries', 40, 82); g.font = '600 42px "Inter Variable", Inter, sans-serif'; g.fillText('🍔 Hamburger       $4.00', 40, 156); g.fillText('🍟 Golden fries     $2.00', 40, 226); g.fillText('🧀 Loaded fries      $4.50', 40, 296); g.fillText('🍔🍟 Meal deal       $5.00', 40, 362) },
    (g) => { drawMcGrindMark(g, 40, 40, 300); g.fillStyle = '#fff4dc'; g.font = '900 96px "Archivo Black", "Inter Variable", sans-serif'; g.fillText('McGrind', 370, 170); g.fillStyle = '#17f790'; g.font = '700 40px "Inter Variable", Inter, sans-serif'; g.fillText('Now hiring: day & night shifts', 372, 250) },
    (g) => { g.fillStyle = '#fff4dc'; g.font = '800 60px "Inter Variable", Inter, sans-serif'; g.fillText('Coffee, Drinks & Wraps', 40, 82); g.font = '600 42px "Inter Variable", Inter, sans-serif'; g.fillText('☕ Coffee            $3.00', 40, 156); g.fillText('🍹 Smoothie          $3.50', 40, 226); g.fillText('🧋 Boba tea          $3.50', 40, 296); g.fillText('🥙 Shawarma        $4.50', 40, 362) },
  ]
  const studioMenu = (title: string, labels: string[]) => (g: CanvasRenderingContext2D) => {
    const bg = g.createLinearGradient(0, 0, 0, 384)
    bg.addColorStop(0, '#1b5643'); bg.addColorStop(1, '#0a2c21')
    g.fillStyle = bg; g.fillRect(0, 0, 1024, 384)
    g.strokeStyle = '#d4b475'; g.lineWidth = 3; g.strokeRect(13, 13, 998, 358)
    g.fillStyle = '#f8f4e8'; g.font = '700 53px Georgia, serif'; g.fillText(title, 40, 68)
    labels.forEach((label, idx) => {
      const item = PLACES.cafe.items.find((item) => item.label === label)
      const price = item?.usd ?? (label === 'Golden fries' ? 2 : undefined)
      const icon = DISH_FOR_LABEL[label]
      if (!icon || price === undefined) return
      const y = 94 + idx * 44
      drawDishTile(g, icon, 42, y, 40, true)
      if (idx < labels.length - 1) {
        g.fillStyle = 'rgba(212,180,117,.32)'; g.fillRect(102, y + 42, 878, 1)
      }
      g.font = '600 30px Inter, sans-serif'; g.fillStyle = '#f8f4e8'; g.fillText(label, 104, y + 29)
      g.fillStyle = '#ead2a1'; g.textAlign = 'right'; g.fillText(`$${price.toFixed(2)}`, 976, y + 29); g.textAlign = 'left'
    })
  }
  const menus = !__STUDIO_TITLE__ ? legacyMenus : [
    studioMenu('Burgers, Fries & Bites', ['Hamburger', 'Golden fries', 'Loaded fries', 'Shawarma', 'Meal deal', 'Meat pie']),
    legacyMenus[1]!,
    studioMenu('Coffee & Cold Drinks', ['Coffee', 'Tea and chin chin', 'Smoothie', 'Boba tea', 'Cold drink']),
  ]
  menus.forEach((draw, k) => {
    const t = c.canvasTex(1024, 384, (g) => { g.fillStyle = '#0f7a48'; g.fillRect(0, 0, 1024, 384); g.strokeStyle = '#17f790'; g.lineWidth = 8; g.strokeRect(8, 8, 1008, 368); draw(g) })
    const m = c.add(new THREE.PlaneGeometry(3.3, 1.24), new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: 0.35, roughness: 0.6 }), 1.75, 2.75, -3.6 + k * 3.9)
    m.rotation.y = -Math.PI / 2; m.castShadow = false
  })
  // A wide window on the west wall over the bay at golden hour: the view from the dining tables.
  const view = c.canvasTex(1536, 384, (g) => {
    const sky = g.createLinearGradient(0, 0, 0, 384); sky.addColorStop(0, '#6aa7d8'); sky.addColorStop(0.55, '#f6c98a'); sky.addColorStop(1, '#f19a5c'); g.fillStyle = sky; g.fillRect(0, 0, 1536, 384)
    const sun = g.createRadialGradient(1080, 250, 6, 1080, 250, 190); sun.addColorStop(0, 'rgba(255,244,214,1)'); sun.addColorStop(1, 'rgba(255,214,140,0)'); g.fillStyle = sun; g.fillRect(800, 60, 560, 380)
    // far towers, then nearer ones, then the water
    for (let i = 0; i < 46; i++) { const x = i * 34 + (i % 3) * 5, h = 60 + ((i * 53) % 110); g.fillStyle = 'rgba(70,86,110,.55)'; g.fillRect(x, 260 - h, 26, h) }
    for (let i = 0; i < 28; i++) { const x = i * 56 + (i % 4) * 7, h = 80 + ((i * 71) % 140); g.fillStyle = '#2f3b4f'; g.fillRect(x, 292 - h, 42, h); g.fillStyle = 'rgba(255,214,140,.8)'; for (let k = 0; k < 5; k++) g.fillRect(x + 6 + (k % 2) * 16, 292 - h + 14 + k * 22, 8, 10) }
    const sea = g.createLinearGradient(0, 292, 0, 384); sea.addColorStop(0, '#3f87b0'); sea.addColorStop(1, '#245a82'); g.fillStyle = sea; g.fillRect(0, 292, 1536, 92)
    g.fillStyle = 'rgba(255,230,170,.55)'; for (let i = 0; i < 40; i++) g.fillRect(960 + ((i * 37) % 260), 300 + (i % 9) * 9, 40 + (i % 5) * 14, 2)
  })
  // Two framed bays leave the actual doorway and the EXIT sign clear. Split one panorama across them.
  const frames: B6[] = [], rails: B6[] = []
  // Studio shows a captured view from immediately outside this very restaurant rather
  // than an unrelated painted bay. The legacy panorama remains available outside Studio.
  const studioView = __STUDIO_TITLE__ ? c.canvasTex(1536,384,g=>{
    g.fillStyle='#a5b1a2';g.fillRect(0,0,1536,384)
  }) : null
  if(studioView){
    const photo=new Image()
    photo.onload=()=>{
      const canvas=studioView.image as HTMLCanvasElement,g=canvas.getContext('2d')
      if(!g)return
      const cropH=photo.naturalWidth/4
      g.drawImage(photo,0,(photo.naturalHeight-cropH)*.58,photo.naturalWidth,cropH,0,0,1536,384)
      studioView.needsUpdate=true
    }
    photo.src='/screens/studio/hd/mcgrind-outlook.webp'
    photo.onerror=()=>{if(!photo.src.endsWith('mcgrind-street-real.webp'))photo.src='/screens/studio/mcgrind-street-real.webp'}
  }
  const vista = new THREE.MeshBasicMaterial({ map: studioView??view, toneMapped: false })
  const glazing = new THREE.MeshStandardMaterial({ color: __STUDIO_TITLE__ ? 0xc2e5d0 : 0xa6dcf6, transparent: true, opacity: __STUDIO_TITLE__ ? 0.09 : 0.14, roughness: 0.12, depthWrite: false })
  for (const side of [-1, 1]) {
    const z = side * 4.05
    const windowH=__STUDIO_TITLE__?2.92:2.4
    const windowY=__STUDIO_TITLE__?1.55:1.87
    const panel = new THREE.PlaneGeometry(5.6,windowH)
    const uv = panel.getAttribute('uv')
    for (let i = 0; i < uv.count; i++) uv.setX(i, (uv.getX(i) + (side < 0 ? 1 : 0)) * 0.5)
    const windowView = c.add(panel, vista, -9.97, windowY, z)
    const pane = c.add(new THREE.PlaneGeometry(5.6,windowH), glazing, -9.93, windowY, z)
    for (const piece of [windowView, pane]) {
      piece.rotation.y = Math.PI / 2
      piece.castShadow = false
      piece.userData.ghost = true
    }
    for (const offset of [-2.8, -0.94, 0.94, 2.8]) frames.push([-9.89, __STUDIO_TITLE__?.08:.64, z + offset, 0.13, __STUDIO_TITLE__?2.99:2.50, 0.065])
    for (const height of (__STUDIO_TITLE__?[.07,2.12,3.05]:[0.62,2.65,3.07])) frames.push([-9.89, height, z, 0.13, 0.07, 5.67])
    rails.push([-9.83, __STUDIO_TITLE__?.055:.57, z, 0.3, 0.07, 5.75], [-9.85, 3.15, z, 0.23, 0.04, 5.75])
    frames.push([-9.87, 0, side * 0.75, 0.18, 2.85, 0.14])
  }
  frames.push([-9.87, 2.8, 0, 0.18, 0.12, 1.65])
  boxes(c, __STUDIO_TITLE__?c.std(0x0a2c21,.38,.25):dark, frames)
  boxes(c, __STUDIO_TITLE__?c.std(0xd4b475,.35,.3):gold, rails)
  // A lit service pass and a striped floor threshold identify the staff entrance.
  boxes(c, steel, [[5, 0.92, -0.5, 1.12, 0.05, 6.1], [5, 2.6, -0.5, 1.55, 0.32, 6.1]])
  boxes(c, bright, [[5, 2.56, -0.5, 0.8, 0.04, 5.7], [1.2, 0.014, -5.85, 0.08, 0.01, 3.25]])
  boxes(c, brown, [-2.7, -1.6, -0.5, 0.6, 1.7].map(z => [5, 0.97, z, 0.66, 0.045, 0.72]))
  boxes(c, cream, [-2.7, -1.6, -0.5, 0.6, 1.7].map(z => [5, 1.02, z, 0.38, 0.17, 0.43]))
  // Dining: four tables for two (the door path down the middle stays clear).
  const tops: B6[] = [], chairs: B6[] = []
  const chairLegs:B6[]=[], pads:B6[]=[], backs:B6[]=[], tableSlabs:B6[]=[], tableStands:B6[]=[], rims:B6[]=[], trays:B6[]=[]
  const diners: CrowdSpot[] = []
  let free = 0
  for (const [tx, tz] of [[-7.6, -5.0], [-4.4, -5.0], [-7.6, 5.0], [-4.4, 5.0], [-7.6, -2.4], [-7.6, 2.4]] as const) {
    tops.push([tx, 0.72, tz, 1.1, 0.05, 0.75], [tx, 0, tz, 0.1, 0.72, 0.1])
    if(__STUDIO_TITLE__){
      tableSlabs.push([tx,.72,tz,1.1,.055,.75]);rims.push([tx,.691,tz,1.08,.035,.73])
      tableStands.push([tx,.04,tz,.11,.68,.11],[tx,0,tz,.52,.045,.43])
      if((tx+tz)<0)trays.push([tx-.12,.779,tz+.04,.31,.016,.22])
    }
    c.obstacles.push({ kind: 'box', x: c.ox + tx, z: c.oz + tz, hx: 0.6, hz: 0.42 })
    for (const s of [-1, 1]) {
      const cx = tx + s * 0.85
      chairs.push([cx, 0, tz, 0.44, 0.45, 0.44], [cx + s * 0.2, 0.45, tz, 0.05, 0.5, 0.44])
      if(__STUDIO_TITLE__){
        for(const dx of [-.16,.16])for(const dz of [-.16,.16])chairLegs.push([cx+dx,0,tz+dz,.045,.39,.045])
        pads.push([cx,.375,tz,.44,.075,.44])
        backs.push([cx+s*.19,.45,tz,.065,.50,.44])
      }
      const yaw = s < 0 ? Math.PI / 2 : -Math.PI / 2
      if ((tx * 7 + tz * 3 + s) % 3 === 0 || free > 4) diners.push({ x: cx, z: tz, yaw })
      else { free++; c.seat(`mcg${tx}${tz}${s}`, 'Table seat', cx, tz, yaw, 0.45) }
    }
  }
  if(__STUDIO_TITLE__){
    // Sculpted upholstered chairs, walnut legs and ivory tops retain the exact
    // seat height, obstacle footprint and interaction positions of the old furniture.
    const velvet=c.std(0x135744,.82), walnut=c.std(0x63442d,.58), brass=c.std(0xd4b475,.32,.47)
    const rounded=(mat:THREE.Material,list:B6[],w:number,h:number,d:number,r:number)=>{
      if(!list.length)return
      const m=new THREE.InstancedMesh(new RoundedBoxGeometry(w,h,d,2,r),mat,list.length)
      const matrix=new THREE.Matrix4()
      list.forEach(([x,y,z],i)=>m.setMatrixAt(i,matrix.makeTranslation(x,y+h/2,z)))
      m.computeBoundingSphere();m.receiveShadow=true;m.castShadow=true;c.group.add(m)
    }
    boxes(c,walnut,chairLegs);boxes(c,dark,tableStands);boxes(c,brass,rims);boxes(c,walnut,trays)
    rounded(velvet,pads,.44,.075,.44,.028)
    rounded(velvet,backs,.065,.50,.44,.027)
    rounded(cream,tableSlabs,1.1,.055,.75,.023)
  }else{boxes(c, cream, tops); boxes(c, green, chairs)}
  hallCrowd(c.group, diners, STUDENTS, { cap: Math.min(diners.length, Math.ceil(c.cap / 6)), seatY: 0.45 })
  // The line at the counter, and the crew.
  const line: CrowdSpot[] = [0, 1, 2, 3].map((k) => ({ x: -0.2 - k * 0.8, z: 2.6, yaw: Math.PI / 2 }))
  hallCrowd(c.group, line, ATTENDEES.slice(1, 5), { cap: Math.min(4, Math.max(2, Math.round(c.cap / 20))), pose: 'stand' })
  for (const p of line) c.obstacles.push({ kind: 'circle', x: c.ox + p.x, z: c.oz + p.z, r: 0.28 })
  const crew = { top: 0x0f7a48, bottom: 0x23262a, shoes: 0x1a1c1f }
  standing(c.group, { model: 'man2', look: { ...crew, skin: 0x5a3825, hair: 0x0e0c0b } }, 8.0, 0, -2.4, Math.PI / 2)
  const cashier = standing(c.group, { model: 'woman2', look: { ...crew, skin: 0x8d5a3b, hair: 0x16110e } }, 2.1, 0, 0.8, -Math.PI / 2)
  // More crew at the drinks machine and the boba jars, and a shift lead by the fryer.
  standing(c.group, { model: 'woman1', look: { ...crew, skin: 0x6f4329, hair: 0x16110e } }, 8.3, 0, 4.3, Math.PI / 2)
  standing(c.group, { model: 'man1', look: { ...crew, skin: 0xbf8a62, hair: 0x2a1d14 } }, 8.2, 0, 6.3, Math.PI / 2)
  c.obstacles.push({ kind: 'circle', x: c.ox + 8.3, z: c.oz + 4.3, r: 0.3 }, { kind: 'circle', x: c.ox + 8.2, z: c.oz + 6.3, r: 0.3 })
  // Keep the centre clear for walking. The prep chefs face the island from opposite sides.
  for (const [x, z, yaw, model] of [[4, -1.6, Math.PI / 2, 'woman2'], [6, 1.7, -Math.PI / 2, 'man1']] as const) {
    standing(c.group, { model, look: { ...crew, top: 0xfff6e3, skin: 0x784830, hair: 0x16110e } }, x, 0, z, yaw)
    c.obstacles.push({ kind: 'circle', x: c.ox + x, z: c.oz + z, r: 0.31 })
  }
  const till = selfTalker(cashier, 'mcgrind-cashier')
  const GREET = ['Welcome to McGrind! One combo coming right up.', 'Hi! Burger, fries and a cold drink. Enjoy.', 'Good to see you. Fresh fries just came out.']
  let greets = 0
  c.obstacles.push({ kind: 'circle', x: c.ox + 8.0, z: c.oz - 2.4, r: 0.3 }, { kind: 'circle', x: c.ox + 2.1, z: c.oz + 0.8, r: 0.3 })
  c.use({ id: 'mcgrind-order', x: 0.1, z: -1.6, r: 1.3, title: 'McGrind counter', body: 'Coffee, smoothies, boba, burgers, loaded fries and shawarma. Pick from the menu.', enter: 'See the menu', run: () => { const line = GREET[greets++ % GREET.length]!; speakNpc(line, { npc: 'mcgrind-cashier', gender: 'f', seed: 11 }); sayLine('mcgrind-cashier', line); till.play('nod'); h.order() } })
  c.use({ id: 'mcgrind-shift', x: 2.35, z: -5.9, r: 2.0, title: 'McGrind kitchen', body: 'Cook and serve the line for two and a half minutes. Earned cash at the end, tips for speed and quality.', enter: 'Work a shift', run: h.shift })
  return () => 0
}

export function buildMarket(c: HallCtx, m: Market, h: { snack: () => void }): Floor {
  const timber = c.std(0x6b3f24, 0.8), counter = c.std(0x8a5a36, 0.7), shelf = c.std(0x5a3a22, 0.8)
  const rows = [{ z: -10.4, face: 1 }, { z: -3.8, face: 1 }, { z: 3.8, face: -1 }, { z: 10.4, face: -1 }] as const
  const cols = [-12, -7.5, -3, 1.5, 6, 10.5, 15]
  const awnColors = [0xd9534f, 0xf0c419, 0x2f7a58, 0x3a5f8a, 0xe07a2f, 0x8a4ab0, 0x1f9c8a].map((x) => new THREE.Color(x))
  const counters: B6[] = [], shelves: B6[] = [], posts: B6[] = []
  const awnings = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), c.std(0xffffff, 0.8), rows.length * cols.length)
  const goods = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), c.std(0xffffff, 0.75), rows.length * cols.length * 3)
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), s3 = new THREE.Vector3()
  const vendors: CrowdSpot[] = [], shoppers: CrowdSpot[] = []
  type Slot = { i: number; x: number; zf: number; face: number; goodsBase: number; trader: string | null; sig: string; sign: { t: THREE.CanvasTexture; draw: () => void } | null }
  const slots: Slot[] = []
  let ai = 0, gi = 0, rent = 0
  rows.forEach((r, ri) => cols.forEach((x, ci) => {
    const zf = r.z + r.face * 0.6, zb = r.z - r.face * 0.75
    counters.push([x, 0, zf, 3.4, 1.0, 0.7]); shelves.push([x, 0, zb, 3.4, 1.7, 0.45])
    for (const sx of [-1.65, 1.65]) for (const pz of [zf, zb]) posts.push([x + sx, 0, pz, 0.08, 2.6, 0.08])
    awnings.setMatrixAt(ai, m4.compose(v.set(x, 2.64, r.z), q.identity(), s3.set(3.8, 0.08, 2.4))); awnings.setColorAt(ai, awnColors[(ri * 3 + ci) % awnColors.length]!); ai++
    c.obstacles.push({ kind: 'box', x: c.ox + x, z: c.oz + (zf + zb) / 2, hx: 1.8, hz: 0.85 })
    const playerRow = ri === 1 || ri === 2
    const slot: Slot = { i: playerRow ? rent++ : -1, x, zf, face: r.face, goodsBase: gi, trader: playerRow ? null : GOODS[(ri * 2 + ci) % GOODS.length]!.id, sig: '', sign: null }
    gi += 3
    if (playerRow) {
      // A sign over the counter that says who runs it (or that it is free to rent).
      const cv = document.createElement('canvas'); cv.width = 512; cv.height = 160
      const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace
      const draw = () => {
        const g = cv.getContext('2d')!, st = m.stallState(slot.i)
        g.fillStyle = st.kind === 'free' ? '#3a2a1c' : st.kind === 'mine' ? '#0f7a48' : '#23365f'; g.fillRect(0, 0, 512, 160)
        g.strokeStyle = '#f2c46a'; g.lineWidth = 6; g.strokeRect(6, 6, 500, 148)
        g.fillStyle = '#fff6e2'; g.textAlign = 'center'; g.textBaseline = 'middle'
        g.font = '800 46px "Inter Variable", Inter, sans-serif'
        const gd = st.kind === 'mine' ? GOODS.find((x) => x.id === st.m.goods)! : st.kind === 'remote' ? GOODS.find((x) => x.id === st.r.goods)! : null
        g.fillText(st.kind === 'free' ? `Stall ${slot.i + 1} · for rent` : st.kind === 'mine' ? 'Your stall' : `${st.r.name}'s stall`, 256, 56, 480)
        g.font = '600 34px "Inter Variable", Inter, sans-serif'; g.fillStyle = '#f2c46a'
        const tier = st.kind === 'mine' ? st.m.tier : st.kind === 'remote' ? st.r.tier : 'fair'
        g.fillText(gd ? `${gd.title} · $${priceOf(gd.id, tier).toFixed(2)}` : '$15 a day · walk up to rent', 256, 116, 480)
        t.needsUpdate = true
      }
      slot.sign = { t, draw }
      draw()
      const sg = c.add(new THREE.PlaneGeometry(2.6, 0.81), new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: 0.25, roughness: 0.6 }), x, 2.15, zf + r.face * 0.36)
      sg.rotation.y = r.face > 0 ? 0 : Math.PI; sg.castShadow = false
      c.use({ id: `stall-${slot.i}`, x, z: zf + r.face * 1.25, r: 1.4, title: `Market stall ${slot.i + 1}`, body: 'Rent it, stock it and sell, or buy from the player who runs it.', enter: 'Open stall', run: () => m.open(slot.i) })
    } else {
      vendors.push({ x, z: r.z - r.face * 0.1, yaw: r.face > 0 ? 0 : Math.PI })
      const gdx = GOODS[(ri * 2 + ci) % GOODS.length]!
      const food = gdx.id === 'suya' || gdx.id === 'jollof' || gdx.id === 'plantain'
      c.use({ id: `trader-${ri}-${ci}`, x, z: zf + r.face * 1.25, r: 1.3, title: `${gdx.title} trader`, body: food ? 'Something hot for the road.' : 'Have a look: prices are fair today.', enter: food ? 'Buy a snack · $2' : 'Browse',
        run: food ? h.snack : () => c.toast(`"${gdx.title}, best in the city. Come back when you have a stall of your own."`) })
    }
    slots.push(slot)
  }))
  boxes(c, counter, counters); boxes(c, shelf, shelves); boxes(c, timber, posts)
  awnings.instanceColor!.needsUpdate = true; awnings.computeBoundingSphere(); c.group.add(awnings)
  // Goods on the counters: traders' always; a player stall's only while someone sells there.
  const paintGoods = () => {
    for (const sl of slots) {
      const st = sl.i >= 0 ? m.stallState(sl.i) : null
      const id = sl.i < 0 ? sl.trader : st!.kind === 'mine' ? st!.m.goods : st!.kind === 'remote' ? st!.r.goods : null
      // Only a stall whose state changed is repainted (remote stalls are announced every few seconds).
      const sig = st ? `${st.kind}|${id}|${st.kind === 'mine' ? st.m.tier : st.kind === 'remote' ? `${st.r.tier}${st.r.name}` : ''}` : `t|${id}`
      if (sig === sl.sig) continue
      sl.sig = sig
      const col = new THREE.Color(id ? GOODS.find((x) => x.id === id)!.color : 0x000000)
      for (let k = 0; k < 3; k++) {
        const hgt = [0.22, 0.3, 0.18][k]!
        goods.setMatrixAt(sl.goodsBase + k, m4.compose(v.set(sl.x + (k - 1) * 1.0, 1.0 + hgt / 2, sl.zf), q.identity(), id ? s3.set(0.62, hgt, 0.46) : s3.set(0, 0, 0)))
        goods.setColorAt(sl.goodsBase + k, col)
      }
      sl.sign?.draw()
    }
    goods.instanceMatrix.needsUpdate = true
    if (goods.instanceColor) goods.instanceColor.needsUpdate = true
  }
  paintGoods()
  goods.computeBoundingSphere()
  c.group.add(goods)
  m.onChange(paintGoods)
  // Shoppers in the three aisles, looking at the stalls.
  for (let x = -14; x <= 16; x += 2.6) {
    shoppers.push({ x, z: -1.3 + ((x * 3) % 2) * 0.2, yaw: Math.PI }, { x: x + 1.3, z: 1.3, yaw: 0 })
    shoppers.push({ x: x + 0.6, z: -7.2, yaw: Math.PI }, { x: x + 1.8, z: 7.2, yaw: 0 })
  }
  const nV = Math.min(vendors.length, Math.max(8, Math.round(c.cap * 0.25)))
  hallCrowd(c.group, vendors, STUDENTS, { cap: nV, pose: 'stand' })
  const browsing = shoppers.filter((_, i) => i % 2 === 0 || c.cap > 60).slice(0, Math.max(8, Math.round(c.cap * 0.3)))
  hallCrowd(c.group, browsing, ATTENDEES, { cap: browsing.length, pose: 'stand' })
  for (const p of browsing) c.obstacles.push({ kind: 'circle', x: c.ox + p.x, z: c.oz + p.z, r: 0.3 })
  sign(c, 'Player stalls · centre aisle', 'z', -17.8, 0, 1)
  return () => 0
}
