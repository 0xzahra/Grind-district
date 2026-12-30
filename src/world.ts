import { ATTENDEES, STUDENTS, hallCrowd } from './hallCrowd.ts'
import { SUMMIT_RECEPTION, SUMMIT_VENUE } from './summitPlan.ts'
import { studioBench } from './studioFurniture.ts'
import { carbonDeskExhibit } from './carbonClimate.ts'
import { paintStudioPavers, studioPalms, studioPalmShadows, studioLimestoneMaps } from './studioStreets.ts'
import { addStudioLandscaping, paintStudioCampusArrival, paintStudioWalk, studioBedFits, type StudioBed } from './studioLandscaping.ts'
import { mentorIcon } from './mentorAppearance.ts'
import { buildMemeGallery, MEME_GALLERY_FOOT } from './memeGalleryWorld.ts'
import { ESTATE_ZONES } from './estate.ts'
import { HOUSES, type HouseId, type homeUnit } from './houses.ts'
import type { Graphics, PanelId, Season, TimeOfDay } from './logic.ts'
import { LOOK, lightBudget } from './lookPalette.ts'
import { extraStreetlamps, streetlampClear } from './streetLighting.ts'
import { liteOn } from './deviceTier.ts'
import { CITY_LIMIT, type Obstacle } from './physics.ts'
import * as THREE from 'three'
import { GADGETS, FLARE, FOOTPRINTS, LANE_INNER, LANE_OUTER, MOUTH, MOUTH_R, RING_IN, RING_OUT, ROAD_END, ROAD_HALF, SIDE_LINES, SIDE_RECTS, TURN_C, TURN_R } from './lanes.ts'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { createArchitecture, type Facade, type Style } from './architecture.ts'
import { buildShowroom } from './showcase.ts'
import { createDrinkStand } from './drinkStand.ts'
import { facetMap, paintFacets } from './facets.ts'
import { createTrees, foliageMaterial } from './trees.ts'
import { groundDetail, INTERLOCK, INTERLOCK_EDGE } from './groundDetail.ts'
import { marketFront, mcgrindFront } from './brandFronts.ts'
import { grindCafe, mcgrindDining, mcgrindPatio, mcgrindWindow } from './grindCafe.ts'
import { CAFE_NAME, SHOW_GRANT_CAFE } from './cafeFlag.ts'
import { buildGrandMosque, MASJID } from './grandMosque.ts'
import { GALLERY_CX, GALLERY_CZ, GALLERY_D, GALLERY_DOOR_AT, GALLERY_W, SHOW_BUILDERS_HUB_BUILDING, inGallery } from './galleryPlan.ts'
/** Places of worship (the Grand Masjid, the church): removed on the owner's call, 3 Dec. True brings them back. */
export const FAITH_PLACES = false
/** The old stand-alone Chain Atlas building (south-east of the plaza). Hidden since the Chain Gallery took its place and brought the Atlas inside it (cityGallery.ts); true brings the old building back. */
export const SHOW_OLD_ATLAS = false

export type Hotspot = {
  id: string
  x: number
  z: number
  r: number
  title: string
  body: string
  action?: PanelId
  enter?: string
  house?: HouseId
  use?: () => void
  exit?: boolean
}

export type World = {
  lampSpots: { x: number; z: number }[]
  treeSpots: { x: number; z: number }[]
  obstacles: Obstacle[]
  hotspots: Hotspot[]
  sun: THREE.DirectionalLight
  groundMat: THREE.MeshStandardMaterial
  hemi: THREE.HemisphereLight
  tick: (time: number, focus: THREE.Vector3) => void
  setLook: (look: { time: TimeOfDay; season: Season }) => void
  setRank: (label: string) => void
  /** Continuous day clock. 0 is midnight, 0.25 sunrise, 0.5 noon, 0.75 sunset. */
  setDaylight: (phase: number) => void
  /** Sidewalk lanes and stop lines for the ambient city. */
  lanes: { roadHalf: number; walk: number; inner: number; outer: number }
  /** Real-time light budget per graphics tier (lookPalette.ts). Call on tier change only. */
  setQuality: (graphics: Graphics, lite?: boolean) => void
}

type Door = 'px' | 'nx' | 'pz' | 'nz'
/** Axis-aligned walkway rectangle, centre and half extents. */
type Rect = { x: number; z: number; hx: number; hz: number }

const WALK_HALF = 1.1
const ASPHALT = '#4d4f53' // sun-bleached asphalt: near-black roads made the whole street read as dim

const overlaps = (a: Rect, b: Rect) => Math.abs(a.x - b.x) < a.hx + b.hx && Math.abs(a.z - b.z) < a.hz + b.hz
const legRect = (x1: number, z1: number, x2: number, z2: number, half: number): Rect => ({
  x: (x1 + x2) / 2,
  z: (z1 + z2) / 2,
  hx: Math.abs(x2 - x1) / 2 + half,
  hz: Math.abs(z2 - z1) / 2 + half,
})
type Series = { unit: number[]; meme: number[] }

const SPAN = 180

export function districtName(x: number, z: number): string {
  if (x > 30 && z > 14 && z < 54) return 'The houses'
  if (Math.hypot(x, z + 48) < 24) return 'Campus'
  if (Math.hypot(x + 48, z) < 22) return 'Trading floor'
  if (Math.hypot(x - 48, z) < 22) return 'Meme Gallery'
  if (Math.hypot(x, z - 48) < 22) return 'South district'
  if (x > MASJID.x0 && x < MASJID.x1 && z > MASJID.z0 && z < MASJID.z1) return FAITH_PLACES ? 'The Masjid' : SHOW_BUILDERS_HUB_BUILDING ? 'Builders Hub' : 'The streets'
  if (!SHOW_OLD_ATLAS && inGallery(x, z)) return 'Chain Gallery'
  if (Math.hypot(x + 40, z - 40) < 14) return 'The basin'
  if (z < -16 && Math.abs(x) < 8) return 'Campus'
  if (x < -16 && Math.abs(z) < 8) return 'Trading floor'
  if (x > 16 && Math.abs(z) < 8) return 'Meme Gallery'
  if (z > 16 && Math.abs(x) < 8) return 'South district'
  if (Math.hypot(x, z) < 16) return 'The Plaza'
  return 'The streets'
}

function mulberry32(seed: number): () => number {
  let state = seed
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Box-projected UVs in object space (metres * scale) so textures tile instead of stretching. */
function boxProjectUV(geometry: THREE.BufferGeometry, scale: number): void {
  const pos = geometry.getAttribute('position')
  const nor = geometry.getAttribute('normal')
  if (!pos || !nor) return
  const uv = new Float32Array(pos.count * 2)
  for (let i = 0; i < pos.count; i++) {
    const nx = Math.abs(nor.getX(i)), ny = Math.abs(nor.getY(i)), nz = Math.abs(nor.getZ(i))
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i)
    const [u, v] = nx >= ny && nx >= nz ? [z, y] : ny >= nz ? [x, z] : [x, y]
    uv[i * 2] = u * scale
    uv[i * 2 + 1] = v * scale
  }
  geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
}

export function createWorld(options: {
  scene: THREE.Scene
  anisotropy: number
  mark: THREE.Texture
  aspect: number
  reduceMotion: boolean
  playable?: boolean
  /** Optional verification override for the architectural draw batches. */
  architectureChunkSize?: number
  homeUnit?: NonNullable<ReturnType<typeof homeUnit>>
  rankLabel: string
  getSeries: () => Series
}): World {
  const { scene, anisotropy, mark, aspect, reduceMotion, getSeries } = options
  void mark; void aspect // logo mark now lives on cars; kept in options for API stability
  const obstacles: Obstacle[] = []
  const hotspots: Hotspot[] = []
  const reserved: Obstacle[] = []
  const ripples: { mesh: THREE.Mesh; offset: number }[] = []
  const glow: THREE.PointLight[] = []
  const doors: { x: number; z: number; own: Obstacle }[] = []
  const paths: Rect[] = []

  const stone = new THREE.MeshStandardMaterial({ color: 0x3c4b45, roughness: 0.88, metalness: 0.04 })
  const stoneDark = new THREE.MeshStandardMaterial({ color: 0x24302b, roughness: 0.9, metalness: 0.05 })
  const trim = new THREE.MeshStandardMaterial({
    color: 0xc9a25e,
    emissive: 0x000000,
    emissiveIntensity: 1.1,
    roughness: 0.38,
  })
  // Flat, faceted finishes (facets.ts): large planes of tone over a matte colour, no photo textures.
  Object.assign(stone, { map: facetMap(11, 2, 0.1, 1, anisotropy), color: new THREE.Color(0xdcd3c4), roughness: 0.95, metalness: 0 })
  Object.assign(stoneDark, { map: facetMap(19, 2, 0.12, 1, anisotropy), color: new THREE.Color(0x857f76), roughness: 0.95, metalness: 0 })
  Object.assign(trim, { color: new THREE.Color(0xd9b26a), metalness: 0.9, roughness: 0.55 })
  if (__STUDIO_TITLE__) Object.assign(stone, studioLimestoneMaps(anisotropy), { color: new THREE.Color(0xf2ece1), roughness: 1 })
  for (const m of [stone, stoneDark, trim]) m.needsUpdate = true
  const wood = new THREE.MeshStandardMaterial({ color: 0x6a4a38, roughness: 0.82 })
  const lampMat = new THREE.MeshStandardMaterial({
    color: 0xf8fbff,
    emissive: 0xf5faff,
    emissiveIntensity: 0.9,
    roughness: 0.6,
  })
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x2a5566,
    roughness: 0.06,
    metalness: 0.35,
    emissive: 0x061820,
    emissiveIntensity: 0.3,
  })

  const solid = (geometry: THREE.BufferGeometry, material: THREE.Material, cast = true) => {
    if (material === stone || material === stoneDark || material === trim) boxProjectUV(geometry, material === trim ? 1.2 : 0.35)
    const item = new THREE.Mesh(geometry, material)
    item.castShadow = cast
    item.receiveShadow = true
    return item
  }

  const finalize = (texture: THREE.Texture) => {
    texture.colorSpace = THREE.SRGBColorSpace
    texture.anisotropy = anisotropy
    return texture
  }

  const paint = (width: number, height: number, draw: (g: CanvasRenderingContext2D) => void) => {
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const context = canvas.getContext('2d')
    if (!context) throw new Error('Could not paint the city.')
    draw(context)
    return finalize(new THREE.CanvasTexture(canvas))
  }

  const paintLadder = (current: string) =>
    paint(512, 1024, (g) => {
      g.fillStyle = '#14110e'
      g.fillRect(0, 0, 512, 1024)
      g.strokeStyle = '#c9a25e'
      g.lineWidth = 12
      g.strokeRect(16, 16, 480, 992)
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.fillStyle = '#d9c6a2'
      g.font = '36px -apple-system, BlinkMacSystemFont, "Inter Variable", Inter, sans-serif'
      g.fillText('THE LADDER', 256, 78)
      const ranks = ['WHALE', 'SHARK', 'DOLPHIN', 'FISH', 'CRAB', 'SHRIMP']
      const you = current.toUpperCase()
      ranks.forEach((rank, index) => {
        const y = 210 + index * 120
        if (rank === you) {
          g.fillStyle = '#c9a25e'
          g.fillRect(48, y - 42, 416, 84)
          g.fillStyle = '#062117'
          g.font = '800 52px -apple-system, BlinkMacSystemFont, "Inter Variable", Inter, sans-serif'
        } else {
          g.fillStyle = '#a89c88'
          g.font = '800 42px -apple-system, BlinkMacSystemFont, "Inter Variable", Inter, sans-serif'
        }
        g.fillText(rank, 256, y)
      })
    })

  let ladderMap = __STUDIO_TITLE__ ? undefined : paintLadder(options.rankLabel)
  const ladderMat = ladderMap && new THREE.MeshBasicMaterial({ map: ladderMap, toneMapped: false })

  const groundMap = paint(2048, 2048, (g) => {
    const scale = 2048 / SPAN
    const mid = 1024
    const toX = (x: number) => mid + x * scale
    const toY = (z: number) => mid + z * scale
    // Pale warm stone ground in big soft facets (about 7 m across): planar, matte, no noise.
    paintFacets(g, 2048, 2048, 41, 26, 0.085, [205, 196, 180])
    // Park: a faceted lawn round the basin.
    g.save()
    g.beginPath(); g.arc(toX(-40), toY(40), 14 * scale, 0, Math.PI * 2); g.clip()
    paintFacets(g, 2048, 2048, 43, 40, 0.16, [118, 150, 98])
    g.restore()
    g.fillStyle = '#5d7f6a'
    g.beginPath(); g.arc(toX(-40), toY(40), 6.4 * scale, 0, Math.PI * 2); g.fill()
    // Buildings stand on interlock pavers, never on bare street: terracotta herringbone (groundDetail.ts lays the
    // pattern from this colour) inside a darker soldier course. Every building gets a 2 m apron; the four district
    // halls get a whole forecourt from the facade out to where their road ends in its turning circle.
    const lay = (x0: number, z0: number, x1: number, z1: number, edge = 0.45) => {
      g.fillStyle = __STUDIO_TITLE__ ? '#b1a086' : INTERLOCK_EDGE
      g.fillRect(toX(x0), toY(z0), (x1 - x0) * scale, (z1 - z0) * scale)
      const ax = toX(x0 + edge), az = toY(z0 + edge), w = (x1 - x0 - 2 * edge) * scale, d = (z1 - z0 - 2 * edge) * scale
      if (__STUDIO_TITLE__) paintStudioPavers(g, ax, az, w, d, 1.62 * scale)
      else { g.fillStyle = INTERLOCK; g.fillRect(ax, az, w, d) }
    }
    for (const f of FOOTPRINTS) lay(f.x - f.w / 2 - 2, f.z - f.d / 2 - 2, f.x + f.w / 2 + 2, f.z + f.d / 2 + 2)
    const near = FLARE - 0.5
    lay(-16, -61, 16, -near); lay(-16, near, 16, 60); lay(-60, -15, -near, 15); lay(near, -15, 60, 15)
  })

  const groundMat = new THREE.MeshStandardMaterial({ map: groundMap, roughness: 1, metalness: 0, color: 0xf2ebe0 })
  groundDetail(groundMat, anisotropy)
  const groundGeo=new THREE.PlaneGeometry(SPAN,SPAN)
  if (__STUDIO_TITLE__) {
    // Preserve original texture scale, but end paving at the promenade.
    // The beach owns the north ground beyond z=-62, including the shoreline.
    const pos=groundGeo.getAttribute('position'),uv=groundGeo.getAttribute('uv')
    for(let i=0;i<pos.count;i++)if(pos.getY(i)>62){pos.setY(i,62);uv.setY(i,.5+62/SPAN)}
    groundGeo.computeBoundingBox();groundGeo.computeBoundingSphere()
  }
  const ground = new THREE.Mesh(groundGeo, groundMat)
  ground.rotation.x = -Math.PI / 2
  ground.receiveShadow = true
  ground.name = 'ground'
  scene.add(ground)

  const hemi = new THREE.HemisphereLight(0x9fb8d8, 0x0b120f, 0.25)
  scene.add(hemi)
  const sun = new THREE.DirectionalLight(0xfff1d6, 0.85)
  sun.position.set(14, 22, 10)
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  sun.shadow.camera.near = 1
  sun.shadow.camera.far = 48
  sun.shadow.camera.left = -18
  sun.shadow.camera.right = 18
  sun.shadow.camera.top = 18
  sun.shadow.camera.bottom = -18
  sun.shadow.bias = -0.00035
  sun.shadow.normalBias = __STUDIO_TITLE__ ? 0.042 : 0.06
  sun.shadow.radius = __STUDIO_TITLE__ ? 2.8 : 4 // soft penumbra without detached contact edges
  scene.add(sun)
  scene.add(sun.target)
  const fill = new THREE.DirectionalLight(0xe8e2d6, 0.2)
  fill.position.set(-12, 10, -8)
  scene.add(fill)

  const skyTop = new THREE.Color(0x02040a)
  const skyLow = new THREE.Color(0x070a09)
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(200, 24, 12),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: { top: { value: skyTop }, low: { value: skyLow } },
      vertexShader: 'varying float h; void main(){ h = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform vec3 top; uniform vec3 low; varying float h; void main(){ gl_FragColor = vec4(mix(low, top, smoothstep(-0.05, 0.6, h)), 1.0); }',
    }),
  )
  sky.userData.ghost = true
  sky.raycast = () => undefined
  sky.renderOrder = -1
  scene.add(sky)
  const fog = new THREE.FogExp2(0x0a1412, 0.0095) // a little less haze: crisper distance
  scene.fog = fog
  const background = new THREE.Color(0x070a09)
  scene.background = background
  const sunOffset = new THREE.Vector3(14, 22, 10)

  // Night lighting: only lamps light the city. A small pool of shadowless point lights follows the
  // player to the nearest lamps; every lamp also gets an additive ground light decal (one draw call).
  const lampSpots: { x: number; z: number; y: number }[] = []
  const POOL = 6
  const pool: THREE.PointLight[] = []
  for (let i = 0; i < POOL; i++) {
    const l = new THREE.PointLight(0xf5faff, 0, 15, 2)
    l.castShadow = false
    l.position.set(0, -50, 0)
    scene.add(l)
    pool.push(l)
  }
  let poolNight = 0
  let poolVisibleCount = POOL
  let glowEnabled = true
  let stableHighLights = false
  let poolAcc = 1
  let poolLastUpdate = -Infinity, poolLastX = Infinity, poolLastZ = Infinity
  const coarseWorld = window.matchMedia('(pointer: coarse)').matches
  let lastTreeSway = -Infinity
  const previousScreenValues = new WeakMap<THREE.Texture, number[]>()
  const decalTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 128
    const g = c.getContext('2d')!
    const r = g.createRadialGradient(64, 64, 0, 64, 64, 64)
    r.addColorStop(0, 'rgba(246,250,255,0.64)'); r.addColorStop(0.35, 'rgba(233,243,255,0.28)'); r.addColorStop(1, 'rgba(219,236,255,0)')
    g.fillStyle = r; g.fillRect(0, 0, 128, 128)
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t
  })()
  const decalMat = new THREE.MeshBasicMaterial({ map: decalTex, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false })
  let decals: THREE.InstancedMesh | null = null
  const buildDecals = () => {
    const all = [...lampSpots, ...glowSpots]
    decals = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), decalMat, all.length)
    const m = new THREE.Matrix4()
    all.forEach((p, i) => decals!.setMatrixAt(i, m.compose(new THREE.Vector3(p.x, 0.04, p.z), new THREE.Quaternion(), new THREE.Vector3(10, 1, 10))))
    decals.renderOrder = 1
    decals.userData.ghost = true
    decals.raycast = () => undefined
    decals.frustumCulled = false
    scene.add(decals)
  }
  const glowSpots: { x: number; z: number; y: number }[] = []
  const addGlow = (x: number, y: number, z: number, color: number, night: number) => {
    glowSpots.push({ x, z, y })
    const light = new THREE.PointLight(color, night, 14, 2)
    light.position.set(x, y, z)
    light.userData.night = night
    scene.add(light)
    glow.push(light)
  }

  const curb = (x: number, z: number, w: number, d: number) => {
    const height = 1.3
    const wall = solid(new THREE.BoxGeometry(w, height, d), stoneDark)
    wall.position.set(x, height / 2, z)
    const lip = solid(new THREE.BoxGeometry(w, 0.06, d), trim, false)
    lip.position.set(x, height + 0.02, z)
    scene.add(wall, lip)
    obstacles.push({ kind: 'box', x, z, hx: w / 2, hz: d / 2 })
  }
  const edge = CITY_LIMIT - 1.5
  const thick = 1.15
  const span = edge * 2 + thick
  curb(0, -edge - thick / 2, span, thick)
  curb(0, edge + thick / 2, span, thick)
  curb(-edge - thick / 2, 0, thick, span)
  curb(edge + thick / 2, 0, thick, span)

  const spot = (id: string, x: number, z: number, r: number, title: string, body: string, action?: PanelId, enter?: string, house?: HouseId) => {
    hotspots.push({ id, x, z, r, title, body, action, enter, house })
  }

  // No gateway arches and no mid-road / roadside boards (Zahra MacBook: CAMPUS gate blocked the
  // carriageway; cars drove under/through it). District names live only on building facade signs.
  spot('north-arch', 0, -13.4, 2.5, 'Campus road', 'Road north to the learning hall, where courses build your CV.')
  spot('south-arch', 0, 13.4, 2.5, 'South road', 'Road south toward the houses and city streets.')
  spot('west-arch', -13.4, 0, 2.5, 'Trading road', 'Road west to the trading floor.')
  spot('east-arch', 13.4, 0, 2.5, 'Row road', 'Road east to the Meme Gallery.')

  // Buildings come from the architecture kit (architecture.ts): tiled facades, podium shopfronts, parapets with
  // edge lighting and small fascia signs, merged per material across the city. Footprints and doors are unchanged.
  const architecture = createArchitecture({ anisotropy, stone, stoneDark, leaf: foliageMaterial(), boxUV: boxProjectUV, chunkSize:options.architectureChunkSize ?? (__STUDIO_TITLE__ ? (matchMedia('(pointer: coarse)').matches ? 32 : 48) : 0) })
  // Local window occupants are distance-culled and share the existing posed Rocketbox models.
  const nearOnly: Array<{ o: THREE.Object3D; x: number; z: number; r: number; activate?: () => void }> = []
  const addBuilding = (spec: {
    x: number
    z: number
    w: number
    d: number
    h: number
    door: Door
    title: string
    subtitle: string
    windows?: boolean
    seed?: number
    style?: Style
    facade?: Facade
    mint?: boolean
    floors?: number
  }) => {
    for (const extra of architecture.build(spec)) scene.add(extra)
    if (__STUDIO_TITLE__ && spec.w >= 8 && spec.d >= 6 &&
        (spec.style === 'glass' || spec.style === 'civic' || spec.style === 'pavilion') &&
        !['The Velvet Room','McGrind'].includes(spec.title)) {
      const people = new THREE.Group()
      people.name = 'window-occupants-'+spec.title
      people.position.set(spec.x,0,spec.z)
      const cast = spec.title === 'Campus' ? STUDENTS : ATTENDEES
      const desk = /Campus|Conference|Trade|Bank|Mempool|Hospital|Builders/.test(spec.title)
      // Match the furniture positions and floor levels in architecture.fitOut.
      // Two repeated, baked poses per floor share the same instanced draw calls.
      const small=spec.w<9&&spec.d<9,podH=small?3.8:4.4
      const storeys=spec.floors??(spec.style==='glass'?(small?1:3):small?1:2)
      const levels=spec.style==='pavilion'?[.18]:[.12,...Array.from({length:storeys},(_,i)=>podH+.25+i*3.2)]
      if(!small&&(spec.style==='glass'||spec.style==='civic'))levels.push(podH+.25+storeys*3.2+.1)
      const seats=levels.flatMap((y,i)=>{
        const attic=i===levels.length-1&&!small&&(spec.style==='glass'||spec.style==='civic')
        const w=spec.w-(attic?3:0),d=spec.d-(attic?3:0)
        return [-1,1].map(side=>({x:side*w*.27,y:y+.08,z:d*.33-.70,yaw:0}))
      })
      // A standing resident close to one clear bay on each upper storey is
      // readable at the older boulevard framing. Preserve the desks and aisle.
      const windowStand=levels.slice(1).map((y,i)=>{
        const attic=i===levels.length-2&&!small&&(spec.style==='glass'||spec.style==='civic')
        const w=spec.w-(attic?3:0),d=spec.d-(attic?3:0)
        return {x:(i%2===0?1:-1)*w*.19,y:y+.08,z:d*.42,yaw:i%2===0?.8:-.8}
      })
      const populate=()=>{
      if (spec.title === 'Conference') {
        const r=SUMMIT_RECEPTION.exterior
        hallCrowd(people,[{x:r.x,y:.12,z:r.staffZ,yaw:0}],ATTENDEES.slice(0,1),{cap:1,pose:'stand'})
        // Additional visitors stay on the left so the visible check-in path is clear.
        hallCrowd(people,[{x:-3.6,y:.12,z:3.9,yaw:Math.PI/4}],ATTENDEES.slice(1,2),{cap:1,pose:'stand'})
        hallCrowd(people,seats.filter(p=>p.y>1),cast.slice(0,2),{cap:seats.length,seatY:.53})
        hallCrowd(people,windowStand,cast.slice(2,4),{cap:windowStand.length,pose:'stand'})
      } else if(desk) {
        hallCrowd(people,seats,cast.slice(0,2),{cap:seats.length,seatY:.53})
        if(spec.title==='Campus')hallCrowd(people,windowStand,cast.slice(2,4),{cap:windowStand.length,pose:'stand'})
      } else {
        const visitors=[{x:-spec.w*.36,y:.12,z:spec.d*.13,yaw:.65},{x:spec.w*.36,y:.12,z:spec.d*.13,yaw:-.65}]
        hallCrowd(people,visitors,cast.slice(0,2),{cap:2,pose:'stand'})
        const loungeSeats=levels.slice(1).map((y,i)=>{
          const attic=i===levels.length-2&&!small&&(spec.style==='glass'||spec.style==='civic')
          const w=spec.w-(attic?3:0),d=spec.d-(attic?3:0)
          return {x:w*.27,y:y+.08,z:d*.33,yaw:Math.PI}
        })
        hallCrowd(people,loungeSeats,cast.slice(0,2),{cap:loungeSeats.length,seatY:.46})
      }
      }
      people.visible=false
      scene.add(people);nearOnly.push({o:people,x:spec.x,z:spec.z,r:spec.title==='Campus'||spec.title==='Conference'?44:30,activate:populate})
    }
    obstacles.push({ kind: 'box', x: spec.x, z: spec.z, hx: spec.w / 2 + 0.15, hz: spec.d / 2 + 0.15 })
    reserved.push({ kind: 'box', x: spec.x, z: spec.z, hx: spec.w / 2 + 1.8, hz: spec.d / 2 + 1.8 })
    const stepOut = 1.45
    const doorAt: Record<Door, { x: number; z: number }> = {
      pz: { x: spec.x, z: spec.z + spec.d / 2 + stepOut },
      nz: { x: spec.x, z: spec.z - spec.d / 2 - stepOut },
      px: { x: spec.x + spec.w / 2 + stepOut, z: spec.z },
      nx: { x: spec.x - spec.w / 2 - stepOut, z: spec.z },
    }
    const at = doorAt[spec.door]
    doors.push({ x: at.x, z: at.z, own: obstacles[obstacles.length - 1] as Obstacle })
    return at
  }

  const hall = addBuilding({ x: 0, z: -48, w: 16, d: 11, h: 5.2, door: 'pz', title: 'Campus', subtitle: 'learn', seed: 3, style: 'civic', floors: 2 })
  spot('learn', hall.x, hall.z, 2.5, 'Campus', 'Take short courses. Each one you pass is added to your CV.', 'learn', 'Open the hall')
  const conference = addBuilding({ ...SUMMIT_VENUE, door: 'pz', title: 'Conference', subtitle: 'SUMMIT & EVENTS', seed: 5, style: 'civic', floors: 3 })
  spot('conference', conference.x, conference.z, 2.3, 'Conference centre', 'Stage, seats and the Web3 events schedule. Join an event for in-game cash.', 'conference', 'Go inside')
  const lounge = addBuilding({ x: -40, z: -36, w: 9, d: 7, h: 4.4, door: 'px', title: 'Members lounge', subtitle: 'rooms open by rank', seed: 53, style: 'brick', facade: 'charcoal' })
  spot('lounge', lounge.x, lounge.z, 2.4, 'Members lounge', 'Rooms and stations open as your rank grows. Friends can visit.', undefined, 'Go inside')
  // Grind Café (was the brick Campus café): a glass pavilion you can see into and walk into, with a barista,
  // customers at the tables and outside on the terrace. Its step is where the old door was.
  if (SHOW_GRANT_CAFE) {
    const cafe = grindCafe(-16, -54, !liteOn())
    scene.add(cafe.group)
    nearOnly.push({ o: cafe.people, x: -16, z: -54, r: 42 })
    obstacles.push(...cafe.obstacles)
    reserved.push({ kind: 'box', x: -16, z: -54, hx: 4 + 1.8, hz: 3.5 + 1.8 })
    spot('campus-cafe', -16, -54 + 3.5 + 1.45, 2.3, 'Grind Café', 'The glass café by McGrind: coffee, tea and meat pies, and today\'s market board in plain words. Walk in.', 'cafe', 'Café menu')
    spot('cafe-counter', -16, -54.6, 1.6, 'Grind Café counter', 'Order at the bar and read today\'s board.', 'cafe', 'Café menu')
  }
  // McGrind: the city's burger, fries, shawarma and boba restaurant (green, its own mark). Work a shift inside.
  const unifiedMcGrind = __STUDIO_TITLE__ && !SHOW_GRANT_CAFE
  const mcg = unifiedMcGrind
    ? { x: -28, z: -45.75 }
    : addBuilding({ x: -28, z: -53, w: 9, d: 7, h: 5, door: 'pz', title: 'McGrind', subtitle: 'open day and night', seed: 61, style: 'pavilion', facade: 'render' })
  if (unifiedMcGrind) {
    const kitchen = { kind: 'box' as const, x: -28, z: -51.8, hx: 4.45, hz: 4.6 }
    obstacles.push(kitchen)
    doors.push({ ...mcg, own: kitchen })
    reserved.push({ kind: 'box', x: -22.47, z: -51, hx: 11.15, hz: 6.4 })
  } else scene.add(mcgrindFront(-28, -53, 9, 7, 5))
  spot('mcgrind', mcg.x, mcg.z, 2.4, 'McGrind', 'Order food or work a shift.', undefined, 'Go inside')
  if (!SHOW_GRANT_CAFE) {
    // The Grind Café is merged into McGrind: a glass show window with a coffee hatch (the café's menu and daily board
    // are served there), and the terrace runs on across the old café plot. Set SHOW_GRANT_CAFE for the old pavilion.
    const win = mcgrindWindow(-28, unifiedMcGrind ? -50.7 : -53, 7, !liteOn())
    scene.add(win.group)
    nearOnly.push({ o: win.people, x: mcg.x + 2, z: mcg.z + 4, r: 42 })
    obstacles.push(...win.obstacles)
    reserved.push({ kind: 'box', x: -16, z: -54, hx: 4 + 1.8, hz: 3.5 + 1.8 })
    const terrace = mcgrindDining(!liteOn())
    scene.add(terrace.group)
    nearOnly.push({ o: terrace.people, x: -14, z: -50, r: 42 })
    obstacles.push(...terrace.obstacles)
    if (__STUDIO_TITLE__) spot('mcgrind-dining', -19.85, -45.6, 1.65, 'McGrind · Dine in', 'Dine in, order at the counter or work a kitchen shift.', undefined, 'Go inside')
    else spot('cafe-counter', -19.85, -47.1, 2.6, 'McGrind terrace', 'Order coffee or read today’s market board.', 'cafe', 'Menu and board')
    spot('campus-cafe', mcg.x + 2.9, unifiedMcGrind ? -45.25 : -53 + 3.5 + 1.95, 1.7, unifiedMcGrind ? 'McGrind · Order & pick up' : CAFE_NAME, 'The coffee hatch at McGrind: coffee, boba, smoothies and a bite, and today\'s market board in plain words.', 'cafe', 'Menu and board')
  }
  // McGrind's patio: parasols, tables of people eating, friends chatting by the hiring boards.
  {
    const patio = mcgrindPatio(mcg.x, mcg.z, !liteOn())
    scene.add(patio.group)
    nearOnly.push({ o: patio.people, x: mcg.x, z: mcg.z + 3, r: 42 })
    obstacles.push(...patio.obstacles)
  }
  // Grind Market: a covered market hall behind this gate. Rent a stall, stock it and sell.
  const mkt = addBuilding({ x: -29, z: -34, w: 9, d: 7, h: 4.6, door: 'pz', title: 'Grind Market', subtitle: 'stalls and traders', seed: 63, style: 'arch' })
  spot('market', mkt.x, mkt.z, 2.4, 'Grind Market', 'A covered market hall. Rent a stall, stock it, set your price and sell to the city and to other players.', undefined, 'Go inside')
  scene.add(marketFront(-29, -34, 9, 7, 4.6))
  // Grind Bank: a classical banking hall (how crypto institutions keep coins, spot crypto ETFs, a halal savings account).
  const bank = addBuilding({ x: -53, z: -41, w: 10, d: 8, h: 6, door: 'px', title: 'Grind Bank', subtitle: 'crypto · ETFs · halal savings', seed: 71, style: 'civic', facade: 'stone', ...(__STUDIO_TITLE__?{floors:2}:{}) })
  spot('bank', bank.x, bank.z, 2.4, 'Grind Bank', 'How crypto institutions keep your coins, two spot crypto ETFs to practise with, and a halal profit-sharing account.', undefined, 'Go inside')
  // The Supper Club (id 'barakah'): where friends gather to eat together.
  const barakah = addBuilding({ x: -52, z: -28, w: 10, d: 8, h: 5, door: 'px', title: 'Supper Club', subtitle: 'friends · food · good company', seed: 73, style: 'glass', facade: 'charcoal', ...(__STUDIO_TITLE__?{floors:2}:{}) })
  spot('barakah', barakah.x, barakah.z, 2.4, 'Supper Club', 'Where friends gather to eat together: dining tables of four, shared dishes and a host at the counter.', undefined, 'Go inside')
  addBuilding({ x: 12, z: -36, w: 3.2, d: 2.2, h: 2.6, door: 'pz', title: 'Lessons desk', subtitle: 'free Web3 lessons', seed: 4, style: 'kiosk' })
  scene.add(deskPoster(12, -36.62))
  spot('booth-learn', 12, -34.3, 1.9, 'Lessons desk', 'Free Web3 lessons with Zahra: short, simple and in plain words. Each one you pass goes on your CV.', undefined, 'Pick a lesson')

  const floor = addBuilding({ x: -48, z: 0, w: 12, d: 16, h: 6, door: 'px', title: 'Trade', subtitle: 'spot book', seed: 11, style: 'glass', mint: true, floors: 3 })
  spot('trade', floor.x, floor.z, 2.6, 'Trading floor', 'Buy and sell coins and tokens with in-game cash and practise sizing your trades.', 'trade', 'Open the book')
  const { exhibitsInHall: memeExhibits, host: memeHost, marketDesk, catalogSpots } = buildMemeGallery(scene, obstacles, options.playable)
  hotspots.push(...catalogSpots)
  if (memeHost) spot('meme-gallery-host', memeHost.x, memeHost.z, 1.35, 'Meme Gallery host', 'Pick an exhibit to see where the joke started, and how the token came later.', undefined, 'Browse meme history')
  spot('meme-gallery', 42.7, 0, 1.6, 'Meme Gallery', 'Walk in for internet meme history, exhibits, templates and the play-money meme market desk.', undefined, 'Browse meme history')
  spot('bounty', 45.7, 4.5, 1.5, 'Bounty board', 'Post a practice update or read the work board.', 'bounty', 'Open bounties')
  for (const item of memeExhibits) spot('meme-exhibit-' + item.id, item.x, item.z, 1.2, item.ticker + ' exhibit', item.caption, undefined, 'Read the story')
  // The legacy 'trench' action and saved learning progress remain intact.
  spot('trench', marketDesk.x, marketDesk.z, 1.55, 'Meme market desk', 'Practise trading the volatile MEME coin inside the Meme Gallery. Big swings, high risk. Play money only.', 'trench', 'Open the meme book')

  // The Boutique's street building (22, -22) was taken down on the owner's call (3 Dec: it did nothing the
  // Boutique key in the menu and the Atelier in Grind Mall don't). The Boutique itself is unchanged.
  const gym = addBuilding({ x: -22, z: -22, w: 8, d: 8, h: 4, door: 'px', title: 'Gym', subtitle: 'reps, not leverage', seed: 23, style: 'brick', facade: 'charcoal', mint: true })
  spot('gym', gym.x, gym.z, 2.4, 'Gym', 'Do a quick timing workout. One set a day keeps your streak going.', 'gym', 'Train')
  // Places of worship were removed on the owner's call (3 Dec: the city stays on Web3 and recreation). Their old
  // buildings stay in the code behind FAITH_PLACES; the Chain Atlas stands where the church stood, and the Builders
  // Hub where the masjid stood.
  // Church: gabled stone nave, tall bell tower + spire + cross on the north facade, arched stained glass,
  // double doors, steps and a forecourt. Faces north to the plaza, away from the house row.
  // The Chain Gallery (cityGallery.ts, built after the city opens) stands on the old Atlas site and holds the Atlas inside it; trees and
  // lamps keep clear of its footprint. SHOW_OLD_ATLAS brings the separate Atlas building back instead.
  if (!SHOW_OLD_ATLAS) reserved.push({ kind: 'box', x: GALLERY_CX, z: GALLERY_CZ, hx: GALLERY_W / 2 + 1.8, hz: GALLERY_D / 2 + 1.8 })
  const church = !FAITH_PLACES ? (SHOW_OLD_ATLAS ? addBuilding({ x: 24, z: 27, w: 8, d: 11, h: 7.2, door: 'nz', title: 'Chain Atlas', subtitle: 'every chain, live', seed: 29, style: 'glass', floors: 3 }) : GALLERY_DOOR_AT) : (() => {
    const cx = 24
    const cz = 27
    const W = 8
    const L = 11
    const H = 6
    const g = new THREE.Group()
    g.position.set(cx, 0, cz)
    const nave = solid(new THREE.BoxGeometry(W, H, L), stone)
    nave.position.y = H / 2
    g.add(nave)
    // Gabled roof: triangular prism along z, slate dark, with eaves.
    const roofShape = new THREE.Shape([new THREE.Vector2(-W / 2 - 0.45, 0), new THREE.Vector2(W / 2 + 0.45, 0), new THREE.Vector2(0, 3.6)])
    const roofGeo = new THREE.ExtrudeGeometry(roofShape, { depth: L + 0.6, bevelEnabled: false })
    roofGeo.translate(0, 0, -(L + 0.6) / 2)
    const roof = solid(roofGeo, new THREE.MeshStandardMaterial({ color: 0x3b3f46, roughness: 0.75, metalness: 0.1 }))
    roof.position.y = H
    g.add(roof)
    // Cornice band and buttresses.
    const cornice = solid(new THREE.BoxGeometry(W + 0.3, 0.3, L + 0.3), stoneDark)
    cornice.position.y = H - 0.15
    g.add(cornice)
    for (let i = 0; i < 4; i += 1) {
      for (const side of [-1, 1]) {
        const b = solid(new THREE.BoxGeometry(0.5, H * 0.8, 0.7), stoneDark)
        b.position.set(side * (W / 2 + 0.25), H * 0.4, -L / 2 + 1.6 + i * 2.6)
        g.add(b)
      }
    }
    // Stained glass texture (arched lancet).
    const glassTex = paint(128, 256, (c) => {
      c.fillStyle = '#1a1410'
      c.fillRect(0, 0, 128, 256)
      c.save()
      c.beginPath()
      c.moveTo(10, 256)
      c.lineTo(10, 70)
      c.quadraticCurveTo(64, -20, 118, 70)
      c.lineTo(118, 256)
      c.closePath()
      c.clip()
      // Faceted jewel panes with dark leading (large triangles, like the rest of the city).
      const cols = ['#8a2a38', '#27508f', '#d3a640', '#2f7a58', '#6a3a7c', '#c46a2a', '#3f8f9a']
      const pr = mulberry32(77)
      const pt = (i: number, j: number): [number, number] => [i * 32 + (i % 4 ? (pr() - 0.5) * 16 : 0), j * 32 + (pr() - 0.5) * 14]
      const grid: [number, number][][] = []
      for (let j = 0; j <= 8; j++) { grid.push([]); for (let i = 0; i <= 4; i++) grid[j]!.push(pt(i, j)) }
      c.lineWidth = 3
      c.strokeStyle = '#1c1612'
      for (let j = 0; j < 8; j++) for (let i = 0; i < 4; i++) {
        const q = [grid[j]![i]!, grid[j]![i + 1]!, grid[j + 1]![i + 1]!, grid[j + 1]![i]!]
        for (const tri of (i + j) % 2 ? [[q[0], q[1], q[2]], [q[0], q[2], q[3]]] : [[q[0], q[1], q[3]], [q[1], q[2], q[3]]]) {
          c.fillStyle = cols[Math.floor(pr() * cols.length)]!
          c.beginPath(); c.moveTo(tri[0]![0], tri[0]![1]); c.lineTo(tri[1]![0], tri[1]![1]); c.lineTo(tri[2]![0], tri[2]![1]); c.closePath(); c.fill(); c.stroke()
        }
      }
      c.restore()
      c.strokeStyle = '#2a2018'
      c.lineWidth = 5
      c.beginPath()
      c.moveTo(10, 256)
      c.lineTo(10, 70)
      c.quadraticCurveTo(64, -20, 118, 70)
      c.lineTo(118, 256)
      c.stroke()
    })
    const glassMat = new THREE.MeshStandardMaterial({ map: glassTex, emissive: 0xffffff, emissiveMap: glassTex, emissiveIntensity: 0.25, roughness: 0.2, transparent: true, alphaTest: 0.01 })
    for (let i = 0; i < 4; i += 1) {
      for (const side of [-1, 1]) {
        const win = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 2.6), glassMat)
        win.position.set(side * (W / 2 + 0.02), 3.1, -L / 2 + 2.9 + i * 2.6)
        win.rotation.y = side * Math.PI / 2
        win.userData.ghost = true
        g.add(win)
      }
    }
    // Bell tower on the north facade, open belfry, spire and brass cross.
    const T = 3.0
    const tower = solid(new THREE.BoxGeometry(T, 11, T), stone)
    tower.position.set(0, 5.5, -L / 2 - T / 2 + 0.3)
    g.add(tower)
    const belfryZ = -L / 2 - T / 2 + 0.3
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const post = solid(new THREE.BoxGeometry(0.5, 2.2, 0.5), stoneDark)
      post.position.set(x * (T / 2 - 0.25), 12.1, belfryZ + z * (T / 2 - 0.25))
      g.add(post)
    }
    const bell = solid(new THREE.CylinderGeometry(0.25, 0.55, 0.8, 14, 1, true), trim)
    bell.position.set(0, 12.0, belfryZ)
    const deck = solid(new THREE.BoxGeometry(T + 0.3, 0.3, T + 0.3), stoneDark)
    deck.position.set(0, 13.3, belfryZ)
    const spire = solid(new THREE.ConeGeometry(T * 0.72, 6, 8), new THREE.MeshStandardMaterial({ color: 0x3b3f46, roughness: 0.7, metalness: 0.15 }))
    spire.position.set(0, 16.45, belfryZ)
    spire.rotation.y = Math.PI / 8
    const crossV = solid(new THREE.BoxGeometry(0.16, 1.6, 0.16), trim, false)
    crossV.position.set(0, 20.2, belfryZ)
    const crossH = solid(new THREE.BoxGeometry(0.9, 0.16, 0.16), trim, false)
    crossH.position.set(0, 20.5, belfryZ)
    g.add(bell, deck, spire, crossV, crossH)
    // Rose-ish arched window over the doors and big double doors.
    const front = -L / 2 - T + 0.28
    const rose = new THREE.Mesh(new THREE.CircleGeometry(0.75, 20), glassMat)
    rose.position.set(0, 6.6, front)
    rose.rotation.y = Math.PI
    rose.userData.ghost = true
    const arch = solid(new THREE.BoxGeometry(2.4, 3.6, 0.3), stoneDark, false)
    arch.position.set(0, 1.8, front - 0.05)
    const doorMat = new THREE.MeshStandardMaterial({ color: 0x4a2f1f, roughness: 0.7 })
    for (const side of [-1, 1]) {
      const leaf = solid(new THREE.BoxGeometry(0.95, 3.0, 0.12), doorMat, false)
      leaf.position.set(side * 0.5, 1.5, front - 0.22)
      const ring = solid(new THREE.TorusGeometry(0.08, 0.02, 6, 12), trim, false)
      ring.position.set(side * 0.18, 1.4, front - 0.3)
      g.add(leaf, ring)
    }
    g.add(rose, arch)
    // Steps and forecourt with two benches' worth of paving.
    for (let i = 0; i < 3; i += 1) {
      const step = solid(new THREE.BoxGeometry(4.2 - i * 0.5, 0.16, 0.5), stone, false)
      step.position.set(0, 0.08 + i * 0.16, front - 1.6 + i * 0.45)
      step.userData.ghost = true
      g.add(step)
    }
    const court = solid(new THREE.BoxGeometry(7, 0.04, 3), stoneDark, false)
    court.position.set(0, 0.02, front - 3.3)
    court.userData.ghost = true
    g.add(court)
    scene.add(g)
    obstacles.push({ kind: 'box', x: cx, z: cz, hx: W / 2 + 0.55, hz: L / 2 })
    obstacles.push({ kind: 'box', x: cx, z: cz + belfryZ, hx: T / 2 + 0.05, hz: T / 2 + 0.05 })
    reserved.push({ kind: 'box', x: cx, z: cz - 3, hx: W / 2 + 1.8, hz: L / 2 + 5 })
    const at = { x: cx, z: cz + front - 2.0 }
    doors.push({ x: at.x, z: at.z, own: obstacles[obstacles.length - 2] as Obstacle })
    return at
  })()
  if (FAITH_PLACES) spot('church', church.x, church.z, 2.4, 'Church', 'A quiet place to sit and rest.', 'church', 'Step in')
  else if (SHOW_OLD_ATLAS) spot('chains', church.x, church.z, 2.4, 'Chain Atlas', 'Every big blockchain in one place: what it is, how fast it runs, what people build and earn there, and its blocks arriving live.', undefined, 'Open the atlas')
  else spot('chains', church.x, church.z, 2.6, 'Chain Gallery', 'A glass hall with a block for every blockchain, and the Chain Atlas inside it. Tap a block to read about that chain, or open the whole atlas from the stand in the middle.', undefined, 'Open the atlas')
  for (const home of HOUSES) {
    if(home.id==='adaeze')continue // Notes study activity moved to Campus, no standalone building.
    const door = addBuilding({
      x: home.x,
      z: home.z,
      w: home.w,
      d: home.d,
      h: home.h,
      door: home.door,
      title: home.title,
      subtitle: home.subtitle,
      seed: home.seed,
      style: 'house',
    })
    spot(home.id, door.x, door.z, 2.2, home.spotTitle, home.id==='yours'&&options.homeUnit?options.homeUnit.label+'. '+home.body:home.body, 'house', home.enter, home.id)
    if (home.id === 'yours') {
      // Landmark so the player can find home from the plaza: brass roof marker + street signpost.
      const marker = solid(new THREE.OctahedronGeometry(0.6, 0), trim, false)
      marker.position.set(home.x, home.h + 1.6, home.z)
      marker.name = 'home-marker'
      scene.add(marker)
      const post = solid(new THREE.CylinderGeometry(0.06, 0.06, 2.4, 6), stoneDark)
      post.position.set(door.x - 1.4, 1.2, door.z + 1.6)
      const plate = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.4), new THREE.MeshStandardMaterial({ map: paint(256, 80, (g) => {
        g.fillStyle = '#14110e'; g.fillRect(0, 0, 256, 80)
        g.strokeStyle = '#c9a25e'; g.lineWidth = 4; g.strokeRect(4, 4, 248, 72)
        g.fillStyle = '#f2ece0'; g.font = '600 38px -apple-system, BlinkMacSystemFont, "Inter Variable", Inter, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'
        if(options.homeUnit){
          g.font='700 30px Inter,sans-serif';g.fillText('UNIT '+options.homeUnit.number,128,28,230)
          g.font='500 18px Inter,sans-serif';g.fillText('@'+options.homeUnit.owner,128,58,230)
        }else g.fillText('YOUR HOUSE', 128, 42)
      }), roughness: 0.6 }))
      plate.position.set(door.x - 1.4, 2.2, door.z + 1.6)
      plate.rotation.y = -Math.PI / 2
      scene.add(post, plate)
    }
  }
  // z was -16: its footprint overlapped the Boutique shell (22,-22) by ~2.3m x / 0.8m z. Moved clear.
  const net = addBuilding({ x: 28, z: -13, w: 8, d: 6, h: 3.4, door: 'pz', title: 'Terminal café', subtitle: 'gossip and posts', seed: 37, style: 'glass' })
  spot('net', net.x, net.z, 2.3, 'Internet café', `Read today's market headlines, same as the board at ${SHOW_GRANT_CAFE ? 'the campus café' : 'McGrind'}.`, 'cafe', 'Read the room')
  const desk = addBuilding({ x: -28, z: 16, w: 4.4, d: 2.6, h: 2.6, door: 'px', title: 'Carbon desk', subtitle: __STUDIO_TITLE__ ? 'seasons · climate' : 'practice pledge', seed: 41, style: 'kiosk', mint: true })
  if (__STUDIO_TITLE__) scene.add(carbonDeskExhibit(-25.8, 16))
  spot('climate', desk.x, desk.z, 2.3, 'Carbon desk', __STUDIO_TITLE__ ? 'Explore seasons, weather and ways to care for the city.' : 'Back a climate project with in-game cash and log your pledge.', 'climate', 'The desk')
  // Glass pavilion facing the plaza, just clear of the roundabout; the dealership platform sits beside it.
  const gadgets = addBuilding({ ...GADGETS, h: 3.1, door: 'nz', title: 'Gadgets', subtitle: 'phones · laptops · drones', seed: 47, style: 'pavilion' })
  spot('gadgets', gadgets.x, gadgets.z, 2.2, 'Gadgets', 'Phones, laptops, accessories and drones for in-game cash.', 'gadgets', 'Open the case')
  const dealerAt = { x: -27, z: 10.4 }
  spot('dealer', dealerAt.x + 2.2, dealerAt.z - 3.1, 2.2, 'Auto dealership', 'Cars, jets and air taxis for in-game cash.', 'dealer', 'Browse')
  reserved.push({ kind: 'box', x: dealerAt.x, z: dealerAt.z, hx: 3.4, hz: 3.4 })
  // Around home (places.ts): the hospital on the west side, the casino front by Mempool (for show: closed for
  // good, it explains gambling vs trading), and a corner store, pharmacy, bakery and laundromat on your street.
  const hospital = addBuilding({ x: -53, z: 24, w: 11, d: 10, h: 5.6, door: 'px', title: 'Hospital', subtitle: 'clinic · pharmacy · ward', seed: 61, style: 'civic', floors: 2 })
  spot('hospital', hospital.x, hospital.z, 2.4, 'Grind District Hospital', 'Check-ups, a quiet ward and physio. Look after the body that does the grinding.', 'hospital', 'Go in')
  const casino = addBuilding({ x: 19, z: 55, w: 10, d: 8, h: 5, door: 'nz', title: 'The Velvet Room', subtitle: 'casino · closed for good', seed: 67, style: 'glass', facade: 'charcoal' })
  spot('casino', casino.x, casino.z, 2.4, 'The Velvet Room', 'A casino front, closed for good. Nothing inside takes a bet: read how gambling and trading differ.', 'casino', 'Read the door')
  const grocer = addBuilding({ x: 55, z: 49.8, w: 6, d: 4.6, h: 3.4, door: 'nx', title: 'Corner store', subtitle: 'snacks · groceries', seed: 71, style: 'brick' })
  spot('grocer', grocer.x, grocer.z, 2.1, 'Corner store', 'Snacks, drinks and groceries a few steps from home.', 'grocer', 'Shop')
  const pharmacy = addBuilding({ x: 55, z: 54.8, w: 6, d: 4.6, h: 3.4, door: 'nx', title: 'Pharmacy', subtitle: 'everyday care', seed: 73, style: 'arch' })
  spot('pharmacy', pharmacy.x, pharmacy.z, 2.1, 'Pharmacy', 'Vitamins and toiletries on your street.', 'pharmacy', 'Shop')
  const bakery = addBuilding({ x: 31, z: 56, w: 5, d: 6, h: 3.3, door: 'nz', title: 'Bakery', subtitle: 'bread · tea', seed: 79, style: 'brick', facade: 'charcoal' })
  spot('bakery', bakery.x, bakery.z, 2.1, 'Bakery', 'Fresh bread, tea and cake for the neighbours.', 'bakery', 'Go in')
  const laundry = addBuilding({ x: 37.5, z: 56, w: 5, d: 6, h: 3.3, door: 'px', title: 'Laundromat', subtitle: 'wash · fold', seed: 83, style: 'kiosk' })
  spot('laundromat', laundry.x, laundry.z, 2.1, 'Laundromat', 'Wash, dry and fold while you get on with your day.', 'laundromat', 'Drop off')
  // The Stockholders' Club (stockClub.ts), beside the Members' lounge: opens for players who hold a tokenized stock
  // on Base, proved with one signature and re-checked on every visit.
  const club = addBuilding({ x: -37, z: -26, w: 9, d: 7, h: 4.4, door: 'px', title: "Stockholders' Club", subtitle: 'members · Base', seed: 89, style: 'arch', facade: 'stone' })
  spot('club', club.x, club.z, 2.3, "Stockholders' Club", 'A members\' club for people who hold tokenized stocks on Base. Prove a holding to join; research sessions inside.', 'club', 'Go in')
  // The west row, between the trading floor and the hospital: the Wellness house (salon, counselling, skin clinic),
  // the Market hall where players run a business (town.ts), the Etiquette House (society.ts) and the Collectors'
  // Gallery (cards.ts). On the south edge: the sweet shop and the Raceway clubhouse (race.ts).
  const wellness = addBuilding({ x: -54, z: 13.5, w: 6, d: 5, h: 3.8, door: 'nz', title: 'Wellness house', subtitle: 'salon · counselling · skin', seed: 97, style: 'arch', facade: 'render' })
  spot('wellness', wellness.x, wellness.z, 2.1, 'Wellness house', 'A salon, a counselling room and a skin clinic under one roof.', 'wellness', 'Go in')
  const market = addBuilding({ x: -46.5, z: 13.5, w: 6.4, d: 5, h: 4, door: 'nz', title: 'Market hall', subtitle: 'run your own business', seed: 101, style: 'brick' })
  spot('market', market.x, market.z, 2.1, 'Market hall', 'Own a business: buy a licence, stock it and set your price. Residents pay from their own wallets.', 'market', 'Go in')
  const etiquette = addBuilding({ x: -39, z: 13.5, w: 6, d: 5, h: 4, door: 'nz', title: 'Etiquette House', subtitle: 'manners · presence · mindset', seed: 103, style: 'civic' })
  spot('society', etiquette.x, etiquette.z, 2.1, 'Etiquette House', 'Short classes in manners, presence and a steady mind.', 'society', 'Take a class')
  const gallery = addBuilding({ x: -39, z: 21, w: 6, d: 5, h: 3.8, door: 'px', title: "Collectors' Gallery", subtitle: 'district cards', seed: 107, style: 'glass', facade: 'charcoal' })
  spot('cards', gallery.x, gallery.z, 2.1, "Collectors' Gallery", 'Your album of District Cards, earned around the city. Nothing random.', 'cards', 'See the album')
  const sweets = addBuilding({ x: -28, z: 56.6, w: 6, d: 4.6, h: 3.4, door: 'nz', title: 'Sweet Tooth', subtitle: 'confectionery', seed: 109, style: 'kiosk' })
  spot('sweets', sweets.x, sweets.z, 2.1, 'Sweet Tooth confectionery', 'Chin chin, chocolates and cake by the slice.', 'sweets', 'Go in')
  const raceway = addBuilding({ x: -12, z: 56.6, w: 6, d: 4.6, h: 3.6, door: 'nz', title: 'Raceway', subtitle: 'time trials', seed: 113, style: 'pavilion' })
  spot('race', raceway.x, raceway.z, 2.1, 'Raceway', 'A five-lap time trial against the clock. No bets, no prize money.', 'race', 'Race')
  architecture.flush(scene)
  buildShowroom(scene, { obstacles, pavilion: GADGETS, dealer: dealerAt })

  // Grand Masjid (grandMosque.ts): golden dome, tiled hall, arcaded courtyard, two minarets by the street gate.
  // Built before the walkways so its gate gets a paved path to the road and other paths keep off it.
  let grandMasjid: ReturnType<typeof buildGrandMosque> | null = null
  if (FAITH_PLACES) {
    grandMasjid = buildGrandMosque(anisotropy)
    scene.add(grandMasjid.group)
    obstacles.push(...grandMasjid.obstacles)
    reserved.push({ kind: 'box', x: (MASJID.x0 + MASJID.x1) / 2, z: (MASJID.z0 + MASJID.z1) / 2, hx: (MASJID.x1 - MASJID.x0) / 2 + 0.8, hz: (MASJID.z1 - MASJID.z0) / 2 + 0.8 })
    doors.push({ x: MASJID.gate.x, z: MASJID.gate.z, own: grandMasjid!.obstacles[0]! })
    spot('prayer', MASJID.door.x, MASJID.door.z, 1.6, 'Masjid', 'The Grand Masjid. Go inside to the prayer hall; today’s prayer times are on the card.', 'prayer', 'Go inside')
  } else if (SHOW_BUILDERS_HUB_BUILDING) {
    // The Builders Hub: who's who in Web3 (OGs, builders, bug hunters, shitposters...), the slang, and the quiz that
    // matches your Web2 skills to a Web3 role.
    const hub = addBuilding({ x: (MASJID.x0 + MASJID.x1) / 2, z: 30, w: 11, d: 12, h: 6.4, door: 'px', title: 'Builders Hub', subtitle: 'roles · slang · your path', seed: 31, style: 'pavilion', facade: 'render', floors: 2 })
    spot('builders', hub.x, hub.z, 2.4, 'Builders Hub', 'Who is who in Web3, the slang everyone uses, and a two-minute quiz that matches your Web2 skills to a Web3 role.', undefined, 'Go in')
  }

  // Walkways: every door gets a paved path to the nearest road or to a path laid before it.
  // Paths are routed around building footprints and the basin, and trees keep off them.
  {
    const blockers: Rect[] = obstacles
      .filter((o): o is Extract<Obstacle, { kind: 'box' }> => o.kind === 'box')
      .map((o) => ({ x: o.x, z: o.z, hx: o.hx, hz: o.hz }))
    blockers.push({ x: -40, z: 40, hx: 6.6, hz: 6.6 })
    type Line = { horizontal: boolean; at: number; from: number; to: number }
    const lines: Line[] = [
      { horizontal: true, at: 0, from: -ROAD_END, to: ROAD_END },
      { horizontal: false, at: 0, from: -ROAD_END, to: ROAD_END },
      ...SIDE_LINES,
    ]
    const clear = (rect: Rect, own: Obstacle) =>
      blockers.every((b) => (own.kind === 'box' && b.x === own.x && b.z === own.z) || !overlaps(rect, b))
    const ordered = [...doors].sort((a, b) => Math.hypot(a.x, a.z) - Math.hypot(b.x, b.z))
    for (const door of ordered) {
      let best: Rect[] | null = null
      let bestLen = Infinity
      const consider = (legs: Rect[], length: number) => {
        if (length < bestLen && legs.every((leg) => clear(leg, door.own))) {
          best = legs
          bestLen = length
        }
      }
      for (const line of lines) {
        if (line.horizontal) {
          // Straight north/south onto the line.
          if (door.x >= line.from && door.x <= line.to) consider([legRect(door.x, door.z, door.x, line.at, WALK_HALF)], Math.abs(door.z - line.at))
          // Across, then north/south onto it.
          const tx = THREE.MathUtils.clamp(door.x, line.from, line.to)
          consider(
            [legRect(door.x, door.z, tx, door.z, WALK_HALF), legRect(tx, door.z, tx, line.at, WALK_HALF)],
            Math.abs(door.x - tx) + Math.abs(door.z - line.at),
          )
        } else {
          if (door.z >= line.from && door.z <= line.to) consider([legRect(door.x, door.z, line.at, door.z, WALK_HALF)], Math.abs(door.x - line.at))
          const tz = THREE.MathUtils.clamp(door.z, line.from, line.to)
          consider(
            [legRect(door.x, door.z, door.x, tz, WALK_HALF), legRect(door.x, tz, line.at, tz, WALK_HALF)],
            Math.abs(door.z - tz) + Math.abs(door.x - line.at),
          )
        }
      }
      const chosen = best as Rect[] | null
      if (!chosen) continue
      for (const leg of chosen) {
        paths.push(leg)
        const horizontal = leg.hx > leg.hz
        lines.push(horizontal
          ? { horizontal: true, at: leg.z, from: leg.x - leg.hx + WALK_HALF, to: leg.x + leg.hx - WALK_HALF }
          : { horizontal: false, at: leg.x, from: leg.z - leg.hz + WALK_HALF, to: leg.z + leg.hz - WALK_HALF })
      }
    }

    const canvas = groundMap.image as HTMLCanvasElement
    const g = canvas.getContext('2d')
    if (g) {
      const scale = canvas.width / SPAN
      const mid = canvas.width / 2
      const fillRect = (r: Rect) => g.fillRect(mid + (r.x - r.hx) * scale, mid + (r.z - r.hz) * scale, r.hx * 2 * scale, r.hz * 2 * scale)
      const roads: Rect[] = [
        { x: 0, z: 0, hx: TURN_C, hz: ROAD_HALF },
        { x: 0, z: 0, hx: ROAD_HALF, hz: TURN_C },
        ...SIDE_RECTS,
      ]
      // Sidewalks first, then the asphalt over them, then walkways. The arms' pavements stop where the turning
      // circle flares out; past that the forecourt pavers meet the kerb.
      g.fillStyle = '#a7a199'
      for (const road of [{ x: 0, z: 0, hx: FLARE, hz: ROAD_HALF }, { x: 0, z: 0, hx: ROAD_HALF, hz: FLARE }, ...SIDE_RECTS]) fillRect({ ...road, hx: road.hx + (road.hx > road.hz ? 0 : 1.3), hz: road.hz + (road.hz > road.hx ? 0 : 1.3) })
      g.fillStyle = '#8f887c'
      for (const path of paths) fillRect({ ...path, hx: path.hx + 0.14, hz: path.hz + 0.14 })
      g.fillStyle = '#b9b2a6'
      for (const path of paths) {
        if (__STUDIO_TITLE__) {
          paintStudioWalk(g, mid + (path.x-path.hx)*scale, mid + (path.z-path.hz)*scale, path.hx*2*scale, path.hz*2*scale, scale)
        } else fillRect(path)
      }
      g.fillStyle = ASPHALT
      for (const road of roads) fillRect(road)
      // Rounded inside corners on the side road so the asphalt matches the driven curve.
      for (const [cx, cz] of [[30, 0], [30, 12], [44, 12]] as const) {
        g.beginPath()
        g.arc(mid + cx * scale, mid + cz * scale, (ROAD_HALF + 1.2) * scale, 0, Math.PI * 2)
        g.fill()
      }
      // Each arm ends in a turning circle, well short of its hall.
      for (const [cx, cz] of [[TURN_C, 0], [-TURN_C, 0], [0, TURN_C], [0, -TURN_C]] as const) {
        g.beginPath(); g.arc(mid + cx * scale, mid + cz * scale, TURN_R * scale, 0, Math.PI * 2); g.fill()
      }
      g.strokeStyle = 'rgba(230, 236, 232, 0.5)'
      g.lineWidth = 3
      g.setLineDash([18, 16])
      g.beginPath()
      g.moveTo(mid - (TURN_C - 2) * scale, mid)
      g.lineTo(mid - (RING_OUT + 1) * scale, mid)
      g.moveTo(mid + (RING_OUT + 1) * scale, mid)
      g.lineTo(mid + (TURN_C - 2) * scale, mid)
      g.moveTo(mid, mid - (TURN_C - 2) * scale)
      g.lineTo(mid, mid - (RING_OUT + 1) * scale)
      g.moveTo(mid, mid + (RING_OUT + 1) * scale)
      g.lineTo(mid, mid + (TURN_C - 2) * scale)
      for (const l of SIDE_LINES) {
        if (l.horizontal) { g.moveTo(mid + (l.from + 3) * scale, mid + l.at * scale); g.lineTo(mid + (l.to - 3) * scale, mid + l.at * scale) }
        else { g.moveTo(mid + l.at * scale, mid + (l.from + 3) * scale); g.lineTo(mid + l.at * scale, mid + (l.to - 3) * scale) }
      }
      g.stroke()
      g.setLineDash([])
      // Roundabout: a paver footway ring, the asphalt ring with flared mouths where the arms join, and a
      // dashed lane edge. The plaza paving sits on top so everything meets it cleanly.
      g.fillStyle = '#a7a199'
      g.beginPath(); g.arc(mid, mid, (RING_OUT + 1.6) * scale, 0, Math.PI * 2); g.fill()
      g.fillStyle = ASPHALT
      g.beginPath(); g.arc(mid, mid, RING_OUT * scale, 0, Math.PI * 2); g.fill()
      // Recut each arm through the footway so the driveway is asphalt where it meets the ring,
      // not a leftover band of paving. All four mouths share this join.
      fillRect({ x: 0, z: 0, hx: RING_OUT + 1.8, hz: ROAD_HALF })
      fillRect({ x: 0, z: 0, hx: ROAD_HALF, hz: RING_OUT + 1.8 })
      // Curved corners where each arm joins: asphalt from the road edge round to the ring, bounded by the kerb's
      // curve (MOUTH_R), so nothing spills past the kerbs. Points are (along the arm, to the side) in arm space.
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) for (const sgn of [-1, 1]) {
        const at = (along: number, side: number) => [mid + (dx * along - dz * side * sgn) * scale, mid + (dz * along + dx * side * sgn) * scale] as const
        const cs = ROAD_HALF + MOUTH_R, k = RING_OUT / (RING_OUT + MOUTH_R)
        g.beginPath(); g.moveTo(...at(MOUTH, ROAD_HALF))
        g.lineTo(...at(RING_OUT - 1, ROAD_HALF)); g.lineTo(...at((RING_OUT - 1) * k * 0.98, cs * k * 1.02)); g.lineTo(...at(MOUTH * k, cs * k))
        // Back along the kerb curve to the road edge: from the ring's tangent point round the corner's centre.
        const a0 = Math.atan2(cs * k - cs, MOUTH * k - MOUTH), a1 = Math.atan2(ROAD_HALF - cs, 0)
        for (let i = 1; i <= 12; i++) { const a = a0 + (a1 - a0) * (i / 12); g.lineTo(...at(MOUTH + Math.cos(a) * MOUTH_R, cs + Math.sin(a) * MOUTH_R)) }
        g.closePath(); g.fill()
      }
      // Arm centre dashes sit on the recut mouths (the footway ring had covered the earlier stroke).
      g.strokeStyle = 'rgba(230, 236, 232, 0.5)'
      g.lineWidth = 3
      g.setLineDash([18, 16])
      g.beginPath()
      g.moveTo(mid - (TURN_C - 2) * scale, mid)
      g.lineTo(mid - (RING_OUT + 1) * scale, mid)
      g.moveTo(mid + (RING_OUT + 1) * scale, mid)
      g.lineTo(mid + (TURN_C - 2) * scale, mid)
      g.moveTo(mid, mid - (TURN_C - 2) * scale)
      g.lineTo(mid, mid - (RING_OUT + 1) * scale)
      g.moveTo(mid, mid + (RING_OUT + 1) * scale)
      g.lineTo(mid, mid + (TURN_C - 2) * scale)
      g.stroke()
      g.setLineDash([])
      g.strokeStyle = 'rgba(230, 236, 232, 0.45)'
      g.lineWidth = 2
      g.setLineDash([10, 12])
      g.beginPath(); g.arc(mid, mid, (RING_IN + 0.35) * scale, 0, Math.PI * 2); g.stroke()
      g.setLineDash([])
      // The plaza paving sits on top so the roads meet it cleanly.
      // Plaza: pale faceted stone, a darker band at the kerb and one fine brass inlay ring round the stand.
      g.save()
      g.beginPath(); g.arc(mid, mid, RING_IN * scale, 0, Math.PI * 2); g.clip()
      if (__STUDIO_TITLE__) paintStudioPavers(g, mid - RING_IN * scale, mid - RING_IN * scale, RING_IN * 2 * scale, RING_IN * 2 * scale, 1.85 * scale)
      else paintFacets(g, canvas.width, canvas.width, 61, 30, 0.075, [221, 214, 202])
      g.restore()
      g.strokeStyle = 'rgba(128,118,102,0.55)'
      g.lineWidth = 0.9 * scale
      g.beginPath(); g.arc(mid, mid, (RING_IN - 0.5) * scale, 0, Math.PI * 2); g.stroke()
      g.strokeStyle = 'rgba(190, 154, 92, 0.85)'
      g.lineWidth = 3
      g.beginPath(); g.arc(mid, mid, 4.2 * scale, 0, Math.PI * 2); g.stroke()
      g.beginPath(); g.arc(mid, mid, 9.5 * scale, 0, Math.PI * 2); g.stroke()
      if (__STUDIO_TITLE__) paintStudioCampusArrival(g,mid,scale)
      groundMap.needsUpdate = true
    }
  }


  const screenOf = (key: 'unit' | 'meme', x: number, z: number, rotationY: number) => {
    const canvas = document.createElement('canvas')
    canvas.width = 256
    canvas.height = 128
    const context = canvas.getContext('2d')
    if (!context) throw new Error('Could not paint a book screen.')
    const texture = finalize(new THREE.CanvasTexture(canvas))
    const plane = new THREE.Mesh(
      new THREE.PlaneGeometry(3.2, 1.6),
      new THREE.MeshBasicMaterial({ map: texture, toneMapped: false }),
    )
    plane.position.set(x, 3.1, z)
    plane.rotation.y = rotationY
    plane.userData.ghost = true
    scene.add(plane)
    return { canvas, context, texture, key }
  }
  const screens = [
    screenOf('unit', -41.7, 3.2, Math.PI / 2),
    screenOf('meme', 47.7, 6.9, Math.PI),
  ]

  // Plaza drinks stand: counter, awning, back bar, stools and a small still drink on the counter (drinkStand.ts).
  const drinkStand = createDrinkStand(scene, anisotropy)
  addGlow(0, 2.2, 0.6, 0xf5faff, 4)
  obstacles.push({ kind: 'circle', x: 0, z: 0, r: 2.7 })
  reserved.push({ kind: 'circle', x: 0, z: 0, r: 3.4 })
  spot('ring', 0, 0, 4.4, 'Grind Ring', 'The plaza drinks stand. Coffee, juice, tea and a place to meet.')

  // Studio hides the old street sign; the Profile still shows rank progression.
  if (ladderMat) {
    const totem = new THREE.Group()
    totem.position.set(-9, 0, -8)
    totem.rotation.y = Math.atan2(9, 8)
    const plinth = solid(new THREE.BoxGeometry(1.05, 0.28, 0.7), stoneDark)
    plinth.position.y = 0.14
    const pole = solid(new THREE.BoxGeometry(0.16, 1.7, 0.12), stone)
    pole.position.set(0, 1.15, -0.08)
    const board = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 1.9), ladderMat)
    board.position.set(0, 1.22, 0.02)
    board.userData.ghost = true
    totem.add(plinth, pole, board)
    scene.add(totem)
    obstacles.push({ kind: 'circle', x: -9, z: -8, r: 0.7 })
    spot('ladder', -9, -8, 2.3, 'The ladder', 'The rank ladder: shrimp to whale. Climb it by learning and coming back daily.')
  }

  const plazaBench = __STUDIO_TITLE__ ? studioBench(1.35, .48, .51, !liteOn()) : undefined
  const plazaBenchFrame = __STUDIO_TITLE__ ? new THREE.MeshStandardMaterial({ color: 0x274438, metalness: .58, roughness: .5 }) : undefined
  const addBench = (x: number, z: number) => {
    const group = new THREE.Group()
    group.position.set(x, 0, z)
    group.rotation.y = Math.atan2(-x, -z)
    if (plazaBench && plazaBenchFrame) {
      group.add(solid(plazaBench.timber, wood), solid(plazaBench.frame, plazaBenchFrame))
    } else {
      const seat = solid(new THREE.BoxGeometry(1.35, 0.1, 0.48), wood)
      seat.position.y = 0.46
      const back = solid(new THREE.BoxGeometry(1.35, 0.42, 0.08), wood)
      back.position.set(0, 0.72, -0.2)
      const legL = solid(new THREE.BoxGeometry(0.08, 0.46, 0.38), stoneDark)
      legL.position.set(-0.52, 0.23, 0)
      const legR = solid(new THREE.BoxGeometry(0.08, 0.46, 0.38), stoneDark)
      legR.position.set(0.52, 0.23, 0)
      group.add(seat, back, legL, legR)
    }
    scene.add(group)
    for (const d of [-0.51, 0, 0.51]) obstacles.push({
      kind: 'circle', x: x + d * Math.cos(group.rotation.y), z: z - d * Math.sin(group.rotation.y), r: 0.36,
    })
  }
  for (const angle of [Math.PI / 4, (3 * Math.PI) / 4, (5 * Math.PI) / 4, (7 * Math.PI) / 4]) {
    addBench(Math.cos(angle) * 6.6, Math.sin(angle) * 6.6)
  }

  const treeSpots: Array<[number, number, number]> = [
    [10.2, 7.4, 1],
    [-10.6, 6.6, 0.9],
    [9.2, -8.8, 1.05],
    [-12.2, -7.4, 0.95],
    [7.4, 12.2, 0.85],
    [-7.2, -12.4, 1],
    [12.4, -6.2, 0.9],
    [-12.6, 5.2, 1],
  ]
  const clearOf = (x: number, z: number) => {
    if (Math.abs(x) < 5 || Math.abs(z) < 5) return false
    if (Math.hypot(x, z) < RING_OUT + 2.4) return false // plaza + roundabout
    if (Math.hypot(x + 40, z - 40) < 11) return false
    if (ESTATE_ZONES.some((r) => Math.abs(x - r.x) < r.hx + 1 && Math.abs(z - r.z) < r.hz + 1)) return false
    if (Math.abs(x) > 56 || Math.abs(z) > 56) return false
    if (Math.abs(x) < ROAD_HALF + 2 || Math.abs(z) < ROAD_HALF + 2) return false
    if (SIDE_RECTS.some((r) => Math.abs(x - r.x) < r.hx + 2 && Math.abs(z - r.z) < r.hz + 2)) return false
    if (paths.some((path) => overlaps(path, { x, z, hx: 0.7, hz: 0.7 }))) return false
    return reserved.every((box) => {
      if (box.kind !== 'box') return true
      return Math.abs(x - box.x) > box.hx || Math.abs(z - box.z) > box.hz
    })
  }
  // Establish a legible palm allée before the random groves; stay clear of doorways, pavement and traffic.
  const plannedPalms = new Set<typeof treeSpots[number]>()
  if (__STUDIO_TITLE__) {
    for (const z of [-21, -27, -33, -39]) for (const dir of [-1, 1]) {
      const x = dir * 7.1
      if (clearOf(x, z)) {
        const p: [number, number, number] = [x, z, 1.10 + ((z + 39) % 9) * .018]
        treeSpots.push(p); plannedPalms.add(p)
      }
    }
  }
  const rand = mulberry32(19)
  for (let i = 0; i < 220 && treeSpots.length < 64; i += 1) {
    const x = (rand() - 0.5) * 100
    const z = (rand() - 0.5) * 100
    if (!clearOf(x, z) || (plannedPalms.size && [...plannedPalms].some(([px,pz]) => Math.hypot(x - px, z - pz) < 2.75))) continue
    treeSpots.push([x, z, 0.8 + rand() * 0.45])
  }
  for (let i = 0; i < 10; i += 1) {
    const angle = (i / 10) * Math.PI * 2
    const x = -40 + Math.cos(angle) * 9
    const z = 40 + Math.sin(angle) * 9
    if (clearOf(x, z)) treeSpots.push([x, z, 0.85 + (i % 3) * 0.1])
  }

  // Real trees (trees.ts): bark trunks with boughs and crowns of photographed leaves, two instanced meshes.
  // Keep the gallery doors and the approach to the dining terrace clear.
  for (let i = treeSpots.length - 1; i >= 0; i--) {
    const [x, z] = treeSpots[i]!
    const dining = Math.abs(x + 16) < 10 && Math.abs(z + 51.65) < 7.3
    const approach = Math.abs(x + 19.85) < 4 && Math.abs(z + 40) < 6
    if (!SHOW_GRANT_CAFE && (dining || approach)) { treeSpots.splice(i, 1); continue }
    if (__STUDIO_TITLE__ && Math.abs(x - MEME_GALLERY_FOOT.x) < MEME_GALLERY_FOOT.hx + 2.4
      && Math.abs(z - MEME_GALLERY_FOOT.z) < MEME_GALLERY_FOOT.hz + 2.4) { treeSpots.splice(i, 1); continue }
    if (Math.abs(x - GALLERY_CX) < 4 && Math.abs(z - (GALLERY_DOOR_AT.z - 4)) < 4) treeSpots.splice(i, 1)
  }
  const avenue = __STUDIO_TITLE__ ? new Set([...plannedPalms, ...treeSpots.filter(p => !plannedPalms.has(p) && p[1] < -7 && p[1] > -42 && Math.abs(p[0]) < 22)
    .sort((a,b) => Math.abs(a[0]) - Math.abs(b[0])).slice(0,5)]) : new Set<typeof treeSpots[number]>()
  const avenuePalms = __STUDIO_TITLE__ ? studioPalms(scene, [...avenue]) : undefined
  let palmWindEnabled = true
  const mobilePalmShadows = __STUDIO_TITLE__ && matchMedia('(pointer: coarse)').matches ? studioPalmShadows(scene,[...avenue]) : undefined
  const trees = createTrees(scene, treeSpots.filter(p => !avenue.has(p)), { light: window.matchMedia('(pointer: coarse)').matches, anisotropy })
  for (const [x, z, base] of treeSpots) obstacles.push({ kind: 'circle', x, z, r: 0.2 * base * 1.9 })

  const beds: StudioBed[] = []
  if (__STUDIO_TITLE__) {
    // Frame the plaza from the real guest spawn, then run a palm allée up to Campus.
    // No fixtures sit in the central sightline or gate. Only accepted geometry gets a collider.
    const candidates: StudioBed[] = [
      { x:-2.15,z:5.35,hx:.60,hz:.70 }, { x:2.15,z:5.35,hx:.60,hz:.70 },
      { x:-7.95,z:-4.1,hx:.97,hz:1.74 }, { x:7.95,z:-4.1,hx:.97,hz:1.74 },
      ...treeSpots.filter(p => plannedPalms.has(p)).map(([x,z])=>({x,z,hx:1.05,hz:1.53,palm:true})),
    ]
    for (const b of candidates) {
      // Staggered lamp posts stay exactly where they were, well inside the planter's road-side clearance.
      if (!studioBedFits(b,paths,[...obstacles,...reserved],hotspots)) continue
      beds.push(b)
      obstacles.push({kind:'box',x:b.x,z:b.z,hx:b.hx,hz:b.hz})
    }
    addStudioLandscaping(scene,beds)
  }

  // Baked contact shading: a soft dark halo on the ground round every building and under every tree. Phones
  // run without shadow maps, so this is what seats the city on its ground there; with real shadows it reads
  // as ambient occlusion. Painted once into the ground map (no per-frame cost).
  {
    const canvas = groundMap.image as HTMLCanvasElement
    const g = canvas.getContext('2d')
    if (g) {
      const scale = canvas.width / SPAN, mid = canvas.width / 2
      const FAR = canvas.width * 2 // the shape itself is drawn off-canvas; only its blurred shadow lands
      g.save()
      g.shadowOffsetX = FAR
      g.fillStyle = '#000'
      g.shadowColor = 'rgba(28, 22, 14, 0.42)'
      g.shadowBlur = 1.5 * scale
      for (const f of FOOTPRINTS) g.fillRect(mid + (f.x - f.w / 2 - 0.25) * scale - FAR, mid + (f.z - f.d / 2 - 0.25) * scale, (f.w + 0.5) * scale, (f.d + 0.5) * scale)
      if (__STUDIO_TITLE__) {
        // A tighter contact band grounds the masonry even without real-time shadows.
        g.shadowBlur = .24 * scale
        g.shadowColor = 'rgba(42, 33, 22, .38)'
        for (const f of FOOTPRINTS) g.fillRect(mid + (f.x-f.w/2-.12)*scale-FAR,mid+(f.z-f.d/2-.12)*scale,(f.w+.24)*scale,(f.d+.24)*scale)
      }
      g.shadowColor = 'rgba(24, 30, 16, 0.34)'
      for (const [x, z, base] of treeSpots) {
        g.shadowBlur = base * 1.3 * scale
        g.beginPath(); g.arc(mid + x * scale - FAR, mid + z * scale, base * 1.25 * scale, 0, Math.PI * 2); g.fill()
      }
      g.shadowColor = 'rgba(32, 30, 19, 0.57)'
      g.shadowBlur = .34 * scale
      for (const b of beds) {
        g.beginPath()
        g.roundRect(mid + (b.x-b.hx)*scale - FAR, mid + (b.z-b.hz)*scale, b.hx*2*scale, b.hz*2*scale, .23*scale)
        g.fill()
      }
      g.shadowColor = 'rgba(20, 16, 10, 0.5)'
      g.shadowBlur = 0.9 * scale
      g.beginPath(); g.arc(mid - FAR, mid, 2.75 * scale, 0, Math.PI * 2); g.fill() // drinks stand
      g.restore()
      groundMap.needsUpdate = true
    }
  }

  // Street lamps: a slim bronze post on a collared base, a swan-neck arm reaching over the kerb and a frosted
  // lantern under a flat cap. All posts merge into one mesh and all lanterns into another (two draw calls).
  const lampMetal = new THREE.MeshStandardMaterial({ color: 0x2f2a25, roughness: 0.45, metalness: 0.7 })
  const lampParts: THREE.BufferGeometry[] = [], lampGlow: THREE.BufferGeometry[] = []
  const addLamp = (x: number, z: number, aim?: readonly [number,number]) => {
    // The arm reaches toward the road the lamp stands beside.
    const [ax, az] = aim ?? (Math.abs(z) < 6 ? [0, -Math.sign(z)] : Math.abs(x) < 6 ? [-Math.sign(x), 0] : Math.abs(x - 44) < 6 ? [Math.sign(44 - x), 0] : [0, Math.sign(12 - z)])
    const yaw = Math.atan2(ax, az)
    const H = 3.25, R = 0.42
    const place = (g: THREE.BufferGeometry) => g.rotateY(yaw).translate(x, 0, z)
    lampParts.push(
      place(new THREE.CylinderGeometry(0.075, 0.11, 0.36, 8).translate(0, 0.18, 0)),
      place(new THREE.CylinderGeometry(0.09, 0.09, 0.05, 8).translate(0, 0.38, 0)),
      place(new THREE.CylinderGeometry(0.038, 0.05, H - 0.4, 8).translate(0, 0.4 + (H - 0.4) / 2, 0)),
      // Swan neck: a quarter ring from the post top out over the kerb.
      place(new THREE.TorusGeometry(R, 0.028, 6, 10, Math.PI / 2).rotateY(-Math.PI / 2).translate(0, H, R)),
      place(new THREE.CylinderGeometry(0.012, 0.012, 0.12, 6).translate(0, H + R - 0.08, R)),
      place(new THREE.CylinderGeometry(0.17, 0.2, 0.05, 10).translate(0, H + R - 0.16, R)),
      place(new THREE.CylinderGeometry(0.06, 0.06, 0.03, 10).translate(0, H + R - 0.5, R)),
    )
    lampGlow.push(place(new THREE.CylinderGeometry(0.13, 0.1, 0.3, 10).translate(0, H + R - 0.335, R)))
    lampSpots.push({ x: x + ax * R, z: z + az * R, y: H + R - 0.4 })
    obstacles.push({ kind: 'circle', x, z, r: 0.22 })
  }
  for (const [x, z] of [
    [-14, 4.8],
    [-28, 4.8],
    [-38, 4.8],
    [14, -4.8],
    [28, -4.8],
    [38, -4.8],
    [4.8, -14],
    [4.8, -28],
    [4.8, -38],
    [-4.8, 14],
    [-4.8, 28],
    [-4.8, 38],
    [48, 22], [48, 34], [48, 46], [48, 62], [40, 76], [35.6, 16.4],
    // Opposite kerb of each arterial road, staggered so every stretch of road has a pool of light at night.
    [-23.5, -4.8], [-33, -4.8], [-44, -4.8], [23.5, 4.8], [33, 4.8], [44, 4.8],
    [-4.8, -23.5], [-4.8, -33], [-4.8, -44], [4.8, 23.5], [4.8, 33], [4.8, 44],
  ] as const) addLamp(x, z)
  // Only new posts in clear verges; keep carriageways, paths, doors and existing objects open.
  // The additional fixtures still share the original two merged meshes and fixed light pool.
  for (const lamp of extraStreetlamps()) {
    if (!streetlampClear(lamp, [...obstacles, ...reserved], paths, lampSpots)) continue
    addLamp(lamp.x, lamp.z, lamp.aim)
  }
  {
    const strip = (list: THREE.BufferGeometry[]) => mergeGeometries(list.map((g) => { const n = g.index ? g.toNonIndexed() : g; n.deleteAttribute('uv'); return n }))!
    const posts = new THREE.Mesh(strip(lampParts), lampMetal)
    posts.name = 'city-streetlamp-posts'
    posts.castShadow = true
    posts.receiveShadow = true
    const lanterns = new THREE.Mesh(strip(lampGlow), lampMat)
    lanterns.name = 'city-streetlamp-white-lanterns'
    scene.add(posts, lanterns)
  }
  // Four fixed white junction lights as before; remaining fixtures share the pooled lights and decals.
  for (const [x, z] of [[-23.5, -4.8], [23.5, 4.8], [-4.8, -23.5], [4.8, 23.5]] as const) addGlow(x, 3.2, z, 0xf5faff, 7)

  const basinWater = new THREE.Mesh(new THREE.CircleGeometry(6.2, 32), waterMat)
  basinWater.rotation.x = -Math.PI / 2
  basinWater.position.set(-40, 0.14, 40)
  const basinRim = solid(new THREE.TorusGeometry(6.35, 0.28, 6, 40), stone)
  basinRim.rotation.x = -Math.PI / 2
  basinRim.position.set(-40, 0.14, 40)
  scene.add(basinWater, basinRim)
  obstacles.push({ kind: 'circle', x: -40, z: 40, r: 6 })
  spot('water', -34, 34, 2.4, 'The basin', 'A park pond. The carbon desk is just to the north.')
  addGlow(-40, 1.2, 40, 0xbfe6ff, 6)
  addGlow(hall.x, 2.2, hall.z, 0xf5faff, 10)
  addGlow(floor.x, 2.2, floor.z, 0xf5faff, 10)
  addGlow(48, 2.2, 0, 0xf5faff, 10)
  // Use the existing point-light pool for real ceiling sources in the open terrace
  // and entrances; no new permanent lights or changes to separately loaded rooms.
  if (__STUDIO_TITLE__) {
    glowSpots.push(
      {x:-29,z:-48.3,y:3.45},{x:-22,z:-48.3,y:3.45},{x:-15.5,z:-48.3,y:3.45},
      {x:conference.x,z:conference.z,y:3.6},{x:GALLERY_DOOR_AT.x,z:GALLERY_DOOR_AT.z,y:3.2},
    )
  }

  const moon = new THREE.Mesh(new THREE.SphereGeometry(2.2, 20, 14), new THREE.MeshBasicMaterial({ color: 0xd7efe4, toneMapped: false }))
  moon.position.set(-28, 32, -24)
  moon.userData.ghost = true
  moon.userData.legacyCelestial = true
  scene.add(moon)
  const starPositions = new Float32Array(80 * 3)
  const starRand = mulberry32(8)
  for (let i = 0; i < 80; i += 1) {
    const angle = starRand() * Math.PI * 2
    const radius = 40 + starRand() * 40
    starPositions[i * 3] = Math.cos(angle) * radius
    starPositions[i * 3 + 1] = 14 + starRand() * 28
    starPositions[i * 3 + 2] = Math.sin(angle) * radius
  }
  const stars = new THREE.Points(
    new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(starPositions, 3)),
    new THREE.PointsMaterial({ color: 0xe7fff4, size: 0.16, toneMapped: false, sizeAttenuation: true }),
  )
  stars.userData.ghost = true
  stars.userData.legacyCelestial = true
  scene.add(stars)

  const drawScreen = (screen: (typeof screens)[number], values: number[]) => {
    const prev=previousScreenValues.get(screen.texture)
    if(prev && prev.length===values.length && values.every((v,i)=>v===prev[i]))return
    previousScreenValues.set(screen.texture,values.slice())
    const g = screen.context
    g.fillStyle = '#0c1411'
    g.fillRect(0, 0, 256, 128)
    g.fillStyle = '#7fae8e'
    g.font = '600 18px -apple-system, BlinkMacSystemFont, "Inter Variable", Inter, sans-serif'
    g.fillText(screen.key === 'unit' ? 'DISTRICT COIN' : 'MEME TOKEN', 12, 22)
    if (values.length < 2) {
      screen.texture.needsUpdate = true
      return
    }
    const min = Math.min(...values)
    const max = Math.max(...values)
    const span = Math.max(0.0001, max - min)
    const last = values[values.length - 1] ?? min
    const first = values[0] ?? min
    g.strokeStyle = last >= first ? '#7fae8e' : '#c4776c'
    g.lineWidth = 3
    g.beginPath()
    values.forEach((value, index) => {
      const x = 12 + (index / (values.length - 1)) * 232
      const y = 112 - ((value - min) / span) * 78
      if (index === 0) g.moveTo(x, y)
      else g.lineTo(x, y)
    })
    g.stroke()
    screen.texture.needsUpdate = true
  }

  let nextScreen = 0
  let trimPulse = 1.12
  const setLook = (look: { time: TimeOfDay; season: Season }) => {
    const night = look.time === 'night'
    const dusk = look.time === 'dusk'
    const bear = look.season === 'bear'
    seasonBear = bear
    background.setHex(night ? 0x0a1018 : dusk ? 0x3a2218 : 0xb8cfc8)
    fog.color.copy(background)
    fog.density = night ? 0.0066 : dusk ? 0.0056 : 0.0038 // depth haze, kept light so the city reads crisp
    sun.color.setHex(bear ? 0xc9d7ff : dusk ? 0xff9a5c : 0xffe6c4)
    sun.intensity = (night ? 0.55 : dusk ? 0.95 : 1.25) * (bear ? 0.82 : 1)
    hemi.intensity = night ? 0.3 : dusk ? 0.48 : 0.72
    hemi.color.setHex(night ? 0xa8c0e8 : dusk ? 0xffc9a0 : 0xfff0e0)
    hemi.groundColor.setHex(night ? LOOK.lookBounceNight : LOOK.lookBounceDay)
    fill.intensity = night ? 0.16 : dusk ? 0.22 : 0.26
    lampMat.emissiveIntensity = night ? 2.2 : dusk ? 0.9 : 0.04
    trimPulse = night ? 0.95 : dusk ? 0.62 : 0.28
    trim.emissiveIntensity = trimPulse
    waterMat.emissiveIntensity = night ? 0.4 : 0.08
    architecture.setNight(night ? 1 : dusk ? 0.35 : 0)
    drinkStand.setNight(night ? 1 : dusk ? 0.35 : 0)
    grandMasjid?.setNight(night ? 1 : dusk ? 0.35 : 0)
    for (const light of glow) light.intensity = night ? Number(light.userData.night) : dusk ? Number(light.userData.night) * 0.35 : 0
    moon.visible = night || dusk
    stars.visible = night
  }

  let seasonBear = false
  const nightSky = new THREE.Color(0x0a1430)
  const nightLow = new THREE.Color(0x141c2e)
  const duskSky = new THREE.Color(0x4a3568)
  const duskLow = new THREE.Color(0xe8955a)
  const daySky = new THREE.Color(0x4a9df0)
  const dayLow = new THREE.Color(__STUDIO_TITLE__ ? 0xc1cddd : 0xbcd4ea) // a clear blue horizon: the old near-white one read as haze
  const tmpA = new THREE.Color()
  const tmpB = new THREE.Color()
  const sunDay = new THREE.Color(__STUDIO_TITLE__ ? 0xffe3b8 : 0xffd29c)
  const sunDusk = new THREE.Color(0xff9a5c)
  const moonLight = new THREE.Color(0x93a6d8)
  const warmSkyFill = new THREE.Color(0xfff3dc)
  const coastalGroundFill = new THREE.Color(0x6b8ba4)
  const setDaylight = (phase: number) => {
    const angle = (phase - 0.25) * Math.PI * 2
    const elev = Math.sin(angle)
    const day = THREE.MathUtils.smoothstep(elev, -0.12, 0.3)
    const dusk = Math.exp(-((elev / 0.16) ** 2))
    const night = 1 - day
    tmpA.copy(nightSky).lerp(daySky, day).lerp(duskSky, dusk * 0.6)
    tmpB.copy(nightLow).lerp(dayLow, day).lerp(duskLow, dusk * 0.75)
    skyTop.copy(tmpA)
    skyLow.copy(tmpB)
    background.copy(tmpB)
    // Once the sun is down the haze dims and cools with the light, so the city reads against the glowing
    // horizon instead of sinking into a flat orange wash.
    const afterglow = elev >= 0 ? 1 : THREE.MathUtils.smoothstep(elev, -0.12, 0)
    fog.color.copy(tmpB).lerp(nightLow, (1 - afterglow) * 0.6)
    // Clear air: the city is sharp to the edge by day; only the far horizon fades a little (it hides where the
    // world ends). A touch more at dusk and night for depth.
    fog.density = 0.003 - day * (__STUDIO_TITLE__ ? 0.00265 : 0.0024) + dusk * 0.0004
    // Day: softer sun (Zahra: too bright). Night: lamps. Dusk: warm amber.
    const up = Math.max(0.18, Math.abs(elev))
    const side = Math.cos(angle) * (elev >= 0 ? 1 : -1)
    const golden = elev >= 0 ? THREE.MathUtils.smoothstep(elev, .015, .08) * (1 - THREE.MathUtils.smoothstep(elev,.2,.43)) : 0
    sunOffset.set(side * (20 + golden * 16) + (__STUDIO_TITLE__ && elev >= 0 ? -12 * day : 0), 8 + up * (__STUDIO_TITLE__ ? 9 : 18) - golden * 4.5, 10)
    mobilePalmShadows?.update(sunOffset,day)
    sun.color.copy(elev >= 0 ? sunDay : moonLight).lerp(sunDusk, Math.max(dusk * 0.85, golden * .45))
    if (seasonBear) sun.color.lerp(moonLight, 0.25)
    // Warmer key with less flat fill: deeper shadows by day, a low orange sun at dusk, cool moonlight at night.
    // The sun fades out over its last few degrees (and the moon takes over below), rather than the light
    // dropping to a sixth in one frame at sunset.
    const setting = THREE.MathUtils.smoothstep(elev, 0, 0.06)
    sun.intensity = (elev >= 0 ? 0.1 + (0.15 + day * 1.5 + dusk * 0.12) * setting : 0.1) * (seasonBear ? 0.88 : 1)
    sun.castShadow = day > 0.2
    hemi.intensity = 0.30 + day * (__STUDIO_TITLE__ ? 0.42 : 0.60) // sky fill by day (less flat fill = real contrast); enough at night that the street never goes black
    hemi.color.copy(moonLight).lerp(__STUDIO_TITLE__ ? warmSkyFill : sunDay, day).lerp(sunDusk, dusk * 0.5)
    hemi.groundColor.setHex(LOOK.bounceNight).lerp(__STUDIO_TITLE__ ? coastalGroundFill : tmpA.setHex(LOOK.bounceDay), day)
    fill.intensity = 0.045 + day * 0.225
    sun.shadow.intensity = 1 - day * 0.45 // soft daytime shadows, full at night
    lampMat.emissiveIntensity = 0.06 + night * 2.25
    trimPulse = 0.12 + night * 0.18
    trim.emissiveIntensity = trimPulse
    waterMat.emissiveIntensity = 0.04 + night * 0.07
    groundMat.roughness = 0.97 - night * 0.3
    groundMat.metalness = 0.02 + night * 0.04
    architecture.setNight(night)
    drinkStand.setNight(night)
    for (const light of glow) light.intensity = Number(light.userData.night) * 1.4 * Math.max(0, night - 0.1) // neutral-white street-light pools
    poolNight = night
    // Zero-intensity point lights still increase the per-pixel shader light count.
    // During full Studio daylight, omit only lamps whose original contribution is
    // exactly zero; they return at the same twilight thresholds as before.
    if (__STUDIO_TITLE__) {
      pool.forEach((l,i) => { l.visible = i < poolVisibleCount && (stableHighLights || night >= .15) })
      for (const l of glow) l.visible = glowEnabled && (stableHighLights || night > .10)
    }
    decalMat.opacity = Math.min(1, 1.05 * Math.max(0, night - 0.15))
    if (!decals && lampSpots.length) buildDecals()
    if (__STUDIO_TITLE__ && decals) (decals as THREE.InstancedMesh).visible = decalMat.opacity > 0
    moon.visible = night > 0.25
    moon.position.set(-Math.cos(angle) * 40, Math.max(12, -elev * 40), -24)
    stars.visible = night > 0.6
  }

  if (reduceMotion) {
    ripples.forEach((ripple, index) => {
      ripple.mesh.scale.setScalar(0.7 + index * 0.45)
      const material = ripple.mesh.material as THREE.MeshBasicMaterial
      material.opacity = 0.2
    })
  }

  return {
    lampSpots: lampSpots.map((l) => ({ x: l.x, z: l.z })),
    treeSpots: treeSpots.map(([x, z]) => ({ x, z })),
    obstacles,
    hotspots,
    sun,
    groundMat,
    hemi,
    setLook,
    setDaylight,
    lanes: { roadHalf: ROAD_HALF, walk: ROAD_HALF + 0.7, inner: LANE_INNER, outer: LANE_OUTER },
    setQuality(graphics: Graphics, lite = false) {
      // Constant per tier: changing visibility changes the shader light count (one recompile).
      // Lite (low-end phones): one lamp light, since every light is paid for in every lit pixel.
      palmWindEnabled = !lite && graphics !== 'low'
      if (!palmWindEnabled) avenuePalms?.sway(0,false)
      const budget = lightBudget(graphics)
      poolVisibleCount = lite ? 1 : budget.pool
      glowEnabled = budget.glow
      stableHighLights=graphics==='high'&&!lite
      pool.forEach((l, i) => { l.visible = i < poolVisibleCount && (!__STUDIO_TITLE__ || stableHighLights || poolNight >= .15) })
      for (const light of glow) light.visible = glowEnabled && (!__STUDIO_TITLE__ || stableHighLights || poolNight > .10)
    },
    setRank(label: string) {
      if (!ladderMap || !ladderMat) return
      ladderMap.dispose()
      ladderMap = paintLadder(label)
      ladderMat.map = ladderMap
    },
    tick(time, focus) {
      if (__STUDIO_TITLE__ && !reduceMotion) for (const n of nearOnly) {
        if (n.o.visible && n.o.userData.serveTick && (n.x-focus.x)**2+(n.z-focus.z)**2<16**2) n.o.userData.serveTick(time)
      }
      poolAcc += 1 / 60
      const now=performance.now()
      const studioRefresh=__STUDIO_TITLE__&&(now-poolLastUpdate>=250||(focus.x-poolLastX)**2+(focus.z-poolLastZ)**2>=9)
      if (studioRefresh || (!__STUDIO_TITLE__ && poolAcc > 0.25)) {
        poolAcc = 0;poolLastUpdate=now;poolLastX=focus.x;poolLastZ=focus.z
        for (const n of nearOnly) { const v = (n.x - focus.x) ** 2 + (n.z - focus.z) ** 2 < n.r * n.r; if(v && n.activate){const activate=n.activate;n.activate=undefined;activate()} if (n.o.visible !== v) n.o.visible = v }
        // Daylight point lights have zero contribution. Do not allocate and sort lamp
        // distances in broad daylight; keep all proximity updates intact.
        if (__STUDIO_TITLE__ && poolNight < 0.15) {
          for (const l of pool) if(l.intensity!==0) l.intensity=0
        } else {
          const near = [...lampSpots, ...glowSpots].map((p) => ({ p, d: (p.x - focus.x) ** 2 + (p.z - focus.z) ** 2 })).sort((a, b) => a.d - b.d)
          pool.forEach((l, i) => {
            const n = near[i]
            if (!n || poolNight < 0.15) { l.intensity = 0; return }
            l.position.set(n.p.x, n.p.y, n.p.z)
            l.intensity = 12 * poolNight
          })
        }
      }
      sun.position.set(focus.x + sunOffset.x, sunOffset.y, focus.z + sunOffset.z)
      sky.position.set(focus.x, 0, focus.z)
      sun.target.position.set(focus.x, 0, focus.z)
      sun.target.updateMatrixWorld()
      if (!reduceMotion) {
        trim.emissiveIntensity = trimPulse + Math.sin(time * 1.7) * 0.08
        for (const ripple of ripples) {
          const t = (time * 0.16 + ripple.offset) % 1
          const scale = 0.35 + t * 2.1
          ripple.mesh.scale.set(scale, scale, 1)
          const material = ripple.mesh.material as THREE.MeshBasicMaterial
          material.opacity = (1 - t) * 0.45
        }
        // A light wind in the tree crowns.
        if (!liteOn() && (!__STUDIO_TITLE__ || !coarseWorld || now-lastTreeSway>=66)) {
          trees.sway(time);avenuePalms?.sway(time,palmWindEnabled);lastTreeSway=now
        }
      }
      if (time < nextScreen) return
      nextScreen = time + 0.5
      const series = getSeries()
      for (const screen of screens) drawScreen(screen, screen.key === 'unit' ? series.unit : series.meme)
    },
  }
}

/** The poster on the back wall of a campus desk: what the desk is for, in big type (one plane, one draw). */
function deskPoster(x: number, z: number): THREE.Mesh {
  const c = document.createElement('canvas'); c.width = 768; c.height = 448
  const g = c.getContext('2d')!
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4
  const F = '"Inter Variable", Inter, system-ui, sans-serif'
  const paint = (face?: HTMLImageElement) => {
    const grd = g.createLinearGradient(0, 0, 0, 448)
    grd.addColorStop(0, '#1a1430'); grd.addColorStop(1, '#0d0a1a')
    g.fillStyle = grd; g.fillRect(0, 0, 768, 448)
    g.strokeStyle = '#e2bd72'; g.lineWidth = 8; g.strokeRect(14, 14, 740, 420)
    g.textAlign = 'left'
    if (face) { g.save(); g.beginPath(); g.arc(130, 200, 92, 0, Math.PI * 2); g.clip(); g.drawImage(face, 38, 108, 184, 184); g.restore() }
    else { g.fillStyle = '#2b2346'; g.beginPath(); g.arc(130, 200, 92, 0, Math.PI * 2); g.fill() }
    g.strokeStyle = '#e2bd72'; g.lineWidth = 8; g.beginPath(); g.arc(130, 200, 92, 0, Math.PI * 2); g.stroke()
    g.fillStyle = '#ffffff'; g.font = `900 62px ${F}`; g.fillText('FREE LESSONS', 260, 130)
    g.fillStyle = '#f3dc9f'; g.font = `800 40px ${F}`; g.fillText('Start here with', 260, 200); g.fillText('Zahra.', 260, 248)
    g.fillStyle = '#d6d0e6'; g.font = `600 30px ${F}`; g.fillText('One minute each, for your CV.', 260, 310)
    g.fillStyle = '#e2bd72'; g.font = `800 30px ${F}`; g.textAlign = 'center'
    g.fillText('Step up and pick a lesson · free', 384, 392)
    tex.needsUpdate = true
  }
  paint()
  { const img = new Image(); img.onload = () => paint(img); img.src = mentorIcon }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 1.46), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }))
  m.position.set(x, 1.35, z)
  m.userData.ghost = true
  return m
}
