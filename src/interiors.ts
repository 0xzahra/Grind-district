import { SUMMIT_ROOM, SUMMIT_VENUE } from './summitPlan.ts'
import { usedAtHome } from './needs.ts'
import { garmentKit } from './garments.ts'
import { pbrSet } from './pbrTex.ts'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import * as THREE from 'three'
import { ownedHouseItems } from './career.ts'
import { floorFinish, glossFloor, wallFinish, type FloorKind } from './surfaces.ts'
import type { Obstacle } from './physics.ts'
import { claimHouse, finishGym, getSave, setTime, sitPrayer, walkGym } from './state.ts'
import { createSeating, seatSpot, type Seat, type PrayerPose } from './seating.ts'
import { createTvScreen } from './tv.ts'
import { animateWater } from './water.ts'
import { RANKS, rankFor } from './logic.ts'
import { buildHomeFurniture } from './homeFurniture.ts'
import { buildHomeLife } from './homeLife.ts'
import { mountStaff } from './staff.ts'
import { buildHomeTech } from './homeTech.ts'
import { openGrindDesk, paintDesktop } from './grindDesk.ts'
import { MEN, posedHuman } from './humans.ts'
import { houseplantMaterial, houseplantGeometry } from './trees.ts'
import type { PrayMode } from './congregation.ts'
import { buildCampus, buildConference, type Floor } from './halls.ts'
import { buildBank, buildClub, type BankTab } from './bankClub.ts'
import { buildMarket, buildMcGrind } from './workplaces.ts'
import { buildWellness, type WellnessRoom } from './wellnessRoom.ts'
import type { Market } from './market.ts'
import { liteOn } from './deviceTier.ts'
import { paintSchedule } from './events.ts'
import { ergoChairGeometry, paintCandles, paintDepth, paintHeatmap, paintMovers, paintTicker, setWallQuotes } from './tradingFloor.ts'
import { markPrice } from './perps.ts'
import { liveChange } from './livePrices.ts'
import { wallMirror } from './mirror.ts'
import { addStudioTradingNook } from './studioTradingNook.ts'
import { STUDIO_UPPER, upperId, studioLiftDoor, buildStudioUpper, type UpperId } from './studioUpperFloors.ts'

// The trading floor's walls show the Trade screen's own prices and day moves (live where there is a feed).
setWallQuotes((id) => { const price = markPrice(id); return price > 0 ? { price, change: liveChange(id) } : null })

// Walk-in 3D rooms. Built lazily far outside the city (fog hides the street), one shared lamp.
export type RoomId = 'house' | 'gym' | 'boutique' | 'mosque' | 'trading' | 'campus' | 'studio' | 'conference' | 'lounge' | 'mcgrind' | 'market' | 'bank' | 'barakah' | 'wellness' | 'hospital' | 'mempool'
export type Use = { id: string; x: number; z: number; r: number; title: string; body: string; enter: string; run: () => void; exit?: boolean; /** Offered only while this is true (hired staff). */ when?: () => boolean }
type Hooks = { player?: () => { x: number; z: number }; toast: (t: string) => void; openPanel: (p: 'profile' | 'boutique' | 'trade' | 'learn' | 'bounty' | 'conference' | 'hospital' | 'trench') => void; onLook: () => void; busy: (seconds: number, x: number, z: number, faceYaw: number) => void; sit: (seat: Seat) => void; rankIndex?: () => number; openCareer?: (tab?: string) => void; openCerts?: () => void; shift?: () => void; eatMeal?: () => void; snack?: () => void; market?: Market; bank?: (tab: BankTab) => void; dine?: () => void; wellness?: (room: WellnessRoom) => void }

const ORIGIN: Record<RoomId, { x: number; z: number }> = { house: { x: 400, z: 0 }, gym: { x: 400, z: 60 }, boutique: { x: 400, z: 120 }, mosque: { x: 400, z: 180 }, trading: { x: 460, z: 0 }, campus: { x: 460, z: 60 }, studio: { x: 460, z: 120 }, conference: { x: 460, z: 180 }, lounge: { x: 520, z: 0 }, mcgrind: { x: 520, z: 60 }, market: { x: 520, z: 130 }, bank: { x: 580, z: 0 }, barakah: { x: 580, z: 60 }, wellness: { x: 580, z: 120 }, hospital: { x: 580, z: 180 }, mempool: { x: 580, z: 240 } }
const DOOR_Z: Partial<Record<RoomId, number>> = { house: -2.2, lounge: -3, conference: 13 }
const SIZE: Record<RoomId, { w: number; d: number }> = { house: { w: 20, d: 15 }, gym: { w: 15, d: 11 }, boutique: { w: 12, d: 9 }, mosque: { w: 16, d: 12 }, trading: { w: 18, d: 13 }, campus: { w: 40, d: 30 }, studio: { w: 14, d: 10 }, conference: SUMMIT_ROOM, lounge: { w: 16, d: 18 }, mcgrind: { w: 20, d: 16 }, market: { w: 36, d: 26 }, bank: { w: 22, d: 16 }, barakah: { w: 20, d: 18 }, wellness: { w: 18, d: 14 }, hospital: { w: 16, d: 12 }, mempool: { w: 18, d: 13 } }
// The two great halls (Campus lecture hall, conference centre): tall, wide and full of people.
const HALL = new Set<RoomId>(['campus', 'conference', 'market', 'bank', 'barakah', 'wellness'])
// Charcoal desks and walls need a broad work light, not more post-processing or another light.
const ROOM_TINT = { lamp: 0xffd29a, sky: 0xfff3e2, bounce: 0x5a4636 }
const TRADING_LIGHT = __STUDIO_TITLE__ ? { lamp: 0xffebcd, sky: 0xfff7e8, bounce: 0xccc1a6, env: 0.32, key: 16, fill: 1.38 } : { lamp: 0xfff1e2, sky: 0xf2f7ff, bounce: 0xa6adb5, env: 0.3, key: 16, fill: 1.1 }
const STUDIO_DAY_ROOM = { lamp: 0xffe8ce, sky: 0xf0f7ff, bounce: 0xc7bca6, env: .28, key: 13.2, fill: 1.22 }
/** How many people fill a hall: fewer on Low and in Light performance, a full house on High. */
const crowdCap = () => { const g = getSave().graphics; return liteOn() || g === 'low' ? 36 : g === 'medium' ? 80 : 160 }
// Street side: building centre and door hotspot id.
export const STREET: Record<RoomId, { spot: string; cx: number; cz: number }> = {
  house: { spot: 'yours', cx: 36, cz: 32 },
  gym: { spot: 'gym', cx: -22, cz: -22 },
  boutique: { spot: 'boutique', cx: 22, cz: -22 },
  mosque: { spot: 'prayer', cx: -19.8, cz: 39.6 },
  trading: { spot: 'trade', cx: -48, cz: 0 },
  campus: { spot: 'learn', cx: 0, cz: -48 },
  studio: { spot: 'bounty', cx: 48, cz: 0 },
  conference: { spot: 'conference', cx: SUMMIT_VENUE.x, cz: SUMMIT_VENUE.z },
  lounge: { spot: 'lounge', cx: -40, cz: -36 },
  mcgrind: { spot: 'mcgrind', cx: -28, cz: -53 },
  market: { spot: 'market', cx: -29, cz: -34 },
  bank: { spot: 'bank', cx: -53, cz: -41 },
  barakah: { spot: 'barakah', cx: -52, cz: -28 },
  wellness: { spot: 'wellness', cx: -54, cz: 13.5 },
  hospital: { spot: 'hospital', cx: -53, cz: 24 },
  mempool: { spot: 'trench', cx: 0, cz: 48 },
}

const std = (color: number, roughness = 0.8, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness })

function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d')!)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

let repaintWalls: (() => void) | null = null
export function createInteriors(scene: THREE.Scene, hooks: Hooks) {
  // While you are on the trading floor its walls follow the market (every 30 s; nothing is painted elsewhere).
  window.setInterval(() => { if (inside === 'trading' && !document.hidden) repaintWalls?.() }, 30_000)
  const built = new Map<RoomId, { group: THREE.Group; obstacles: Obstacle[]; uses: Use[]; floor?: Floor | null; tick?: ((dt: number) => void) | null }>()
  let housePool: { x0: number; x1: number; z0: number; z1: number } | null = null
  const lamp = new THREE.PointLight(ROOM_TINT.lamp, 0, 18, 1.6)
  lamp.name = 'Interior ceiling lamp'
  lamp.position.set(0, -50, 0)
  scene.add(lamp)
  // Indoors always reads clearly: soft room fill independent of the street's time of day.
  const roomFill = new THREE.HemisphereLight(ROOM_TINT.sky, ROOM_TINT.bounce, 0)
  roomFill.name = 'Interior fill'
  roomFill.position.set(0, -50, 0)
  scene.add(roomFill)
  let inside: RoomId | null = null
  let houseLight = 1
  const gymDone = new Set<string>()
  let cvTex: THREE.CanvasTexture | null = null

  // Home: ladder-tiered furniture (homeFurniture.ts) and a simple second floor reached by the stairs.
  const UP = { x: 400, z: -40, w: 12, d: 9 }
  let floorLevel = 0
  let savedFog: THREE.Scene['fog'] = null
  let savedEnv = 1
  let homeFurn: { tier: number; group: THREE.Group; obstacles: Obstacle[]; uses: Use[]; dispose: () => void } | null = null
  let upper: { group: THREE.Group; obstacles: Obstacle[]; uses: Use[] } | null = null
  const publicStoreys=new Map<string,ReturnType<typeof buildStudioUpper>>()
  let publicActive:ReturnType<typeof buildStudioUpper>|null=null
  const publicLiftZ=(id:UpperId)=> (DOOR_Z[id]??0)+1.5
  const goPublicFloor=(id:UpperId,n:number)=>{
    const lower=built.get(id);if(inside!==id||!lower||n<0||n>STUDIO_UPPER[id].length)return
    if(publicActive)publicActive.group.visible=false
    publicActive=null;floorLevel=n;lower.group.visible=n===0
    if(n===0){const o=ORIGIN[id];lamp.position.set(o.x,HALL.has(id)?4.6:2.9,o.z);hooks.busy(.3,o.x-SIZE[id].w/2+1.55,o.z+publicLiftZ(id),Math.PI/2);return}
    const key=id+':'+n
    let next=publicStoreys.get(key)
    if(!next){next=buildStudioUpper(id,n,{go:(level)=>goPublicFloor(id,level),open:(panel)=>{if(panel==='bank')hooks.bank?.('etf');else if(panel==='dine')hooks.dine?.();else hooks.openPanel(panel)},sit:hooks.sit});publicStoreys.set(key,next);scene.add(next.group)}
    publicActive=next;next.group.visible=true
    lamp.position.set(next.site.x,3.04,next.site.z)
    hooks.busy(.3,next.site.x-next.site.w/2+2,next.site.z,Math.PI/2)
    hooks.toast('Floor '+(n+1)+' · '+STUDIO_UPPER[id][n-1]!.title)
  }

  const rankIndex = () => Math.max(0, RANKS.findIndex((r) => r.id === rankFor(getSave().xp).id))
  const syncFurniture = (house: THREE.Group) => {
    const items = ownedHouseItems()
    const tier = rankIndex() * 100 + items.length
    if (homeFurn?.tier === tier) return
    if (homeFurn) { house.remove(homeFurn.group); homeFurn.dispose() }
    const f = buildHomeFurniture(rankIndex(), ORIGIN.house.x, ORIGIN.house.z, undefined, __STUDIO_TITLE__)
    // House rewards appear in the home: plant, reading lamp, kilim rug.
    const extra: Array<THREE.BufferGeometry | THREE.Material> = []
    const put = (g: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number) => { const me = new THREE.Mesh(g, m); me.position.set(x, y, z); f.group.add(me); extra.push(g, m); return me }
    if (items.includes('house-rug')) { const r = put(new THREE.PlaneGeometry(3.2, 2.1), std(0x7a3b2a, 0.95), 1.5, 0.015, 2.2); r.rotation.x = -Math.PI / 2; put(new THREE.PlaneGeometry(2.6, 1.5), std(0xc9a46a, 0.95), 1.5, 0.02, 2.2).rotation.x = -Math.PI / 2 }
    if (items.includes('house-plant')) {
      // A tall indoor tree in a stone pot: a slim stem, a leafy crown (the shared leaf material is not disposed).
      put(new THREE.CylinderGeometry(0.28, 0.22, 0.5, 14), std(0xd8d2c6, 0.6), -8.6, 0.25, 6.4)
      put(new THREE.CircleGeometry(0.26, 14).rotateX(-Math.PI / 2), std(0x3a2a1e, 1), -8.6, 0.505, 6.4)
      put(new THREE.CylinderGeometry(0.025, 0.035, 1.0, 6), std(0x6b5138, 0.9), -8.6, 0.98, 6.4)
      const tree = new THREE.Mesh(houseplantGeometry(11, 1.45, 0.6, true), houseplantMaterial()); tree.position.set(-8.6, 0.5, 6.4); tree.castShadow = true; f.group.add(tree); extra.push(tree.geometry)
    }
    if (items.includes('house-lamp')) { put(new THREE.CylinderGeometry(0.03, 0.03, 1.5, 6), std(0x4e3626, 0.5), 8.6, 0.75, -6.3); put(new THREE.CylinderGeometry(0.25, 0.25, 0.3, 14), new THREE.MeshStandardMaterial({ color: 0xf3e6cf, roughness: 0.9, emissive: 0xffd8a0, emissiveIntensity: 0.25 }), 8.6, 1.55, -6.3); put(new THREE.CylinderGeometry(0.22, 0.22, 0.04, 12), std(0x4e3626, 0.5), 8.6, 0.02, -6.3) }

    const fUses: Use[] = f.seats.map((st) => { const sp = seatSpot(`house-seat-${st.id}`, st.title, { x: ORIGIN.house.x + st.x, z: ORIGIN.house.z + st.z, yaw: st.yaw, y: st.y }, hooks.sit, 1.3); return { ...sp, run: sp.use } as Use })
    for (const sc of f.screens) {
      const t = createTvScreen(sc.width)
      t.mesh.position.set(sc.x, sc.y, sc.z)
      t.mesh.rotation.y = sc.ry
      f.group.add(t.mesh)
      fUses.push({ id: 'house-tv', x: ORIGIN.house.x + sc.x, z: ORIGIN.house.z + sc.z + 1.2, r: 0.9, title: 'TV', body: 'City news and your file.', enter: 'Switch channel', run: t.toggle } as Use)
    }
    house.add(f.group)
    homeFurn = { tier, group: f.group, obstacles: f.obstacles, uses: fUses, dispose: f.dispose }
  }
  const buildUpper = () => {
    const group = new THREE.Group()
    group.position.set(UP.x, 0, UP.z)
    const obstacles: Obstacle[] = []
    const uses: Use[] = []
    const mk = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.receiveShadow = true; group.add(m); return m }
    const { w, d } = UP
    // Same oak boards and plaster as the ground floor.
    const upFloor = std(0xe9d6bf, 0.7)
    floorFinish(upFloor, 'wood', w, d)
    const upBoards = mk(new THREE.PlaneGeometry(w, d), upFloor, 0, 0.01, 0)
    upBoards.rotation.x = -Math.PI / 2
    glossFloor(upBoards, 0.2)
    const wall = std(0xe9e0d0, 0.92)
    wallFinish(wall)
    mk(new THREE.BoxGeometry(w + 0.5, 3.2, 0.25), wall, 0, 1.6, -d / 2 - 0.125); mk(new THREE.BoxGeometry(w + 0.5, 3.2, 0.25), wall, 0, 1.6, d / 2 + 0.125)
    mk(new THREE.BoxGeometry(0.25, 3.2, d), wall, -w / 2 - 0.125, 1.6, 0); mk(new THREE.BoxGeometry(0.25, 3.2, d), wall, w / 2 + 0.125, 1.6, 0)
    mk(new THREE.BoxGeometry(1.8, 1.2, 0.04), new THREE.MeshStandardMaterial({ color: 0xbfd8ea, emissive: 0x8fb4cf, emissiveIntensity: 0.12, roughness: 0.1 }), 1.5, 1.5, -d / 2 + 0.02)
    // Stair opening (railing + top steps) in the west end.
    const rail = std(0x6b4e37, 0.6)
    mk(new THREE.BoxGeometry(1.2, 0.05, 2.2), std(0x3a2a20, 0.8), -w / 2 + 1.0, 0.02, 2.4)
    mk(new THREE.BoxGeometry(0.06, 0.95, 2.2), rail, -w / 2 + 1.65, 0.48, 2.4)
    obstacles.push({ kind: 'box', x: UP.x - w / 2 + 1.0, z: UP.z + 2.4, hx: 0.7, hz: 1.15 })
    // Perimeter walls block like the ground floor.
    for (const sz of [-1, 1]) obstacles.push({ kind: 'box', x: UP.x, z: UP.z + sz * (d / 2 + 0.125), hx: w / 2 + 0.3, hz: 0.18 })
    for (const sx of [-1, 1]) obstacles.push({ kind: 'box', x: UP.x + sx * (w / 2 + 0.125), z: UP.z, hx: 0.18, hz: d / 2 + 0.3 })
    uses.push({ id: 'stairs-down', x: UP.x - w / 2 + 1.0, z: UP.z + 0.6, r: 0.9, title: 'Stairs', body: 'Back down to the ground floor.', enter: 'Go downstairs', run: () => goFloor(0) } as Use)
    if (__STUDIO_TITLE__) {
      // One additional bedroom upstairs, with a reading corner, not another empty room.
      const oak=std(0x8b6346,.62), linen=std(0xf0e8d8,.86), jade=std(0x42745f,.9), brass=std(0xc4a166,.5,.45)
      const put=(bw:number,bh:number,bd:number,m:THREE.Material,x:number,y:number,z:number)=>mk(new THREE.BoxGeometry(bw,bh,bd),m,x,y+bh/2,z)
      const block=(x:number,z:number,hx:number,hz:number)=>obstacles.push({kind:'box',x:UP.x+x,z:UP.z+z,hx,hz})
      const rug=mk(new THREE.PlaneGeometry(3.1,3.0),std(0xd8cbb5,.94),2.1,.023,-2.1);rug.rotation.x=-Math.PI/2;rug.castShadow=false
      put(1.72,.30,2.25,oak,2.0,.07,-2.85);put(1.62,.25,2.10,linen,2.0,.37,-2.85)
      put(1.75,1.1,.12,jade,2.0,.05,-3.96);put(1.62,.08,1.35,jade,2.0,.62,-2.47)
      for(const x of [1.58,2.42])put(.65,.15,.42,linen,x,.62,-3.59)
      block(2,-2.85,.91,1.16)
      for (const x of [.74,3.25]) {
        put(.48,.48,.46,oak,x,0,-3.6);put(.34,.025,.02,brass,x,.39,-3.36)
        mk(new THREE.CylinderGeometry(.14,.2,.29,12),linen,x,.68,-3.6)
        block(x,-3.6,.27,.25)
      }
      put(.50,1.9,1.4,oak,5.68,0,-2.3);put(.018,1.8,.42,brass,5.40,.05,-2.3);block(5.68,-2.3,.29,.72)
      // Reading chair and side table facing the daylight, kept clear of the stair landing.
      put(.82,.43,.88,jade,-2.5,.06,-2.5);put(.82,.54,.16,jade,-2.5,.49,-2.86)
      for(const x of [-2.86,-2.14])put(.12,.22,.80,jade,x,.48,-2.5)
      block(-2.5,-2.5,.46,.48)
      put(.54,.48,.5,oak,-1.6,0,-2.5);block(-1.6,-2.5,.29,.28)
      put(.22,.035,.30,linen,-1.6,.48,-2.5)
      const seat=seatSpot('up-reading','Reading chair',{x:UP.x-2.5,z:UP.z-2.46,y:.49,yaw:0},hooks.sit,1.2)
      uses.push({...seat,run:seat.use} as Use)
      const plant=mk(new THREE.CylinderGeometry(.22,.18,.38,12),std(0xd8d2c6,.8),4.85,.19,3.6)
      const leaves=mk(houseplantGeometry(31,1.05,.48,true),houseplantMaterial(),4.85,.38,3.6); plant.castShadow=false;leaves.castShadow=true
      block(4.85,3.6,.26,.26)
    }
    const bulb = new THREE.MeshStandardMaterial({ color: 0xfff1d8, emissive: 0xffd9a0, emissiveIntensity: 0.55 })
    mk(new THREE.CylinderGeometry(0.22, 0.22, 0.04, 16), bulb, 0, 3.15, 0)
    group.visible = false
    scene.add(group)
    return { group, obstacles, uses }
  }
  const goFloor = (n: number) => {
    const house = built.get('house')
    if (!house) return
    upper ??= buildUpper()
    floorLevel = n
    house.group.visible = n === 0
    upper.group.visible = n === 1
    if (n === 1) {
      lamp.position.set(UP.x, 2.9, UP.z)
      hooks.busy(0.3, UP.x - UP.w / 2 + 1.0, UP.z + 0.2, Math.PI / 2)
      hooks.toast(__STUDIO_TITLE__ ? 'Upstairs · guest bedroom and reading corner.' : 'Second floor. Room to grow as you climb the ladder.')
    } else {
      lamp.position.set(ORIGIN.house.x, 2.9, ORIGIN.house.z)
      hooks.busy(0.3, ORIGIN.house.x + 5.3, ORIGIN.house.z - 0.2, 0)
    }
  }

  const build = (id: RoomId) => {
    const o = ORIGIN[id]
    const { w, d } = SIZE[id]
    const group = new THREE.Group()
    group.position.set(o.x, 0, o.z)
    const obstacles: Obstacle[] = []
    const uses: Use[] = []
    // Run every frame while the player is in this room (lectures, gestures, the congregation at prayer).
    const ticks: Array<(dt: number) => void> = []
    const add = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number, block = false, ry = 0) => {
      const m = new THREE.Mesh(geo, mat)
      m.position.set(x, y, z)
      m.rotation.y = ry
      m.castShadow = true
      m.receiveShadow = true
      group.add(m)
      if (block && geo instanceof THREE.BoxGeometry) {
        const p = geo.parameters
        const sw = Math.abs(Math.cos(ry)) > 0.5
        obstacles.push({ kind: 'box', x: o.x + x, z: o.z + z, hx: (sw ? p.width : p.depth) / 2 + 0.05, hz: (sw ? p.depth : p.width) / 2 + 0.05 })
      }
      return m
    }
    const box = (bw: number, bh: number, bd: number, mat: THREE.Material, x: number, z: number, y = 0, block = true, ry = 0) =>
      add(new THREE.BoxGeometry(bw, bh, bd), mat, x, y + bh / 2, z, block, ry)
    // Every interaction also tells needs.ts (the bed restores energy, the cooker hunger, the shower hygiene...).
    const use = (u: Omit<Use, 'x' | 'z'> & { x: number; z: number }): Use => { const it: Use = { ...u, x: o.x + u.x, z: o.z + u.z, run: () => { u.run(); usedAtHome(u.id) } }; uses.push(it); return it }
    // Seats: room-local position, facing yaw, seat-top height. Tap or E sits; any move stands.
    const seat = (sid: string, title: string, x: number, z: number, yaw: number, y: number) => {
      const sp = seatSpot(`${id}-seat-${sid}`, title, { x: o.x + x, z: o.z + z, yaw, y }, hooks.sit, 1.3)
      uses.push({ ...sp, run: sp.use })
    }
    const tv = (x: number, y: number, z: number, width: number, ry = 0) => {
      const t = createTvScreen(width)
      t.mesh.position.set(x, y, z)
      t.mesh.rotation.y = ry
      group.add(t.mesh)
      return t
    }

    // Shell: floor, skirting, four walls, ceiling beams, exit door on the west wall.
    // Real finishes (surfaces.ts): oak boards, stone tiles, dark polished tile or rubber, each tinted by the
    // room's colour; polished floors mirror the room on High. Walls are plain paint over trowelled plaster.
    const FLOOR: Record<RoomId, [FloorKind, number, number]> = {
      house: ['wood', 0xe9d6bf, 0.17], campus: __STUDIO_TITLE__ ? ['stone',0xf3e5cf,0.13] : ['wood', 0xf3e6d2, 0.22], conference: ['stone', 0xe8d5b8, 0.09], lounge: ['wood', 0x8f7862, 0.26],
      boutique: ['stone', 0xfff6ea, 0.3], studio: ['stone', 0xcfd0d2, 0.26], mosque: ['stone', 0xf2ead8, 0], trading: __STUDIO_TITLE__ ? ['stone', 0xe2d6bb, 0.12] : ['tile', 0x23262a, 0.34], gym: ['rubber', 0x2b2d30, 0],
      mcgrind: ['tile', 0xdfe8e2, 0.22], market: ['stone', 0xd8cbb4, 0], bank: ['stone', 0xece6da, 0.3], barakah: ['wood', 0x9a7254, 0.22], wellness: ['wood', 0xd9c4a6, 0.2], hospital: ['stone',0xece8db,.12], mempool: ['stone',0xe2d6bb,.12],
    }
    const [floorKind, floorTint, floorGloss] = FLOOR[id]
    const floorMat = std(floorTint, 0.7, floorKind === 'tile' ? 0.1 : 0)
    floorFinish(floorMat, floorKind, w, d)
    const floor = add(new THREE.PlaneGeometry(w, d), floorMat, 0, 0.01, 0)
    floor.rotation.x = -Math.PI / 2
    floor.castShadow = false
    if (floorGloss > 0) glossFloor(floor, floorGloss)
    const wallMat = std(id === 'gym' ? 0xb9b4ac : id === 'house' ? 0xe9e0d0 : id === 'trading' ? (__STUDIO_TITLE__ ? 0xefe4cc : 0x3b3f44) : id === 'studio' ? 0xd8d2c8 : id === 'conference' ? 0x243d34 : id === 'boutique' ? 0xeedfd6 : id === 'mcgrind' ? 0xeef4ef : id === 'market' ? 0xd9c9ae : id === 'bank' ? 0xe8e2d6 : id === 'barakah' ? 0xeadfca : id === 'wellness' ? 0xeef0ea : 0xf1ebe2, 0.92)
    // Home: cutaway-height walls and no beams, so the phone's high follow camera sees over them.
    wallFinish(wallMat)
    const H = id === 'house' ? 2.6 : id === 'conference' ? SUMMIT_ROOM.H : HALL.has(id) ? 5.2 : 3.2
    const T = 0.25
    const northWall = box(w + T * 2, H, T, wallMat, 0, -d / 2 - T / 2)
    const southWall = box(w + T * 2, H, T, wallMat, 0, d / 2 + T / 2)
    const eastWall = box(T, H, d, wallMat, w / 2 + T / 2, 0)
    const westWall = box(T, H, d, wallMat, -w / 2 - T / 2, 0)
    const trim = std(0xc9a25e, 0.45, 0.8)
    if(__STUDIO_TITLE__){
      // Wall-mounted architectural finish: shallow walnut dado and warm-metal
      // reveals, attached to the existing wall so cut-away visibility is inherited.
      const wood=new THREE.MeshStandardMaterial({color:0x826349,roughness:.65,...pbrSet('wood_table_001',2)})
      const lacquer=std(id==='hospital'?0xc5d4cb:id==='gym'?0x59746a:0x476c5d,.68,.10)
      const decorate=(wall:THREE.Mesh,len:number,angle:number)=>{
        const g=new THREE.Group();g.rotation.y=angle;wall.add(g)
        const piece=(geo:THREE.BufferGeometry,mat:THREE.Material,x:number,y:number,z:number)=>{
          const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.receiveShadow=true;m.castShadow=false;m.raycast=()=>undefined;g.add(m)
        }
        const face=T/2+.014,base=-H/2
        piece(new THREE.BoxGeometry(len,.58,.025),wood,0,base+.35,face)
        piece(new THREE.BoxGeometry(len,.070,.043),lacquer,0,base+.67,face+.012)
        piece(new THREE.BoxGeometry(len,.025,.048),trim,0,base+.713,face+.014)
        const n=Math.max(2,Math.round(len/1.8)),im=new THREE.InstancedMesh(new THREE.BoxGeometry(.025,.50,.028),trim,n-1)
        for(let j=1;j<n;j++)im.setMatrixAt(j-1,new THREE.Matrix4().makeTranslation(-len/2+j*len/n,base+.35,face+.023))
        im.instanceMatrix.needsUpdate=true;im.computeBoundingSphere();im.raycast=()=>undefined;g.add(im)
        // Refined wall panels near the ceiling stay on the wall (and disappear with
        // the cutaway); never add obstacles or mirrors to the camera's collision path.
        if(id!=='mosque'&&id!=='hospital'&&id!=='gym'){
          const panels=Math.max(2,Math.min(8,Math.floor(len/1.9)))
          const topY=base+H-.47
          const border=new THREE.InstancedMesh(new THREE.BoxGeometry(len/panels*.72,.38,.034),wood,panels)
          const inlay=new THREE.InstancedMesh(new THREE.BoxGeometry(len/panels*.69,.025,.038),trim,panels)
          for(let j=0;j<panels;j++){
            const x=-len/2+(j+.5)*len/panels
            border.setMatrixAt(j,new THREE.Matrix4().makeTranslation(x,topY,face+.012))
            inlay.setMatrixAt(j,new THREE.Matrix4().makeTranslation(x,topY-.145,face+.035))
          }
          for(const part of [border,inlay]){part.name='Studio walnut and brass wall inlay';part.instanceMatrix.needsUpdate=true;part.computeBoundingSphere();part.raycast=()=>undefined;g.add(part)}
        }
      }
      // Leave the exit wall clear at the door; the other three walls carry the finish.
      decorate(northWall,w,0);decorate(southWall,w,Math.PI);decorate(eastWall,d,-Math.PI/2)
    }
    if(__STUDIO_TITLE__&&id!=='house'&&id!=='mosque'&&id!=='gym'){
      // A tactile perimeter cornice and a narrow champagne edge unify all public rooms.
      // Two shared draws, no additional dynamic lights, obstacles or changes to room routes.
      const rail=std(id==='trading'||id==='campus'||id==='bank'?0x23493b:0x8c795c,.65,.13)
      const bands=[{x:0,z:-d/2+.055,wx:w,wd:.10},{x:0,z:d/2-.055,wx:w,wd:.10},{x:-w/2+.055,z:0,wx:.10,wd:d},{x:w/2-.055,z:0,wx:.10,wd:d}]
      const make=(name:string,material:THREE.Material,off:number,h:number,depth:number)=>{
        const im=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),material,bands.length)
        im.name=name;im.receiveShadow=true
        const m=new THREE.Matrix4(),q=new THREE.Quaternion(),v=new THREE.Vector3(),s=new THREE.Vector3()
        bands.forEach((a,i)=>{m.compose(v.set(a.x,H-off,a.z),q,s.set(a.wx===.10?depth:a.wx,h,a.wd===.10?depth:a.wd));im.setMatrixAt(i,m)})
        im.instanceMatrix.needsUpdate=true;im.computeBoundingSphere();group.add(im)
      }
      make('Studio perimeter crown',rail,.175,.12,.10)
      make('Studio champagne crown detail',trim,.247,.027,.115)
    }
    for (const z of [-d / 2 + 0.03, d / 2 - 0.03]) box(w, 0.12, 0.04, trim, 0, z, 0, false)
    if (id !== 'house') for (let x = -w / 2 + 2; x < w / 2; x += 3) box(0.22, 0.25, d, std(__STUDIO_TITLE__ && (id === 'trading' || id === 'campus' || id === 'hospital' || id === 'mempool') ? 0xd5c4a5 : 0x5a4636, 0.8), x, 0, H - 0.25, false)
    // A ceiling over the beams (owner's video, 3 Dec: the sky showed through the Campus hall). It faces down only,
    // so a camera that rises above the room still looks in; it casts no shadow, so the room's light is unchanged.
    if (id !== 'house') {
      const ceil = add(new THREE.PlaneGeometry(w + T * 2, d + T * 2), std((id === 'trading' && !__STUDIO_TITLE__) || id === 'conference' ? 0x2a2d31 : 0xf3eee6, 0.9), 0, H, 0)
      ceil.rotation.x = Math.PI / 2
      ceil.castShadow = false
    }
    // Exit door (double leaf) with brass handle. Home: in the middle of the entry hall's west wall, clear of partitions.
    const DZ = DOOR_Z[id] ?? 0
    const doorMat = std(__STUDIO_TITLE__&&id==='mcgrind'?0x153b2c:0x4a3426, 0.6)
    // McGrind has one ordinary door (0.95 m wide, 2.15 m high) beside its big window; the rest keep the double leaf.
    const single = id === 'mcgrind'
    const doorParts = single ? [
      box(0.08, 2.15, 0.95, __STUDIO_TITLE__?std(0xcddecf,.19,.12):doorMat, -w / 2 + 0.04, DZ, 0, false),
      box(0.06, 0.06, 0.26, trim, -w / 2 + 0.12, DZ + 0.34, 1.0, false),
      box(0.1, 0.1, 1.15, doorMat, -w / 2 + 0.05, DZ, 2.15, false), // lintel
      ...[-1, 1].map((s) => box(0.1, 2.25, 0.1, doorMat, -w / 2 + 0.05, DZ + s * 0.52, 0, false)), // jambs
    ] : [
      box(0.08, 2.3, 0.75, doorMat, -w / 2 + 0.04, DZ - 0.4, 0, false),
      box(0.08, 2.3, 0.75, doorMat, -w / 2 + 0.04, DZ + 0.4, 0, false),
      box(0.06, 0.06, 0.3, trim, -w / 2 + 0.12, DZ, 1.05, false),
      box(0.1, 0.12, 1.9, doorMat, -w / 2 + 0.05, DZ, 2.3, false), // lintel
      ...[-1, 1].map((s) => box(0.1, 2.42, 0.1, doorMat, -w / 2 + 0.05, DZ + s * 0.85, 0, false)), // jambs
    ]
    const exitSign = add(new THREE.PlaneGeometry(single ? 1.26 : 0.9, single ? 0.4 : 0.3), new THREE.MeshBasicMaterial({ map: canvasTex(256, 86, (g) => {
      g.fillStyle = '#0d5a34'; g.fillRect(0, 0, 256, 86); g.strokeStyle = '#eafff2'; g.lineWidth = 4; g.strokeRect(5, 5, 246, 76); g.fillStyle = '#f4fff8'; g.font = '700 44px -apple-system, BlinkMacSystemFont, "Inter Variable", Inter, sans-serif'; g.textAlign = 'center'; g.fillText('EXIT', 128, 59)
    }) }), -w / 2 + 0.06, Math.min(2.6, H - 0.2), DZ)
    exitSign.rotation.y = Math.PI / 2
    // The door, its handle, lintel and sign belong to the wall: when the cut-away hides the wall they go with it.
    for (const part of [...doorParts, exitSign]) westWall.attach(part)
    // The big halls get a wider reach (owner's video, 3 Dec: a step from the door, the courses desk's key showed instead).
    use({ id: `${id}-exit`, x: -w / 2 + 0.9, z: DZ, r: HALL.has(id) ? 1.5 : 0.9, title: 'Door', body: 'Back to the street.', enter: 'Go outside', run: () => {}, exit: true })

    // Repeated furniture uses InstancedMesh: one draw call per part, however many seats.
    const inst = (geo: THREE.BufferGeometry, mat: THREE.Material, spots: Array<[number, number, number, number?]>, blockHalf?: [number, number]) => {
      const im = new THREE.InstancedMesh(geo, mat, spots.length)
      const m4 = new THREE.Matrix4()
      const q = new THREE.Quaternion()
      const one = new THREE.Vector3(1, 1, 1)
      spots.forEach(([x, y, z, ry = 0], i) => {
        q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry)
        im.setMatrixAt(i, m4.compose(new THREE.Vector3(x, y, z), q, one))
        if (blockHalf) obstacles.push({ kind: 'box', x: o.x + x, z: o.z + z, hx: blockHalf[0], hz: blockHalf[1] })
      })
      im.castShadow = true
      im.receiveShadow = true
      group.add(im)
      return im
    }
    // Furniture kit: desks and office chairs from a few instanced parts (one draw call per part type),
    // so rooms read as furniture instead of solid blocks. Spots are room-local [x, z, yaw].
    type Spot = [number, number, number?]
    const turn = (x: number, z: number, ry: number): [number, number] => [x * Math.cos(ry) + z * Math.sin(ry), -x * Math.sin(ry) + z * Math.cos(ry)]
    const deskKit = (spots: Spot[], dw: number, dd: number, dh: number, top: THREE.Material, frame: THREE.Material, blockHalf?: [number, number]) => {
      inst(__STUDIO_TITLE__?new RoundedBoxGeometry(dw,.05,dd,1,.018):new THREE.BoxGeometry(dw, 0.05, dd), top, spots.map(([x, z, ry = 0]) => [x, dh - 0.025, z, ry]), blockHalf)
      if(__STUDIO_TITLE__)inst(new THREE.BoxGeometry(dw-.055,.025,dd-.035),trim,spots.map(([x,z,ry=0])=>[x,dh-.057,z,ry]))
      const legs: Array<[number, number, number, number?]> = []
      const panels: Array<[number, number, number, number?]> = []
      for (const [x, z, ry = 0] of spots) {
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const [ox, oz] = turn(sx * (dw / 2 - 0.06), sz * (dd / 2 - 0.06), ry); legs.push([x + ox, (dh - 0.05) / 2, z + oz, ry]) }
        const [px, pz] = turn(0, -(dd / 2 - 0.09), ry)
        panels.push([x + px, dh * 0.62, z + pz, ry])
      }
      inst(new THREE.BoxGeometry(0.05, dh - 0.05, 0.05), frame, legs)
      inst(new THREE.BoxGeometry(dw - 0.2, dh * 0.42, 0.025), top, panels)
    }

    if (id === 'house') {
      // Large family house (Lagos Life cutaway reference): entry hall, living room, kitchen + stairs,
      // dining, bedroom with a round bed, indoor pool. Brick perimeter, warm ceiling lights.
      const brick = std(__STUDIO_TITLE__?0x274c40:0x8a4a36, 0.76)
      for (const z of [-d / 2 + 0.06, d / 2 - 0.06]) box(w, 0.35, 0.06, brick, 0, z, 0, false)
      for (const x of [-w / 2 + 0.06, w / 2 - 0.06]) box(0.06, 0.35, d, brick, x, 0, 0, false)
      const part = std(__STUDIO_TITLE__?0xf4ead8:0xe9e0d0, 0.9)
      if(__STUDIO_TITLE__)wallFinish(part)
      // Partitions with doorways (blocking).
      box(0.15, H, 4.0, part, -5.5, -5.5)            // hall | living
      box(0.15, __STUDIO_TITLE__ ? 1.35 : H, 4.0, part, 4.5, -5.5) // open sightline to kitchen; light switch stays mounted
      if (__STUDIO_TITLE__) box(.24,.06,4.0,std(0xa3855f,.55),4.5,-5.5,1.35,false)
      if (!__STUDIO_TITLE__) box(5.0, H, 0.15, part, -7.5, 0.6) // Studio: continuous hall and dining area
      const livingPartition=box(6.0, H, 0.15, part, 0.5, 1.2) // living | bedroom (doorway at x 4)
      const bathWall = box(__STUDIO_TITLE__ ? 4.0 : 3.0, H, 0.15, part, __STUDIO_TITLE__ ? 8.0 : 8.5, -0.8) // kitchen | pool room (the bathroom's north wall)
      const diningPartition=box(0.15, H, __STUDIO_TITLE__ ? 6.3 : 5.0, part, -2.6, __STUDIO_TITLE__ ? 4.35 : 4.9) // bedroom privacy
      box(0.15, H, __STUDIO_TITLE__ ? 6.3 : 5.0, part, 4.6, __STUDIO_TITLE__ ? 4.35 : 4.9)              // bedroom | pool
      if(__STUDIO_TITLE__) {
        // Quiet, warm residential finishes tied to the partition; they vanish with the cutaway and
        // add no collision obstacles. The open-plan dining area should not look like an empty hall.
        const walnut=std(0x826044,.72),inlay=std(0xb6a274,.49,.25)
        for(const [wall,face] of [[livingPartition,'north'],[diningPartition,'west']] as const){
          const north=face==='north'
          const panel=box(north?5.8:.035,.62,north?.035:6.05,walnut,north?.5:-2.695,north?1.105:4.35,.08,false)
          const cap=box(north?5.8:.045,.035,north?.045:6.05,inlay,north?.5:-2.705,north?1.095:4.35,.70,false)
          wall.attach(panel);wall.attach(cap)
        }
        // Original framed geometric studies in the house's own jade, sand and walnut palette.
        const print=canvasTex(256,320,(g)=>{
          g.fillStyle='#f2e8d1';g.fillRect(0,0,256,320);
          g.fillStyle='#b8bca0';g.fillRect(27,35,202,250);
          g.fillStyle='#315846';g.beginPath();g.arc(128,142,81,0,Math.PI*2);g.fill();
          g.fillStyle='#d0ae70';g.fillRect(103,35,36,250);
          g.fillStyle='#e8d8b6';g.beginPath();g.arc(128,198,58,0,Math.PI*2);g.fill();
          g.strokeStyle='#6e634a';g.lineWidth=2;g.strokeRect(27,35,202,250)
        })
        const printMat=new THREE.MeshBasicMaterial({map:print})
        for(const z of [3.2,5.2]){
          const frame=box(.07,.88,.72,walnut,-2.72,z,1.04,false)
          const art=add(new THREE.PlaneGeometry(.64,.80),printMat,-2.762,1.48,z,false,-Math.PI/2)
          diningPartition.attach(frame);diningPartition.attach(art)
        }
        const rug=add(new THREE.PlaneGeometry(3.5,3.2),std(0xbcb6a0,.96),-6.0,.018,4.4);rug.rotation.x=-Math.PI/2;rug.castShadow=false
        const rugBorder=add(new THREE.PlaneGeometry(3.3,3.0),std(0xded5bd,.96),-6.0,.022,4.4);rugBorder.rotation.x=-Math.PI/2;rugBorder.castShadow=false
      }
      // Entry hall (NW). No car indoors: cars belong on the street and at the dealership. A runner rug, a
      // bench with a shoe shelf under coat pegs, and a console with a plant.
      { const rug = add(new THREE.PlaneGeometry(2.0, 3.8), std(__STUDIO_TITLE__?0x526f60:0x8a5a44, 1), -7.8, 0.015, -4.4); rug.rotation.x = -Math.PI / 2; rug.castShadow = false }
      { const inset = add(new THREE.PlaneGeometry(1.7, 3.5), std(0xd8cbb6, 1), -7.8, 0.02, -4.4); inset.rotation.x = -Math.PI / 2; inset.castShadow = false }
      const hallWood = new THREE.MeshStandardMaterial({color:0xa47c52,roughness:.58,...pbrSet('wood_table_001',1)})
      box(1.7, 0.06, 0.42, hallWood, -7.8, -d / 2 + 0.36, 0.42)
      for (const sx of [-0.82, 0.82]) box(0.05, 0.42, 0.4, hallWood, -7.8 + sx, -d / 2 + 0.36, 0, false)
      box(1.6, 0.03, 0.36, hallWood, -7.8, -d / 2 + 0.36, 0.14, false)
      if (!__STUDIO_TITLE__) for (const [sx, col] of [[-0.5, 0x2a2c2f], [0, 0x8c5240], [0.5, 0xe8e2d8]] as const) for (const dx of [-0.07, 0.07]) box(0.1, 0.07, 0.26, std(col, 0.8), -7.8 + sx + dx, -d / 2 + 0.36, 0.17, false)
      box(1.7, 0.1, 0.03, hallWood, -7.8, -d / 2 + 0.05, 1.6, false)
      for (const sx of [-0.6, -0.2, 0.2, 0.6]) add(new THREE.CylinderGeometry(0.015, 0.015, 0.09, 6).rotateX(Math.PI / 2), trim, -7.8 + sx, 1.65, -d / 2 + 0.1)
      if(__STUDIO_TITLE__){
        // Closed storage: do not display decorative clothing or shoes as if the player owns them.
        box(1.52,.25,.32,std(0x64513e,.72),-7.8,-d/2+.36,.15,false)
        for(const sx of [-.38,.38]) {
          box(.72,.21,.02,std(0xa78664,.68),-7.8+sx,-d/2+.53,.17,false)
          box(.17,.02,.035,trim,-7.8+sx,-d/2+.55,.34,false)
        }
        // Upholstered bench and a slim champagne inset, no change to seat height or bounds.
        add(new RoundedBoxGeometry(1.62,.055,.37,2,.023),std(0xd8c9b2,.88),-7.8,.455,-d/2+.36)
        box(1.59,.022,.035,trim,-7.8,-d/2+.58,.39,false)
      }else for (const [sx, col] of [[-0.6, 0x3d5a80], [0.2, 0x6b5a45]] as const) { box(0.34, 0.75, 0.1, std(col, 0.95), -7.8 + sx, -d / 2 + 0.14, 0.86, false); box(0.44, 0.12, 0.1, std(col, 0.95), -7.8 + sx, -d / 2 + 0.14, 1.5, false) }
      seat('hall', 'Hall bench', -7.8, -d / 2 + 0.5, 0, 0.48)
      box(1.1, 0.04, 0.34, hallWood, -9.6, -5.4, 0.78, true, Math.PI / 2)
      for (const sz of [-0.48, 0.48]) box(0.04, 0.78, 0.3, hallWood, -9.6, -5.4 + sz, 0, false, 0)
      add(new THREE.CylinderGeometry(0.11, 0.09, 0.2, 10), std(0xa8664a, 0.9), -9.6, 0.92, -5.4)
      add(houseplantGeometry(17, 0.42, 0.26), houseplantMaterial(), -9.6, 1.02, -5.4)
      // Living room: rug, L sofa, coffee table, TV wall.
      // Furniture itself is tiered by ladder rank: see homeFurniture.ts (rebuilt on enter).
      // Light switches by each room's door, and the plasma, appliances and fan: homeTech.ts.
      // Kitchen (NE): counters, island, fridge, stove; stairs up.
      const steel = std(0xc9ccd0, 0.3, 0.7), dark = std(0x2a2c2f, 0.4, 0.4), worktop = std(0x8a8d90, 0.35, 0.1)
      // Counters either side of the gas cooker (homeLife.ts), which stands at x 6.4.
      const unit = std(0xe7e2d8, 0.45)
      for (const [cx, cw] of [[5.58, 0.96], [8.22, 2.96]] as const) { box(cw, 0.86, 0.7, unit, cx, -d / 2 + 0.45); box(cw + 0.04, 0.04, 0.74, worktop, cx, -d / 2 + 0.45, 0.86, false) }
      for (const gx of [7.73, 8.71]) box(0.02, 0.7, 0.02, dark, gx, -d / 2 + 0.81, 0.08, false) // door gaps
      for (const px of [5.58, 7.23, 8.22, 9.2]) box(0.16, 0.02, 0.03, steel, px, -d / 2 + 0.82, 0.72, false) // pulls
      // Sink: steel basin with a tap.
      box(0.6, 0.02, 0.44, steel, 8.3, -d / 2 + 0.45, 0.895, false)
      box(0.5, 0.012, 0.34, dark, 8.3, -d / 2 + 0.45, 0.906, false)
      box(0.03, 0.22, 0.03, steel, 8.3, -d / 2 + 0.2, 0.9, false); box(0.03, 0.03, 0.16, steel, 8.3, -d / 2 + 0.27, 1.1, false)
      // Island: timber base, stone top with an overhang and two stools tucked under it.
      box(1.8, 0.86, 0.9, std(0x5a4030, 0.55), 7.0, -4.2)
      box(2.0, 0.05, 1.1, std(0xe9e3d8, 0.3), 7.0, -4.2, 0.86, false)
      for (const sx of [6.55, 7.45]) {
        obstacles.push({ kind: 'circle', x: o.x + sx, z: o.z - 3.5, r: 0.17 })
        add(new THREE.CylinderGeometry(0.17, 0.17, 0.05, 14), std(0x3a2a20, 0.7), sx, 0.64, -3.5); add(new THREE.CylinderGeometry(0.02, 0.02, 0.62, 6), dark, sx, 0.31, -3.5); add(new THREE.CylinderGeometry(0.15, 0.17, 0.02, 14), dark, sx, 0.01, -3.5) }
      if (__STUDIO_TITLE__) {
        // A continuous staircase with solid risers and a handrail, rather than floating blocks.
        const stepWood=std(0x785a42,.58), riser=std(0xcbbda5,.82)
        for (let k=0;k<10;k++) {
          const z=-1.6-k*.24, rise=(k+1)*.24
          box(1.02,rise,.245,riser,5.3,z,0,false)
          box(1.08,.055,.27,stepWood,5.3,z,rise,false)
          if(k%3===0||k===9) box(.035,.82,.035,trim,5.82,z,rise,false)
        }
        const handrail=add(new THREE.BoxGeometry(.07,.07,3.05),stepWood,5.82,2.04,-2.68)
        handrail.rotation.x=Math.PI/4
        obstacles.push({kind:'box',x:o.x+5.3,z:o.z-2.7,hx:.59,hz:1.24})
      } else {
        const steps: Array<[number, number, number, number?]> = []
        for (let k = 0; k < 7; k++) steps.push([5.3, 0.12 + k * 0.24, -1.6 - k * 0.32])
        inst(new THREE.BoxGeometry(1.0, 0.24, 0.32), std(0x6b4e37, 0.6), steps, undefined)
        obstacles.push({ kind: 'box', x: o.x + 5.3, z: o.z - 2.6, hx: 0.55, hz: 1.2 })
      }
      use({ id: 'stairs', x: 5.3, z: -0.6, r: 0.9, title: 'Stairs', body: 'Up to the second floor.', enter: 'Go upstairs', run: () => goFloor(1) })
      // Dining (SW): round table and four chairs.
      // Wardrobe inside the bedroom, against the dining|bedroom partition; key hook by the front door.
      const WX = -2.2, WZ = 4.4
      const wardrobe = box(1.4, 2.2, 0.6, std(0x6b4b36, 0.7), WX, WZ, 0, true, Math.PI / 2)
      // Wardrobe doors: a centre gap, two brass pulls and a cornice so the block reads as a closet. They are
      // part of the wardrobe, so the cut-away hides them with it.
      for (const part of [
        box(0.012, 2.05, 0.012, std(0x2e2018, 0.8), WX + 0.305, WZ, 0.08, false),
        ...[-0.06, 0.06].map((dz) => box(0.03, 0.22, 0.02, trim, WX + 0.32, WZ + dz, 1.05, false)),
        box(0.66, 0.06, 1.46, std(0x4a3426, 0.7), WX, WZ, 2.2, false),
      ]) wardrobe.attach(part)
      use({ id: 'closet', x: WX + 0.75, z: WZ, r: 0.9, title: 'Closet', body: 'Change bodies and outfits.', enter: 'Open closet', run: () => hooks.openPanel('boutique') })
      // A full-length mirror beside the wardrobe, on the bedroom side of the dining wall: dress, then a mirror selfie.
      {
        const mg = wallMirror(trim)
        mg.position.set(-2.52, 0, 6.3); mg.rotation.y = Math.PI / 2
        group.add(mg)
        use({ id: 'mirror', x: -1.35, z: 6.3, r: 0.9, title: 'Mirror', body: 'A clear full-length mirror. Strike a pose.', enter: 'Mirror selfie', run: () => { window.dispatchEvent(new CustomEvent('gd:mirror-shot', { detail: { mirror: mg } })) } })
      }
      use({ id: 'key', x: -9.2, z: -3.4, r: 0.8, title: 'Key hook', body: getSave().houseClaimed ? 'The key is yours.' : 'The room is empty until you claim it.', enter: 'Take the key', run: () => hooks.toast(claimHouse().message) })
      // Bedroom (S middle): round bed, side tables, and the Grind desk (the laptop where you work online).
      // Sleep ON the bed: feet at the foot of the mattress, head on the pillow by the headboard (south wall).
      // A lying figure's head points the way the seat faces.
      use({ id: 'bed', x: 1.0, z: 4.9, r: 1.1, title: 'Bed', body: 'Sleep and wake to daylight.', enter: 'Sleep', run: () => {
        hooks.sit({ x: ORIGIN.house.x + 1.0, z: ORIGIN.house.z + 5.45, yaw: Math.PI, y: 0.62, pose: 'lie' })
        // Soft dim on this screen only, then wake to daylight. Other players just see you lying down.
        const dim = document.createElement('div')
        dim.style.cssText = 'position:fixed;inset:0;background:#000;opacity:0;transition:opacity 1.2s;pointer-events:none;z-index:40'
        document.body.append(dim); requestAnimationFrame(() => { dim.style.opacity = '0.55' })
        window.setTimeout(() => { setTime('day'); hooks.onLook(); dim.style.opacity = '0'; hooks.toast('Morning. You feel rested.'); window.setTimeout(() => dim.remove(), 1300) }, 3500)
      } })
      const deskWood = std(0x8a6a4c, 0.65)
      // Desk on the north wall, mid-room: both doorways (dining at x -2.6, living at x 4) stay clear.
      const DX = 1.3
      box(1.4, 0.04, 0.6, deskWood, DX, 1.65, 0.71)
      for (const sx of [-0.66, 0.66]) box(0.05, 0.71, 0.56, deskWood, DX + sx, 1.65, 0, false)
      obstacles.push({ kind: 'box', x: o.x + DX, z: o.z + 1.65, hx: 0.75, hz: 0.35 })
      box(0.6, 0.03, 0.42, std(0x9aa0a6, 0.3, 0.8), DX, 1.65, 0.76, false)
      cvTex = canvasTex(512, 320, (g) => paintDesktop(g, 512, 320))
      const screen = add(new THREE.PlaneGeometry(0.6, 0.38), new THREE.MeshBasicMaterial({ map: cvTex }), DX, 0.97, 1.48)
      screen.rotation.y = Math.PI
      screen.rotation.x = 0.18
      use({ id: 'desk', x: DX, z: 2.6, r: 1.0, title: 'Grind desk · laptop', body: 'Where you make a living online: your feed, group chats, project guilds, paid gigs and airdrop farming. Your CV too.', enter: 'Open the laptop', run: () => {
        hooks.sit({ x: ORIGIN.house.x + DX, z: ORIGIN.house.z + 2.35, yaw: Math.PI, y: 0.48 })
        openGrindDesk({ toast: hooks.toast, openPanel: (p) => hooks.openPanel(p), onClose: () => { if (cvTex) { paintDesktop((cvTex.image as HTMLCanvasElement).getContext('2d')!, 512, 320); cvTex.needsUpdate = true } } })
      } })
      // Indoor pool (SE): a teak deck, a travertine coping, a basin of aqua mosaic tiles with a lane stripe,
      // clear water just under the coping (you see the tiled floor through it), an underwater light and a
      // chrome ladder.
      const teak = canvasTex(256, 256, (g) => {
        g.fillStyle = '#8a5a34'; g.fillRect(0, 0, 256, 256)
        for (let i = 0; i < 8; i++) { const y = i * 32; g.fillStyle = i % 2 ? '#94633b' : '#83552f'; g.fillRect(0, y, 256, 30); g.fillStyle = 'rgba(40,22,10,.55)'; g.fillRect(0, y + 30, 256, 2); g.fillStyle = 'rgba(255,220,170,.05)'; for (let k = 0; k < 6; k++) g.fillRect(0, y + 4 + k * 4, 256, 1) }
      })
      teak.wrapS = teak.wrapT = THREE.RepeatWrapping; teak.repeat.set(2.4, 3)
      box(4.6, 0.04, 5.8, new THREE.MeshStandardMaterial({ map: teak, roughness: 0.62 }), 7.4, 3.8, 0, false)
      const tiles = canvasTex(256, 256, (g) => {
        g.fillStyle = '#d7eef2'; g.fillRect(0, 0, 256, 256)
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const v = (x * 7 + y * 13) % 5; g.fillStyle = ['#7fcbd9', '#8fd3df', '#6fc0d0', '#9adbe4', '#86cfdc'][v]!; g.fillRect(x * 16 + 1, y * 16 + 1, 14, 14) }
      })
      tiles.wrapS = tiles.wrapT = THREE.RepeatWrapping; tiles.repeat.set(5, 9)
      const tileMat = new THREE.MeshStandardMaterial({ map: tiles, roughness: 0.25 })
      const basin = add(new THREE.PlaneGeometry(2.6, 4.6), tileMat, 7.6, 0.046, 4.0); basin.rotation.x = -Math.PI / 2; basin.castShadow = false; basin.receiveShadow = true
      const lane = add(new THREE.PlaneGeometry(0.16, 3.9), std(0x1f4f6a, 0.3), 7.6, 0.048, 4.0); lane.rotation.x = -Math.PI / 2; lane.castShadow = false
      for (const z of [2.25, 5.75]) { const t = add(new THREE.PlaneGeometry(0.6, 0.16), std(0x1f4f6a, 0.3), 7.6, 0.048, z); t.rotation.x = -Math.PI / 2; t.castShadow = false }
      // Tiled side walls of the basin, then the coping over them.
      for (const [w2, d2, x, z] of [[2.6, 0.02, 7.6, 1.71], [2.6, 0.02, 7.6, 6.29], [0.02, 4.6, 6.31, 4.0], [0.02, 4.6, 8.89, 4.0]] as const) box(w2, 0.09, d2, tileMat, x, z, 0.045, false)
      const travertine = std(0xe9e1d2, 0.55)
      box(3.04, 0.1, 0.22, travertine, 7.6, 1.59, 0.04, false); box(3.04, 0.1, 0.22, travertine, 7.6, 6.41, 0.04, false)
      box(0.22, 0.1, 4.6, travertine, 6.19, 4.0, 0.04, false); box(0.22, 0.1, 4.6, travertine, 9.01, 4.0, 0.04, false)
      const water = new THREE.MeshStandardMaterial({ color: 0x6fd0e0, emissive: 0x1d7f9f, emissiveIntensity: 0.12, roughness: 0.04, metalness: 0.05, transparent: true, opacity: 0.68, envMapIntensity: 1.3, depthWrite: false })
      const pool = add(new THREE.PlaneGeometry(2.6, 4.6), water, 7.6, 0.118, 4.0)
      pool.rotation.x = -Math.PI / 2
      pool.castShadow = false
      pool.renderOrder = 2
      animateWater(pool)
      // Underwater light at the south wall, and a chrome ladder at the north end.
      const glowLight = add(new THREE.CircleGeometry(0.11, 20), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xcff6ff, emissiveIntensity: 1.6 }), 7.6, 0.09, 6.27)
      glowLight.castShadow = false
      const chrome = std(0xd9dde2, 0.15, 1)
      for (const x of [7.3, 7.9]) {
        const rail = new THREE.CatmullRomCurve3([new THREE.Vector3(x, 0.14, 1.3), new THREE.Vector3(x, 0.72, 1.36), new THREE.Vector3(x, 0.8, 1.6), new THREE.Vector3(x, 0.5, 1.82), new THREE.Vector3(x, 0.05, 1.86)].map((v) => v.clone()))
        const m = add(new THREE.TubeGeometry(rail, 20, 0.022, 8, false), chrome, 0, 0, 0)
        m.castShadow = true
      }
      for (const y of [0.09]) box(0.6, 0.02, 0.08, chrome, 7.6, 1.84, y, false)
      // The basin is a real pool: walk in and you swim (main.ts reads waterY). Its rectangle, in world space.
      housePool = { x0: o.x + 6.4, x1: o.x + 8.8, z0: o.z + 1.8, z1: o.z + 6.2 }
      seat('pool', 'Pool edge', 6.3, 4.0, Math.PI / 2, 0.1)
      // Windows.
      for (const x of [-0.5, 7.0]) northWall.attach(box(1.8, 1.2, 0.04, new THREE.MeshStandardMaterial({ color: 0xbfd8ea, emissive: 0x8fb4cf, emissiveIntensity: 0.12, roughness: 0.1 }), x, -d / 2 + 0.02, 1.4, false))
      // Daily life: gas cooker, fridge, utensils and food, doors, bathroom, laundry, garden, lounger (homeLife.ts).
      buildHomeLife({ group, ox: o.x, oz: o.z, w, d, H, obstacles, use, player: hooks.player, toast: hooks.toast, sit: hooks.sit, busy: hooks.busy, wall: part, walls: { north: northWall, east: eastWall, bath: bathWall } })
      // Hired staff at their posts, and the staff intercom in the hall (staff.ts).
      mountStaff({ group, ox: o.x, oz: o.z, obstacles, use, wallMat: part })
      // Switches, ceiling lights, the plasma and the appliances (homeTech.ts). The room lamp follows the switches.
      buildHomeTech({ group, ox: o.x, oz: o.z, w, d, H, obstacles, use, toast: hooks.toast, sit: hooks.sit, busy: hooks.busy, setLights: (f) => { houseLight = f; if (inside === 'house') { lamp.intensity = 5.5 * (0.18 + 0.82 * f); roomFill.intensity = 0.22 * (0.4 + 0.6 * f) } } })
    }

    if (id === 'gym') {
      const black = std(0x16181b, 0.5, 0.3)
      const steel = std(0xb8bec4, 0.25, 0.9)
      const mirror = new THREE.MeshStandardMaterial({ color: 0xdfe6ea, roughness: 0.03, metalness: 1 })
      box(10, 2.2, 0.04, mirror, 0.8, -d / 2 + 0.03, 0.4, false)
      for (let i = 0; i < 3; i++) box(1.8, 0.04, 1.0, std(0x2f5c74, 0.9), -3 + i * 2.2, 3.6, 0, false)
      const station = (sid: string, label: string, x: number, z: number, ux: number, uz: number) => use({
        id: sid, x: ux, z: uz, r: 1.5, title: label, body: 'Any four of the five stations make today’s set.', enter: 'Use', run: () => {
          hooks.busy(1.6, o.x + ux, o.z + uz, Math.atan2(x - ux, z - uz))
          gymDone.add(sid)
          if (gymDone.size < 4) hooks.toast(`${label} done · ${gymDone.size}/4 stations`)
          else { gymDone.clear(); hooks.toast(finishGym(8, 8).message) }
        },
      })
      // Treadmills.
      for (const x of [-4.5, -2.6]) {
        box(0.8, 0.18, 1.8, black, x, -3.2)
        box(0.08, 1.2, 0.08, steel, x - 0.35, -3.9, 0.18, false); box(0.08, 1.2, 0.08, steel, x + 0.35, -3.9, 0.18, false)
        box(0.8, 0.25, 0.2, black, x, -3.9, 1.3, false)
      }
      station('treadmill', 'Treadmill', -4.5, -3.2, -4.5, -1.8)
      // Bench press.
      box(0.36, 0.08, 1.45, black, 1.0, -3.0, 0.4) // padded bench on a steel frame
      for (const bz of [-3.6, -2.4]) { box(0.3, 0.4, 0.05, steel, 1.0, bz, 0, false); box(0.5, 0.04, 0.08, steel, 1.0, bz, 0, false) }
      box(2.0, 0.06, 0.06, steel, 1.0, -3.6, 1.05, false)
      for (const x of [0.15, 1.85]) add(new THREE.CylinderGeometry(0.3, 0.3, 0.08, 16), black, x, 1.08, -3.6).rotation.z = Math.PI / 2
      box(0.08, 1.1, 0.08, steel, 0.4, -3.6, 0, false); box(0.08, 1.1, 0.08, steel, 1.6, -3.6, 0, false)
      station('bench', 'Bench press', 1.0, -3.0, 1.0, -1.6)
      // Squat rack.
      for (const [x, z] of [[4.2, -3.8], [5.6, -3.8], [4.2, -2.6], [5.6, -2.6]]) box(0.1, 2.4, 0.1, steel, x, z, 0, false)
      box(1.6, 0.1, 1.4, steel, 4.9, -3.2, 2.4, false)
      obstacles.push({ kind: 'box', x: o.x + 4.9, z: o.z - 3.2, hx: 0.8, hz: 0.7 })
      box(2.0, 0.06, 0.06, steel, 4.9, -3.2, 1.5, false)
      station('rack', 'Squat rack', 4.9, -3.2, 4.9, -1.8)
      // Dumbbell rack on the east wall.
      box(0.6, 0.8, 3.0, black, w / 2 - 0.5, 1.6)
      for (let i = 0; i < 6; i++) add(new THREE.CylinderGeometry(0.09, 0.09, 0.4, 10), steel, w / 2 - 0.5, 0.88, 0.4 + i * 0.48).rotation.z = Math.PI / 2
      station('dumbbells', 'Dumbbells', w / 2 - 0.5, 1.6, w / 2 - 1.7, 1.6)
      // Mat station for core work.
      station('mats', 'Mats', -0.8, 3.6, -0.8, 2.4)
      use({ id: 'board', x: -5.6, z: 3.8, r: 0.9, title: 'Whiteboard', body: 'What the set counts.', enter: 'Read', run: () => hooks.toast(walkGym().message) })
      box(0.05, 1.0, 1.6, std(0xf6f6f2, 0.4), -w / 2 + 0.05, 3.8, 1.2, false)
      box(1.7, 1.0, 0.06, std(0x0d0f12, 0.2, 0.5), -3.6, d / 2 - 0.06, 1.7, false)
      const gymTv = tv(-3.6, 2.2, d / 2 - 0.1, 1.6, Math.PI)
      use({ id: 'tv', x: -3.6, z: d / 2 - 1.3, r: 0.9, title: 'TV', body: 'City news while you train.', enter: 'Change channel', run: gymTv.toggle })
    }

    if (id === 'boutique') {
      const rail = std(0xc9a25e, 0.4, 0.85)
      // Fashion-house palette: ivory, blush, champagne, noir, nude, wine, dove grey.
      const colours = [0xf3ece2, 0xe4b9b4, 0xd8c3a0, 0x2a2a2e, 0xc9a08a, 0x6e2533, 0xb8b4b0]
      // Three rails of real clothes on wooden hangers (garments.ts): blazers, shirts, dresses, abayas and folded
      // trousers, each in a fashion-house colour, with a little sway so no two hang exactly alike.
      type Hung = { x: number; z: number; c: number; cut: 'blazer' | 'shirt' | 'dress' | 'abaya' | 'trousers'; ry: number }
      const hung: Hung[] = []
      const RAILS: Array<{ z: number; cuts: Hung['cut'][] }> = [
        { z: -2.4, cuts: ['blazer', 'blazer', 'shirt', 'shirt', 'trousers', 'trousers', 'blazer'] },
        { z: 0.4, cuts: ['dress', 'dress', 'abaya', 'dress', 'abaya', 'dress', 'dress'] },
        { z: 3.0, cuts: ['shirt', 'blazer', 'shirt', 'dress', 'shirt', 'trousers', 'blazer'] },
      ]
      for (const { z, cuts } of RAILS) {
        box(2.6, 0.05, 0.05, rail, 1.2, z, 1.6, false)
        box(0.05, 1.6, 0.05, rail, 0.0, z, 0, false); box(0.05, 1.6, 0.05, rail, 2.4, z, 0, false)
        box(0.5, 0.04, 0.4, rail, 0.0, z, 0.02, false); box(0.5, 0.04, 0.4, rail, 2.4, z, 0.02, false)
        obstacles.push({ kind: 'box', x: o.x + 1.2, z: o.z + z, hx: 1.35, hz: 0.35 })
        cuts.forEach((cut, i) => hung.push({ x: 0.22 + i * 0.33, z, c: colours[(i * 3 + Math.round(z) + 14) % 7] ?? 0x555555, cut, ry: (((i * 7 + Math.round(z * 3)) % 5) - 2) * 0.06 }))
      }
      {
        const fabric = new THREE.TextureLoader().load('/tex/surf/fabric_n.webp', (t) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3) })
        const kit = garmentKit(fabric)
        const tint = new THREE.Color()
        for (const cut of ['blazer', 'shirt', 'dress', 'abaya', 'trousers'] as const) {
          const list = hung.filter((g) => g.cut === cut)
          if (!list.length) continue
          // Hanger bar sits just under the rail; the garment hangs from it.
          const im = inst(kit.cuts[cut], kit.cloth, list.map((g) => [g.x, 1.5, g.z, g.ry]))
          list.forEach((g, i) => im.setColorAt(i, tint.setHex(g.c)))
        }
        inst(kit.hanger, kit.wood, hung.map((g) => [g.x, 1.5, g.z, g.ry]))
      }
      const mirror = new THREE.MeshStandardMaterial({ color: 0xdfe6ea, roughness: 0.03, metalness: 1 })
      box(0.06, 2.0, 1.2, mirror, w / 2 - 0.05, -1.5, 0.3, false)
      box(0.1, 2.3, 1.4, rail, w / 2 - 0.1, -1.5, 0.2, false)
      use({ id: 'mirror', x: w / 2 - 1.2, z: -1.5, r: 1.1, title: 'Mirror', body: 'Try on bodies, tints and masks.', enter: 'Try on', run: () => hooks.openPanel('boutique') })
      // Runway: raised ivory stone catwalk with brass edge, soft light strips overhead (emissive, no extra lights).
      const runway = std(0xf4efe8, 0.35)
      box(4.8, 0.16, 1.2, runway, -3.2, -0.6, 0, false)
      box(4.8, 0.02, 0.04, rail, -3.2, -0.6 + 0.62, 0.16, false); box(4.8, 0.02, 0.04, rail, -3.2, -1.22, 0.16, false)
      const soft = new THREE.MeshStandardMaterial({ color: 0xfff6ec, emissive: 0xffeedd, emissiveIntensity: 0.7, roughness: 0.5 })
      for (const x of [-4.8, -3.2, -1.6]) box(0.9, 0.04, 0.5, soft, x, -0.6, 3.05, false)
      // Arched backdrop panel at the runway head.
      box(0.08, 2.6, 1.8, std(0xe9d3cc, 0.9), -w / 2 + 0.06, -0.6, 0, false)
      add(new THREE.CylinderGeometry(0.9, 0.9, 0.08, 20, 1, false, 0, Math.PI), std(0xe9d3cc, 0.9), -w / 2 + 0.06, 2.6, -0.6).rotation.set(Math.PI / 2, 0, Math.PI / 2)
      use({ id: 'runway', x: -1.2, z: -0.6, r: 0.9, title: 'Runway', body: 'Walk the runway in your look.', enter: 'Walk', run: () => { hooks.busy(2.4, o.x - 5.0, o.z - 0.6, -Math.PI / 2); hooks.toast('Runway walk · lights soft, heads turn.') } })
      // Beauty bar: vanity with a lit mirror, opens lips, blush and skin tone.
      box(1.6, 0.8, 0.5, std(0xf4efe8, 0.4), -3.0, d / 2 - 0.4)
      box(1.2, 0.9, 0.04, mirror, -3.0, d / 2 - 0.08, 1.05, false)
      for (const dx of [-0.66, 0.66]) box(0.05, 0.9, 0.05, soft, -3.0 + dx, d / 2 - 0.1, 1.05, false)
      use({ id: 'beauty', x: -3.0, z: d / 2 - 1.3, r: 0.9, title: 'Beauty bar', body: 'Makeup: lip tint and blush, plus skin tone.', enter: 'Sit down', run: () => hooks.openPanel('boutique') })
      // Fitting room with curtain.
      box(1.6, 2.4, 0.06, std(0x6e2c34, 1), w / 2 - 1.0, 3.2, 0, false)
      box(0.06, 2.4, 1.6, wallMat, w / 2 - 1.8, 3.9)
      use({ id: 'fitting', x: w / 2 - 1.0, z: 2.4, r: 0.9, title: 'Fitting room', body: 'Step in and change.', enter: 'Change', run: () => hooks.openPanel('boutique') })
      // Counter.
      box(2.4, 1.0, 0.7, std(0x3a2a20, 0.5), -3.0, -3.6)
      box(2.4, 0.04, 0.75, rail, -3.0, -3.6, 1.0, false)
      // Mannequins: full figures on brass bases, dressed from the rails (an abaya with its hijab, and a suit).
      const figures: Array<[number, THREE.Group]> = [
        [-3.6, posedHuman('woman4', { pose: 'stand', height: 1.7, mono: 0xd9d2c6, look: { top: 0xd4a0b0, robe: true, sleeves: true } })],
        [-2.0, posedHuman('man4', { pose: 'stand', height: 1.8, look: { top: 0x2e3136, bottom: 0x2e3136, shoes: 0x1a1c1f, skin: 0xd9d2c6, hair: 0xd9d2c6 } })],
      ]
      for (const [x, figure] of figures) {
        add(new THREE.CylinderGeometry(0.34, 0.36, 0.05, 20), rail, x, 0.025, 2.4)
        figure.position.set(x, 0.05, 2.4)
        figure.rotation.y = -Math.PI / 2
        group.add(figure)
        obstacles.push({ kind: 'circle', x: o.x + x, z: o.z + 2.4, r: 0.36 })
      }
    }
    if (id === 'mosque') {
      // Qibla wall is the east wall (+x). Carpet rows run north-south, worshippers face +x.
      const carpet = std(0x7a1f2b, 1)
      floorFinish(carpet, 'carpet', w - 1.2, d - 1.2)
      const stripe = std(0xc9a25e, 0.9)
      box(w - 1.2, 0.02, d - 1.2, carpet, 0.3, 0, 0, false)
      for (let x = -5; x <= 5; x += 1.6) box(0.05, 0.025, d - 1.4, stripe, x, 0, 0, false)
      // Mihrab niche (no minbar steps: they crowded the front row).
      const niche = std(0xe6dcc6, 0.6)
      box(0.4, 3.0, 1.8, niche, w / 2 - 0.2, 0)
      box(0.05, 2.4, 1.2, std(0x1f3f5a, 0.5), w / 2 - 0.42, 0, 0.1, false)
      add(new THREE.SphereGeometry(0.6, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), niche, w / 2 - 0.45, 2.5, 0).scale.set(0.4, 1, 1)
      // Soft natural light: tall arched windows on the side walls, warm skylight.
      const glass = new THREE.MeshStandardMaterial({ color: 0xf5ead2, emissive: 0xffe9c4, emissiveIntensity: 0.55, roughness: 0.2 })
      for (let x = -5; x <= 5; x += 2.5) for (const side of [-1, 1]) box(1.0, 2.0, 0.04, glass, x, side * (d / 2 - 0.02), 0.9, false)
      // Two sections side by side, both facing the qibla: the men's to the south with the imam at the mihrab, the
      // women's to the north behind a carved timber screen. Both come in by the one door: the sisters turn north
      // into their section before the screen begins. Speakers carry the imam into the women's section, so the
      // sisters can join the same congregation from their side, or pray on their own.
      const SZ = -1.6 // the screen's line
      const wood = std(0x5a3f2c, 0.6), brass = std(0xb08d57, 0.35, 0.6)
      const lattice = canvasTex(256, 256, (g) => {
        g.clearRect(0, 0, 256, 256)
        g.strokeStyle = '#6b4a2e'; g.lineWidth = 16; g.lineCap = 'square'
        // A diagonal lattice with a small eight-point star at each crossing.
        for (let k = -256; k <= 512; k += 64) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k + 256, 256); g.stroke(); g.beginPath(); g.moveTo(k, 256); g.lineTo(k + 256, 0); g.stroke() }
        g.fillStyle = '#7d5836'
        for (let x = 0; x <= 256; x += 64) for (let y = 0; y <= 256; y += 64) { g.save(); g.translate(x + ((y / 64) % 2 ? 32 : 0), y); g.rotate(Math.PI / 4); g.fillRect(-11, -11, 22, 22); g.restore(); g.save(); g.translate(x + ((y / 64) % 2 ? 32 : 0), y); g.fillRect(-11, -11, 22, 22); g.restore() }
      })
      lattice.wrapS = lattice.wrapT = THREE.RepeatWrapping
      const sx0 = -w / 2 + 2.6, sx1 = w / 2 - 0.05, sLen = sx1 - sx0, sMid = (sx0 + sx1) / 2
      lattice.repeat.set(sLen / 1.1, 2)
      const screen = add(new THREE.PlaneGeometry(sLen, 2.2), new THREE.MeshStandardMaterial({ map: lattice, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.7 }), sMid, 1.16, SZ)
      screen.userData.ghost = true; screen.raycast = () => undefined
      box(sLen, 0.1, 0.12, wood, sMid, SZ, 2.26, false)
      box(sLen, 0.08, 0.12, wood, sMid, SZ, 0.0, false)
      for (let x = sx0; x <= sx1 + 0.01; x += sLen / 6) box(0.12, 2.36, 0.12, wood, x, SZ, 0, false)
      obstacles.push({ kind: 'box', x: o.x + sMid, z: o.z + SZ, hx: sLen / 2, hz: 0.12 })
      // Signs at the screen's open end, facing the door.
      const sign = (text: string, sub: string, z: number) => {
        const m = add(new THREE.PlaneGeometry(1.5, 0.42), new THREE.MeshBasicMaterial({ map: canvasTex(384, 108, (g) => {
          g.fillStyle = '#123a2b'; g.fillRect(0, 0, 384, 108); g.strokeStyle = '#c9a25e'; g.lineWidth = 6; g.strokeRect(4, 4, 376, 100)
          g.fillStyle = '#f6efe2'; g.textAlign = 'center'; g.font = '700 34px Inter, system-ui, sans-serif'; g.fillText(text, 192, 50)
          g.fillStyle = '#c9a25e'; g.font = '600 22px Inter, system-ui, sans-serif'; g.fillText(sub, 192, 86)
        }) }), sx0 - 0.08, 2.55, z, false, -Math.PI / 2)
        m.userData.ghost = true
      }
      sign('Women’s section', 'Sisters · this way', SZ - 1.1)
      sign('Men’s section', 'Brothers · this way', SZ + 1.6)
      // The imam at the mihrab, a microphone before him, and the speakers in the women's section.
      const imam = posedHuman('kurta', { pose: 'pray', height: 1.78, look: { top: 0xf6f3ec, skin: 0x8d5a3b } })
      imam.position.set(w / 2 - 1.5, 0, 0); imam.rotation.y = Math.PI / 2
      group.add(imam)
      // Everyone at prayer moves with the imam: standing, bowing, prostrating and sitting (seating.ts poses the
      // figures' own bones, as it does the player's). Between prayers they sit on their heels.
      const movers: Array<{ root: THREE.Group; seat: ReturnType<typeof createSeating> }> = [{ root: imam, seat: createSeating() }]
      obstacles.push({ kind: 'circle', x: o.x + w / 2 - 1.5, z: o.z, r: 0.45 })
      add(new THREE.CylinderGeometry(0.012, 0.012, 1.3, 6), brass, w / 2 - 1.05, 0.65, 0.42)
      add(new THREE.SphereGeometry(0.035, 10, 8), std(0x1b1d20, 0.5), w / 2 - 1.1, 1.32, 0.38)
      const spk = std(0x1d2024, 0.5), grille = std(0x3a3e44, 0.8)
      const led = new THREE.MeshStandardMaterial({ color: 0x17f790, emissive: 0x17f790, emissiveIntensity: 1.2 })
      for (const [x, z, ry] of [[-1.6, -d / 2 + 0.16, 0], [4.2, -d / 2 + 0.16, 0], [1.2, SZ - 0.1, Math.PI]] as Array<[number, number, number]>) {
        box(0.34, 0.46, 0.2, spk, x, z, 2.35, false, ry)
        add(new THREE.CircleGeometry(0.11, 16), grille, x, 2.62, z + (ry ? -0.105 : 0.105), false, ry)
        add(new THREE.CircleGeometry(0.06, 14), grille, x, 2.44, z + (ry ? -0.105 : 0.105), false, ry)
        add(new THREE.SphereGeometry(0.014, 6, 4), led, x + 0.12, 2.76, z + (ry ? -0.105 : 0.105))
      }
      // Worshippers, still figures from the city's own cast, seated on their heels facing the qibla:
      // brothers in kufis and long shirts in the men's rows, sisters in abayas and hijabs in the women's rows.
      const robes = [0xf2efe8, 0xe4dccd, 0x4a4f57, 0x7a6a55, 0x2f3f5c, 0xd9d2c6]
      const skins = [0x8d5a3b, 0xc68a62, 0x5a3825, 0xe0b08e, 0x6f4329, 0xbf8a62]
      let n = 0
      // The player's places in the rows (left free): the men's second row, and the sisters' second row.
      const MEN_GAP = { x: 1.6, z: 2.1 }, WOMEN_GAP = { x: 1.6, z: -3.9 }
      for (const x of [3.2, 1.6]) for (let z = -0.5; z <= 4.8; z += 1.3) {
        if (Math.abs(x - MEN_GAP.x) < 0.01 && Math.abs(z - MEN_GAP.z) < 0.01) continue
        const robe = robes[n % robes.length]!
        const man = n % 3 === 2
          ? posedHuman(MEN[(n >> 1) % MEN.length]!, { pose: 'kneel', height: 1.76, look: n % 2 ? { skin: skins[(n * 5) % skins.length]!, hair: 0x16110e } : undefined })
          : posedHuman('kurta', { pose: 'kneel', height: 1.76, look: { top: robe, skin: skins[(n * 5) % skins.length]! } })
        man.position.set(x, 0, z)
        man.rotation.y = Math.PI / 2
        group.add(man)
        movers.push({ root: man, seat: createSeating() })
        obstacles.push({ kind: 'circle', x: o.x + x, z: o.z + z, r: 0.4 })
        n++
      }
      const abayas = [0x1d1f2b, 0x2a2a2e, 0x5b2333, 0x3d4a3f, 0x6b5a48, 0x2f3f5c]
      let f = 0
      for (const x of [3.2, 1.6]) for (const z of [-5.0, -3.9, -2.8]) {
        if (Math.abs(x - WOMEN_GAP.x) < 0.01 && Math.abs(z - WOMEN_GAP.z) < 0.01) continue
        const sister = posedHuman('abaya', { pose: 'kneel', height: 1.64, look: { top: abayas[f % abayas.length]!, skin: skins[(f * 3 + 1) % skins.length]! } })
        sister.position.set(x, 0, z)
        sister.rotation.y = Math.PI / 2
        group.add(sister)
        movers.push({ root: sister, seat: createSeating() })
        obstacles.push({ kind: 'circle', x: o.x + x, z: o.z + z, r: 0.4 })
        f++
      }
      // Where the player prays: each section has a place in the back row behind the imam's congregation, and a
      // quiet place to pray alone. Sisters pray in the women's section, brothers in the men's.
      const lady = () => getSave().body === 'zuri'
      const here = (sx: number, sz: number) => () => { const p = hooks.player?.(); return !!p && Math.hypot(p.x - (o.x + sx), p.z - (o.z + sz)) < 0.4 }
      // The congregation's position now (null: sitting on their heels between prayers), and how long since it
      // changed (the figures are posed for a moment after the prayer ends, then left still).
      let congPose: PrayerPose | null = null, settle = 0
      const setCong = (pose: PrayerPose | null) => {
        for (const m of movers) {
          const person = m.root.children.find((c) => c.getObjectByName('Person'))
          if (!person) continue
          m.root.userData.person = person
          // change the pose on the same seat (sitting again on the same spot would stand the figure up)
          const cur = m.seat.sitting
          if (cur) cur.pose = pose ?? 'jalsa'
          else m.seat.sit({ x: m.root.position.x, z: m.root.position.z, yaw: Math.PI / 2, y: 0, pose: pose ?? 'jalsa' }, m.root)
        }
        congPose = pose; settle = 1.4
      }
      ticks.push((dt) => {
        if (!congPose && settle <= 0) return
        if (!congPose) settle -= dt
        for (const m of movers) if (m.root.userData.person) m.seat.apply(m.root, dt)
      })
      const start = (mode: PrayMode, sx: number, sz: number) => {
        // In congregation you stand in the row with everyone else; on your own, at your own place.
        const place = mode === 'men' ? MEN_GAP : mode === 'women' ? WOMEN_GAP : { x: sx, z: sz }
        sx = place.x; sz = place.z
        void import('./congregation.ts').then((m) => m.pray({
          seat: { x: o.x + sx, z: o.z + sz, yaw: Math.PI / 2, y: 0 },
          mode,
          sit: hooks.sit,
          onPose: (p) => setCong(p),
          here: here(sx, sz),
          done: (prayer) => hooks.toast(`${prayer}: ${mode === 'alone' ? 'prayed on your own' : 'prayed in congregation'}. ${sitPrayer().message}`),
        }))
      }
      const forMen = (run: () => void) => () => { if (lady()) hooks.toast('Sisters pray in the women’s section, behind the screen on the north side. You can join the same congregation there: the imam is on the speakers.'); else run() }
      const forWomen = (run: () => void) => () => { if (!lady()) hooks.toast('This is the women’s section. Brothers pray on the other side of the screen, behind the imam.'); else run() }
      use({ id: 'pray', x: 0.0, z: 1.4, r: 1.3, title: 'Men’s rows', body: 'Join the congregation behind the imam, in the back row.', enter: 'Join the congregation', run: forMen(() => start('men', 0.0, 1.4)) })
      use({ id: 'pray-alone-men', x: -3.0, z: 3.8, r: 1.2, title: 'Men’s section', body: 'Pray on your own, at your own pace.', enter: 'Pray on your own', run: forMen(() => start('alone', -3.0, 3.8)) })
      use({ id: 'pray-women', x: 0.0, z: -3.9, r: 1.3, title: 'Women’s section', body: 'Join the congregation: the imam’s voice comes through the speakers.', enter: 'Join the congregation', run: forWomen(() => start('women', 0.0, -3.9)) })
      // A prayer rug (musalla) at each place to pray on your own, its arch towards the qibla wall (+x).
      const musalla = canvasTex(256, 512, (g) => {
        g.fillStyle = '#1f4f6a'; g.fillRect(0, 0, 256, 512); g.strokeStyle = '#d4af6a'; g.lineWidth = 8; g.strokeRect(14, 14, 228, 484)
        g.beginPath(); g.moveTo(40, 160); g.quadraticCurveTo(128, 34, 216, 160); g.lineTo(216, 470); g.lineTo(40, 470); g.closePath(); g.stroke()
        g.fillStyle = 'rgba(212,175,106,0.3)'; for (let k = 0; k < 5; k++) g.fillRect(56, 230 + k * 46, 144, 8)
      })
      for (const [mx, mz] of [[-3.0, 3.8], [-3.0, -4.6]] as const) { const m = add(new THREE.PlaneGeometry(0.8, 1.35), new THREE.MeshStandardMaterial({ map: musalla, roughness: 0.95 }), mx + 0.35, 0.03, mz, false); m.rotation.set(-Math.PI / 2, 0, -Math.PI / 2); m.castShadow = false }
      use({ id: 'pray-alone-women', x: -3.0, z: -4.6, r: 1.2, title: 'Women’s section', body: 'Pray on your own, at your own pace.', enter: 'Pray on your own', run: forWomen(() => start('alone', -3.0, -4.6)) })
      box(1.2, 0.5, 0.4, std(0x5a3f2c, 0.7), -w / 2 + 1.0, -d / 2 + 0.6)
    }

    if (id === 'trading') {
      // Trading floor: a video wall of exchange charts across the north wall, boards on the side walls, fourteen
      // desks with triple monitors and ergonomic chairs, and a glass corner office (tradingFloor.ts).
      // Every wall screen is kept with its painter, so the prices can be painted again while you are in the room.
      const walls: Array<{ t: THREE.CanvasTexture; draw: (g: CanvasRenderingContext2D) => void }> = []
      const screenOf = (wpx: number, hpx: number, draw: (g: CanvasRenderingContext2D) => void) => { const t = canvasTex(wpx, hpx, draw); t.anisotropy = 4; walls.push({ t, draw }); return new THREE.MeshBasicMaterial({ map: t }) }
      repaintWalls = () => { for (const s of walls) { const g = (s.t.image as HTMLCanvasElement).getContext('2d'); if (g) { s.draw(g); s.t.needsUpdate = true } } }
      const blackMat = std(0x15171a, 0.4, 0.4)
      const deskMat = std(__STUDIO_TITLE__ ? 0x987b52 : 0x2c3037, 0.42, 0.15)
      if (__STUDIO_TITLE__) {
        const diffuser = new THREE.MeshBasicMaterial({ color: 0xffedcc })
        const rim = std(0xc9a96a, .43, .28)
        for (const x of [-4, 4]) for (const z of [-4.1, 0, 4.1]) {
          box(2.64, .045, .62, rim, x, z, H - .10, false).castShadow = false
          box(2.49, .018, .49, diffuser, x, z, H - .114, false).castShadow = false
        }
      }
      const steelMat = std(0x9aa1a9, 0.3, 0.8)
      // --- North wall: BTC chart, market map, ETH chart, under a moving ticker tape. ---
      const NZ = -d / 2 + 0.05
      box(15.0, 2.62, 0.05, blackMat, 0.1, -d / 2 + 0.03, 0.5, false)
      add(new THREE.PlaneGeometry(6.0, 2.0), screenOf(1536, 512, (g) => paintCandles(g, 1536, 512, { pair: 'BTC/USDT', price: 64281.5, seed: 11, coin: 'btc', frame: '15m', bars: 110 })), -4.1, 1.62, NZ + 0.02)
      add(new THREE.PlaneGeometry(3.5, 2.0), screenOf(896, 512, (g) => paintHeatmap(g, 896, 512, 5)), 0.8, 1.62, NZ + 0.02)
      add(new THREE.PlaneGeometry(4.5, 2.0), screenOf(1152, 512, (g) => paintCandles(g, 1152, 512, { pair: 'ETH/USDT', price: 3214.6, seed: 29, coin: 'eth', frame: '1h', bars: 84, trend: -0.03 })), 5.0, 1.62, NZ + 0.02)
      const tape = canvasTex(2048, 64, (g) => paintTicker(g, 2048, 64, 3))
      walls.push({ t: tape, draw: (g) => paintTicker(g, 2048, 64, 3) })
      tape.wrapS = THREE.RepeatWrapping; tape.repeat.x = 1.4; tape.anisotropy = 4
      const band = add(new THREE.PlaneGeometry(14.6, 0.3), new THREE.MeshBasicMaterial({ map: tape }), 0.1, 2.87, NZ + 0.02)
      band.onBeforeRender = () => { tape.offset.x = (performance.now() / 1000 * 0.012) % 1 }
      // --- Side walls: SOL chart and movers (west, either side of the door), depth and District Coin (east). ---
      add(new THREE.PlaneGeometry(4.2, 1.87), screenOf(1152, 512, (g) => paintCandles(g, 1152, 512, { pair: 'SOL/USDT', price: 151.4, seed: 47, coin: 'sol', frame: '4h', bars: 84, trend: 0.07 })), -w / 2 + 0.03, 1.62, -3.7, false, Math.PI / 2)
      add(new THREE.PlaneGeometry(3.4, 1.7), screenOf(768, 384, (g) => paintMovers(g, 768, 384, 17)), -w / 2 + 0.03, 1.62, 3.7, false, Math.PI / 2)
      add(new THREE.PlaneGeometry(3.6, 1.8), screenOf(768, 384, (g) => paintDepth(g, 768, 384, 23)), w / 2 - 0.03, 1.62, -4.1, false, -Math.PI / 2)
      add(new THREE.PlaneGeometry(3.6, 1.8), screenOf(1024, 512, (g) => paintCandles(g, 1024, 512, { pair: 'COIN/USDT', price: 0.842, seed: 61, frame: '1D', bars: 72, trend: 0.05 })), w / 2 - 0.03, 1.62, 0.0, false, -Math.PI / 2)
      // --- Desks: four rows facing the wall. ---
      const desks: Spot[] = []
      for (const [z, cols] of [[-3.4, [-5.6, -2.2, 1.2, 4.6]], [-0.9, [-5.6, -2.2, 1.2, 4.6]], [1.9, [-5.6, -2.2, 1.2]], [4.4, [-5.6, -2.2, 1.2]]] as const) for (const x of cols) desks.push([x, z])
      deskKit(desks, 2.0, 0.9, 0.75, deskMat, blackMat, [1.05, 0.5])
      const bezels: Array<[number, number, number, number?]> = []
      const faces: Array<Array<[number, number, number, number?]>> = [[], [], []]
      const stands: Array<[number, number, number, number?]> = []
      for (const [x, z] of desks) {
        for (const [k, dx, dz, ry] of [[0, -0.6, -0.14, 0.34], [1, 0, -0.24, 0], [2, 0.6, -0.14, -0.34]] as const) {
          bezels.push([x + dx, 1.1, z + dz, ry])
          faces[k]!.push([x + dx + Math.sin(ry) * 0.017, 1.1, z + dz + Math.cos(ry) * 0.017, ry])
          stands.push([x + dx, 0.85, z + dz - 0.02, ry])
        }
      }
      inst(new THREE.BoxGeometry(0.58, 0.36, 0.03), blackMat, bezels)
      inst(new THREE.BoxGeometry(0.04, 0.2, 0.03), blackMat, stands)
      inst(new THREE.BoxGeometry(0.22, 0.015, 0.16), blackMat, stands.map(([x, , z, ry]) => [x, 0.758, z + 0.02, ry]))
      const mini = [['BTC/USDT', 64281.5, 71, 'btc'], ['ETH/USDT', 3214.6, 83, 'eth'], ['SOL/USDT', 151.4, 97, 'sol']] as const
      faces.forEach((list, k) => inst(new THREE.PlaneGeometry(0.54, 0.32), screenOf(432, 256, (g) => paintCandles(g, 432, 256, { pair: mini[k]![0], price: mini[k]![1], seed: mini[k]![2], bars: 48, coin: mini[k]![3] })), list))
      inst(new THREE.BoxGeometry(0.42, 0.02, 0.14), std(0x2a2d31, 0.5), desks.map(([x, z]) => [x, 0.762, z + 0.18]))
      inst(new THREE.BoxGeometry(0.06, 0.025, 0.1), std(0x2a2d31, 0.5), desks.map(([x, z]) => [x + 0.34, 0.764, z + 0.2]))
      // Ergonomic chairs: mesh back with lumbar pad and headrest, arms, gas lift, five-star base.
      const chairSpots: Array<[number, number, number, number?]> = desks.map(([x, z]) => [x, 0, z + 0.82])
      chairSpots.push([w / 2 - 1.6, 0, d / 2 - 0.72])
      const chair = ergoChairGeometry()
      inst(chair.frame, steelMat, chairSpots, [0.32, 0.32])
      inst(chair.pad, std(0x1d2126, 0.85), chairSpots)
      // Every desk is a trading seat: sit down and the screens open (Spot, Perps, Convert, P2P, Stake, DeFi).
      desks.forEach(([x, z], i) => {
        const sp = seatSpot(`${id}-seat-desk${i}`, 'Trading desk', { x: o.x + x, z: o.z + z + 0.82, yaw: Math.PI, y: 0.5 }, hooks.sit, 1.3)
        uses.push({ ...sp, body: 'Sit down and the trading screens open. Practice prices, in-game money only.', enter: 'Sit and trade', run: () => { sp.use(); window.setTimeout(() => hooks.openPanel('trade'), 450) } })
      })
      // Glass corner office.
      const glassMat = new THREE.MeshPhysicalMaterial({ color: __STUDIO_TITLE__ ? 0xa9ccb8 : 0xdfe8ec, roughness: 0.05, transmission: 0, transparent: true, opacity: 0.22 })
      box(0.05, 2.6, 4.0, glassMat, w / 2 - 3.5, d / 2 - 2.0, 0, true)
      box(3.4, 2.6, 0.05, glassMat, w / 2 - 1.7, d / 2 - 4.0, 0, false)
      box(1.6, 0.75, 0.8, __STUDIO_TITLE__ ? std(0x133c30, .74) : deskMat, w / 2 - 1.6, d / 2 - 1.4)
      if (__STUDIO_TITLE__) addStudioTradingNook(group, w, d)
      use({ id: 'desk', x: -0.5, z: 0.75, r: 1.5, title: 'Trading desk', body: 'Spot, Perps, Convert and P2P on practice prices. A sized plan can count even when the close is red.', enter: 'Trade', run: () => hooks.openPanel('trade') })
      use({ id: 'ticker', x: 0.5, z: -d / 2 + 1.3, r: 1.8, title: 'Market wall', body: 'BTC, ETH, the market map and the tape. Open the trading screen from here.', enter: 'Trade', run: () => hooks.openPanel('trade') })
    }

    if (id === 'studio') {
      for (const [x,z,person,yaw] of [
        [2,-d/2+1.5,posedHuman('woman4',{pose:'stand',height:1.7,look:{top:0xf3b144,bottom:0x263749,skin:0x874d36}}),0],
        [3,-d/2+4.5,posedHuman('man4',{pose:'stand',height:1.8,look:{top:0x138b79,bottom:0x292c35,skin:0x603923}}),-2.65],
      ] as const) {
        person.position.set(x,0.05,z)
        person.rotation.y=yaw
        group.add(person)
        obstacles.push({kind:'circle', x:o.x+x,z:o.z+z,r:0.34})
      }
      use({id:'studio-host',x:2,z:-d/2+1.5,r:1.9,title:'Studio host',body:'Show me what your audience can do after watching your video. Let’s practise a pitch.',enter:'Marketing & Selling',run:()=>window.dispatchEvent(new CustomEvent('gd:course',{detail:'marketing'}))})
      // Influencer row studio: backdrop + softbox set, podcast table with mics, lounge.
      const fabric = std(0xcfc6b8, 1)
      box(5.0, 3.0, 0.08, std(0x6a5a4c, 1), 2.0, -d / 2 + 0.3, 0, false)
      box(5.0, 0.04, 2.6, std(0x6a5a4c, 1), 2.0, -d / 2 + 1.6, 0, false)
      const soft = new THREE.MeshStandardMaterial({ color: 0xfff6e8, emissive: 0xfff1dc, emissiveIntensity: 0.6, roughness: 0.6 })
      const stand = std(0x1a1c1f, 0.4, 0.6)
      const tripod = (x: number, z: number, h: number) => {
        // Three splayed legs under a short centre column.
        for (let k = 0; k < 3; k++) {
          const a = (k / 3) * Math.PI * 2 + 0.5
          const leg = add(new THREE.CylinderGeometry(0.014, 0.014, h * 0.8, 6), stand, x + Math.sin(a) * 0.19, h * 0.36, z + Math.cos(a) * 0.19)
          leg.rotation.set(Math.cos(a) * 0.5, 0, -Math.sin(a) * 0.5)
        }
        box(0.035, h * 0.34, 0.035, stand, x, z, h * 0.66, false)
      }
      for (const x of [-0.6, 4.6]) {
        const ry = x < 2 ? 0.5 : -0.5
        tripod(x, -d / 2 + 2.8, 1.95)
        // Softbox: black housing tapering back from a glowing diffuser.
        const sb = add(new THREE.CylinderGeometry(0.16, 0.62, 0.36, 4, 1, true).rotateY(Math.PI / 4).rotateX(Math.PI / 2), stand, x - Math.sin(ry) * 0.2, 2.35, -d / 2 + 2.8 + Math.cos(ry) * 0.2, false, ry)
        ;(sb.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide
        box(0.86, 0.86, 0.03, soft, x - Math.sin(ry) * 0.02, -d / 2 + 2.8 + Math.cos(ry) * 0.02 - 0.0, 1.92, false, ry)
        obstacles.push({ kind: 'circle', x: o.x + x, z: o.z - d / 2 + 2.8, r: 0.3 })
      }
      // Cinema camera: body, lens with a glass front, matte box, top handle and a small monitor, on a tripod.
      tripod(2.0, -d / 2 + 4.2, 1.45)
      box(0.2, 0.2, 0.34, stand, 2.0, -d / 2 + 4.2, 1.45, false)
      add(new THREE.CylinderGeometry(0.075, 0.085, 0.24, 14).rotateX(Math.PI / 2), std(0x2c2f33, 0.35, 0.7), 2.0, 1.55, -d / 2 + 3.92)
      add(new THREE.CircleGeometry(0.068, 14).rotateY(Math.PI), new THREE.MeshStandardMaterial({ color: 0x20324a, roughness: 0.05, metalness: 0.9 }), 2.0, 1.55, -d / 2 + 3.798)
      box(0.26, 0.2, 0.03, stand, 2.0, -d / 2 + 3.8, 1.45, false)
      box(0.03, 0.05, 0.22, stand, 2.0, -d / 2 + 4.2, 1.67, false)
      box(0.16, 0.1, 0.015, new THREE.MeshStandardMaterial({ color: 0x0c1014, emissive: 0x9fd4ff, emissiveIntensity: 0.5, roughness: 0.3 }), 2.14, -d / 2 + 4.38, 1.62, false, 0.5)
      add(new THREE.SphereGeometry(0.012, 6, 5), new THREE.MeshBasicMaterial({ color: 0xff3b30 }), 1.9, 1.62, -d / 2 + 4.38)
      obstacles.push({ kind: 'circle', x: o.x + 2.0, z: o.z - d / 2 + 4.2, r: 0.3 })
      // Podcast table with three mics on arms.
      add(new THREE.CylinderGeometry(1.0, 1.0, 0.06, 32), std(0x3a2a20, 0.4), -3.2, 0.76, 2.2)
      add(new THREE.CylinderGeometry(0.08, 0.12, 0.74, 10), stand, -3.2, 0.37, 2.2)
      obstacles.push({ kind: 'circle', x: o.x - 3.2, z: o.z + 2.2, r: 1.05 })
      const mics: Array<[number, number, number, number?]> = [[-3.2, 0.95, 1.5], [-3.8, 0.95, 2.6], [-2.6, 0.95, 2.6]]
      inst(new THREE.CylinderGeometry(0.04, 0.04, 0.18, 10), stand, mics)
      inst(new THREE.BoxGeometry(0.5, 0.45, 0.5), fabric, [[-3.2, 0.22, 0.8], [-4.4, 0.22, 3.0], [-2.0, 0.22, 3.0]])
      seat('mic1', 'Podcast stool', -3.2, 0.8, 0, 0.45)
      seat('mic2', 'Podcast stool', -4.4, 3.0, Math.atan2(1.2, -0.8), 0.45); seat('mic3', 'Podcast stool', -2.0, 3.0, Math.atan2(-1.2, -0.8), 0.45)
      // Lounge sofa and a framed wall of covers.
      box(2.8, 0.45, 0.9, std(0x3d4a3f, 0.95), 3.6, d / 2 - 0.9)
      box(2.8, 0.5, 0.2, std(0x3d4a3f, 0.95), 3.6, d / 2 - 0.4, 0.45, false)
      for (const x of [3.6 - 1.42, 3.6 + 1.42]) box(0.16, 0.64, 0.9, std(0x34403a, 0.95), x, d / 2 - 0.9, 0, false)
      box(0.015, 0.02, 0.7, std(0x1f2622, 0.9), 3.6, d / 2 - 0.95, 0.45, false)
      seat('lounge-l', 'Sofa', 2.9, d / 2 - 0.95, Math.PI, 0.45); seat('lounge-r', 'Sofa', 4.3, d / 2 - 0.95, Math.PI, 0.45)
      // Monitor wall TV beside the set.
      box(0.06, 1.0, 1.7, std(0x0d0f12, 0.2, 0.5), w / 2 - 0.06, -1.0, 1.4, false)
      const studioTv = tv(w / 2 - 0.1, 1.9, -1.0, 1.6, -Math.PI / 2)
      use({ id: 'tv', x: w / 2 - 1.3, z: -1.0, r: 0.9, title: 'TV', body: 'What the city is talking about.', enter: 'Change channel', run: studioTv.toggle })
      const frames: Array<[number, number, number, number?]> = []
      // Framed covers on the west wall, either side of the exit door (never over it).
      for (const z of [-3.9, -2.6, 2.6, 3.9]) frames.push([-w / 2 + 0.06, 1.7, z, Math.PI / 2])
      inst(new THREE.BoxGeometry(1.0, 0.7, 0.04), std(0xc9a25e, 0.4, 0.8), frames)
      inst(new THREE.BoxGeometry(0.86, 0.56, 0.02), std(0x1d2a3a, 0.5), frames.map(([x, y, z, r]) => [x + 0.025, y, z, r] as [number, number, number, number?]))
      use({ id: 'set', x: 2.0, z: -d / 2 + 2.4, r: 2.6, title: 'Studio set', body: 'Write a bounty. Practice pay lands, and the sentence goes on your portfolio.', enter: 'Post a bounty', run: () => hooks.openPanel('bounty') })
      // A bounty board just inside the door, so posting is one step from the street.
      const bx = -w / 2 + 2.6, bz = -1.9
      box(0.08, 1.15, 0.08, stand, bx, bz - 0.5, 0, false); box(0.08, 1.15, 0.08, stand, bx, bz + 0.5, 0, false)
      const boardFace = add(new THREE.PlaneGeometry(1.2, 0.9), new THREE.MeshStandardMaterial({ roughness: 0.8, map: canvasTex(384, 288, (g) => {
        g.fillStyle = '#b8844f'; g.fillRect(0, 0, 384, 288)
        g.fillStyle = '#0f7a48'; g.fillRect(0, 0, 384, 64)
        g.fillStyle = '#ffffff'; g.font = '800 34px Inter, system-ui, sans-serif'; g.textAlign = 'center'; g.fillText('BOUNTY BOARD', 192, 44)
        const notes = ['#fff6c8', '#d8f5e3', '#ffe0e6', '#e3ecff']
        for (let i = 0; i < 6; i++) { const nx = 22 + (i % 3) * 120, ny = 84 + Math.floor(i / 3) * 98; g.fillStyle = notes[i % 4]!; g.fillRect(nx, ny, 100, 82); g.fillStyle = '#d8283f'; g.beginPath(); g.arc(nx + 50, ny + 8, 6, 0, Math.PI * 2); g.fill(); g.fillStyle = 'rgba(40,40,40,0.55)'; for (let l = 0; l < 4; l++) g.fillRect(nx + 12, ny + 26 + l * 13, 76 - (l % 2) * 18, 4) }
      }) }), bx + 0.05, 1.45, bz)
      boardFace.rotation.y = Math.PI / 2
      box(0.06, 1.0, 1.3, std(0x3a2a20, 0.6), bx, bz, 0.95, false)
      obstacles.push({ kind: 'box', x: o.x + bx, z: o.z + bz, hx: 0.12, hz: 0.65 })
      use({ id: 'bounty-board', x: bx + 1.0, z: bz, r: 1.5, title: 'Bounty board', body: 'Post today’s bounty: one honest sentence about what you did. Practice pay lands, and it goes on your portfolio.', enter: 'Post a bounty', run: () => hooks.openPanel('bounty') })
      use({ id: 'podcast', x: -3.2, z: 0.6, r: 1.2, title: 'Podcast table', body: 'Three mics. Say what you built, not what you hold.', enter: 'Record', run: () => {
        hooks.busy(1.6, o.x - 3.2, o.z + 0.8, Math.PI)
        hooks.toast('Recorded. Proof of work reads better than a price call.')
      } })
    }
    if (id === 'lounge') {
      // Members' lounge: quiet walnut, leather and brass. Stations unlock by the visitor's rank; friends and guests may walk in.
      // The lounge itself sits 3 m north of the room centre.
      const Z0 = -3
      const walnut = std(0x4e3626, 0.55), leather = std(0x3a2a20, 0.7), brass = std(0xb08d57, 0.35, 0.6), rugM = std(0x6b4b3a, 0.95)
      const lampGlass = new THREE.MeshStandardMaterial({ color: 0x1f6b4f, emissive: 0x2fae7a, emissiveIntensity: 0.45, roughness: 0.25, side: THREE.DoubleSide })
      const rug = add(new THREE.PlaneGeometry(7, 4.5), rugM, 0, 0.02, Z0); rug.rotation.x = -Math.PI / 2
      const bankerLamp = (x: number, z: number) => {
        add(new THREE.CylinderGeometry(0.07, 0.085, 0.025, 12), brass, x, 0.763, z)
        add(new THREE.CylinderGeometry(0.012, 0.012, 0.26, 6), brass, x, 0.9, z)
        add(new THREE.CylinderGeometry(0.06, 0.06, 0.26, 10, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateX(-Math.PI / 2), lampGlass, x, 1.03, z)
      }
      // Each station opens a real tool: study, practice trading, certificates, Career / Earn Paths.
      const STATIONS: Array<{ sid: string; title: string; rank: number; x: number; z: number; text: string; go: () => void }> = [
        { sid: 'library', title: 'Study desk', rank: 0, x: -5.5, z: Z0 - 4, text: 'Opens the courses. Pick up where you left off.', go: () => hooks.openPanel('learn') },
        { sid: 'strategy', title: 'Trading desk', rank: 0, x: -1.8, z: Z0 - 4.6, text: 'Practice trading with in-game balance only.', go: () => hooks.openPanel('trade') },
        { sid: 'trophy', title: 'Trophy wall', rank: 0, x: 1.8, z: Z0 - 4.6, text: 'Your course certificates, ready to share.', go: () => hooks.openCerts?.() },
        { sid: 'board', title: 'Career board', rank: 0, x: 5.5, z: Z0 - 4, text: 'Career progress, Earn Paths and jobs.', go: () => hooks.openCareer?.('paths') },
        { sid: 'study', title: 'Weekly planner', rank: 2, x: 5.5, z: Z0 + 3.5, text: 'This week’s challenges in Career.', go: () => hooks.openCareer?.('weekly') },
        { sid: 'suite', title: 'Mentor suite', rank: 4, x: -5.5, z: Z0 + 3.5, text: 'Jobs and duties for senior members.', go: () => hooks.openCareer?.('jobs') },
      ]
      const RN = ['Shrimp', 'Crab', 'Fish', 'Dolphin', 'Shark', 'Whale']
      // Writing desks on brass legs with a drawer pedestal; colliders match the old solid blocks.
      const DESKS = STATIONS.map((st) => [st.x, st.z] as Spot)
      deskKit(DESKS, 1.6, 0.8, 0.75, walnut, brass, [0.85, 0.45])
      inst(new THREE.BoxGeometry(0.45, 0.6, 0.66), walnut, DESKS.map(([x, z]) => [x - 0.5, 0.33, z]))
      inst(new THREE.BoxGeometry(0.3, 0.025, 0.02), brass, DESKS.flatMap(([x, z]) => [[x - 0.5, 0.5, z + 0.335], [x - 0.5, 0.25, z + 0.335]] as Array<[number, number, number]>))
      for (const [x, z] of DESKS) bankerLamp(x + 0.55, z)
      for (const st of STATIONS) {
        use({ id: `lounge-${st.sid}`, x: st.x, z: st.z + 1, r: 1.2, title: st.title, body: st.rank ? `${RN[st.rank]}+ · ${st.text}` : st.text, enter: 'Open', run: () => {
          const lvl = hooks.rankIndex?.() ?? 0
          if (lvl >= st.rank) st.go()
          else hooks.toast(`${st.title} unlocks at ${RN[st.rank]}.`)
        } })
      }
      // Trophy wall: brass frames on the north wall behind the trophy station.
      for (let k = 0; k < 4; k++) box(0.55, 0.42, 0.05, brass, 1.0 + k * 0.55, -d / 2 + 0.06, 1.5, false)
      const sofas = [[-2, Z0 + 1.5, 0], [2, Z0 + 1.5, 0], [0, Z0 + 3.2, Math.PI]] as Array<[number, number, number]>
      for (const [x, z, ry] of sofas) { box(1.8, 0.45, 0.8, leather, x, z, 0, true, ry); box(1.8, 0.5, 0.18, leather, x, z + (ry ? -0.35 : 0.35), 0.45, false, ry) }
      // Rolled arms and a seam between the two seat cushions so the blocks read as sofas.
      inst(new THREE.BoxGeometry(0.16, 0.66, 0.8), leather, sofas.flatMap(([x, z, ry]) => [[x - 0.92, 0.33, z, ry], [x + 0.92, 0.33, z, ry]] as Array<[number, number, number, number]>))
      inst(new THREE.BoxGeometry(0.015, 0.02, 0.6), std(0x22180f, 0.8), sofas.map(([x, z, ry]) => [x, 0.455, z + (ry ? 0.05 : -0.05), ry]))
      box(1.2, 0.4, 0.7, walnut, 0, Z0 + 2.4)

    }
    // Two previously panel-only public buildings now have real Studio ground
    // floors. They retain the existing in-game services and simulated market,
    // with no new treatment, trade, reward, or purchase rules.
    if (__STUDIO_TITLE__ && (id === 'hospital' || id === 'mempool')) {
      const medical=id==='hospital', green=std(0x173e32,.58), gold=std(0xd4b475,.4,.48)
      const cream=std(0xf4e8d1,.68), walnut=std(0x876846,.72)
      const plaque=(title:string,detail:string,x:number,y:number,z:number,bw=4.2,bh=1.15)=>{
        const tex=canvasTex(768,210,g=>{g.fillStyle='#0a2c21';g.fillRect(0,0,768,210);g.strokeStyle='#d4b475';g.lineWidth=4;g.strokeRect(8,8,752,194);g.fillStyle='#f8f4e8';g.font='700 38px Georgia';g.textAlign='center';g.fillText(title,384,82,720);g.font='500 25px Inter,sans-serif';g.fillText(detail,384,143,720)})
        return add(new THREE.PlaneGeometry(bw,bh),new THREE.MeshBasicMaterial({map:tex,toneMapped:false}),x,y,z)
      }
      const brand=plaque(medical?'Grind District Hospital':'Mempool','GROUND FLOOR  •  '+(medical?'RECEPTION':'PRACTICE MARKET'),0,2.5,-d/2+.04,6,1.15)
      brand.name='Studio civic plaque'
      // Architectural continuity: deep emerald wainscot, champagne reveals
      // and frosted wall glazing rather than a false view into another street.
      const frosted=std(0xabc5bc,.34,.20)
      for(const z of [-d/2+.045,d/2-.045]){
        box(w,.64,.055,green,0,z,0,false)
        box(w,.035,.06,gold,0,z,.64,false)
      }
      box(.06,.65,d,green,w/2-.05,0,0,false)
      for(const z of [-3.85,3.85]){
        box(.045,1.75,2.15,frosted,w/2-.045,z,.87,false)
        box(.07,.05,2.23,gold,w/2-.08,z,.87,false)
        box(.07,.05,2.23,gold,w/2-.08,z,2.60,false)
        for(const side of [-1,1])box(.07,1.75,.05,gold,w/2-.08,z+side*1.07,.87,false)
      }
      plaque(medical?'Clinic & ward':'Meme research',medical?'Reception • lift to floor 2':'Play money • risk research upstairs',w/2-.07,2.4,0,4.3,1.10).rotation.y=-Math.PI/2
      if(medical){
        // Recognisable clinic cabinets and clean reception equipment.
        box(1.0,1.24,.42,cream,5.8,-d/2+.35,0,true)
        box(1.04,.06,.46,gold,5.8,-d/2+.35,1.24,false)
        for(const y of [.28,.63,.98]){
          box(.90,.015,.04,gold,5.8,-d/2+.59,y,false)
          box(.23,.035,.045,green,5.8,-d/2+.62,y+.1,false)
        }
        for(const z of [-1.45,1.45]){
          box(.5,.75,.45,cream,6.3,z,0,true)
          box(.52,.055,.47,gold,6.3,z,.75,false)
          box(.26,.28,.24,green,6.3,z,.805,false)
        }
      }else{
        for(const [i,z] of [-1.35,1.35].entries()){
          box(.13,1.23,2.55,green,w/2-.11,z,1.0,false)
          const cv=canvasTex(768,360,g=>paintCandles(g,768,360,{pair:'MEME / PLAY USD',price:100,seed:35+i,frame:'Illustration',bars:44}))
          const chart=add(new THREE.PlaneGeometry(2.37,1.08),new THREE.MeshBasicMaterial({map:cv,toneMapped:false}),w/2-.19,1.62,z)
          chart.rotation.y=-Math.PI/2
        }
      }
      // Reception counter with a clear standing area and the old service panel.
      box(3.5,.94,.85,green,2.1,-d/2+1.4);box(3.62,.07,.92,gold,2.1,-d/2+1.4,.94,false)
      box(.66,.045,.4,cream,2.1,-d/2+1.4,1.01,false);box(.68,.42,.055,green,2.1,-d/2+1.7,1.07,false)
      if(medical){
        const staff=posedHuman('abaya',{pose:'stand',height:1.63,look:{top:0xede8d9,bottom:0x173e32,shoes:0x37463e}})
        staff.position.set(2.85,0,-d/2+.65);group.add(staff)
      }
      use({id:'studio-civic-services',x:2.1,z:-d/2+2.65,r:1.65,title:medical?'Reception':'Trading desk',body:medical?'Check-up, ward access and physio are the existing in-game services.':'Use play money on the existing meme order book. Prices can move against you.',enter:medical?'Open services':'Open meme book',run:()=>hooks.openPanel(medical?'hospital':'trench')})
      // Waiting seats or study desks; the central and lift routes remain clear.
      for(const [i,z] of [2.7,-2.7].entries()){
        if(medical){
          for(const [j,x] of [-2.8,-1.8,-.8].entries()){
            box(.78,.12,.70,green,x,z,.38,true);box(.78,.52,.10,green,x,z+.31,.50,false)
            for(const off of [-.27,.27])box(.055,.38,.56,gold,x+off,z,0,false)
            seat('wait-'+i+'-'+j,'Waiting seat',x,z,Math.PI,.50)
          }
          box(1.5,.52,.68,walnut,2.8,z,0,true);box(1.55,.055,.72,cream,2.8,z,.52,false)
        }else{
          for(const [j,x] of [-2.5,2.5].entries()){
            deskKit([[x,z]],1.7,.86,.86,walnut,gold,[.88,.46])
            box(.68,.45,.055,green,x,z-.34,1.05,false)
            const cv=canvasTex(480,270,g=>paintCandles(g,480,270,{pair:'MEME / PLAY USD',price:100,seed:17+i+j,frame:'Illustration',bars:36}))
            add(new THREE.PlaneGeometry(.64,.40),new THREE.MeshBasicMaterial({map:cv,toneMapped:false}),x,1.29,z-.30)
            box(.58,.12,.58,green,x,z+1,.38,true);box(.58,.48,.08,green,x,z+1.25,.5,false)
            seat('chart-'+i+'-'+j,'Practice seat',x,z+1,Math.PI,.50)
          }
        }
      }
      plaque(medical?'Waiting area':'Practice only',medical?'Take a seat • no new service fees':'Volatility, slippage and liquidity',-2.8,2.0,d/2-.04,4.3,1.07).rotation.y=Math.PI
      if(!medical)plaque('Know your risk','All balances are simulated',3.2,2.0,d/2-.04,4.2,1.07).rotation.y=Math.PI
    }
    // The Campus and the conference centre are buildings of several rooms with raked seating (halls.ts).
    let floorAt: Floor | null = null
    if (id === 'campus' || id === 'conference' || id === 'mcgrind' || id === 'market' || id === 'bank' || id === 'barakah' || id === 'wellness') {
      const ctx = { group, ox: o.x, oz: o.z, w, d, H, wallMat, trim, std, box, add, use, seat, obstacles, sit: hooks.sit, busy: hooks.busy, toast: hooks.toast,
        openLearn: () => hooks.openPanel('learn'), openConference: () => hooks.openPanel('conference'), canvasTex, cap: crowdCap(), onTick: (f: (dt: number) => void) => { ticks.push(f) } }
      const none = () => hooks.toast('Not open yet.')
      if (id === 'campus') floorAt = buildCampus(ctx)
      else if (id === 'conference') floorAt = buildConference(ctx, paintSchedule)
      else if (id === 'mcgrind') floorAt = buildMcGrind(ctx, { shift: hooks.shift ?? none, order: hooks.eatMeal ?? none })
      else if (id === 'bank') floorAt = buildBank(ctx, { open: (tab) => (hooks.bank ? hooks.bank(tab) : none()) })
      else if (id === 'barakah') floorAt = buildClub(ctx, { dine: hooks.dine ?? none })
      else if (id === 'wellness') floorAt = buildWellness(ctx, { open: (r) => (hooks.wellness ? hooks.wellness(r) : none()) })
      else if (hooks.market) floorAt = buildMarket(ctx, hooks.market, { snack: hooks.snack ?? none })
    }
    if(__STUDIO_TITLE__&&upperId(id)){
      const z=publicLiftZ(id)
      const lift=studioLiftDoor('Lift',STUDIO_UPPER[id].length===1?'Floor 2':'Floors 2 & 3');lift.rotation.y=Math.PI/2;lift.scale.x=.70;lift.position.set(-w/2+.12,0,z);group.add(lift)
      use({id:'public-floor-up',x:-w/2+1.55,z,r:1.65,title:'Lift',body:'Visit '+STUDIO_UPPER[id][0]!.title+'.',enter:'Floor 2',run:()=>goPublicFloor(id,1)})
    }
    scene.add(group)
    const entry = { group, obstacles, uses, floor: floorAt, tick: ticks.length ? (dt: number) => { for (const f of ticks) f(dt) } : null }
    built.set(id, entry)
    return entry
  }

  // Filled rooms: potted plants in the corners, framed art on the back wall, warm pendant shades. Shared geometry,
  // basic emissive shades (no extra lights), built once per room on first entry.
  const propMat = { pot: new THREE.MeshStandardMaterial({ color: __STUDIO_TITLE__?0xd8c7a9:0x7a4e36, roughness: 0.73 }), leaf: houseplantMaterial(), soil: new THREE.MeshStandardMaterial({ color: 0x3a2a1e, roughness: 1 }),
    frame: new THREE.MeshStandardMaterial({ color: __STUDIO_TITLE__?0xb3925a:0x2b2118, roughness: 0.48, metalness: .35 }),
    shade: new THREE.MeshStandardMaterial({ color: 0xf6ecd8, emissive: 0xffd7a0, emissiveIntensity: 0.55, roughness: 0.7, flatShading: true }),
    shadeCap: new THREE.MeshStandardMaterial({ color: 0xb8955a, roughness: 0.4, metalness: 0.8 }),
  }
  const art = [0xb8954e, 0x3a5f8a, 0xa84a38, 0x2f7a58].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9 }))
  const propGeo = {
    pot: new THREE.CylinderGeometry(0.28, 0.22, 0.45, 10),
    // Leaves in real leaf cards on the soil (trees.ts), not a faceted blob.
    leaf: houseplantGeometry(3, 0.95, 0.5),
    soil: new THREE.CircleGeometry(0.25, 14).rotateX(-Math.PI / 2),
    frame: new THREE.BoxGeometry(1.3, 0.9, 0.05),
    canvas: new THREE.PlaneGeometry(1.15, 0.75),
    // Globe pendant: a faceted frosted globe under a small brass cup on a thin rod.
    shade: new THREE.IcosahedronGeometry(0.19, 1),
    shadeTop: new THREE.CylinderGeometry(0.05, 0.085, 0.07, 10),
    stem: new THREE.CylinderGeometry(0.012, 0.012, 0.3, 6),
  }
  const addProps = (group: THREE.Group, id: RoomId) => {
    const o = ORIGIN[id], s = SIZE[id]
    group.updateMatrixWorld(true)
    const at = (m: THREE.Object3D, x: number, y: number, z: number) => { m.position.copy(group.worldToLocal(new THREE.Vector3(o.x + x, y, o.z + z))); group.add(m) }
    const hw = s.w / 2 - 0.7, hd = s.d / 2 - 0.7
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) {
      // Skip east-wall pots in campus: they collide with the library wall and read as blank blobs.
      if ((id === 'campus' && sx > 0) || HALL.has(id)) continue
      at(new THREE.Mesh(propGeo.pot, propMat.pot), sx * hw, 0.22, sz * hd)
      const leaf = new THREE.Mesh(propGeo.leaf, propMat.leaf); leaf.rotation.y = sx * 1.3 + sz * 0.6; at(leaf, sx * hw, 0.42, sz * hd)
      at(new THREE.Mesh(propGeo.soil, propMat.soil), sx * hw, 0.448, sz * hd)
    }
    for (let i = 0; i < 3; i += 1) {
      const x = (i - 1) * s.w * 0.25
      // Art on the back wall; skip campus (chalkboard already owns that wall).
      if (id !== 'campus' && id !== 'trading' && id !== 'conference' && id !== 'bank' && id !== 'barakah' && id !== 'wellness' && id !== 'hospital' && id !== 'mempool') { // the trading floor's back wall is its video wall; the conference's is its screen
        at(new THREE.Mesh(propGeo.frame, propMat.frame), x, 1.9, -s.d / 2 + 0.08)
        at(new THREE.Mesh(propGeo.canvas, art[(i + Math.round(s.w)) % art.length]!), x, 1.9, -s.d / 2 + 0.115)
      }
      // The house has cutaway walls and no ceiling, so nothing can hang there: pendants only in roofed rooms.
      if (id === 'house' || (__STUDIO_TITLE__ && id === 'campus')) continue
      // Pendants over the main floor. In the smaller rooms they hang a
      // quarter of the room off the door's line: on it, the first one filled the camera's view as you walked in.
      const pz = (DOOR_Z[id] ?? 0) - (HALL.has(id) ? 0 : s.d * 0.25)
      // In the tall halls the globes hang lower on long rods and are larger.
      const top = HALL.has(id) ? 5.2 : 3.2, big = HALL.has(id) ? 2.2 : 1, drop = HALL.has(id) ? 4.2 : 2.68
      const stem = new THREE.Mesh(propGeo.stem, propMat.shadeCap); stem.scale.y = (top - drop - 0.2 * big) / 0.3; at(stem, x, (top + drop + 0.2 * big) / 2, pz)
      const shade = new THREE.Mesh(propGeo.shade, propMat.shade); shade.scale.setScalar(big); at(shade, x, drop, pz)
      const cap = new THREE.Mesh(propGeo.shadeTop, propMat.shadeCap); cap.scale.setScalar(big); at(cap, x, drop + 0.2 * big, pz)
    }
  }
  const buttons = new WeakMap<Use, Use & { use?: () => void }>()
  const asButton = (u: Use) => { let b = buttons.get(u); if (!b) { b = { ...u, use: u.exit ? undefined : u.run }; buttons.set(u, b) } return b }
  return {
    get inside() { return inside },
    get reflectionOverride() { return inside === 'trading' ? TRADING_LIGHT.env : undefined },
    /** The water's surface height when (x, z) is in the home's indoor pool, else null. */
    waterY(x: number, z: number): number | null {
      const p = housePool
      return inside === 'house' && floorLevel === 0 && p && x > p.x0 && x < p.x1 && z > p.z0 && z < p.z1 ? 0.1 : null
    },
    roomFor(spotId: string): RoomId | null {
      if (__STUDIO_TITLE__ && spotId === 'mcgrind-dining') return 'mcgrind'
      if (spotId === 'trench' || (!__STUDIO_TITLE__ && spotId === 'hospital')) return null
      for (const id of Object.keys(STREET) as RoomId[]) if (STREET[id].spot === spotId) return id
      return null
    },
    /** Every frame: the room you are in runs its lectures and gestures (nothing elsewhere). */
    tick(dt: number): void { if (inside && !publicActive) built.get(inside)?.tick?.(dt) },
    /** Floor height inside the current room (the halls' seating tiers and stage); 0 elsewhere. */
    floorY(x: number, z: number): number {
      if (!inside||publicActive) return 0
      const f = built.get(inside)?.floor
      return (f ? f(x - ORIGIN[inside].x, z - ORIGIN[inside].z) : 0) + (__STUDIO_TITLE__ ? 0.022 : 0)
    },
    /** A room's own objects (for preparing its shaders on the first visit). */
    group(id: RoomId): THREE.Object3D | null { return built.get(id)?.group ?? null },
    /** Whether a room has been built yet (the first visit builds it). */
    isBuilt(id: RoomId): boolean { return built.has(id) },
    enter(id: RoomId): { x: number; z: number; yaw: number } {
      const room = built.get(id) ?? build(id)
      if (!room.group.userData.props && id !== 'house' && id !== 'mosque') { room.group.userData.props = true; addProps(room.group, id) }
      room.group.visible = true
      if(publicActive){publicActive.group.visible=false;publicActive=null}
      floorLevel=0
      inside = id
      if (id === 'trading') repaintWalls?.() // the walls show this minute's prices from the moment you walk in
      const o = ORIGIN[id]
      lamp.position.set(o.x, HALL.has(id) ? 4.6 : 2.9, o.z)
      if (id === 'house') { syncFurniture(room.group); floorLevel = 0 }
      ;(room.group.userData.repaint as (() => void) | undefined)?.()
      // Indoors: no street fog (it washed the home out to white on phones) and a dimmer HDRI.
      // The street haze is thinned to nothing rather than removed: removing it changes every material's shader,
      // and the first visit then had to make them all again behind a black screen (main.ts keeps it at 0 inside).
      if (scene.fog instanceof THREE.FogExp2) scene.fog.density = 0
      else if (scene.fog) { savedFog = scene.fog; scene.fog = null }
      savedEnv = scene.environmentIntensity
      const work = id === 'trading' || id === 'mempool' || id === 'hospital' ? TRADING_LIGHT : __STUDIO_TITLE__ && (id === 'campus' || id === 'mcgrind' || id === 'boutique' || id === 'bank' || id === 'barakah') ? STUDIO_DAY_ROOM : null
      scene.environmentIntensity = work?.env ?? Math.min(savedEnv, 0.18)
      // Keep aisles, desks and the exit readable while leaving monitor art and dark finishes intact.
      // Reuse the two lights already on the scene; no extra shadows, passes or geometry on mobile.
      lamp.color.setHex(work?.lamp ?? ROOM_TINT.lamp)
      roomFill.color.setHex(work?.sky ?? ROOM_TINT.sky)
      roomFill.groundColor.setHex(work?.bounce ?? ROOM_TINT.bounce)
      lamp.intensity = work?.key ?? (id === 'house' ? 5.5 * (0.18 + 0.82 * houseLight) : 7.5 + SIZE[id].w * 0.28)
      lamp.distance = Math.max(16, SIZE[id].w * 1.15)
      roomFill.intensity = work?.fill ?? (id === 'house' ? 0.22 * (0.4 + 0.6 * houseLight) : HALL.has(id) ? 0.42 : 0.28)
      if (id === 'house' && cvTex) { paintDesktop((cvTex.image as HTMLCanvasElement).getContext('2d')!, 512, 320); cvTex.needsUpdate = true }
      // Home: spawn a few steps in, facing the rooms (camera behind, toward the door), so the view opens on the interior.
      if (id === 'house') return { x: o.x - SIZE[id].w / 2 + 3.2, z: o.z + DOOR_Z.house!, yaw: Math.PI / 2 }
      return { x: o.x - SIZE[id].w / 2 + 2.0, z: o.z + (DOOR_Z[id] ?? 0), yaw: Math.PI / 2 }
    },
    exit(doorX: number, doorZ: number): { x: number; z: number } {
      const id = inside
      inside = null
      lamp.intensity = 0
      roomFill.intensity = 0
      lamp.color.setHex(ROOM_TINT.lamp)
      roomFill.color.setHex(ROOM_TINT.sky)
      roomFill.groundColor.setHex(ROOM_TINT.bounce)
      if (savedFog) { scene.fog = savedFog; savedFog = null }
      scene.environmentIntensity = savedEnv
      lamp.position.set(0, -50, 0)
      if (id) built.get(id)!.group.visible = false
      if (upper) upper.group.visible = false
      if(publicActive){publicActive.group.visible=false;publicActive=null}
      floorLevel = 0
      const s = id ? STREET[id] : { cx: 0, cz: 0 }
      const dx = doorX - s.cx
      const dz = doorZ - s.cz
      const len = Math.hypot(dx, dz) || 1
      return { x: doorX + (dx / len) * 1.2, z: doorZ + (dz / len) * 1.2 }
    },
    obstacles(): Obstacle[] {
      if (!inside) return []
      if(publicActive)return publicActive.obstacles
      if (inside === 'house' && floorLevel === 1 && upper) return upper.obstacles
      return inside === 'house' && homeFurn ? [...built.get(inside)!.obstacles, ...homeFurn.obstacles] : built.get(inside)!.obstacles
    },
    // The halls have a hundred and more seats: the button form of each use is made once, not every frame.
    uses() { return inside ? (publicActive?publicActive.uses:inside === 'house' && floorLevel === 1 && upper ? upper.uses : inside === 'house' && homeFurn ? [...built.get(inside)!.uses, ...homeFurn.uses] : built.get(inside)!.uses).filter((u) => !u.when || u.when()).map(asButton) : [] },
    bounds(): { x: number; z: number; hw: number; hd: number } | null {
      if (!inside) return null
      if(publicActive)return {x:publicActive.site.x,z:publicActive.site.z,hw:publicActive.site.w/2-.5,hd:publicActive.site.d/2-.5}
      if (inside === 'house' && floorLevel === 1) return { x: UP.x, z: UP.z, hw: UP.w / 2 - 0.5, hd: UP.d / 2 - 0.5 }
      return { ...ORIGIN[inside], hw: SIZE[inside].w / 2 - 0.5, hd: SIZE[inside].d / 2 - 0.5 }
    },
  }
}
