import { detailedCastFile, prepareDetailedCast, paintDetailedCast, detailedFaceAnimator, compactCastNormal } from './studioHumanRig.ts'
import { gazeTarget, easeGaze } from './studioGaze.ts'
// Real rigged, animated people: figures from the Microsoft Rocketbox Avatar Library (MIT; see CREDITS.md),
// packed by tools/pack-rocketbox.mjs. Each person is ONE skinned mesh with ONE texture atlas (one draw call on
// phones) on a 23-bone rig, and everyone shares the motion-capture clips for their sex (idle, walk, jog, run,
// talk) by bone name. Outfit colours still apply: a baked region mask (skin / hair / top / bottom / shoes)
// shifts each region of the texture to the look's colour while keeping the fabric folds and the face.
import { studioSpeechMotion } from './studioSpeechMotion.ts'
import * as THREE from 'three'
import { footLead, studioStride } from './studioMotion.ts'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js'
import type { ShrimpAvatar } from './shrimp.ts'
import { dressPixels, hasMakeup, hexLin, shrink, type Colours, type Makeup } from './skinPaint.ts'
import { bares, bareTriangles, beadMeshes, measureBody, wearBeads, type Couture } from './couture.ts'

export const MEN = ['man1', 'man2', 'man3', 'man4'] as const
export const WOMEN = ['woman1', 'woman2', 'woman3', 'woman4'] as const
/** `kurta` (kufi and long shirt) and `abaya` (abaya with the head covered) are worn by choice, not picked at random. */
export type HumanModel = (typeof MEN)[number] | (typeof WOMEN)[number] | 'kurta' | 'abaya' | 'zahra-mentor-official'
  // Boutique looks: complete outfits worn by choice.
  | 'look_skirtsuit' | 'look_pencil' | 'look_gown' | 'look_party' | 'look_tux' | 'look_navy' | 'look_thobe'
/** Figures whose head is covered: no earrings or necklace are drawn over the cloth. */
const COVERED: ReadonlySet<string> = new Set(['abaya', 'woman2', 'zahra-mentor-official', 'look_thobe'])
export type Look = {
  skin?: number; hair?: number; top?: number; bottom?: number; shoes?: number
  /** Kept for callers: sleeves are part of each figure's own clothes now. */
  sleeves?: boolean
  /** Abaya: the covered figure is used, in the top colour. */
  robe?: boolean
  /** Kaftan: the long-shirt figure is used, in the top colour. */
  kaftan?: boolean
  gown?: boolean
  /** A boutique look: wear this figure whatever the body's usual one is. */
  figure?: HumanModel
  /** Makeup kit (boutique): painted onto the face in the texture. */
  makeup?: Makeup
  /** The player's own figure: the texture is drawn at twice the size with the face sharpened. */
  sharp?: boolean
  studioSleeves?: boolean // ivory cloth on the actual arm UVs of the free Studio hoodie
  /** A beaded couture look (couture.ts): real beads on the figure, and for the bralette sets a bare midriff. */
  couture?: Couture
}
export type { Makeup } from './skinPaint.ts'
export type Metal = 'gold' | 'rose' | 'steel' | 'onyx' | 'platinum'
export type Extras = {
  hood?: boolean; officialHood?: boolean; studioHood?: boolean
  shadesColor?: number; capColor?: number
  chain?: boolean; shades?: boolean; cap?: boolean; pearls?: boolean
  /** `true` is the steel watch (older saves). */
  watch?: boolean | Metal
  earrings?: 'hoops' | 'studs' | 'drops'
  necklace?: 'chain' | 'pearls' | 'pendant'
  ring?: 'band' | 'solitaire' | 'signet'
  /** Metal of the ring and necklace (default gold) and the stone (default diamond). */
  metal?: Metal; stone?: 'diamond' | 'emerald'
  /** Worn gadgets: the camera glasses, the mixed-reality visor and earbuds. */
  lens?: boolean; visor?: boolean; buds?: boolean
}

type Region = 'skin' | 'hair' | 'top' | 'bottom' | 'shoes'
const REGIONS: Region[] = ['skin', 'hair', 'top', 'bottom', 'shoes']
type Motion = { clips: THREE.AnimationClip[]; hip: number; speed: Record<string, number> }
type Template = {
  name: HumanModel; scene: THREE.Group; material: THREE.MeshStandardMaterial; clips: THREE.AnimationClip[]; speed: Record<string, number>
  motionSex: keyof typeof footLead; height: number; regions: Partial<Record<Region, [number, number, number]>>; eye: [number, number, number, number] | null; crown: number
  rich?: boolean
  pixels?: Promise<{ base: ImageData; mask: ImageData } | null>
  fit?: Fit | null
}
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
const cache = new Map<HumanModel, Promise<Template>>()
const motions = new Map<string, Promise<Motion>>()
const GOLD = new THREE.MeshStandardMaterial({ color: 0xd9b26a, metalness: 0.9, roughness: 0.3 })
const PEARL = new THREE.MeshStandardMaterial({ color: 0xf4efe6, roughness: 0.35 })
const STEEL = new THREE.MeshStandardMaterial({ color: 0xc9ccd1, metalness: 0.85, roughness: 0.3 })
const SHADE = new THREE.MeshStandardMaterial({ color: 0x2a1a10, roughness: 0.2 })
// Mouths: the figures have no jaw bone, so a small dark mouth sits on the lips and opens with speech. One shared
// shape and material; each is hidden while its person is quiet (no draw call then).
const MOUTH_GEO = new THREE.CircleGeometry(0.0105, 14)
const MOUTH_MAT = new THREE.MeshBasicMaterial({ color: 0x2c0f0b })
// Zahra already has warm, textured lips. Do not cover them with the generic dark oval.
const MENTOR_MOUTH_MAT = new THREE.MeshBasicMaterial({ color: 0x784136 })
/** How far open a talking mouth is at time `t` (seconds): syllables inside phrases, so it reads as speech. */
export const mouthOpen = (t: number): number => Math.max(0, Math.sin(t * 13.5)) * (0.55 + 0.45 * Math.max(0, Math.sin(t * 2.3 + 1)))
/** Put a (hidden) mouth on a person's lips; it rides the head bone, so it turns and nods with the head whatever
 *  the pose. Returns the mouth (scale its y to open it), or null if the figure has no head. */
export function fitMouth(person: THREE.Object3D, t: { scene: THREE.Object3D; eye?: [number, number, number, number] | null; fit?: unknown; clips?: unknown; name?: HumanModel }): THREE.Mesh | null {
  const head = person.getObjectByName(B.head), rest = t.scene.getObjectByName(B.head)
  if (!head || !rest) return null
  t.scene.updateMatrixWorld(true)
  const eye = t.eye ?? [0, 0.095, 0.12, 0.062]
  const hp = rest.getWorldPosition(new THREE.Vector3())
  const at = measure(t as Template)?.lips?.clone() ?? new THREE.Vector3(hp.x + eye[0], hp.y + eye[1] - 0.063, hp.z + eye[2] + 0.004)
  if(t.name==='zahra-mentor-official'){
    // The official mesh has an authored lip seam at the centre of its face UV island.
    // Measure that surface vertex rather than guessing below the eyes (the old oval hit the lower lip).
    const face=t.scene.getObjectByName('Person') as THREE.SkinnedMesh|undefined
    const uv=face?.geometry.getAttribute('uv'),p=new THREE.Vector3()
    if(face&&uv){let nearest=Infinity;for(let i=0;i<uv.count;i++){
      const d=(uv.getX(i)-767.9/1024)**2+(uv.getY(i)-207.3/640)**2
      if(d<nearest){nearest=d;face.getVertexPosition(i,p).applyMatrix4(face.matrixWorld);at.copy(p)}
    }at.z+=.0012}
  }
  // The lips and a front-facing turn, written in the head bone's own (rest) frame.
  const inv = new THREE.Matrix4().copy(rest.matrixWorld).invert()
  const holder = new THREE.Group()
  const q = rest.getWorldQuaternion(new THREE.Quaternion()), sc = rest.getWorldScale(new THREE.Vector3())
  holder.position.copy(at.applyMatrix4(inv))
  holder.quaternion.copy(q.invert())
  holder.scale.set(1 / (sc.x || 1), 1 / (sc.y || 1), 1 / (sc.z || 1))
  const mouth = new THREE.Mesh(MOUTH_GEO, t.name === 'zahra-mentor-official' ? MENTOR_MOUTH_MAT : MOUTH_MAT)
  mouth.scale.set(t.name === 'zahra-mentor-official' ? .72 : 1.5, 0.12, 1)
  mouth.visible = false
  mouth.castShadow = false
  mouth.userData.ghost = holder.userData.ghost = true
  mouth.raycast = () => undefined
  holder.add(mouth)
  head.add(holder)
  return mouth
}
const CAP = new THREE.MeshStandardMaterial({ color: 0x2b2f36, roughness: 0.9 })
const ROSE = new THREE.MeshStandardMaterial({ color: 0xd9a08a, metalness: 0.9, roughness: 0.28 })
const GEM = new THREE.MeshStandardMaterial({ color: 0xf4fbff, metalness: 0.15, roughness: 0.04, envMapIntensity: 2.4 })
const DIAL = new THREE.MeshStandardMaterial({ color: 0x14171c, roughness: 0.25, metalness: 0.4 })
const ONYX = new THREE.MeshStandardMaterial({ color: 0x232327, metalness: 0.7, roughness: 0.3 })
const PLATINUM = new THREE.MeshStandardMaterial({ color: 0xe4e6ea, metalness: 0.95, roughness: 0.18 })
const EMERALD = new THREE.MeshStandardMaterial({ color: 0x1f9e6a, metalness: 0.1, roughness: 0.06, envMapIntensity: 2.2 })
const FRAME = new THREE.MeshStandardMaterial({ color: 0x15171a, roughness: 0.35, metalness: 0.3 })
const BUD = new THREE.MeshStandardMaterial({ color: 0xf4f4f2, roughness: 0.3 })
const METAL: Record<Metal, THREE.Material> = { gold: GOLD, rose: ROSE, steel: STEEL, onyx: ONYX, platinum: PLATINUM }
const B = { root: 'Bip01', hips: 'Bip01_Pelvis', neck: 'Bip01_Neck', head: 'Bip01_Head' }
const tmpFoot = new THREE.Vector3()
/** Most a stride is lifted or lowered to keep the feet on the ground, in metres. */
const PLANT_MAX = 0.08
// Everything under /models/ is cached by browsers for a year as immutable (vercel.json), so a file here must
// NEVER change in place: a phone that has the old bytes keeps them. Change a figure -> bump this folder (r2, r3).
// (The first figures reused the old blocky people's file names, and returning phones drew those old files.)
export const FIGURES = '/models/figures/r2/'

function motion(sex: string): Promise<Motion> {
  let p = motions.get(sex)
  if (!p) {
    p = loader.loadAsync(`${FIGURES}motion-${sex}.glb`).then((gltf) => {
      const info = (gltf.scene.userData ?? {}) as Record<string, unknown>
      const speed: Record<string, number> = {}
      for (const c of gltf.animations) speed[c.name] = Number((info[c.name] as { speed?: number } | undefined)?.speed) || 0
      return { clips: gltf.animations, hip: Number(info.hip) || 0.9, speed }
    })
    motions.set(sex, p)
  }
  return p
}

function loadLegacy(name: HumanModel): Promise<Template> {
  let p = cache.get(name)
  if (!p) {
    // Keep the original, cap-free, skinned figure. Its motion library is
    // shared with the city; a portrait atlas is not a replacement for a rig.
    p = loader.loadAsync(`${FIGURES}${name}.glb`).then(async (gltf) => {
      const scene = gltf.scene
      const info = (scene.userData ?? {}) as { sex?: string; height?: number; hip?: number; regions?: Template['regions']; eye?: Template['eye']; crown?: number }
      let mesh: THREE.SkinnedMesh | null = null
      scene.traverse((o) => { if ((o as THREE.SkinnedMesh).isSkinnedMesh && !mesh) mesh = o as THREE.SkinnedMesh })
      // Only a figure packed by tools/pack-rocketbox.mjs is accepted: its size and rig are known. Anything else
      // (a stale or foreign file) is refused rather than drawn at a guessed scale.
      if (!mesh || !info.height || !scene.getObjectByName(B.root)) throw new Error(`${name}: not a packed figure`)
      const body = mesh! as THREE.SkinnedMesh
      body.name = 'Person'
      const src = body.material as THREE.MeshStandardMaterial
      // Matte cloth and skin: the baked texture already carries the folds, so only a little sky light is added.
      // Front faces only. The figures come double-sided, and the back of every layered hair card showed through
      // the gaps between cards as dark slashes (hair that looked cracked on top). Every surface is closed or
      // layered outward, so nothing else needs its back drawn.
      const material = new THREE.MeshStandardMaterial({ map: src.map, roughness: __STUDIO_TITLE__ ? 0.74 : 0.82, metalness: 0, envMapIntensity: 0.5, alphaTest: src.alphaTest || 0, side: THREE.FrontSide })
      if (material.map) material.map.anisotropy = 4
      if(__STUDIO_TITLE__&&material.map){
        material.normalMap=compactCastNormal(material.map)??null
        material.normalScale.set(.18,.18)
      }
      body.material = material
      const m = await motion(info.sex === 'f' ? 'f' : 'm')
      // The clips carry the hips' height for the mocap actor: rescale it to this figure's own leg length.
      const k = (info.hip ?? m.hip) / m.hip
      const clips = m.clips.map((c) => {
        const copy = c.clone()
        for (const t of copy.tracks) if (t.name === `${B.root}.position`) { const v = t.values; for (let i = 0; i < v.length; i++) v[i]! *= k }
        return copy
      })
      return { name, scene, material, clips, speed: m.speed, motionSex: info.sex === 'f' ? 'f' as const : 'm' as const, height: info.height ?? 1.75, regions: info.regions ?? {}, eye: info.eye ?? null, crown: info.crown ?? 0.22 }
    })
    cache.set(name, p)
  }
  return p
}

// Rich Studio figures retain their full skinned meshes, PBR maps and facial
// targets. Keep the compact original path for custom wardrobes and load failure.
const USE_DETAILED_STUDIO_CAST: boolean = false
const detailedCache=new Map<HumanModel,Promise<Template>>()
function load(name:HumanModel,detailed=true):Promise<Template> {
 // Keep the original Rocketbox rig across the city until a full replacement is approved.
 const file=USE_DETAILED_STUDIO_CAST&&__STUDIO_TITLE__&&detailed?detailedCastFile(name):undefined
 if(!file)return loadLegacy(name)
 let p=detailedCache.get(name)
 if(!p){
  p=(async()=>{
   try{
    const gltf=await loader.loadAsync('/models/figures/r4/'+file+'.glb')
    const scene=gltf.scene as THREE.Group
    const mesh=prepareDetailedCast(scene,name)
    scene.updateMatrixWorld(true)
    const box=new THREE.Box3().setFromObject(scene,true),height=box.max.y-box.min.y
    if(!Number.isFinite(height)||height<1.2||height>2.2)throw Error('Invalid detailed figure scale')
    const sex=(name.startsWith('woman')||name==='zahra-mentor-official')?'f':'m'
    const m=await motion(sex)
    return {name,scene,material:mesh.material as THREE.MeshStandardMaterial,clips:m.clips,
     speed:m.speed,motionSex:sex,height,regions:{},eye:null,crown:.22,rich:true} as Template
   }catch(error){
    detailedCache.delete(name)
    return loadLegacy(name)
   }
  })()
  detailedCache.set(name,p)
 }
 return p
}

/** Warm the cache so the first city frame does not wait on people. */
export function preloadHumans(names: HumanModel[]): void { for (const n of names) void load(n).catch(() => undefined) }

/** Which figure wears a look: an abaya or a kaftan has its own figure. */
function figure(model: HumanModel, look?: Look): HumanModel {
  if (look?.figure) return look.figure
  const lady = (WOMEN as readonly string[]).includes(model) || model === 'abaya'
  if (look?.robe && lady) return 'abaya'
  if (look?.kaftan && !lady) return 'kurta'
  return model
}

// ---- outfit colours on the texture ----
// The pixel work itself is in skinPaint.ts; it runs in a worker (dressWorker.ts) so the frames keep coming while
// twenty residents and the player get dressed. Without a worker canvas it runs here instead, between frames.
function pixels(t: Template): Promise<{ base: ImageData; mask: ImageData } | null> {
  t.pixels ??= (async () => {
    try {
      const image = t.material.map?.image as CanvasImageSource & { width: number; height: number } | undefined
      if (!image) return null
      const w = image.width, h = image.height
      const read = (src: CanvasImageSource) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true })!; g.imageSmoothingEnabled = false; g.drawImage(src, 0, 0, w, h); return g.getImageData(0, 0, w, h) }
      const blob = await (await fetch(`${FIGURES}${t.name}.mask.png`)).blob()
      const mask = await createImageBitmap(blob)
      return { base: read(image), mask: read(mask) }
    } catch { return null }
  })()
  return t.pixels
}
// Crowd figures wear their texture at half size: recolour at that size too (a quarter of the pixels).
const smallPixels = new Map<string, Promise<{ base: Uint8ClampedArray; mask: Uint8ClampedArray; w: number; h: number } | null>>()
function pixelsAt(t: Template, detail: number): Promise<{ base: Uint8ClampedArray; mask: Uint8ClampedArray; w: number; h: number } | null> {
  if (detail >= 1) return pixels(t).then((px) => (px ? { base: px.base.data, mask: px.mask.data, w: px.base.width, h: px.base.height } : null))
  const key = `${t.name}|${detail}`
  let p = smallPixels.get(key)
  if (!p) {
    p = pixels(t).then((px) => {
      if (!px) return null
      const sw = px.base.width, sh = px.base.height
      const w = Math.max(1, Math.round(sw * detail)), h = Math.max(1, Math.round(sh * detail))
      return { base: shrink(px.base.data, sw, sh, w, h, true), mask: shrink(px.mask.data, sw, sh, w, h, false), w, h }
    })
    smallPixels.set(key, p)
  }
  return p
}

type Skin = { texture: THREE.Texture; users: number; key: string }
const skins = new Map<string, Promise<Skin | null>>()
const wants = (t: Template, look?: Look) => !!look && (REGIONS.some((r) => look[r] !== undefined && t.regions[r]) || !!look.sharp || hasMakeup(look.makeup) || !!look.couture)

// Crowd figures go on the GPU one at a time, a few frames apart, once the city is on screen.
let crowdLine: Promise<void> | null = null
function crowdTurn(): Promise<void> {
  if (!crowdLine) {
    crowdLine = new Promise<void>((go) => {
      if (performance.getEntriesByName('gd:revealed').length || !document.getElementById('view')) { go(); return }
      window.addEventListener('gd:revealed', () => go(), { once: true })
      window.setTimeout(go, 6000) // the title preview, or a city that is slow to open
    })
  }
  const mine = crowdLine.then(() => new Promise<void>((next) => window.setTimeout(next, 40)))
  crowdLine = mine
  return mine
}

type Wire = { data: Uint8ClampedArray<ArrayBuffer>; w: number; h: number }
type DressJob = { colours: Colours; sharp: boolean; makeup?: Makeup }
let dresser: Worker | null | undefined
const jobs = new Map<number, (r: Wire | null) => void>()
let jobN = 0
const sentTex = new Map<string, Promise<boolean>>()
function worker(): Worker | null {
  if (dresser !== undefined) return dresser
  dresser = null
  try {
    if (typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined' || typeof createImageBitmap !== 'function') return null
    const w = new Worker(new URL('./dressWorker.ts', import.meta.url), { type: 'module' })
    w.onmessage = (e: MessageEvent<{ id: number; data: ArrayBuffer | null; w: number; h: number }>) => {
      const f = jobs.get(e.data.id)
      if (!f) return
      jobs.delete(e.data.id)
      f(e.data.data ? { data: new Uint8ClampedArray(e.data.data), w: e.data.w, h: e.data.h } : null)
    }
    w.onerror = () => { w.terminate(); dresser = null; for (const f of jobs.values()) f(null); jobs.clear() }
    dresser = w
  } catch { dresser = null }
  return dresser
}
/** Dress in the worker: the figure's texture goes over once, as a bitmap; then only the colours. */
function offThread(t: Template, detail: number, job: DressJob): Promise<Wire | null> {
  const w = worker()
  const image = t.material.map?.image as ImageBitmapSource | undefined
  if (!w || !image) return Promise.resolve(null)
  let sent = sentTex.get(t.name)
  if (!sent) {
    sent = createImageBitmap(image).then((bitmap) => {
      w.postMessage({ type: 'tex', name: t.name, bitmap, maskUrl: new URL(`${FIGURES}${t.name}.mask.png`, location.href).href }, [bitmap])
      return true
    }, () => false)
    sentTex.set(t.name, sent)
  }
  return sent.then((ok) => {
    if (!ok || dresser !== w) return null
    return new Promise<Wire | null>((done) => {
      const id = ++jobN
      jobs.set(id, done)
      w.postMessage({ type: 'dress', id, name: t.name, detail, ...job })
    })
  })
}
const sleevesByModel=new Map<string,Float32Array>()
function sleeveTriangles(t:Template):Float32Array{
  let packed=sleevesByModel.get(t.name)
  if(packed)return packed
  const m=t.scene.getObjectByName('Person') as THREE.SkinnedMesh|undefined
  const uv=m?.geometry.getAttribute('uv'),si=m?.geometry.getAttribute('skinIndex'),sw=m?.geometry.getAttribute('skinWeight')
  if(!m||!uv||!si||!sw)return new Float32Array()
  const names=m.skeleton.bones.map(b=>b.name),weights=new Float32Array(uv.count)
  for(let i=0;i<uv.count;i++)for(let j=0;j<4;j++)if(/_(UpperArm|Forearm)$/.test(names[si.getComponent(i,j)]??''))weights[i]!+=sw.getComponent(i,j)
  const index=m.geometry.index?.array??Array.from({length:uv.count},(_,i)=>i),tri:number[]=[]
  for(let n=0;n+2<index.length;n+=3){
    const a=index[n]!,b=index[n+1]!,c=index[n+2]!
    if(Math.max(weights[a]!,weights[b]!,weights[c]!)<.32)continue
    for(const i of [a,b,c])tri.push(uv.getX(i),uv.getY(i),weights[i]!)
  }
  packed=new Float32Array(tri);sleevesByModel.set(t.name,packed);return packed
}
/** The texture with each region shifted to the look's colour. `detail` 1 = full size, 0.5 = half (crowd). */
function dress(t: Template, look: Look, detail: number): Promise<Skin | null> {
  const key = `${t.name}|${detail}|${REGIONS.map((r) => (t.regions[r] ? look[r] ?? '' : '')).join(',')}|${look.sharp && detail >= 1 ? 's' : ''}|${hasMakeup(look.makeup) ? JSON.stringify(look.makeup) : ''}|${look.couture ?? ''}|${look.studioSleeves?'studio-sleeves':''}`
  let p = skins.get(key)
  if (!p) {
    // Per region: the target colour and the texture's own average, both linear.
    const target: Colours['target'] = [null], mean: Colours['mean'] = [[1, 1, 1]], luma: number[] = [1], keep: number[] = [1]
    for (const r of REGIONS) {
      const avg = t.regions[r], hex = look[r]
      if (!avg || hex === undefined) { target.push(null); mean.push([1, 1, 1]); luma.push(1); keep.push(1); continue }
      target.push(hexLin(hex)); mean.push(avg)
      const l = 0.2126 * avg[0] + 0.7152 * avg[1] + 0.0722 * avg[2]
      luma.push(Math.max(0.004, l))
      // Near-black cloth has no real shading in it, only noise: carry less of it over.
      keep.push(THREE.MathUtils.clamp((l - 0.006) / 0.07, 0.3, 1))
    }
    // The player's own figure is drawn at twice the size with the face sharpened.
    const sharp = !!look.sharp && detail >= 1
    const job: DressJob = { colours: { target, mean, luma, keep, studioFabric: __STUDIO_TITLE__ && detail >= 1 }, sharp, makeup: hasMakeup(look.makeup) ? look.makeup : undefined }
    if(look.studioSleeves)job.colours.studioSleeves=sleeveTriangles(t)
    const turn = () => (detail < 1 ? crowdTurn() : Promise.resolve())
    const here = () => pixelsAt(t, detail).then((px) => (px ? dressPixels(px.base, px.mask, px.w, px.h, job.colours, job) : null))
    // Couture: a fine beaded weave under the beads, and for a bralette set the top's cloth outside the cups and
    // band painted as skin (the figure's own skin tone, or the creator's).
    const ready: Promise<unknown> = look.couture
      ? (job.colours.dots = 6, bares(look.couture)
        ? measureBody(t.name, t.scene, `${FIGURES}${t.name}.mask.png`).then((b) => {
          if (!b) return
          job.colours.bare = bareTriangles(b)
          const sk = target[1]
          job.colours.bareTone = sk ? [sk[0] * 0.74, sk[1] * 0.74, sk[2] * 0.74] : t.regions.skin ?? [0.42, 0.26, 0.19]
        })
        : Promise.resolve())
      : Promise.resolve()
    p = ready.then(() => offThread(t, detail, job))
      .then((r) => (r ? turn().then(() => r) : turn().then(here)))
      .then((r) => {
        if (!r) return null
        // Straight to the GPU from the pixels: no canvas to paint and read back.
        const texture = new THREE.DataTexture(new Uint8Array(r.data.buffer, r.data.byteOffset, r.data.byteLength), r.w, r.h, THREE.RGBAFormat)
        texture.flipY = false
        texture.colorSpace = THREE.SRGBColorSpace
        texture.magFilter = THREE.LinearFilter
        texture.minFilter = THREE.LinearMipmapLinearFilter
        texture.generateMipmaps = true
        texture.anisotropy = sharp ? 8 : 4
        texture.needsUpdate = true
        return { texture, users: 0, key }
      })
    skins.set(key, p)
  }
  return p
}

// Couture beads (couture.ts): built once per figure and look, then shared by everyone wearing it.
const beadParts = new Map<string, Promise<Array<{ geometry: THREE.BufferGeometry; material: THREE.Material }> | null>>()
function coutureParts(t: Template, c: Couture) {
  const k = `${t.name}|${c}`
  let p = beadParts.get(k)
  if (!p) { p = measureBody(t.name, t.scene, `${FIGURES}${t.name}.mask.png`).then((b) => (b ? beadMeshes(b, c) : null)).catch(() => null); beadParts.set(k, p) }
  return p
}
/** Put a look's beads on a figure, taking off any it wore before. Resolves once they are on. */
function dressBeads(person: THREE.Object3D, t: Template, c: Couture | undefined): Promise<void> {
  const stamp = (person.userData.beadStamp = ((person.userData.beadStamp as number | undefined) ?? 0) + 1)
  for (const o of (person.userData.beads as THREE.Object3D[] | undefined) ?? []) o.removeFromParent()
  person.userData.beads = undefined
  if (!c) return Promise.resolve()
  return coutureParts(t, c).then((parts) => {
    if (!parts || person.userData.beadStamp !== stamp) return
    person.userData.beads = wearBeads(person, parts)
  })
}

/** Wear a look: the person gets its own material with the recoloured texture (or goes back to the shared one). */
function paint(mesh: THREE.SkinnedMesh, t: Template, look: Look | undefined, detail: number): Promise<void> {
  if(t.rich){paintDetailedCast(mesh,look);return Promise.resolve()}
  const stamp = (mesh.userData.paint = ((mesh.userData.paint as number | undefined) ?? 0) + 1)
  // A texture nobody wears any more is freed once the wardrobe has grown past a handful.
  const release = () => { const s = mesh.userData.skin as Skin | undefined; if (!s) return; s.users -= 1; mesh.userData.skin = undefined; if (s.users <= 0 && skins.size > 14) { s.texture.dispose(); skins.delete(s.key) } }
  if (!wants(t, look)) { release(); if (mesh.material !== t.material) { (mesh.material as THREE.Material).dispose(); mesh.material = t.material } return Promise.resolve() }
  return dress(t, look!, detail).then((skin) => {
    if (!skin || mesh.userData.paint !== stamp) return
    release()
    skin.users += 1
    mesh.userData.skin = skin
    if (mesh.material === t.material) mesh.material = t.material.clone()
    const own = mesh.material as THREE.MeshStandardMaterial
    own.map = skin.texture
    own.needsUpdate = true
    window.dispatchEvent(new Event('gd-avatar-ready'))
  })
}

// ---- jewellery, fitted to each figure ----
type Fit = {
  /** Ear lobes (left, right), the chest and nape points a necklace rests on and the neck's half-width, and the
   * middle finger of the left hand (centre, direction, thickness). All in the figure's own rest space, metres. */
  ears: [THREE.Vector3, THREE.Vector3] | null
  chest: THREE.Vector3 | null; nape: THREE.Vector3 | null; scapula: THREE.Vector3 | null; neckHalf: number
  finger: { at: THREE.Vector3; dir: THREE.Vector3; r: number } | null
  /** Where the lips meet, on the face surface (rest space). */
  lips: THREE.Vector3 | null
}
/**
 * Measure where jewellery sits from the figure's own surface (once per figure): nothing is placed by a fixed
 * offset, so a necklace lies on this jacket's lapels or that dress's neckline, and a ring is as wide as this
 * hand's finger. That is what keeps pieces from floating or sinking in on different bodies and outfits.
 */
function measure(t: Template): Fit | null {
  if (t.fit !== undefined) return t.fit
  t.fit = null
  const mesh = t.scene.getObjectByName('Person') as THREE.SkinnedMesh | undefined
  if (!mesh) return null
  t.scene.updateMatrixWorld(true)
  const parts:THREE.SkinnedMesh[]=[]
  if(t.rich)t.scene.traverse(n=>{if((n as THREE.SkinnedMesh).isSkinnedMesh)parts.push(n as THREE.SkinnedMesh)})
  if(!parts.length)parts.push(mesh)
  const names = mesh.skeleton.bones.map((b) => b.name)
  const bone = (n: string) => { const b = t.scene.getObjectByName(n); return b ? b.getWorldPosition(new THREE.Vector3()) : null }
  const head = bone(B.head), neck = bone(B.neck), hand = bone('Bip01_L_Hand')
  if (!head || !neck) return null
  const eyeY = head.y + (t.eye?.[1] ?? 0.095)
  const v = new THREE.Vector3()
  let earL: THREE.Vector3 | null = null, earR: THREE.Vector3 | null = null
  let chest: THREE.Vector3 | null = null, nape: THREE.Vector3 | null = null, scapula: THREE.Vector3 | null = null, neckHalf = 0.055
  const handVerts: THREE.Vector3[] = []
  const lipY = eyeY - 0.063
  let lipZ = -Infinity
  for(const part of parts){
   part.skeleton.update()
   const pos=part.geometry.getAttribute('position'),si=part.geometry.getAttribute('skinIndex'),sw=part.geometry.getAttribute('skinWeight')
   for (let i = 0; i < pos.count; i++) {
    part.getVertexPosition(i, v).applyMatrix4(part.matrixWorld)
    let best=0;for(let k=1;k<4;k++)if(sw.getComponent(i,k)>sw.getComponent(i,best))best=k
    const name=names[si.getComponent(i,best)]??'',w=sw.getComponent(i,best)
    if (name === B.head && w > 0.85 && v.y > eyeY - 0.05 && v.y < eyeY - 0.012 && v.z < head.z + 0.05) {
      if (!earL || v.x > earL.x) earL = v.clone()
      if (!earR || v.x < earR.x) earR = v.clone()
    }
    if (Math.abs(v.x - neck.x) < 0.03) {
      if (v.y > neck.y - 0.125 && v.y < neck.y - 0.06 && v.z > neck.z && (!chest || v.z > chest.z)) chest = v.clone()
      if (v.y > neck.y - 0.02 && v.y < neck.y + 0.035 && v.z < neck.z && (!nape || v.z < nape.z)) nape = v.clone()
      if (v.y > neck.y - 0.29 && v.y < neck.y - 0.23 && v.z < neck.z && (!scapula || v.z < scapula.z)) scapula = v.clone()
    }
    if (Math.abs(v.y - (neck.y - 0.005)) < 0.02 && Math.abs(v.z - neck.z) < 0.03 && Math.abs(v.x - neck.x) < 0.1) neckHalf = Math.max(neckHalf, Math.abs(v.x - neck.x))
    if (hand && name === 'Bip01_L_Hand' && w > 0.6) handVerts.push(v.clone())
    // The lips: the front-most point of the face on the centre line, a mouth's height below the eyes.
    if (Math.abs(v.x - head.x) < 0.011 && Math.abs(v.y - lipY) < 0.007 && v.z > head.z && v.z > lipZ && name === B.head) lipZ = v.z
   }
  }
  let finger: Fit['finger'] = null
  if (hand && handVerts.length > 8) {
    // The middle finger is the hand's far end: its tip is the vertex farthest from the wrist.
    let tip = handVerts[0]!
    for (const p of handVerts) if (p.distanceToSquared(hand) > tip.distanceToSquared(hand)) tip = p
    const dir = tip.clone().sub(hand), len = dir.length()
    dir.normalize()
    // The ring sits on the first joint (about 62% of the way out): take the finger's own cross-section there.
    const along = len * 0.62
    const slab = handVerts.filter((p) => Math.abs(p.clone().sub(hand).dot(dir) - along) < 0.012).map((p) => ({ p, off: p.clone().sub(hand).addScaledVector(dir, -p.clone().sub(hand).dot(dir)) }))
    const core = slab.filter((q) => q.off.length() < 0.016)
    const at = hand.clone().addScaledVector(dir, along)
    let r = 0.0105
    if (core.length >= 3) {
      const c = new THREE.Vector3(); for (const q of core) c.add(q.off); c.multiplyScalar(1 / core.length)
      at.add(c)
      r = THREE.MathUtils.clamp(Math.max(...core.map((q) => q.off.distanceTo(c))) + 0.0012, 0.0085, 0.0125)
    }
    finger = { at, dir, r }
  }
  const lips = Number.isFinite(lipZ) && lipZ - head.z < 0.2 ? new THREE.Vector3(head.x, lipY, lipZ + 0.0015) : null
  t.fit = { ears: earL && earR && earL.x - earR.x > 0.1 ? [earL, earR] : null, chest, nape, scapula, neckHalf, finger, lips }
  return t.fit
}

/** Build the jewellery for `e` on a person (rest pose) and hang each piece on the bone that carries it. */
const hoodFabric = new THREE.MeshStandardMaterial({ color: 0x292f42, roughness: 0.95 })
const hoodRoll = new THREE.TorusGeometry(.102,.021,10,32,Math.PI*1.30).rotateZ(Math.PI*.85)
const hoodBack = new THREE.SphereGeometry(0.13, 24, 16)
const hoodCord = new THREE.CylinderGeometry(0.0032, 0.0032, 0.135, 8)
const hoodCordTip=new THREE.CylinderGeometry(.004,.004,.016,8)

const officialHoodFabric = new THREE.MeshStandardMaterial({ color: 0xf4f3eb, roughness: 0.94 })
const studioHoodFabric = new THREE.MeshStandardMaterial({ color: 0x174838, roughness: 0.88 })
const studioStitch = new THREE.MeshStandardMaterial({ color: 0xd4b475, roughness: 0.62, metalness: 0.18 })
let hoodBrand: THREE.MeshBasicMaterial | null = null
let studioHoodBrand: THREE.MeshBasicMaterial | null = null
const hoodBrandPlane = new THREE.PlaneGeometry(0.119, 0.074)
function hoodBrandMark(studio = false) {
  const cached = studio ? studioHoodBrand : hoodBrand
  if (cached) return cached
  if (typeof document === 'undefined') return null
  const art = document.createElement('canvas'); art.width = 192; art.height = 119
  const ctx = art.getContext('2d')
  if (!ctx) return null
  // Use the approved logo asset unchanged: green shrimp and green lettering.
  // For dark studio cloth the small ivory woven patch is the contrast surface, not a recolored logo.
  const texture = new THREE.CanvasTexture(art); texture.colorSpace = THREE.SRGBColorSpace
  const logoMaterial = new THREE.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2})
  if(studio)studioHoodBrand=logoMaterial
  else hoodBrand=logoMaterial
  const logo=new Image()
  logo.onload=()=>{
    ctx.clearRect(0,0,art.width,art.height)
    if(studio){ctx.fillStyle='#fffaf0';ctx.beginPath();ctx.roundRect(3,3,186,113,10);ctx.fill()}
    const ratio=Math.min(166/logo.naturalWidth,96/logo.naturalHeight)
    const w=logo.naturalWidth*ratio,h=logo.naturalHeight*ratio
    ctx.drawImage(logo,(192-w)/2,(119-h)/2,w,h)
    texture.needsUpdate=true
  }
  logo.src = '/brand/logo-new.webp'
  return logoMaterial
}

function jewels(person: THREE.Object3D, t: Template, e: Extras): THREE.Object3D[] {
  const fit = measure(t)
  const made: THREE.Object3D[] = []
  if (!fit) return made
  // `fit` is in the figure's REST space. Each piece is expressed relative to its bone's rest transform and then
  // parented to the live bone, so it lands in the same place whatever pose the person is in right now.
  const local = new THREE.Matrix4()
  const hang = (bone: string, obj: THREE.Object3D, at: THREE.Vector3) => {
    const live = person.getObjectByName(bone), rest = t.scene.getObjectByName(bone)
    if (!live || !rest) return
    obj.position.copy(at)
    obj.updateMatrix()
    local.copy(rest.matrixWorld).invert().multiply(obj.matrix).decompose(obj.position, obj.quaternion, obj.scale)
    live.add(obj)
    made.push(obj)
  }
  const covered = COVERED.has(t.name)
  const MET = e.metal ? METAL[e.metal] : GOLD
  const STONE = e.stone === 'emerald' ? EMERALD : GEM
  if (t.name === 'zahra-mentor-official' && e.cap) {
    const head = t.scene.getObjectByName(B.head)?.getWorldPosition(new THREE.Vector3())
    if (head) {
      const cap = new THREE.Group()
      const crown = new THREE.Mesh(new THREE.SphereGeometry(0.105, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.57), officialHoodFabric)
      crown.scale.set(0.91, 0.67, 1.03)
      const bill = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 8), officialHoodFabric)
      bill.scale.set(0.09, 0.006, 0.088)
      bill.position.set(0, -0.014, 0.137)
      bill.rotation.x = 0.14
      cap.add(crown, bill)
      const mark = hoodBrandMark()
      if (mark) {
        const patch = new THREE.Mesh(hoodBrandPlane, mark)
        patch.position.set(0, 0.032, 0.103)
        patch.scale.setScalar(0.72)
        patch.rotation.x = -0.28
        cap.add(patch)
      }
      hang(B.head, cap, head.add(new THREE.Vector3(0, t.crown - 0.066, 0.020)))
    }
  }
  if (e.hood && fit.nape && fit.chest && !covered) {
    const hood = new THREE.Group()
    const fabric = e.studioHood ? studioHoodFabric : e.officialHood ? officialHoodFabric : hoodFabric
    const roll = new THREE.Mesh(hoodRoll, fabric)
    roll.rotation.x = Math.PI / 2 + 0.18
    roll.position.z = -.005
    roll.scale.y = 0.85
    const back = new THREE.Mesh(hoodBack, fabric)
    back.scale.set(.95, 1.12, .53)
    back.position.set(0, -.09, -.055)
    // Fold seam around the hanging hood, not a stiff round collar.
    const seam=new THREE.Mesh(new THREE.TorusGeometry(.091,.003,6,24,Math.PI*1.30).rotateZ(Math.PI*.85),e.studioHood?studioStitch:fabric)
    seam.rotation.x=roll.rotation.x;seam.position.z=roll.position.z+.012;seam.scale.y=.84
    hood.add(roll,back,seam)
    hang('Bip01_Spine2', hood, fit.nape)
    const brand = e.studioHood || e.officialHood ? hoodBrandMark(!!e.studioHood) : null
    if (brand) hang('Bip01_Spine2', new THREE.Mesh(hoodBrandPlane, brand), fit.chest.clone().add(new THREE.Vector3(0.047, -0.109, 0.019)))
    if (e.studioHood && brand && fit.scapula) {
      const patch = new THREE.Mesh(hoodBrandPlane, brand)
      patch.scale.setScalar(1.32)
      patch.rotation.y = Math.PI
      hang('Bip01_Spine2', patch, fit.scapula.clone().add(new THREE.Vector3(0, 0, -0.012)))
    }
    for (const side of [-1, 1]) {
      const cord = new THREE.Mesh(hoodCord, e.studioHood ? studioStitch : e.officialHood ? FRAME : PEARL)
      cord.rotation.z = side * 0.08
      hang('Bip01_Spine2', cord, fit.chest.clone().add(new THREE.Vector3(side * .038,-.048,.019)))
      const tip=new THREE.Mesh(hoodCordTip,e.studioHood?studioStitch:MET);tip.rotation.z=side*.08
      hang('Bip01_Spine2',tip,fit.chest.clone().add(new THREE.Vector3(side*.044,-.119,.019)))
    }
  }
  if (e.buds && fit.ears && !covered) for (const [i, lobe] of fit.ears.entries()) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.0075, 10, 8), BUD); b.scale.set(0.8, 1, 0.8)
    hang(B.head, b, lobe.clone().add(new THREE.Vector3((i === 0 ? 1 : -1) * 0.002, 0.012, 0.004)))
  }
  if (e.earrings && fit.ears && !covered) {
    for (const [i, lobe] of fit.ears.entries()) {
      const side = i === 0 ? 1 : -1
      const g = new THREE.Group()
      if (e.earrings === 'hoops') { const h = new THREE.Mesh(new THREE.TorusGeometry(0.011, 0.0013, 6, 20), GOLD); h.rotation.y = Math.PI / 2; h.position.y = -0.011; g.add(h) }
      else if (e.earrings === 'studs') g.add(new THREE.Mesh(new THREE.SphereGeometry(0.0042, 10, 8), e.stone === 'emerald' ? EMERALD : PEARL))
      else { const s = new THREE.Mesh(new THREE.SphereGeometry(0.0026, 8, 6), GOLD); const d = new THREE.Mesh(new THREE.OctahedronGeometry(0.0055, 0), STONE); d.scale.set(0.75, 1.5, 0.75); d.position.y = -0.012; g.add(s, d) }
      hang(B.head, g, lobe.clone().add(new THREE.Vector3(side * 0.0015, -0.006, 0.002)))
    }
  }
  const necklace = e.necklace ?? (e.pearls ? 'pearls' : e.chain ? 'chain' : undefined)
  if (necklace && fit.chest && fit.nape && !covered) {
    // An ellipse through the nape and the chest point, as wide as this neck, resting 3 mm off the surface.
    const front = fit.chest.clone().add(new THREE.Vector3(0, 0, 0.004)), back = fit.nape.clone().add(new THREE.Vector3(0, 0, -0.003))
    const mid = front.clone().add(back).multiplyScalar(0.5)
    const along = front.clone().sub(back), half = along.length() / 2
    along.normalize()
    const wide = fit.neckHalf + 0.01
    const pts: THREE.Vector3[] = []
    for (let i = 0; i < 28; i++) { const a = (i / 28) * Math.PI * 2; pts.push(new THREE.Vector3(Math.sin(a) * wide, 0, 0).addScaledVector(along, Math.cos(a) * half)) }
    const path = new THREE.CatmullRomCurve3(pts, true)
    const g = new THREE.Group()
    if (necklace === 'pearls') { for (let i = 0; i < 34; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.0042, 8, 6), PEARL); b.position.copy(path.getPointAt(i / 34)); g.add(b) } }
    else {
      g.add(new THREE.Mesh(new THREE.TubeGeometry(path, 56, necklace === 'chain' ? 0.0028 : 0.0012, 5, true), MET))
      if (necklace === 'pendant') { const d = new THREE.Mesh(new THREE.OctahedronGeometry(0.008, 0), STONE); d.scale.set(0.8, 1.25, 0.5); d.position.copy(along).multiplyScalar(half).add(new THREE.Vector3(0, -0.01, 0.002)); g.add(d) }
    }
    hang('Bip01_Spine2', g, mid)
  }
  if (e.ring && fit.finger) {
    const f = fit.finger
    const g = new THREE.Group()
    const band = new THREE.Mesh(new THREE.TorusGeometry(f.r, e.ring === 'signet' ? 0.0022 : 0.0016, 6, 20), MET)
    g.add(band)
    if (e.ring === 'solitaire') { const d = new THREE.Mesh(new THREE.OctahedronGeometry(0.0042, 0), STONE); d.position.y = f.r + 0.0028; g.add(d) }
    if (e.ring === 'signet') { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.0052, 0.0052, 0.0026, 10), MET); p.position.y = f.r + 0.0012; g.add(p) }
    // The torus lies in its own xy plane: turn its axis (z) along the finger.
    g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), f.dir)
    hang('Bip01_L_Hand', g, f.at)
  }
  const watch = e.watch === true ? 'steel' : e.watch || undefined
  if (watch) {
    const hand = t.scene.getObjectByName('Bip01_L_Hand'), fore = t.scene.getObjectByName('Bip01_L_Forearm')
    if (hand && fore) {
      const a = fore.getWorldPosition(new THREE.Vector3()), b = hand.getWorldPosition(new THREE.Vector3())
      const dir = b.clone().sub(a).normalize()
      const g = new THREE.Group()
      // A strap round the wrist and a round case with a dark dial on top of it.
      const strap = new THREE.Mesh(new THREE.CylinderGeometry(0.0305, 0.0305, 0.02, 16, 1, true), METAL[watch])
      const face = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.007, 16), METAL[watch])
      const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.0135, 0.0135, 0.0075, 16), DIAL)
      face.rotation.x = Math.PI / 2; dial.rotation.x = Math.PI / 2
      face.position.z = -0.031; dial.position.z = -0.0312
      g.add(strap, face, dial)
      g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir)
      hang('Bip01_L_Forearm', g, b.clone().addScaledVector(dir, -0.028))
    }
  }
  return made
}

function wireGlasses(ipd: number): THREE.Group {
  const g = new THREE.Group()
  const metal = new THREE.MeshStandardMaterial({ color: 0x9aa3ad, metalness: 0.9, roughness: 0.2 })
  const lens = new THREE.MeshStandardMaterial({ color: 0xc8d4de, transparent: true, opacity: 0.18, roughness: 0.05 })
  const half = ipd / 2
  for (const s of [-1, 1]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.027, 0.003, 6, 18), metal)
    ring.scale.set(1.15, 0.85, 1)
    ring.position.x = s * half
    const glass = new THREE.Mesh(new THREE.CircleGeometry(0.026, 16), lens)
    glass.scale.set(1.15, 0.85, 1)
    glass.position.x = s * half
    const temple = new THREE.Mesh(new THREE.BoxGeometry(0.003, 0.003, 0.1), metal)
    temple.position.set(s * (half + 0.034), 0.004, -0.05)
    g.add(ring, glass, temple)
  }
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(Math.max(0.006, ipd - 0.062), 0.003, 0.003), metal)
  bridge.position.y = 0.008
  g.add(bridge)
  return g
}

/**
 * Swap a procedural avatar's body for a real animated person once the model loads.
 * The procedural body stays as the instant fallback (and if loading fails). Masks keep the procedural body.
 */
export function upgradeToHuman(avatar: ShrimpAvatar, model: HumanModel, opts: { look?: Look; extras?: Extras; glasses?: boolean; height?: number; detail?: number; makeup?: unknown; legacyRig?: boolean; appearanceReady?: () => void } = {}): void {
  const root = avatar.object
  // The procedural body is the root child with the most descendants (it is the one face() rotates).
  let body: THREE.Object3D | null = null
  let most = -1
  for (const c of root.children) { let n = 0; c.traverse(() => { n++ }); if (n > most) { most = n; body = c } }
  if (!body) return
  const bodyRef = body
  // The old procedural body is never shown for a person: the figure appears when it has loaded (it is preloaded
  // from the title screen), and only if it cannot load at all does the stand-in come back.
  root.userData.body = bodyRef
  bodyRef.visible = false
  const detail = opts.detail ?? 1
  let mounted: HumanModel | null = null
  let pending: HumanModel | null = null
  let step: ((dt: number, moving: boolean, speed: number) => void) | null = null
  const baseFace = avatar.face
  const baseStep = avatar.step
  // The figure keeps its own heading, turned toward where it goes (the same easing as the stand-in body), and every
  // figure on this root follows it: the one on screen, and an outgoing one still showing while a new outfit is
  // painted. (Copying the stand-in body's turn relied on finding that body among the root's children, and an
  // outgoing figure kept its last turn: either way a player could be seen walking backwards.)
  let turnIntent = 0
  let gazeGoal=0,gazeAngle=0,gazeTouched=false
  let heading = bodyRef.rotation.y
  root.userData.heading = () => heading
  avatar.face = (x, z, dt, moving) => {
    baseFace(x, z, dt, moving)
    turnIntent = 0
    if (moving && x * x + z * z > 0.0001) {
      const d = Math.atan2(Math.sin(Math.atan2(x, z) - heading), Math.cos(Math.atan2(x, z) - heading))
      turnIntent = dt < 0.20 ? d : 0 // scene placements are not gait pivots
      heading += d * (1 - Math.exp(-10 * dt))
      if(__STUDIO_TITLE__){gazeGoal=gazeTarget(Math.atan2(x,z),heading);gazeTouched=true}
      if (heading > Math.PI) heading -= Math.PI * 2; else if (heading < -Math.PI) heading += Math.PI * 2
    }
    for (const c of root.children) if (c.userData.isPerson) c.rotation.y = heading
  }
  avatar.step = (dt, moving, speed) => { if (step) step(dt, moving, speed); else baseStep(dt, moving, speed) }

  const mount = (name: HumanModel, first: Look | undefined) => {
    pending = name
    void load(name,!first?.couture&&!opts.legacyRig).then((t) => {
      if (pending === name) pending = null
      if (root.userData.masked) { bodyRef.visible = true; return }
      // The outfit may have changed while the figure loaded: wear the latest, or stand down for the right figure.
      const look = (root.userData.look as Look | undefined) ?? first
      if (figure(model, look) !== name) return
      const old = root.userData.person as THREE.Object3D | undefined
      const person = cloneSkinned(t.scene) as THREE.Group
      person.scale.setScalar((opts.height ?? 1.74) / t.height)
      const mesh = person.getObjectByName('Person') as THREE.SkinnedMesh
      mesh.castShadow = true; mesh.receiveShadow = false; mesh.frustumCulled = false
      mesh.raycast = bodyRaycast; mesh.userData.bodyRoot = person; mesh.userData.bodyH = opts.height ?? 1.74
      const painted = paint(mesh, t, look, detail)
      // A look in its own colours is painted in the background (a moment): until it is ready the figure stays out
      // of sight (or the outfit it replaces stays on), so nobody sees the model's own clothes flash first.
      const dressed = wants(t, look)
      void dressBeads(person, t, look?.couture)
      person.updateMatrixWorld(true)
      const inv = new THREE.Matrix4().copy(person.matrixWorld).invert()
      /** Put `obj` at `bone` plus an offset in metres (person axes: x left, y up, z forward) and let it ride the bone. */
      const at = (bone: string, obj: THREE.Object3D, dx: number, dy: number, dz: number) => {
        const b = person.getObjectByName(bone); if (!b) return
        const l = b.getWorldPosition(new THREE.Vector3()).applyMatrix4(inv)
        obj.position.set(l.x + dx, l.y + dy, l.z + dz)
        person.add(obj); person.updateMatrixWorld(true); b.attach(obj)
      }
      const eye = t.eye ?? [0, 0.095, 0.12, 0.062]
      if (opts.glasses) { const wg = wireGlasses(eye[3]); at(B.head, wg, eye[0], eye[1], eye[2] + 0.012); root.userData.specs = wg }
      {
        // Face shape from the creator: widen or narrow the head across and front to back, never its height.
        const head = person.getObjectByName(B.head)
        if (head) {
          const up = new THREE.Vector3(0, 1, 0).applyQuaternion(head.getWorldQuaternion(new THREE.Quaternion()).invert())
          const ax = Math.abs(up.x) > Math.abs(up.y) && Math.abs(up.x) > Math.abs(up.z) ? 'x' : Math.abs(up.y) > Math.abs(up.z) ? 'y' : 'z'
          const setFace = (f = 1) => head.scale.set(ax === 'x' ? 1 : f, ax === 'y' ? 1 : f, ax === 'z' ? 1 : f)
          setFace(root.userData.face as number | undefined)
          root.userData.setFace = setFace
        }
      }
      {
        // Shades and a cap ride the head; jewellery is measured to this figure (see `jewels`) and rebuilt whenever
        // what is worn changes.
        const shadeMaterial = SHADE.clone(), capMaterial = CAP.clone()
        const shades = (() => { const g = new THREE.Group(); for (const x of [-1, 1]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.03, 0.006), shadeMaterial); l.position.x = x * eye[3] / 2; g.add(l) } const bar = new THREE.Mesh(new THREE.BoxGeometry(eye[3], 0.005, 0.005), shadeMaterial); bar.position.y = 0.008; g.add(bar); return g })()
        const cap = (() => { const g = new THREE.Group(); const c = new THREE.Mesh(new THREE.SphereGeometry(0.108, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), capMaterial); c.scale.set(0.92, 0.82, 1.12); const v = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.008, 0.075), capMaterial); v.position.set(0, 0.004, 0.14); g.add(c, v); return g })()
        // Camera glasses: thick dark frames with the small lens and its light in the corner. The visor: one band.
        const lens = (() => { const g = new THREE.Group(); for (const x of [-1, 1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.0042, 6, 16), FRAME); r.scale.set(1.2, 0.85, 1); r.position.x = x * eye[3] / 2; g.add(r) } const bar = new THREE.Mesh(new THREE.BoxGeometry(Math.max(0.008, eye[3] - 0.056), 0.005, 0.005), FRAME); bar.position.y = 0.006; const cam = new THREE.Mesh(new THREE.SphereGeometry(0.0045, 8, 6), DIAL); cam.position.set(eye[3] / 2 + 0.026, 0.012, 0.002); g.add(bar, cam); return g })()
        const visor = (() => { const g = new THREE.Group(); const v = new THREE.Mesh(new THREE.BoxGeometry(eye[3] + 0.09, 0.062, 0.05), BUD); const f = new THREE.Mesh(new THREE.BoxGeometry(eye[3] + 0.08, 0.05, 0.004), DIAL); f.position.z = 0.026; g.add(v, f); return g })()
        at(B.head, lens, eye[0], eye[1], eye[2] + 0.016); at(B.head, visor, eye[0], eye[1], eye[2] + 0.004)
        at(B.head, shades, eye[0], eye[1], eye[2] + 0.014); at(B.head, cap, 0, t.crown - 0.062, 0.012)
        const specs = root.userData.specs as THREE.Object3D | undefined
        let worn: THREE.Object3D[] = []
        const setExtras = (e: Extras = {}) => {
          lens.visible = !!e.lens && !e.visor; visor.visible = !!e.visor
          shades.visible = !!e.shades && !e.lens && !e.visor; cap.visible = !!e.cap && t.name !== 'zahra-mentor-official'
          shadeMaterial.color.copy(SHADE.color); capMaterial.color.copy(CAP.color)
          if (e.shadesColor !== undefined) shadeMaterial.color.setHex(e.shadesColor)
          if (e.capColor !== undefined) capMaterial.color.setHex(e.capColor)
          if (specs) specs.visible = !e.shades && !e.lens && !e.visor
          for (const o of worn) o.removeFromParent()
          worn = jewels(person, t, e)
        }
        setExtras((root.userData.extras as Extras | undefined) ?? opts.extras)
        person.userData.disposeBoutique = () => { shadeMaterial.dispose(); capMaterial.dispose() }
        root.userData.setExtras = setExtras
      }
      const mouth = t.rich?null:fitMouth(person, t)
      root.userData.mouth = mouth
      const dropOld = () => { if (old && old.parent) { old.removeFromParent(); old.userData.disposeBoutique?.(); const om = old.getObjectByName('Person') as THREE.SkinnedMesh | undefined; if (om) paint(om, om.userData.template as Template, undefined, detail) } }
      mesh.userData.template = t
      person.rotation.y = heading
      person.userData.isPerson = true
      person.visible = !root.userData.masked && !dressed
      root.userData.person = person
      root.userData.body = bodyRef
      bodyRef.visible = !!root.userData.masked
      root.add(person)
      if (!dressed) { dropOld(); opts.appearanceReady?.() }
      else {
        let shown = false
        const show = () => {
          if (shown) return
          shown = true
          dropOld()
          if (root.userData.person === person) {
            person.visible = !root.userData.masked
            opts.appearanceReady?.()
          }
        }
        void painted.then(() => {
          const wasShown = shown
          show()
          // If the timeout already revealed the model, the finished paint
          // still refreshes portraits with the correct chosen appearance.
          if (wasShown && root.userData.person === person) opts.appearanceReady?.()
        }, show)
        window.setTimeout(show, 6000) // never wait forever on a slow phone
      }
      mounted = name
      window.dispatchEvent(new Event('gd-avatar-ready'))
      const mixer = new THREE.AnimationMixer(person)
      const act = (n: string) => { const c = t.clips.find((k) => k.name === n); return c ? mixer.clipAction(c) : null }
      const idle = act('Idle'), walk = act('Walk'), jog = act('Jog'), run = act('Run'), talk = act('Talk')
      const all = [idle, walk, jog, run, talk]
      for (const a of all) if (a) { a.play(); a.setEffectiveWeight(0) }
      // Nobody stands or chats in step with the next person.
      if (idle) idle.time = Math.random() * idle.getClip().duration
      if (talk) talk.time = Math.random() * talk.getClip().duration
      idle?.setEffectiveWeight(1)
      person.userData.withStandingPortrait = (render:()=>void) => {
        if (!idle) { render(); return }
        // Render one standing frame without advancing the city mixer or baking over a seated/driving pose.
        const pos=person.position.clone(), quat=person.quaternion.clone()
        const poses=mesh.skeleton.bones.map(bone=>({
          bone, pos:bone.position.clone(), quat:bone.quaternion.clone(), scale:bone.scale.clone(),
        }))
        const weights=all.map(action=>action?.getEffectiveWeight()??0)
        const showingMouth=mouth?.visible
        try {
          person.position.set(0,0,0)
          person.rotation.x=0;person.rotation.z=0
          all.forEach((action,index)=>action?.setEffectiveWeight(index===0?1:0))
          mixer.update(0)
          if(mouth)mouth.visible=false
          render()
        } finally {
          all.forEach((action,index)=>action?.setEffectiveWeight(weights[index]??0))
          person.position.copy(pos);person.quaternion.copy(quat)
          for(const p of poses){p.bone.position.copy(p.pos);p.bone.quaternion.copy(p.quat);p.bone.scale.copy(p.scale)}
          if(mouth)mouth.visible=!!showingMouth
          person.updateMatrixWorld(true)
        }
      }
      const stride = __STUDIO_TITLE__ ? studioStride((root.id * 0.61803398875)%1) : null
      const contacts = footLead[t.motionSex]
      const gaitClips = [walk,jog,run]
      const durations = gaitClips.map(a=>a?.getClip().duration || 1)
      // Sample each moving clip from a common stride rather than crossfading unrelated feet.
      if (stride) for (const a of gaitClips) if (a) a.paused=true
      const chest = stride ? person.getObjectByName('Bip01_Spine') : null
      const head = stride ? person.getObjectByName(B.head) : null
      const headRestParent=t.scene.getObjectByName(B.head)?.parent
      const headAxis=new THREE.Vector3(0,1,0)
      if(headRestParent)headAxis.applyQuaternion(headRestParent.getWorldQuaternion(new THREE.Quaternion()).invert())
      const headBase=new THREE.Quaternion(),headShown=new THREE.Quaternion(),headLayer=new THREE.Quaternion()
      let headed=false
      const restParent=t.scene.getObjectByName('Bip01_Spine')?.parent
      const restInv = restParent?.getWorldQuaternion(new THREE.Quaternion()).invert()
      const pitchAxis=new THREE.Vector3(1,0,0), leadAxis=new THREE.Vector3(0,1,0), rollAxis=new THREE.Vector3(0,0,1)
      if (restInv) { pitchAxis.applyQuaternion(restInv); leadAxis.applyQuaternion(restInv);rollAxis.applyQuaternion(restInv) }
      const chestBase=new THREE.Quaternion(), chestShown=new THREE.Quaternion(), qLayer=new THREE.Quaternion()
      let layered=false
      const w = [1, 0, 0, 0, 0]
      let danceT = 0, rig: Limbs | null = null
      const speechShape = __STUDIO_TITLE__ ? studioSpeechMotion() : null
      const faceAnimation=t.rich?detailedFaceAnimator(person):null
      const pace = { walk: t.speed.Walk || 1.1, jog: t.speed.Jog || 2.8, run: t.speed.Run || 5.6 }
      // Where each foot and toe sits in the figure's own standing (bind) pose, in the figure's units.
      const plant = (() => {
        const hips = person.getObjectByName(B.root)
        if (!hips) return null
        t.scene.updateMatrixWorld(true)
        const feet: Array<[THREE.Object3D, number]> = []
        for (const n of ['Bip01_L_Foot', 'Bip01_L_Toe0', 'Bip01_R_Foot', 'Bip01_R_Toe0']) {
          const live = person.getObjectByName(n), rest = t.scene.getObjectByName(n)
          if (live && rest) feet.push([live, new THREE.Vector3().setFromMatrixPosition(rest.matrixWorld).y])
        }
        return feet.length === 4 ? { hips, feet } : null
      })()
      mixer.update(0)
      step = (dt, moving, speed) => {
        if(__STUDIO_TITLE__){
          gazeAngle=easeGaze(gazeAngle,gazeTouched?gazeGoal:0,dt)
          gazeTouched=false
        }
        // Gait by ground speed, so feet match the pace: walk, then jog, then run.
        const gait = !moving ? 0 : root.userData.walkOnly || speed < pace.walk * 1.75 ? 1 : speed < pace.jog * 1.6 ? 2 : 3
        // Talking: chatting with a neighbour, or saying a line to you (userData.talkUntil, a performance.now() time).
        const now = performance.now()
        const speaking = (!moving || !!root.userData.cinematic) && (!!root.userData.chat || (root.userData.talkUntil ?? 0) > now || (__STUDIO_TITLE__&&root.userData.speechActive))
        const chat = speaking && !!talk && !moving
        const open=__STUDIO_TITLE__&&root.userData.speechExpected
          ? (root.userData.speechActive?(root.userData.speechMouth?.()??mouthOpen(now/1000+(root.id%7))):0)
          : mouthOpen(now/1000+(root.id%7))
        const motionSpeaking=speaking&&(!root.userData.speechExpected||!!root.userData.speechActive)
        faceAnimation?.(now/1000,motionSpeaking?open:0)
        const shape=speechShape?.update(dt,motionSpeaking,open)
        const chatWeight=chat?(shape?.phrase??1):0
        if (mouth) {
          const near = speaking && mixerLod(root) === 0
          mouth.visible=near&&(shape?.visible??true)&&(!__STUDIO_TITLE__||open>.035)
          if(near){
            if(shape){mouth.scale.x=shape.width;mouth.scale.y=shape.height} else mouth.scale.y=.12+.62*open
            if(t.name==='zahra-mentor-official'){
              // Small aperture within the lip texture, not a floating dark mark.
              mouth.scale.x=(shape?.width??1.5)*.45
              mouth.scale.y=(shape?.height??(.12+.62*open))*.27
            }
          }
        }
        const body = stride?.update(dt,speed,moving,turnIntent,!!root.userData.walkOnly,pace,durations[0]!,durations[1]!,durations[2]!)
        turnIntent=0
        const k = 1 - Math.exp(-9 * dt)
        for (let i = 0; i < 5; i++) {
          const goal = body ? (i === 0 ? (body.idle * (1-chatWeight)) : i === 1 ? body.walk : i === 2 ? body.jog : i === 3 ? body.run : (body.idle * chatWeight)) : i === 0 ? (gait === 0 && !chat ? 1 : 0) : i === 4 ? (gait === 0 && chat ? 1 : 0) : gait === i ? 1 : 0
          w[i]! += (goal - w[i]!) * k
          all[i]?.setEffectiveWeight(w[i]!)
        }
        if (walk) walk.timeScale = THREE.MathUtils.clamp(speed / pace.walk, 0.7, root.userData.walkOnly ? 2 : 1.75)
        if (jog) jog.timeScale = THREE.MathUtils.clamp(speed / pace.jog, 0.75, 1.6)
        if (run) run.timeScale = THREE.MathUtils.clamp(speed / pace.run, 0.8, 1.35)
        // Distance LOD: offscreen people barely animate (nobody sees them); far ones at ~8 fps; near ones every frame.
        root.userData.acc = (root.userData.acc ?? 0) + dt
        const lod = mixerLod(root)
        if (root.userData.acc < lod) return
        if (body) {
          for (let i=0;i<3;i++) { const a=gaitClips[i]; if(a) a.time=((body.phase+contacts[i]!)%1)*durations[i]! }
          if (chest && layered && chest.quaternion.equals(chestShown)) chest.quaternion.copy(chestBase)
          if(head&&headed&&head.quaternion.equals(headShown))head.quaternion.copy(headBase)
          layered=false;headed=false
        }
        mixer.update(root.userData.acc)
        if (body && chest && lod===0 && !root.userData.dance && person.position.y===0 && person.rotation.x===0 && (Math.abs(body.pitch)+Math.abs(body.lead)>0.002)) {
          chestBase.copy(chest.quaternion)
          chest.quaternion.premultiply(qLayer.setFromAxisAngle(pitchAxis,body.pitch))
          chest.quaternion.premultiply(qLayer.setFromAxisAngle(leadAxis,body.lead))
          // Alternating shoulder load is small and phase-locked, so it cannot swing against the planted foot.
          const roll=Math.sin(body.phase*Math.PI*2)*Math.min(.025,body.speed*.011)
          chest.quaternion.premultiply(qLayer.setFromAxisAngle(rollAxis,roll))
          chestShown.copy(chest.quaternion); layered=true
        }
        const headTurn=THREE.MathUtils.clamp((body?.lead??0)*.55,-.12,.12)+gazeAngle
        if(head&&lod===0&&!root.userData.dance&&person.position.y===0&&person.rotation.x===0&&Math.abs(headTurn)>.003){
          // A small head lead makes nearby conversations readable without
          // snapping the whole body around. Restore the base pose next frame.
          headBase.copy(head.quaternion)
          head.quaternion.premultiply(headLayer.setFromAxisAngle(headAxis,headTurn))
          headShown.copy(head.quaternion);headed=true
        }
        root.userData.acc = 0
        // Feet on the ground: the clips were captured on another actor, so a stride can leave a figure's planted
        // foot a few centimetres under the street (or over it). Lift or lower the hips so the lower foot rests where
        // it does in the figure's own standing pose. Seated, swimming and dancing poses are left as they are.
        if (plant && !root.userData.dance && person.position.y === 0 && person.rotation.x === 0) {
          plant.hips.updateWorldMatrix(true, true)
          let low = Infinity
          for (const [bone, rest] of plant.feet) { tmpFoot.setFromMatrixPosition(bone.matrixWorld); person.worldToLocal(tmpFoot); low = Math.min(low, tmpFoot.y - rest) }
          if (Number.isFinite(low)) {
            const fix = low < 0 ? Math.min(-low, PLANT_MAX / person.scale.y) : gait <= 1 ? -Math.min(low, PLANT_MAX / person.scale.y) : 0
            plant.hips.position.y += fix
          }
        }
        // Dancing (root.userData.dance, the player's Dance button or a friend's synced emote): posed on top
        // of the idle clip right after each update, so it never builds up between frames.
        if (root.userData.dance && !moving) { danceT += Math.max(0.016, dt); rig ??= limbs(person); if (rig) dancePose(person, rig, danceT) }
        else if (danceT) { danceT = 0; person.rotation.z = 0 }
      }
    }).catch(() => { if (pending === name) pending = null; if (!root.userData.person) { bodyRef.visible = true; opts.appearanceReady?.() } })
  }

  const first = (root.userData.look as Look | undefined) ?? opts.look
  // Scenes that use a posed stand-in for the player (the cliff climber, the skydiver) dress it from this.
  root.userData.ownFigure = () => { const look = (root.userData.look as Look | undefined) ?? opts.look ?? {}; return { model: figure(model, look), look, height: opts.height ?? 1.74 } }
  // Remember the starting look too, so a temporary outfit (swimwear in a pool) can be put on and taken off again.
  if (first && !root.userData.look) root.userData.look = first
  root.userData.applyLook = (next: Look) => {
    root.userData.look = next
    const want = figure(model, next)
    const person = root.userData.person as THREE.Object3D | undefined
    if (pending === want) return // already on its way: it will wear root.userData.look, or this look
    if (want !== mounted || !person || (person.userData.studioDetailed && next.couture)) { mount(want, next); return }
    const mesh = person.getObjectByName('Person') as THREE.SkinnedMesh | undefined
    if (mesh) {
      const painted = paint(mesh, mesh.userData.template as Template, next, detail)
      if (opts.appearanceReady) void painted.then(() => { if (root.userData.look === next && root.userData.person === person) opts.appearanceReady?.() })
      void dressBeads(person, mesh.userData.template as Template, next.couture)
    }
  }
  mount(figure(model, first), first)
}

// Rays (the camera's wall check every frame, taps) meet a person as a body-sized capsule of spheres, not their
// skinned triangles: three.js skins every vertex on the CPU to test a SkinnedMesh, and the camera ray starts at
// the player's own head, so it paid that for the player's body (and anyone close) on every frame.
const rayTmp = new THREE.Vector3(), rayHit = new THREE.Vector3(), raySphere = new THREE.Sphere()
function bodyRaycast(this: THREE.Object3D, rc: THREE.Raycaster, out: THREE.Intersection[]): void {
  const root = (this.userData.bodyRoot as THREE.Object3D | undefined) ?? this
  root.getWorldPosition(rayTmp)
  const h = (this.userData.bodyH as number | undefined) ?? 1.74
  let best: THREE.Intersection | null = null
  for (const f of [0.22, 0.5, 0.78]) {
    raySphere.center.set(rayTmp.x, rayTmp.y + h * f, rayTmp.z); raySphere.radius = h * 0.17
    const p = rc.ray.intersectSphere(raySphere, rayHit)
    if (!p) continue
    const d = rc.ray.origin.distanceTo(p)
    if (d < rc.near || d > rc.far || (best && d >= best.distance)) continue
    best = { distance: d, point: p.clone(), object: this }
  }
  if (best) out.push(best)
}

// Shared per-frame view info for mixer LOD (set once per frame by the render loop; no allocations per person).
const viewFrustum = new THREE.Frustum()
const viewMat = new THREE.Matrix4()
const viewPos = new THREE.Vector3()
const lodSphere = new THREE.Sphere(new THREE.Vector3(), 1.2)
let viewReady = false
export function setMixerViewer(camera: THREE.Camera): void {
  viewMat.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
  viewFrustum.setFromProjectionMatrix(viewMat)
  viewPos.setFromMatrixPosition(camera.matrixWorld)
  viewReady = true
}
const COARSE = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches
function mixerLod(root: THREE.Object3D): number {
  if (!viewReady || root.userData.player || root.userData.cinematic) return 0
  root.getWorldPosition(lodSphere.center)
  lodSphere.center.y += 0.9
  if (!viewFrustum.intersectsSphere(lodSphere)) return 0.5
  const d = lodSphere.center.distanceToSquared(viewPos)
  // Computers animate everyone near and mid-distance at full rate (choppy runners read as lag on a big screen);
  // phones keep the lighter schedule.
  if (!COARSE) return d > 2500 ? 0.1 : d > 1225 ? 0.033 : 0
  // Phones: full rate to 25 m, 30 fps to 40 m, then 12 fps (8 fps from 18 m out read as the game freezing).
  return d > 1600 ? 0.08 : d > 625 ? 0.033 : 0
}

type Limbs = { sides: Array<{ upper: THREE.Object3D; fore: THREE.Object3D; hand: THREE.Object3D; thigh: THREE.Object3D; knee: THREE.Object3D; foot: THREE.Object3D; side: number }> }
function limbs(person: THREE.Object3D): Limbs | null {
  const get = (n: string) => person.getObjectByName(n)
  const hips = get(B.hips)
  if (!hips) return null
  const mid = hips.getWorldPosition(new THREE.Vector3())
  const right = new THREE.Vector3(1, 0, 0).applyQuaternion(person.getWorldQuaternion(new THREE.Quaternion()))
  const sides: Limbs['sides'] = []
  for (const k of ['L', 'R']) {
    const upper = get(`Bip01_${k}_UpperArm`), fore = get(`Bip01_${k}_Forearm`), hand = get(`Bip01_${k}_Hand`), thigh = get(`Bip01_${k}_Thigh`), knee = get(`Bip01_${k}_Calf`), foot = get(`Bip01_${k}_Foot`)
    if (!upper || !fore || !hand || !thigh || !knee || !foot) return null
    // Which side of the body this arm is on, from where it actually is.
    const side = Math.sign(upper.getWorldPosition(new THREE.Vector3()).sub(mid).dot(right)) || 1
    sides.push({ upper, fore, hand, thigh, knee, foot, side })
  }
  return { sides }
}

const vA = new THREE.Vector3(), vB = new THREE.Vector3(), vDir = new THREE.Vector3()
const vUp = new THREE.Vector3(0, 1, 0)
const qWorld = new THREE.Quaternion(), qParent = new THREE.Quaternion(), qTurn = new THREE.Quaternion()
/** Turn `bone` so that the segment from it to `child` points along the world direction `want`. */
/** One frame of a dance at time t (s): about 132 beats a minute, alternating eight beats of pumping fists with
 * eight of hands up and waving; the body sways and the head nods on the beat. */
const dQ = new THREE.Quaternion(), dR = new THREE.Vector3(), dF = new THREE.Vector3(), dD = new THREE.Vector3()
function dancePose(person: THREE.Object3D, rig: Limbs, t: number): void {
  const beat = t * 2.2, sway = Math.sin(beat * Math.PI)
  person.rotation.z = sway * 0.06
  person.updateMatrixWorld(true)
  person.getWorldQuaternion(dQ)
  dR.set(1, 0, 0).applyQuaternion(dQ).normalize(); dF.set(0, 0, 1).applyQuaternion(dQ).normalize()
  const dir = (r: number, u: number, f: number) => dD.set(0, 0, 0).addScaledVector(dR, r).addScaledVector(vUp, u).addScaledVector(dF, f).normalize().clone()
  const handsUp = Math.floor(beat / 8) % 2 === 1
  for (const s of rig.sides) {
    const pump = Math.max(0, Math.sin(beat * Math.PI + (s.side > 0 ? 0 : Math.PI)))
    if (handsUp) {
      aim(s.upper, s.fore, dir(s.side * 0.45, 0.88, 0.1))
      aim(s.fore, s.hand, dir(s.side * (0.15 + 0.4 * Math.sin(beat * Math.PI * 0.5 + s.side)), 0.95, 0.06))
    } else {
      aim(s.upper, s.fore, dir(s.side * 0.32, -0.6 + 0.55 * pump, 0.5))
      aim(s.fore, s.hand, dir(-s.side * 0.12, 0.35 + 0.55 * pump, 0.75))
    }
  }
}
export function aim(bone: THREE.Object3D, child: THREE.Object3D, want: THREE.Vector3): void {
  bone.getWorldPosition(vA); child.getWorldPosition(vB)
  vDir.subVectors(vB, vA).normalize()
  qTurn.setFromUnitVectors(vDir, want)
  bone.parent!.getWorldQuaternion(qParent)
  // local' = parent^-1 * turn * parent * local
  bone.quaternion.premultiply(qWorld.copy(qParent).invert().multiply(qTurn).multiply(qParent))
  bone.updateMatrixWorld(true)
}

/**
 * A still, posed person for a room (worshippers, shop mannequins, the mentor): one skinned mesh, no animation
 * mixer afterwards. `stand` is a relaxed standing pose from the idle clip; `pray` folds the hands over the
 * chest; `kneel` sits back on the heels with the hands on the thighs. `mono` paints skin and hair one colour
 * (a shop mannequin). Returns at once and fills in when the model has loaded.
 */
export type StillPose = 'stand' | 'pray' | 'kneel' | 'cheer' | 'sit' | 'pitch' | 'clap' | 'wave' | 'phone' | 'serve'
export function posedHuman(model: HumanModel, o: { pose: StillPose; seatY?: number; look?: Look; height?: number; cap?: number; mono?: number; detail?: number; extras?: Extras; restHands?: boolean; onReady?: () => void }): THREE.Group {
  const root = new THREE.Group()
  const look: Look | undefined = o.mono !== undefined ? { skin: o.mono, hair: o.mono, ...o.look } : o.look
  void load(figure(model, look)).catch(error => {
    if (model === 'zahra-mentor-official') return load('woman2')
    throw error
  }).then((t) => {
    const person = cloneSkinned(t.scene) as THREE.Group
    person.scale.setScalar((o.height ?? 1.74) / t.height)
    const mesh = person.getObjectByName('Person') as THREE.SkinnedMesh
    mesh.castShadow = true
    mesh.frustumCulled = false
    mesh.userData.template = t
    mesh.raycast = bodyRaycast; mesh.userData.bodyRoot = person; mesh.userData.bodyH = o.height ?? 1.74
    const painted = paint(mesh, t, look, o.detail ?? 0.5)
    const beaded = look?.couture ? dressBeads(person, t, look.couture) : Promise.resolve()
    root.add(person)
    // Start from a moment of the idle clip: weight on both feet, arms hanging naturally.
    const idle = t.clips.find((c) => c.name === 'Idle')
    if (idle) {
      const mixer = new THREE.AnimationMixer(person)
      mixer.clipAction(idle).play()
      mixer.setTime((Math.abs(Math.sin(root.id * 12.9898)) * 0.9 + 0.05) * idle.duration)
    }
    root.updateMatrixWorld(true)
    const rig = limbs(person)
    if (!rig) return
    person.getWorldQuaternion(qWorld)
    const right = new THREE.Vector3(1, 0, 0).applyQuaternion(qWorld).normalize()
    const fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(qWorld).normalize()
    const dir = (r: number, u: number, f: number) => new THREE.Vector3().addScaledVector(right, r).addScaledVector(vUp, u).addScaledVector(fwd, f).normalize()
    if (o.pose === 'kneel') {
      // Sit back on the heels: thighs forward and a little down, shins folded back under them along the floor.
      for (const s of rig.sides) {
        aim(s.thigh, s.knee, dir(s.side * 0.06, -0.36, 0.93))
        aim(s.knee, s.foot, dir(s.side * 0.02, -0.16, -0.98))
      }
      root.updateMatrixWorld(true)
      // Rest the knees on the floor.
      const knee = rig.sides[0]!.knee.getWorldPosition(new THREE.Vector3())
      const base = root.getWorldPosition(new THREE.Vector3())
      person.position.y += (0.085 - (knee.y - base.y)) / (root.scale.y || 1)
      root.updateMatrixWorld(true)
    }
    if (o.pose === 'sit') {
      // Seated: thighs forward along the seat, shins down to the floor; then the hips go to the seat height.
      for (const s of rig.sides) {
        aim(s.thigh, s.knee, dir(s.side * 0.06, -0.1, 0.99))
        aim(s.knee, s.foot, dir(s.side * 0.02, -0.98, 0.14))
      }
      root.updateMatrixWorld(true)
      const hp = person.getObjectByName(B.hips)?.getWorldPosition(new THREE.Vector3())
      const base = root.getWorldPosition(new THREE.Vector3())
      if (hp) person.position.y += ((o.seatY ?? 0.48) + 0.1 - (hp.y - base.y)) / (root.scale.y || 1)
      root.updateMatrixWorld(true)
    }
    for (const s of rig.sides) {
      if (o.pose === 'sit') {
        if(o.restHands){
          // Fit to each passenger's actual arm and seated thigh lengths. This is
          // a one-time two-bone pose, not a second per-frame animation mixer.
          const shoulder=s.upper.getWorldPosition(new THREE.Vector3()), elbow0=s.fore.getWorldPosition(new THREE.Vector3())
          const hand0=s.hand.getWorldPosition(new THREE.Vector3()), thigh=s.thigh.getWorldPosition(new THREE.Vector3()), knee=s.knee.getWorldPosition(new THREE.Vector3())
          const l1=shoulder.distanceTo(elbow0),l2=elbow0.distanceTo(hand0)
          const target=thigh.clone().lerp(knee,.67).addScaledVector(vUp,.067).addScaledVector(right,s.side*.018)
          const axis=target.clone().sub(shoulder),d=THREE.MathUtils.clamp(axis.length(),Math.abs(l1-l2)+.001,l1+l2-.001)
          axis.normalize()
          const bend=right.clone().multiplyScalar(s.side*.55).addScaledVector(vUp,-.85)
          bend.addScaledVector(axis,-bend.dot(axis)).normalize()
          const along=(l1*l1-l2*l2+d*d)/(2*d), height=Math.sqrt(Math.max(0,l1*l1-along*along))
          const elbow=shoulder.clone().addScaledVector(axis,along).addScaledVector(bend,height)
          const wrist=shoulder.clone().addScaledVector(axis,d)
          aim(s.upper,s.fore,elbow.sub(shoulder).normalize())
          aim(s.fore,s.hand,wrist.sub(s.fore.getWorldPosition(new THREE.Vector3())).normalize())
        }else{
          aim(s.upper, s.fore, dir(s.side * 0.14, -0.86, 0.48))
          aim(s.fore, s.hand, dir(-s.side * 0.16, -0.32, 0.93))
        }
      } else if (o.pose === 'pray') {
        aim(s.upper, s.fore, dir(s.side * 0.22, -0.93, 0.28))
        aim(s.fore, s.hand, dir(-s.side * 0.86, 0.22, 0.46))
      } else if (o.pose === 'kneel') {
        aim(s.upper, s.fore, dir(s.side * 0.2, -0.93, 0.3))
        aim(s.fore, s.hand, dir(-s.side * 0.2, -0.42, 0.88))
      } else if (o.pose === 'cheer') {
        // Hands up at a party: upper arms out and up, forearms straight up.
        aim(s.upper, s.fore, dir(s.side * 0.55, 0.8, 0.12))
        aim(s.fore, s.hand, dir(s.side * 0.12, 0.98, 0.1))
      } else if (o.pose === 'pitch') {
        // Selling an idea: one arm up and forward pointing at the sky, the other hand out in front, palm up.
        if (s.side > 0) { aim(s.upper, s.fore, dir(s.side * 0.3, 0.45, 0.84)); aim(s.fore, s.hand, dir(s.side * 0.12, 0.8, 0.58)) }
        else { aim(s.upper, s.fore, dir(s.side * 0.28, -0.86, 0.42)); aim(s.fore, s.hand, dir(s.side * 0.32, -0.1, 0.94)) }
      } else if (o.pose === 'clap') {
        // Clapping: elbows down by the ribs, forearms in so the hands meet in front of the chest.
        aim(s.upper, s.fore, dir(s.side * 0.2, -0.8, 0.56))
        aim(s.fore, s.hand, dir(-s.side * 0.5, 0.32, 0.8))
      } else if (o.pose === 'wave') {
        // A friendly wave with one hand; the other arm hangs easy.
        if (s.side > 0) { aim(s.upper, s.fore, dir(s.side * 0.82, 0.38, 0.28)); aim(s.fore, s.hand, dir(s.side * 0.2, 0.96, 0.18)) }
        else { aim(s.upper, s.fore, dir(s.side * 0.14, -0.98, 0.1)); aim(s.fore, s.hand, dir(s.side * 0.06, -0.9, 0.42)) }
      } else if (o.pose === 'serve') {
        // A counter handoff: elbows low, forearms forward, hands meet around a takeaway bag.
        aim(s.upper,s.fore,dir(s.side*.15,-.64,.75))
        aim(s.fore,s.hand,dir(-s.side*.19,.10,.98))
      } else if (o.pose === 'phone') {
        // Filming on a phone: both hands up in front of the face.
        aim(s.upper, s.fore, dir(s.side * 0.22, -0.62, 0.75))
        aim(s.fore, s.hand, dir(-s.side * 0.32, 0.6, 0.73))
      }
    }
    // Optional Studio counter scene: use two actual rig poses rather than moving a
    // frozen statue. Call only when the animated server is near the player.
    if (o.pose === 'serve' && __STUDIO_TITLE__) {
      const arms = rig.sides.flatMap(s => [s.upper,s.fore])
      const ready = arms.map(b => b.quaternion.clone())
      for (const s of rig.sides) {
        aim(s.upper,s.fore,dir(s.side*.05,-.36,.93))
        aim(s.fore,s.hand,dir(-s.side*.18,-.08,.98))
      }
      const reach = arms.map(b => b.quaternion.clone())
      arms.forEach((b,i)=>b.quaternion.copy(ready[i]!))
      root.userData.serveReach = (amount:number) => {
        arms.forEach((b,i)=>b.quaternion.copy(ready[i]!).slerp(reach[i]!,THREE.MathUtils.clamp(amount,0,1)))
      }
    }
    if (o.cap !== undefined && t.name !== 'kurta') {
      // Kufi: a small round cap on the crown, fixed to the head bone.
      const head = person.getObjectByName(B.head)
      if (head) {
        person.updateMatrixWorld(true)
        const hp = head.getWorldPosition(new THREE.Vector3())
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.086, 0.096, 0.07, 12), new THREE.MeshStandardMaterial({ color: o.cap, roughness: 0.9 }))
        cap.position.copy(root.worldToLocal(hp.clone().add(new THREE.Vector3(0, (t.crown - 0.03) * person.scale.y, 0)).addScaledVector(fwd, 0.012)))
        root.add(cap)
        head.attach(cap)
      }
    }
    if (o.extras) jewels(person, t, o.extras)
    window.dispatchEvent(new Event('gd-avatar-ready'))
    void Promise.all([painted, beaded]).then(() => o.onReady?.())
  }).catch(() => { o.onReady?.() /* the room simply has one figure fewer */ })
  return root
}

/** Let go of a posed figure's own texture (shop photographs make many and keep none). */
export function releaseHuman(root: THREE.Object3D): void {
  const mesh = root.getObjectByName('Person') as THREE.SkinnedMesh | undefined
  const t = mesh?.userData.template as Template | undefined
  if (mesh && t) void paint(mesh, t, undefined, 1)
}
