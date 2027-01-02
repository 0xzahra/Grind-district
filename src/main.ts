import { sceneReflectionIntensity } from './roomLighting.ts'
import {cityOverviewFit,outerDistrictFit,overviewInput,overviewPose,overviewZoom,type CityOverview} from './cityOverview.ts'
import './cityOverview.css'
import { clampRoomCameraEye } from './roomCameraBounds.ts'
import './cityStatsDashboard.css'
import type { DistrictExplorer } from './districtExplorer.ts'
import { cityMentor } from './cityMentor.ts'
import { scamInboxReady } from './scamInboxPractice.ts'
import { buildCityGallery, type CityGallery } from './cityGallery.ts'
import { startForYou, forYouPreview, paintForYou, observe as observeYou } from './forYou.ts'
import { FAR } from './regionMap.ts'
import { SHOW_AIRPORT } from './metroRoute.ts'
import { CAFE_NAME, QUEST_CAFE } from './cafeFlag.ts'
import { t as translate } from './i18n.ts'
import { nextMission, PATH_LESSONS } from './worlds.ts'
import { mountFeaturedLesson } from './featuredLesson.ts'
import { step as journeyStep } from './journey.ts'
import { createDriveUi, nearestRoad, planRoute } from './drive.ts'
import { talkGestures, sayLine } from './gestures.ts'
import { createGarden } from './cityGrowth.ts'
import { RANKS, RANK_START, todayTasks } from './logic.ts'
import { lessonDisplayTitle } from './lessonDisplayTitle.ts'
import { gameWalletChip } from './privyWallet.ts'
import { studioRealWalletCard, renderStudioBuyBalance } from './studioWalletPacks.ts'
import { nearWalletChip } from './nearWallet.ts'
import { openFriends } from './messages.ts'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { MIN_BOOM, overHead, travelBeforeWall } from './cameraBoom.ts'
import { resumeMusicOnFirstTap } from './music.ts'
import { speakNpc, stopNpcSpeech, stopPassingSpeech } from './speech.ts'
import { setAmbientPlace, setAmbientEnv, ensureAmbientOnGesture } from './ambient-audio.ts'
import { createWeather } from './weather.ts'
import { createCarbonClimate } from './carbonClimate.ts'
import { foliageMaterial } from './trees.ts'
import { canGraduate, graduatedOn } from './diploma.ts'
import { setMixerViewer, posedHuman, releaseHuman, upgradeToHuman, type HumanModel, type Look, type Extras } from './humans.ts'
import { createZuri } from './zuri.ts'
import { createMentorCard, tourSeen } from './mentor.ts'
import { nextStep } from './objective.ts'
import { FREE_WILL_PRICE, buyFreeWill, ownsFreeWill, settleAway, markSeen } from './freeWill.ts'
import { setCityPhase } from './cityClock.ts'
import { attachBountyNet, receiveBounty } from './bountyBoard.ts'
import { createAvatar, type Avatar } from './avatars.ts'
import { loadSkinPermissions } from './skins.ts'
import { NFT_COLLECTIONS_ENABLED } from './nft.ts'
import { createAgentCompanion, createRemoteAgents } from './agent.ts'
import { streetHeight } from './galleryPlan.ts'
import { updateStudioDoors } from './studioDoor.ts'
import { MAP_LIMIT } from './minimap.ts'
import { publishProfile, setCharacterSource } from './share.ts'
import { startPrayerReminders } from './prayer.ts'
import { FAITH_PLACES } from './world.ts'
import { startMoments, initCareer, renderCareer, renderFeed, onCareer, feedRankUp, setStepSource } from './career.ts'
import { createNotificationInbox } from './notificationInbox.ts'
import { notificationAction } from './notificationActions.ts'
import { cityUpdateAction, cityUpdateIndex, type CityUpdate } from './cityUpdateActions.ts'
import { getNotes, markRead, setNoteFollow, mountNotifications, notify, onNotesChange, unreadCount } from './notify.ts'
import { createDrone, releaseDrone, spinDrone } from './drones.ts'
import { tagPlayer } from './player.ts'
import { assetUrl } from './assets.ts'
import { startFlat } from './flat.ts'
import { startCityTour } from './cityTour.ts'
import './cityTour.css'
import { cityInputBlocked, createInput } from './input.ts'
import { arrivalOverlay, showStudioFirstStep, STUDIO_ARRIVAL_MS, MOBILE_STUDIO_ARRIVAL_MS } from './studioArrival.ts'
import { mountStudioHud } from './studioHud.ts'
import { mountStudioPhoneMenu } from './studioPhoneMenu.ts'
import { money, decodeShare, rankFor, seasonAt, wearsPlate, type DroneId, type Graphics, type SkillId } from './logic.ts'
import { drawMinimap, bakeSatellite, satelliteUrl } from './minimap.ts'
import { GUIDE } from './guide.ts'
import { HOUSES, homeUnit } from './houses.ts'
import { lessonRoutes } from './lessonLinks.ts'
import { createNet } from './net.ts'
import { encodeShare, VEHICLES } from './logic.ts'
import type { Ride, RideOpts } from './ride.ts'
import type { Homes, AreaId } from './homes.ts'
import type { Metro, StationId } from './metro.ts'
import { cleanLook, lookOf, setHomeInView, type HomeId, type HomeLook, type StyleId } from './homesShop.ts'
import { setLivePortraitMaker } from './livePortraits.ts'
import { dmUnread, mountMessages, openInbox, openThread, openProfile, playerPic, setPortraitMaker, setPresence } from './messages.ts'
import { createTraffic } from './traffic.ts'
import { applyEnvironment, createPost, createProbe } from './quality.ts'
import {createStudioPerformanceGovernor} from './studioPerformanceGovernor.ts'
import { createWatch } from './watch.ts'
import { createSkyline } from './skyline.ts'
import { setShopRenderer } from './itemPics.ts'
import { setLookRenderer } from './lookShots.ts'
import { createStreetProps } from './props.ts'
import { createStreetscape } from './streetscape.ts'
import { applyPrefs } from './prefs.ts'
import { createCrowd, label as nameLabel, SHOW_NPC_LEVELS, type CrowdInfo } from './npcs.ts'
import { CITIZENS } from './citizens.ts'
import { blocked, CITY_LIMIT, PLAYER_R, resolveCollision, steerAround, walkable, walkPockets, type Obstacle } from './physics.ts'
import { autoPerformance, integratedGpu, liteOn, noteGpu, noteStruggling, setLiteNow } from './deviceTier.ts'
import { onActivity, subscribe, setTime, getSave, balanceSplit, loadSave, rememberPlace, rememberHome, setGraphics, tickMarket, spendInGame, bonusXp, isAccountBound, slotKey } from './state.ts'
import { mountUi, applyDriveAlpha } from './ui.ts'
import { claimDaily, loginState } from './luxury.ts'
import { createWorld, districtName, type Hotspot } from './world.ts'
import { createInteriors, STREET } from './interiors.ts'
import { createMarket } from './market.ts'
import { createMcGrindAds } from './mcgrindAds.ts'
import { createAmbient } from './ambient.ts'
import { PLAZA_BENCH_LEN, STREET_BENCH_LEN, benchSlots, pickBenchSlot, createSeating, kioskSeats, plazaSeats, seatSpot, workoutSpots, type Seat } from './seating.ts'
import { tickTvs } from './tv.ts'
import { tickWater } from './water.ts'
import { createPhysicalSky } from './sky.ts'
import { startNeeds, tickNeeds, adjust as adjustNeeds, paintNeedsCard, renderNeeds, onNeeds } from './needs.ts'
import { startCashAlert } from './sfx.ts'
import { startReputation } from './rep.ts'
import { renderHoldings } from './walletHoldings.ts'
import { renderRankRoad } from './walletRanks.ts'
import { createEstate } from './estate.ts'
import { createBeach } from './beach.ts'
import './style.css'
import './glass.css'
import { walletQuickKeys } from './walletQuick.ts'
import './cityBalanceCompact.css'
import { createCamRays } from './camRays.ts'
import { sweepScene } from './batch.ts'
import { createPortrait } from './portrait.ts'
import { watchUpdates } from './update.ts'
import { installLayers } from './layers.ts'
import { formatStatsRows, isPublicStats, statsCard, statsCaption, type PublicStats } from './statsPanel.ts'
import { startPersona, note as personaNote, notePlace, notePanel } from './persona.ts'
import { initStaff } from './staff.ts'
import { createPassCard } from './passCard.ts'
import { mountFirstLessonCard } from './firstLessonCard.ts'
watchUpdates()

// Faster to get around (owner request, 8 Nov): walk 2.7 -> 3.0, run 5.5 -> 7.2 m/s. Both stay inside the
// range the walk/run clips can match without feet sliding (walk clip up to ~3.0 m/s, run clip up to ~7.3 m/s).
const WALK = 3.0
const RUN = 7.2
// Tap the ground and you go there at a light jog (2.4 m/s): a stroll at 1.65 m/s read as slow on screen.
// The joystick and keys still walk, jog and run by how far they are pushed.
const TAP_WALK = 2.1

let snapNext = false
let topupChunk: Promise<typeof import('./topup.ts')> | null = null
const topupModule = () => (topupChunk ??= import('./topup.ts').catch((e: unknown) => { topupChunk = null; throw e }))
// Top-up chunk loads only when the balance / top-up UI opens (keeps opening card off the critical path).

function must<T extends Element>(selector: string): T {
  const node = document.querySelector<T>(selector)
  if (!node) throw new Error(`Missing ${selector}`)
  return node
}

/** Things the camera boom ignores: people (they walk by) and leaf cards (see-through foliage). */
function passesCamera(obj: THREE.Object3D): boolean {
  const mat = (obj as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined
  if (mat && !Array.isArray(mat) && mat.userData?.foliage) return true
  for (let o: THREE.Object3D | null = obj; o; o = o.parent) if (o.userData.camPass) return true
  return false
}

function isUnder(root: THREE.Object3D, obj: THREE.Object3D): boolean {
  let current: THREE.Object3D | null = obj
  while (current) {
    if (current === root) return true
    current = current.parent
  }
  return false
}

function withTimeout<T>(work: Promise<T>, ms: number, fallback: () => T, what: string): Promise<T> {
  return new Promise((resolve) => {
    const timer = window.setTimeout(() => {
      console.warn(`[grind] ${what} timed out after ${ms} ms; continuing without it.`)
      resolve(fallback())
    }, ms)
    work.then((value) => { clearTimeout(timer); resolve(value) }, (error) => {
      clearTimeout(timer)
      console.error(`[grind] ${what} failed; continuing without it.`, error)
      resolve(fallback())
    })
  })
}

function blankTexture(): THREE.Texture {
  const t = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1)
  t.needsUpdate = true
  return t
}

async function loadTexture(url: string): Promise<THREE.Texture> {
  const resolved = url === '/brand/shrimp.png'
    ? await assetUrl(url, '/brand/shrimp.b64', 'image/png', 0x89)
    : url
  const loader = new THREE.TextureLoader()
  return new Promise((resolve, reject) => {
    loader.load(resolved, (texture) => {
      texture.colorSpace = THREE.SRGBColorSpace
      resolve(texture)
    }, undefined, () => reject(new Error('Could not load the district mark.')))
  })
}

function createRenderer(canvas: HTMLCanvasElement): THREE.WebGLRenderer | null {
  // Real game canvas only — never allocate+lose a probe context (that burned Mac GL).
  const studioMobile=__STUDIO_TITLE__&&window.matchMedia('(pointer: coarse)').matches
  const studioMobileLow=studioMobile&&getSave().graphics==='low'
  const tries: WebGLContextAttributes[] = [
    // Studio phones use the existing FXAA compositor on Medium/High instead of redundant
    // default-framebuffer multisampling. Low uses the lightweight direct-render path.
    ...(studioMobile?[{antialias:false,powerPreference:studioMobileLow?'low-power':'high-performance',failIfMajorPerformanceCaveat:false,alpha:false} as WebGLContextAttributes]:[]),
    // Lite (low-end phones, deviceTier.ts): no MSAA, the single biggest per-pixel saving after resolution.
    ...(liteOn() ? [{ antialias: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: false, alpha: false } as WebGLContextAttributes] : []),
    { antialias: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: false, alpha: false },
    { antialias: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: false, alpha: false },
    { antialias: false, failIfMajorPerformanceCaveat: false, alpha: false },
    { antialias: false, alpha: true },
  ]
  for (const attributes of tries) {
    try {
      const renderer = new THREE.WebGLRenderer({ canvas, ...attributes })
      // Shader error checks make the browser finish every shader compile on the spot (seconds on a phone at
      // start-up). They only matter while developing, so the live game skips them.
      renderer.debug.checkShaderErrors = import.meta.env.DEV
      const gl = renderer.getContext() as WebGLRenderingContext | null
      if (!gl || gl.isContextLost?.()) { renderer.dispose(); continue }
      if (location.search.includes('stats')) (window as unknown as { __gdInfo: unknown }).__gdInfo = renderer.info
      return renderer
    } catch { continue }
  }
  return null
}

let abandoned = false

export async function startCity(onReveal: () => void, onFail: (error: unknown) => void = () => {}) {
  performance.mark('gd:start-fn')
  const canvas = must<HTMLCanvasElement>('#view')
  const boot = must<HTMLDivElement>('#boot')
  must<HTMLParagraphElement>('#boot-text')
  const hint = must<HTMLParagraphElement>('#hint')
  const caption = must<HTMLElement>('#caption')
  const captionTitle = must<HTMLHeadingElement>('#cap-title')
  const captionBody = must<HTMLParagraphElement>('#cap-body')
  const stick = must<HTMLDivElement>('#stick')
  const nub = must<HTMLDivElement>('#nub')
  const act = must<HTMLButtonElement>('#act')
  const map = must<HTMLCanvasElement>('#map')
  const sheet = must<HTMLElement>('#sheet')
  const toast = must<HTMLElement>('#toast')

  const prefer: Graphics = __STUDIO_TITLE__ ? 'high' : window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 900 ? 'low' : 'medium'
  loadSave(prefer)

  const touchQuery = window.matchMedia('(pointer: coarse)')
  const setTouch = () => {
    document.body.classList.toggle('touch', touchQuery.matches)
    stick.setAttribute('aria-hidden', 'false')
  }
  setTouch()
  touchQuery.addEventListener('change', setTouch)
  window.addEventListener('touchstart', () => {
    document.body.classList.add('touch')
    stick.setAttribute('aria-hidden', 'false')
  }, { passive: true })

  const hintCopy = () => (
    document.body.classList.contains('touch')
      ? 'Stick to walk. Drag the right side to look. The mint button enters.'
      : 'WASD to walk. Shift runs. Drag to look, or press C for mouse look. E enters.'
  )
  hint.textContent = hintCopy()

  // Don't block city boot on display fonts — system stack already paints HUD; optional faces hydrate later.
  void Promise.all([
    document.fonts.load('800 48px "Inter Variable"').catch(() => undefined),
    document.fonts.load('600 32px "Inter Variable"').catch(() => undefined),
  ])

  { const q = new URLSearchParams(location.search); const r = q.get('ref'); if (q.get('src') === 'invite' && r && /^[a-z0-9_]{3,20}$/.test(r)) localStorage.setItem('gd.invitedBy', r) }
  // Count the opened invite link for the friend who shared it, and give an invited player their welcome gift.
  void import('./referrals.ts').then((m) => { m.recordInviteOpen(); window.addEventListener('gd:revealed', () => window.setTimeout(() => void m.checkInviteGift((t) => ui.toast(t)), 5000), { once: true }) })
  performance.mark('gd:city-start')
  const cityRequest = new URLSearchParams(location.search)
  const guidedCity = cityRequest.get('tour') === 'zahra'
  const linkedLesson = cityRequest.get('lesson')
  const practiceParam=cityRequest.get('practice')
  const linkedPractice=practiceParam&&(practiceParam==='careerReality'||Object.hasOwn(lessonRoutes,practiceParam))?practiceParam:null
  // Title screen "Try the first lesson": open the starter lesson (or the player's next one) once the city shows.
  let tryFirstLesson = false
  try { tryFirstLesson = sessionStorage.getItem('gd.tryFirstLesson') === '1' } catch { /* private mode */ }
  let guide: ReturnType<typeof startCityTour> | undefined
  performance.mark('gd:context-request')
  const renderer = createRenderer(canvas)
  performance.mark('gd:context-created')
  if (!renderer) {
    if (guidedCity) throw new Error('WebGL 2 is unavailable for the city tour')
    await startFlat(onReveal)
    mountFirstLessonCard()
    return
  }
  renderer.outputColorSpace = THREE.SRGBColorSpace
  // A known low-end phone GPU switches this visit to Lite (and the next one starts without MSAA).
  if (noteGpu(renderer.getContext())) setLiteNow(true)
  performance.mark('gd:gpu-checked')
  // Studio uses the same filmic exposure through arrival and normal city play.
  renderer.toneMapping = __STUDIO_TITLE__ ? THREE.ACESFilmicToneMapping : THREE.NeutralToneMapping
  renderer.toneMappingExposure = __STUDIO_TITLE__ ? .94 : .84
  renderer.shadowMap.enabled = true
  // Three r186 removed PCFSoftShadowMap; PCF now provides the soft-filtered shadows.
  renderer.shadowMap.type = THREE.PCFShadowMap

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(52, 1, 0.1, 260)
  performance.mark('gd:mark-request')
  // The Studio world no longer uses this legacy texture (world.ts keeps the argument for compatibility).
  // Do not block its first frame on an unused fetch; the HUD, signs and screenshot logo still load normally.
  const mark = __STUDIO_TITLE__ ? blankTexture() : await withTimeout(loadTexture('/brand/shrimp.png'), 5000, blankTexture, 'District mark')
  performance.mark('gd:mark-ready')
  const image = mark.image as { width?: number; height?: number }
  const aspect = image.width && image.height ? image.height / image.width : 0.86
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  performance.mark('gd:renderer')
  const world = createWorld({
    scene,
    anisotropy: Math.min(16, renderer.capabilities.getMaxAnisotropy()),
    mark,
    aspect,
    reduceMotion,
    playable: true,
    homeUnit: __STUDIO_TITLE__&&getSave().signedUp?homeUnit(getSave().username)??undefined:undefined,
    rankLabel: rankFor(getSave().xp).label,
    getSeries: () => ({ unit: getSave().unitHist, meme: getSave().memeHist }),
  })
  let travelHook: (title: string, enter?: boolean) => void = () => {}
  performance.mark('gd:world')
  const crowd = createCrowd(scene, (x, z) => districtName(x, z), world.obstacles, world.hotspots)
  const greetBtn = document.createElement('button')
  greetBtn.type = 'button'; greetBtn.id = 'greet'; greetBtn.className = 'glass-fab greet-fab'; greetBtn.textContent = 'Greet'; greetBtn.hidden = true
  document.body.append(greetBtn)
  greetBtn.addEventListener('click', () => {
    if (ride?.driving || metro?.riding) return
    personaNote('greet')
    // Greetings are player-to-player flavour. With no real reply yet, keep lines neutral —
    // never event/announcement copy tied to the moment you tap Greet.
    const tips = [
      'Hi!',
      'Hello.',
      'Hey — welcome.',
      'Good to see you.',
      'Welcome to the district.',
      'Glad you stopped by.',
      'How is the grind?',
    ]
    const line = tips[Math.floor(Date.now() / 8000) % tips.length]!
    // The resident you greeted answers, in their own voice: a man's voice for a man, a woman's for a woman.
    const who = crowd.nearestPerson(avatar.object.position.x, avatar.object.position.z, 3)
    // One toast: the reply and the Social gain together (a second toast used to cover the reply at once).
    const gain = adjustNeeds({ social: 10 }, 'quiet')
    const said = who ? `${who.name}: ${line}` : line
    greetToast(gain ? `${said} · ${gain}` : said)
    const spoken=speakNpc(line, who ? { npc: `resident-${who.seed}`, gender: who.gender, seed: who.seed }
      : { npc: 'greet', gender: getSave().body === 'zuri' ? 'f' : 'm', seed: 1 })
    // You say hello (your mouth moves), then they answer face to face.
    avatar.object.userData.talkUntil = performance.now() + 900
    who?.say(line,spoken)
    greetShown = 0; greetCool = 20; greetBtn.hidden = true
  })
  let greetToast: (m: string) => void = () => {}
  let greetShown = 0
  let greetAway = 99
  let greetCool = 0
  let serverSpoke = -99
  const SERVER_LINES = ['Welcome to Grind Ring. Coffee, juice or tea?', 'Morning! The mint tea is fresh.', 'Good to see you. What can I get you?', 'Cold brew is on special today.']
  let npcCard: HTMLElement | null = null
  // Passing cards (passCard.ts): who the person beside you is, as you walk past.
  const passCard = createPassCard()
  let passT = 0
  const agentBot = createAgentCompanion(scene)
const apiAgents = createRemoteAgents(scene)
  performance.mark('gd:crowd-agents')
  const physSky = createPhysicalSky(scene, __STUDIO_TITLE__)
  for (const h of world.hotspots) {
    if (h.id === 'booth-learn') h.use = () => ui.open('learn')
    // Where the church and the masjid stood (removed 3 Dec): the Chain Atlas and the Builders Hub.
    if (h.id === 'chains') h.use = () => void import('./chains.ts').then((m) => m.openChainAtlas())
    if (h.id === 'builders') h.use = () => void import('./buildersHub.ts').then((m) => m.openBuildersHub())
  }
  createEstate(scene, { graphics: getSave().graphics, obstacles: world.obstacles, hotspots: world.hotspots, toast: (m) => ui.toast(m) })
  // The Graduation Garden at Campus grows a banner at each city-wide milestone of courses passed (see cityGrowth.ts).
  const garden = createGarden(scene, { graphics: getSave().graphics, obstacles: world.obstacles, hotspots: world.hotspots, toast: (m) => ui.toast(m) })
  const beach = createBeach(scene, getSave().graphics)
  const ambient = createAmbient(scene, world.obstacles, window.matchMedia('(pointer: coarse)').matches)
  const watch = createWatch(scene, getSave().graphics === 'low' ? 1 : 3)
  let nightLevel = 0
  const earDir = new THREE.Vector3()
  const skyline = createSkyline(scene, getSave().graphics)
  // Residents walk fixed waypoint lines with no runtime obstacle avoidance (citizens.ts), so keep
  // instanced street furniture off those lines at generation time instead (e.g. the bench-clipping report near Influencer row).
  const citizenWalkLines = CITIZENS.flatMap((c) => c.points.length < 2 ? [] : c.points.map((p, i) => {
    const next = c.points[(i + 1) % c.points.length]!
    return { x1: p.x, z1: p.z, x2: next.x, z2: next.z }
  }))
  createStreetProps(scene, { lamps: world.lampSpots, trees: world.treeSpots, obstacles: world.obstacles, graphics: getSave().graphics, walkLines: citizenWalkLines })
  createStreetscape(scene, { obstacles: world.obstacles, graphics: getSave().graphics })
  // McGrind's ads, in a few places only: one billboard, a board by its door and its two side walls (two draw calls).
  const flyerSpots = createMcGrindAds(scene, { obstacles: world.obstacles, graphics: getSave().graphics })
  performance.mark('gd:estate-beach-skyline-street')
  const traffic = createTraffic(scene, world.lanes, getSave().graphics)
  const weather = createWeather(scene, world.groundMat, matchMedia('(pointer: coarse)').matches ? 'low' : getSave().graphics)
  const carbonClimate = __STUDIO_TITLE__ ? createCarbonClimate(scene, foliageMaterial(), world.groundMat, weather, matchMedia('(pointer: coarse)').matches) : undefined
  let bob = 0
  let hemiBase = 1
  // ~10 real minutes per in-game day. GN time in Settings picks where the clock starts.
  const DAY_SECONDS = 600
  const phaseFor = (time: string) => (time === 'day' ? 0.42 : time === 'dusk' ? 0.74 : 0.02)
  const forced = new URLSearchParams(location.search).get('time')
  if (forced === 'day' || forced === 'dusk' || forced === 'night') setTime(forced)
  // A player who never picked a time starts in GM day and stays there. (New saves used to start at GN night with
  // a running clock, so phones opened onto a dark city.) GN night, Dusk and Auto in Settings still work as before.
  try { if (localStorage.getItem('gd.clock') === null) { localStorage.setItem('gd.clock', 'hold'); if (!forced) setTime('day') } } catch { /* private mode: the saved time stands */ }
  let dayPhase = phaseFor(getSave().timeOfDay)
  setCityPhase(dayPhase)
  // Phones: extra sky/ground fill so figures never go silhouette-black on dim mobile screens.
  const phoneFill = new THREE.HemisphereLight(__STUDIO_TITLE__ ? 0xfff3dc : 0xdfe6ee, __STUDIO_TITLE__ ? 0x6b8ba4 : 0x6b5a48, 0)
  phoneFill.visible = matchMedia('(pointer: coarse)').matches
  scene.add(phoneFill)
  const warmAmbient = new THREE.AmbientLight(0xffe2c0, 0.11) // warmer fill, toned down (Zahra: too bright)
  scene.add(warmAmbient)
  let lightAcc = 1
  // First task (GDD onboarding): until a course is passed, a floating gold marker hangs over the Campus door
  // and a prompt points there; walking up to the door opens the courses.
  const firstMarker = new THREE.Group()
  // A flat gold arrow painted on the ground a few metres out from the marker, on the player's side, pointing at it
  // (6 Dec: "add a direction mark on the ground"). Placed each frame in update; leaves with the marker.
  const groundArrow = (() => {
    const sh = new THREE.Shape(); sh.moveTo(0, 0.75); sh.lineTo(0.55, 0.1); sh.lineTo(0.2, 0.1); sh.lineTo(0.2, -0.65); sh.lineTo(-0.2, -0.65); sh.lineTo(-0.2, 0.1); sh.lineTo(-0.55, 0.1); sh.closePath()
    const m = new THREE.Mesh(new THREE.ShapeGeometry(sh).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xf2c879, transparent: true, opacity: 0.6, depthWrite: false, side: THREE.DoubleSide }))
    m.position.y = 0.035; m.renderOrder = 1; m.userData.ghost = true; m.visible = false
    return m
  })()
  // Explicit navigation gets a small gold pavement arrow at the next waypoint.
  // This is separate from first-course guidance and remains available after onboarding.
  const routeArrow = groundArrow.clone()
  routeArrow.name = 'guided-walk-direction'
  routeArrow.visible = false
  routeArrow.scale.setScalar(.7)
  scene.add(routeArrow)
  {
    // toneMapped left on (unlike other ghost/HUD markers) so this doesn't bloom into a hazy halo on Medium/High
    // while everything else in the scene is exposure- and AgX-graded: reported as "that ring is weird" on High.
    // Waypoint gem over the Campus door (not a spinning funnel): a slim gold diamond and a soft ring on the paving.
    const gold = new THREE.MeshStandardMaterial({ color: 0xf0cb80, emissive: 0xb08028, emissiveIntensity: 0.9, metalness: 0.7, roughness: 0.25 })
    // Bigger and higher than before (3 Dec: "I can't see the gold marker"): it clears the plaza trees.
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.6, 0).scale(1, 1.8, 1), gold); gem.position.y = 1.15
    const halo = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.15, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xf2c879, transparent: true, opacity: 0.5, depthWrite: false }))
    halo.position.y = 0.03
    // A soft gold beam of light rises from the Campus door, so the way is seen from anywhere in the plaza, over
    // rooftops and trees. One mesh, no texture: the fade to the sky is in its vertex colours.
    // A wide gold glow with a bright core, in one shape (one draw call); strong enough to read against sunlit walls.
    const H = 34
    const shade = (g: THREE.BufferGeometry, rgb: [number, number, number], a0: number, k: number) => {
      const ys = g.getAttribute('position'), cols = new Float32Array(ys.count * 4)
      for (let i = 0; i < ys.count; i++) cols.set([...rgb, a0 * Math.pow(1 - ys.getY(i) / H, k)], i * 4)
      return g.setAttribute('color', new THREE.BufferAttribute(cols, 4))
    }
    const beamGeo = mergeGeometries([
      shade(new THREE.CylinderGeometry(0.7, 1.1, H, 18, 6, true).translate(0, H / 2, 0), [1, 0.78, 0.3], 0.72, 1.25),
      shade(new THREE.CylinderGeometry(0.22, 0.34, H, 12, 6, true).translate(0, H / 2, 0), [1, 0.95, 0.72], 0.95, 1.05),
    ])!
    const beam = new THREE.Mesh(beamGeo, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false }))
    beam.position.y = 0; beam.renderOrder = 2; beam.userData.ghost = true
    if (__STUDIO_TITLE__) beam.material.opacity = .28 // remain a waypoint without washing out the central Campus plaque
    firstMarker.add(gem, halo, beam); firstMarker.position.set(0, 0, -40.4) // on the ground (6 Dec: it hung 6 m up and players could not see it)
    // The beam says what it is (owner, 3 Dec: "what is that glow line?"): a sign over the gem. It leaves with the
    // marker once the first lesson is passed.
    const sign = nameLabel('First lesson', 'Campus'); sign.position.y = 3.3; sign.renderOrder = 3; sign.userData.ghost = true
    // Readable across the plaza: it keeps about the same size on screen near and far (a name plate shrinks away).
    { const at = new THREE.Vector3(); sign.onBeforeRender = (_r, _s, cam) => { sign.getWorldPosition(at); const k = THREE.MathUtils.clamp(at.distanceTo(cam.position) * 0.05, 0.7, 3.2); sign.scale.set(k * 2.67, k, 1); sign.updateMatrixWorld() } }
    firstMarker.add(sign)
  }
  // Keep the Campus mentor at her existing spot. Unlike a posed figure this
  // instance has the shared female motion mixer (Idle, Walk and Talk).
  const zahraAvatar = createZuri()
  const ada = zahraAvatar.object
  const ZAHRA_REST = -0.35
  ada.position.set(1.9, 0, -40.9)
  zahraAvatar.face(Math.sin(ZAHRA_REST), Math.cos(ZAHRA_REST), 1, true)
  upgradeToHuman(zahraAvatar, 'zahra-mentor-official', {
    look: { figure: 'zahra-mentor-official' }, height: 1.68, detail: .7,
  })
  ada.userData.ghost = true
  scene.add(ada)
  // She is solid: players stop in front of her instead of walking into her (her waving hand went through heads).
  world.obstacles.push({ kind: 'circle', x: ada.position.x, z: ada.position.z, r: 0.4 })
  // Zahra's body language follows her voice in any language: nods and an open hand while she talks, a wave hello.
  const zahraMoves = talkGestures(ada, 'zahra')
  let serverMoves: ReturnType<typeof talkGestures> | null = null
  window.addEventListener('gd:gesture', (e) => { const g = (e as CustomEvent<string>).detail; if (g === 'wave' || g === 'nod' || g === 'point') zahraMoves.play(g) })
  {
    const server = posedHuman('man1', { pose: 'stand', height: 1.76, look: { top: 0x1f5a4c, bottom: 0x23262a, shoes: 0x16181b } })
    server.position.set(0.35, 0.2, 0.32)
    server.userData.ghost = true
    scene.add(server)
    serverMoves = talkGestures(server, 'server')
  }
  resumeMusicOnFirstTap()
  ensureAmbientOnGesture()
  const needsFirstCourse = () => !Object.values(getSave().skills).some((s) => s?.passed)
  // First city entry (once per device, before any lesson is passed): one next step only, the Learning Center.
  // The menu badge, the notifications banner, the daily-streak card and the featured tile wait until the
  // first lesson is passed or the next visit, so nothing competes with that one step.
  const firstEntry = (() => {
    if (__STUDIO_TITLE__ && (tryFirstLesson || linkedLesson || linkedPractice || guidedCity)) return false
    try {
      if (!needsFirstCourse() || localStorage.getItem('gd.firstEntry')) return false
      localStorage.setItem('gd.firstEntry', '1')
      return true
    } catch { return false }
  })()
  const studioArrival = __STUDIO_TITLE__ && firstEntry && !getSave().seenIntro && !guidedCity
    && !tryFirstLesson && !linkedLesson && !linkedPractice && !location.hash && !cityRequest.has('at')
  const useStudioMotion = studioArrival && !reduceMotion && !getSave().reduceMotion
  // Give the introductory 3D fly-in its own temporary budget on both screens, not a saved graphics downgrade.
  const mobileArrival = useStudioMotion && matchMedia('(pointer: coarse)').matches
  let arrivalBudget = useStudioMotion
  const quietStart = () => firstEntry && needsFirstCourse()
  if (firstEntry) {
    document.body.classList.add('first-entry')
    const lift = window.setInterval(() => { if (!quietStart()) { document.body.classList.remove('first-entry'); window.clearInterval(lift) } }, 2000)
  }
  let firstOpened = false // re-armed when the player walks away from Zahra, so closing the card is never a dead end
  if (needsFirstCourse()) {
    scene.add(firstMarker, groundArrow)
    if (!firstEntry) window.setTimeout(() => { if (needsFirstCourse()) notify('Meet Zahra at Campus', 'Follow the gold beam north of the fountain, or tap this notification to go to Campus.', 'first-task', 'place:Campus') }, 2500)
  }
  const calmSky = () => reduceMotion || getSave().reduceMotion
  // The sky (and so the season) stays where the player put it unless they choose Auto in Settings: the day
  // never turns to night, or summer to winter, on its own.
  const clockHeld = () => { try { return localStorage.getItem('gd.clock') !== 'auto' } catch { return true } }

  let avatar: Avatar = createAvatar(getSave().body, getSave().tint, getSave().luxury)
  if (NFT_COLLECTIONS_ENABLED) void loadSkinPermissions().then(() => { if (getSave().mask !== 'none') avatar.setMask(getSave().mask) })
  const pos = { x: getSave().posX, z: getSave().posZ }
  { // Test hook: ?at=x,z starts the player there (used by the automated screenshots).
    const at = new URLSearchParams(location.search).get('at')?.split(',').map(Number)
    if (at && at.length === 2 && at.every(Number.isFinite)) { pos.x = at[0]!; pos.z = at[1]! }
  }
  if (blocked(world.obstacles, pos.x, pos.z, PLAYER_R)) {
    pos.x = 0
    pos.z = 8
  }
  avatar.object.position.set(pos.x, 0, pos.z)
  if (wearsPlate(getSave().body)) tagPlayer(avatar.object, getSave().name, getSave().username)
  avatar.setMask(getSave().mask)
  scene.add(avatar.object)
  let follower: THREE.Group | null = null
  let followerKind: DroneId | 'none' = 'none'
  const syncDrone = () => {
    const kind = getSave().drone
    if (kind === followerKind) return
    if (follower) {
      releaseDrone(follower)
      follower = null
    }
    followerKind = kind
    // A drone you bought and equipped flies beside you (and is your camera in drone mode).
    if (kind === 'none') return
    follower = createDrone(kind)
    follower.scale.setScalar(2.2) // camera-drone size, easy to see beside you
    follower.position.set(pos.x + 0.8, 2.2, pos.z + 0.4)
    scene.add(follower)
  }
  syncDrone()

  window.addEventListener('gd:look', () => applyLook())
  // The character this player picked (figure and colours) goes out with their public profile: it is their picture
  // in other players' chats and on their profile.
  setCharacterSource(() => {
    const f = (avatar.object.userData.ownFigure as (() => { model: HumanModel; look: Look; height: number }) | undefined)?.()
    if (!f) return undefined
    const L = f.look as Record<string, unknown>, l: Record<string, unknown> = {}
    for (const k of ['skin', 'hair', 'top', 'bottom', 'shoes']) if (typeof L[k] === 'number') l[k] = L[k]
    for (const k of ['robe', 'kaftan', 'gown', 'studioSleeves']) if (L[k]) l[k] = true
    if (typeof L.couture === 'string') l.couture = L.couture
    const E=(avatar.object.userData.extras??{}) as Record<string,unknown>, e:Record<string,unknown>={}
    // Only already-visible cosmetic attributes, not wardrobe inventories or private account data.
    for(const k of ['hood','officialHood','studioHood','cap','shades','lens','visor','buds'])if(E[k]===true)e[k]=true
    for(const k of ['capColor','shadesColor'])if(typeof E[k]==='number')e[k]=E[k]
    return { m: f.model, h: f.height, l, e }
  })
  let arrivalProfile:Promise<boolean>|null=null
  setTimeout(() => { arrivalProfile=publishProfile() },4000)
  window.addEventListener('gd:player-appearance-ready',()=>{
    // If the first public snapshot preceded the slow texture/model load, refresh once
    // after the actual chosen character is ready, serialized behind the initial publish.
    if(arrivalProfile)void arrivalProfile.then(()=>isAccountBound()?publishProfile():false)
  },{once:true}) // pull the account look on a fresh device
  const applyLook = () => {
    const time = getSave().timeOfDay
    world.setLook({ time, season: seasonAt() })
    dayPhase = phaseFor(time)
    world.setDaylight(dayPhase)
    lightAcc = 1 // re-run the eased exposure/env update on the next frame
  }
  world.setDaylight(dayPhase)
  physSky.setPhase(dayPhase)
  applyEnvironment(renderer, scene)
  setShopRenderer(renderer, () => scene.environment)
  setLookRenderer(renderer, () => scene.environment)
  performance.mark('gd:traffic-weather-avatar')
  const post = createPost(renderer, scene, camera)
  performance.mark('gd:post')
  const probe = createProbe(() => getSave().graphics, (g) => { if (liteOn()||(__STUDIO_TITLE__&&!autoPerformance())) return; setGraphics(g); applyGraphics() })
  const studioGovernor=createStudioPerformanceGovernor()
  const applyGraphics = (recompile = true) => {
    // Lite (low-end phones) draws as Low whatever the saved setting, at 1x, with one lamp light.
    const lite = liteOn()
    const graphics = lite ? 'low' : getSave().graphics
    // The page knows the graphics level too: the glass panels blur the city only on Medium and High.
    document.documentElement.dataset.gfx = graphics
    const dpr = window.devicePixelRatio || 1
    const coarseDev = matchMedia('(pointer: coarse)').matches
    // Each tier must look and cost visibly different. Phones: 1x / 1.25x / 1.5x; desktops: 1x / 1.5x / 2x.
    // (Phones on High used to get 1.25x, below Medium's 1.5x, so High looked softer than Medium.)
    // Cap phone DPR harder so mid-range stays ~30+ FPS (High phone was 1.5× — still heavy with post).
    // Sharpness caps per tier. Phones used to draw the city at 1x on a 3x screen, which is what looked soft;
    // the post stack's resolution scaler (quality.ts) now steps down from these caps whenever frames run long.
    // High: on computers the screen's own density, up to 4K (3840x2160 worth of pixels); the scaler (quality.ts)
    // climbs there only while frames stay easy. Phones stay at 2x: smooth beats extra pixels on a small screen.
    const native4k = Math.max(1, Math.min(dpr, 3, Math.sqrt((3840 * 2160) / Math.max(1, window.innerWidth * window.innerHeight))))
    // Computers with graphics built into the processor keep High at 2x on Auto: the full 4K density made them crawl.
    const pcHigh = autoPerformance() && integratedGpu() ? Math.min(dpr, 2) : native4k
    const ratio = graphics === 'high' ? (coarseDev ? Math.min(dpr, 2) : pcHigh) : Math.min(dpr, graphics === 'low' ? (coarseDev ? 1.5 : 1.25) : (coarseDev ? 1.75 : 1.5))
    // Bound the cost of full-screen passes on tall, high-density phones.
    const mobileCap = Math.sqrt((__STUDIO_TITLE__ ? 480000 : 720000) / Math.max(1, innerWidth * innerHeight))
    const drawRatio = lite ? Math.min(dpr, 1) : coarseDev && autoPerformance() ? Math.min(ratio, Math.max(1, mobileCap)) : ratio
    const introRatio = arrivalBudget ? Math.min(drawRatio, 1, Math.sqrt(400000 / Math.max(1, innerWidth * innerHeight))) : drawRatio
    renderer.setPixelRatio(introRatio)
    // Real-time light budget: Low 3 street-lamp lights, Medium 4, High all 6 plus the 10 glow lights.
    // Every point light is paid for in every lit pixel, so this is the biggest lever on mid-range phones.
    world.setQuality(graphics, lite)
    skyline.setQuality(graphics)
    // Shadows only on high: the biggest single cost on mid-range Android.
    const shadows = !arrivalBudget && graphics !== 'low' && !matchMedia('(pointer: coarse)').matches
    renderer.shadowMap.enabled = shadows
    world.sun.castShadow = shadows
    const size = graphics === 'high' ? 2048 : 1024
    if (world.sun.shadow.mapSize.x !== size) {
      world.sun.shadow.mapSize.set(size, size)
      world.sun.shadow.map?.dispose()
      world.sun.shadow.map = null
    }
    renderer.setSize(window.innerWidth, window.innerHeight, false)
    post.configure(arrivalBudget ? 'low' : graphics, window.innerWidth, window.innerHeight, introRatio)
    // Shadows on or off change every material's shader: compile them all now, in the background where the
    // browser can, instead of one by one (a freeze each) as each comes into view.
    if (recompile && performance.getEntriesByName('gd:revealed').length) void renderer.compileAsync(scene, camera).catch(() => undefined)
  }
  // The browser can drop the 3D view's GPU context (phones under memory pressure, a driver reset). three.js asks
  // for it back; once it returns, the effects stack is rebuilt at a lower resolution and the shaders recompiled.
  // Until then a small note says so, and if it does not come back, a key reloads the city (the game is saved).
  let gpuNote: HTMLElement | null = null, gpuTimer = 0, gpuDropped = false
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault()
    gpuDropped = true
    window.clearTimeout(gpuTimer)
    gpuTimer = window.setTimeout(() => {
      gpuNote?.remove()
      gpuNote = document.createElement('div'); gpuNote.className = 'gpu-note'; gpuNote.setAttribute('role', 'status')
      const t = document.createElement('p'); t.textContent = 'Your phone paused the 3D view to free memory. Bringing it back…'
      const k = document.createElement('button'); k.type = 'button'; k.className = 'glass-btn primary'; k.textContent = 'Reload the city'; k.hidden = true
      k.onclick = () => location.reload()
      gpuNote.append(t, k); document.body.append(gpuNote)
      gpuTimer = window.setTimeout(() => { k.hidden = false }, 5000)
    }, 1200)
  })
  // Everything the GPU holds that the game cannot get back by itself: the reflected light (environment map, drawn
  // on the GPU), the sun's shadow map, the effects stack, and every uploaded picture (facades, ground, signs).
  // Facades are part metal, so without the environment map or their pictures they read as black blocks.
  // Pictures are sent again from the copies the game keeps (canvases and images); nothing is downloaded again.
  // While a menu holds the city still nothing redraws; after a refresh draw a few fresh frames (set once the loop exists).
  let redrawSoon = () => { /* set with the render loop */ }
  const refreshGpu = (why: string) => {
    try { applyEnvironment(renderer, scene, true) } catch (e) { console.warn('[grind] env', why, e) }
    try {
      const seen = new Set<THREE.Texture>()
      const touch = (t: unknown) => {
        const x = t as THREE.Texture | null | undefined
        if (!x || !(x as THREE.Texture).isTexture || seen.has(x) || (x as THREE.Texture & { isRenderTargetTexture?: boolean }).isRenderTargetTexture) return
        seen.add(x)
        const img = x.image as { width?: number; data?: unknown } | null | undefined
        if (img && (img.width || img.data) && !(x as THREE.CubeTexture).isCubeTexture) x.needsUpdate = true
      }
      if (scene.background instanceof THREE.Texture) touch(scene.background)
      scene.traverse((o) => {
        const m = (o as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined
        if (!m) return
        for (const mat of Array.isArray(m) ? m : [m]) {
          for (const k of Object.keys(mat)) { const v = (mat as unknown as Record<string, unknown>)[k]; if (v && (v as THREE.Texture).isTexture) touch(v) }
          // Shader-material uniforms, and the ones added in onBeforeCompile (the ground's stone, asphalt and grass),
          // which only the compiled program's uniform list knows about.
          for (const u of [(mat as THREE.ShaderMaterial).uniforms, (renderer.properties.get(mat) as { uniforms?: Record<string, { value?: unknown }> }).uniforms]) {
            if (u) for (const k of Object.keys(u)) touch(u[k]?.value)
          }
        }
      })
    } catch (e) { console.warn('[grind] textures', why, e) }
    try { world.sun.shadow.map?.dispose(); world.sun.shadow.map = null; renderer.shadowMap.needsUpdate = true } catch { /* no shadows */ }
    try { post.recover() } catch (e) { console.warn('[grind] post', why, e) }
  }
  // Blank-view watch. Some phones come back from another app with the 3D view a flat white (or black) sheet and no
  // lost-context report, so the recovery above never ran. After a return, a few drawn frames are sampled (16 pixels
  // read straight after drawing, only then): if every one is the same colour the effects stack and the pictures
  // are rebuilt; if the view is still blank a moment later, a key offers to reload the city (the game is saved).
  let blankAt = Infinity, blankStage = 0
  const px = new Uint8Array(4)
  const watchBlank = () => { blankStage = 0; blankAt = performance.now() + 900 }
  const viewBlank = (): boolean => {
    const gl = renderer.getContext()
    if (gl.isContextLost()) return false
    const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight
    if (w < 8 || h < 8) return false
    let lo = 765, hi = 0
    for (let i = 1; i <= 4; i++) for (let j = 1; j <= 4; j++) {
      gl.readPixels(Math.floor((w * i) / 5), Math.floor((h * j) / 5), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px)
      const v = px[0]! + px[1]! + px[2]!
      lo = Math.min(lo, v); hi = Math.max(hi, v)
    }
    return hi - lo < 6
  }
  /** Called right after the city is drawn: checks the frame only while a check is due. */
  const checkBlank = () => {
    if (performance.now() < blankAt) return
    blankAt = Infinity
    let blank = false
    try { blank = viewBlank() } catch { return }
    if (!blank) { blankStage = 0; return }
    if (blankStage === 0) {
      console.warn('[grind] blank view after return: rebuilding')
      blankStage = 1
      refreshGpu('blank'); try { applyGraphics() } catch (e) { console.warn('[grind] blank', e) }
      redrawSoon(); blankAt = performance.now() + 1600
      return
    }
    blankStage = 2
    gpuNote?.remove()
    gpuNote = document.createElement('div'); gpuNote.className = 'gpu-note'; gpuNote.setAttribute('role', 'status')
    const t = document.createElement('p'); t.textContent = 'The 3D view did not come back after switching apps. Your game is saved.'
    const k = document.createElement('button'); k.type = 'button'; k.className = 'glass-btn primary'; k.textContent = 'Reload the city'
    k.onclick = () => location.reload()
    const x = document.createElement('button'); x.type = 'button'; x.className = 'glass-btn'; x.textContent = 'Keep playing'
    x.onclick = () => { gpuNote?.remove(); gpuNote = null }
    gpuNote.append(t, k, x); document.body.append(gpuNote)
  }
  canvas.addEventListener('webglcontextrestored', () => {
    window.clearTimeout(gpuTimer); gpuNote?.remove(); gpuNote = null
    watchBlank()
    // The reflected light every surface gets (an environment map drawn on the GPU) went with the context: without
    // it the whole city turns dark under a bright sky. Draw it again, then the effects stack and the shaders.
    refreshGpu('restore')
    try { applyGraphics() } catch (e) { console.warn('[grind] restore', e) }
    redrawSoon()
  })
  const applyBody = () => {
    const save = getSave()
    scene.remove(avatar.object)
    avatar = createAvatar(save.body, save.tint, save.luxury)
    avatar.object.position.set(pos.x, 0, pos.z)
    avatar.setMask(save.mask)
    if (wearsPlate(save.body)) tagPlayer(avatar.object, save.name, save.username)
    scene.add(avatar.object)
    syncDrone()
  }

  applyLook()
  applyGraphics()
  applyPrefs()

  greetToast = (m) => { ui.toast(m) }
  ;(window as unknown as { gdPos?: () => { x: number; z: number } }).gdPos = () => ({ x: pos.x, z: pos.z })
  window.addEventListener('gd-teleport', (e) => {
    const d = (e as CustomEvent<{ x: number; z: number; who?: string }>).detail
    if (!d || interiors.inside) { ui.toast(d?.who ? 'Step outside first.' : 'Step outside to join your party.'); return }
    pos.x = d.x + 1.2; pos.z = d.z + 1.2; avatar.object.position.set(pos.x, 0, pos.z); setCC(false); ui.toast(d.who ? `You are next to @${d.who}.` : 'Joined your party.')
  })
  window.addEventListener('gd-find', (e) => {
    const d = (e as CustomEvent<{ u: string; x: number; z: number }>).detail
    const dx = d.x - pos.x, dz = d.z - pos.z, m = Math.round(Math.hypot(dx, dz))
    const dirs = ['east', 'south-east', 'south', 'south-west', 'west', 'north-west', 'north', 'north-east']
    const dir = dirs[((Math.round(Math.atan2(dz, dx) / (Math.PI / 4)) % 8) + 8) % 8]
    setCC(false); ui.toast(m < 3 ? `@${d.u} is right here.` : `@${d.u} is ${m} m ${dir} (gold dot on the minimap).`)
  })
  /** Extra map pins: [spot id, label, kind] (kind colours the pin). */
  const MAP_EXTRA: Array<[string, string, string]> = [
    ['hospital', 'Hospital', 'health'], ['venue-hotel', 'The Grind Grand hotel', 'stay'],
    ['cruise', 'Harbour, cruises & party yacht', 'travel'], ['realty', 'Grind Realty', 'home'], ['villas', 'Villa row', 'home'],
    ['crown-lift', 'Crown penthouse', 'home'], ['race', 'Raceway', 'fun'], ['casino', 'Casino (closed)', 'fun'],
    ['art-gallery', 'NFT Art Gallery', 'learn'], ['society', 'Etiquette House', 'learn'], ['market', 'Market hall', 'shop'],
    ['metro-beach', 'Metro · Beach', 'travel'], ['metro-marina', 'Metro · Marina', 'travel'], ['metro-skytower', 'Metro · Sky Tower', 'travel'], ['metro-raceway', 'Metro · Raceway', 'travel'],
  ]
  const portraitShot = (() => {
    const shot = createPortrait(renderer!, () => avatar.object)
    let big: ReturnType<typeof createPortrait> | null = null
    // Portraits show the player standing: while seated (or riding), the shot is taken from the plain animation
    // pose, and the seat pose comes back on the next frame. `hi` is the sharper shot for photo cards.
    return (yaw?: number, into?: HTMLCanvasElement, hi?: boolean) => {
      const person = avatar.object.userData.person as THREE.Object3D | undefined
      const posed = !!seating.sitting, py = person?.position.y ?? 0, rx = person?.rotation.x ?? 0
      if (posed) { avatar.object.userData.acc = 0.2; avatar.step(0, false, 0); if (person) { person.position.y = 0; person.rotation.x = 0 } }
      try { return hi ? (big ??= createPortrait(renderer!, () => avatar.object, { w: 720, h: 1200 }))(yaw, into) : shot(yaw, into) } finally { if (posed && person) { person.position.y = py; person.rotation.x = rx } }
    }
  })()
  // Full-body card camera, independent of the normal city/booth/Profile portrait paths.
  let recapPortraitShot: ReturnType<typeof createPortrait> | undefined
  applyDriveAlpha()
  function travelFar(area: 'park' | 'airport' | 'mall', at?: [number, number], title?: string) {
    if (homeBusy || metro?.riding || ride?.driving) { ui.toast('Finish your ride or trip first.'); return }
    // Park and airport map trips are shortcuts for the train, not free passes: it costs the same $2 metro fare (free if you are
    // already there). Rides inside still charge their fare or need the day pass.
    if (area !== 'mall' && homes?.inside !== area) {
      const paid = spendInGame(2, 'Grind Metro fare', `Map: straight to ${title ?? area}`)
      if (!paid.ok) { ui.toast(paid.message); return }
    }
    ui.close()
    setCCRef?.(false)
    if (interiors.inside) leaveRoom()
    void enterHome(area, true, at)
  }
  const ui = mountUi(sheet, toast, {
    rank: must('#pill-rank'),
    place: must('#pill-place'),
    ledger: must('#pill-ledger'),
    season: must('#pill-season'),
    focus: must('#pill-focus'),
  }, {
    // The rank ladder lives on the Profile now, and "Things to buy" in the shop (both used to crowd the Balance).
    ranks: (into) => rankLadder(into),
    onStyle: () => {
      const save = getSave()
      avatar.setStyle(save.tint, save.luxury)
      avatar.setMask(save.mask)
      syncDrone()
      if (wearsPlate(save.body)) tagPlayer(avatar.object, save.name, save.username)
    },
    onBody: applyBody,
    onLook: applyLook,
    onGraphics: applyGraphics,
    kioskStools: () => freeStools().length,
    kioskSit: () => { const s = freeStools()[0]; if (s) sitOn(s) },
    kioskServed: (label: string) => serveCup(label),
    onPrefs: applyPrefs,
    onRank: (label) => world.setRank(label),
    travel: (title, enter) => travelHook(title, enter),
    satMap: () => { try {
      if (!satelliteUrl()) { try { bake() } catch { /* vector list only */ } }
      const pins: Array<{ title: string; x: number; z: number; id?: string; kind?: string }> = GUIDE.flatMap((g) => {
        const h = findSpot(g.title)
        return h && Math.abs(h.x) < MAP_LIMIT && Math.abs(h.z) < MAP_LIMIT ? [{ title: g.title, x: h.x, z: h.z }] : []
      })
      const home = world.hotspots.find((h) => h.house === 'yours')
      if (home) pins.push({ title: 'Home', x: home.x, z: home.z, id: home.id, kind: 'home' })
      // Places added since the guide was written: tap one to arrive beside it.
      // Those outside the satellite view are not pins, but they still get a row in the list of places.
      const more: Array<{ title: string; x: number; z: number; id: string }> = []
      for (const [id, title, kind] of MAP_EXTRA) {
        const h = streetSpots.find((x) => x.id === id) ?? world.hotspots.find((x) => x.id === id)
        if (h && Math.abs(h.x) < MAP_LIMIT && Math.abs(h.z) < MAP_LIMIT) pins.push({ title, x: h.x, z: h.z, id, kind })
        else if (h) more.push({ title, x: h.x, z: h.z, id })
      }
      return { url: satelliteUrl(), limit: MAP_LIMIT, pins, more, me: indoors() ? undefined : { x: pos.x, z: pos.z } }
    } catch { return { url: '', limit: MAP_LIMIT, pins: [] } } },
    portrait: (yaw?: number, into?: HTMLCanvasElement, hi?: boolean) => portraitShot(yaw, into, hi),
    recapPortrait: () => (recapPortraitShot ??= createPortrait(renderer!, () => avatar.object, { w: 720, h: 1200, fullBody: true }))(),
    goSpot: (id) => {
      const h = streetSpots.find((x) => x.id === id) ?? world.hotspots.find((x) => x.id === id)
      if (!h) { ui.toast('That place is still opening. Try again in a moment.'); return }
      if (h.house === 'yours') { goHome(); return }
      // The Boutique's explicit harbour shortcut is free and only moves a player on foot.
      // The map keeps its usual ride/walking choices; never buy a fare or board a boat here.
      if (h.id === 'cruise' && !homeBusy && !rideBusy && !ride?.driving && !metro?.riding) {
        if (homes?.inside) leaveHome()
        quickTravel(h)
        return
      }
      travelTo(h)
    },
    goFar: travelFar,
  })
  performance.mark('gd:pre-mentor')
  let runStepRef: ((go: string) => void) | null = null
  let setCCRef: ((open: boolean) => void) | null = null
  const mentor = createMentorCard({
    toast: (m) => ui.toast(m),
    onRank: () => world.setRank(rankFor(getSave().xp).label),
    fullLesson: (course) => ui.open('learn', { course }),
    // After a lesson, 'What next?' follows the core loop (your CV, then the certificate) before jobs.
    next: () => { const st = nextStep(); runStepRef?.(st.go) },
    // Camera over the player's shoulder, a little to one side, so Zahra's face is in frame beside you (straight
    // behind, your own head hid her), at a comfortable distance and height (a close, high camera looked down on
    // the top of your head).
    face: () => {
      const fx = pos.x - ada.position.x, fz = pos.z - ada.position.z, fd = Math.hypot(fx, fz)
      if (fd > 12) return
      // Standing on top of her (owner's video, 3 Dec): step back to talking distance so the two never overlap.
      if (fd < 1.5) { const ux = fd > 0.05 ? fx / fd : 0.35, uz = fd > 0.05 ? fz / fd : 0.94; hooksTeleport(ada.position.x + ux * 1.7, ada.position.z + uz * 1.7) }
      camYaw = Math.atan2(pos.x - ada.position.x, pos.z - ada.position.z) + 0.55
      camDistGoal = THREE.MathUtils.clamp(camDistGoal, 3.6, 6); camPitch = 0.26
    },
    toCampus: () => travelHook('Campus', false),
    showProof: (course, first) => { setCCRef?.(false); ui.open('profile'); void import('./certs.ts').then((m) => m.openCertificate(course, { first })) },
    face3d: (() => { const shot = createPortrait(renderer!, () => ada, { w: 256, h: 256, head: true, headY: 1.5 }); return () => shot() })(),
  })
  // Zahra's welcome tour: once per device, after the first-run intro card closes; Settings can replay it.
  // It waits, however long sign-up takes, until the player is actually standing in the city: title screen gone,
  // no sign-in dialog, card or panel open, not inside a room. Then it starts after two calm seconds.
  let tourWaiting = false
  // A tour the player asks for (from the menu) also takes over one that is already waiting to start.
  let tourAsked = false
  const startTour = (force = false) => {
    if (force) tourAsked = true
    if ((!force && tourSeen()) || mentor.isOpen() || tourWaiting) return
    tourWaiting = true
    let calm = 0
    const busy = () => document.documentElement.classList.contains('title-on') || !(document.getElementById('menu')?.hidden ?? true)
      || ui.isOpen() || document.body.classList.contains('sheet-open') || !!document.getElementById('login-dlg')
      || !!document.querySelector('.gdesk, #cert-dlg, .login-dlg') || !!interiors.inside || !!homes?.inside || mentor.isOpen()
    const tryNow = () => {
      if (!force && !tourAsked && (tourSeen() || mentor.dismissed())) { tourWaiting = false; return }
      calm = busy() ? 0 : calm + 1
      if (calm < 2) { window.setTimeout(tryNow, 1000); return }
      tourWaiting = false
      const asked = tourAsked
      tourAsked = false
      // Zahra has already welcomed a player who closed the intro card, so the walk-through starts at how to move
      // (it used to introduce her a second time, in a voice with no recording). A tour asked for starts at the top.
      const welcomed = (() => { try { return localStorage.getItem('gd.introSeen') === '1' || getSave().seenIntro } catch { return false } })()
      mentor.tour(!force && !asked && welcomed ? 1 : 0)
    }
    tryNow()
  }
  window.addEventListener('gd:tour', () => { guide?.stop(); startTour(true) })
  window.addEventListener('gd:mouselook', (e) => ui.toast((e as CustomEvent<boolean>).detail ? 'Mouse look on. Move the mouse to turn. Press C or Esc to stop.' : 'Mouse look off.'))
  // Grind Park photo booth: four shots of the player from different angles, made into a strip (photoBooth.ts).
  window.addEventListener('gd:photobooth', () => {
    const shots = [0, 0.5, -0.5, 0.2].map((yaw) => portraitShot(yaw, undefined, true))
    void import('./photoBooth.ts').then((m) => m.showBoothStrip(shots))
  })
  // Set once seating exists (further down): travel stands the player up first.
  let standUp: (() => void) | null = null
  function hooksTeleport(x: number, z: number) {
      standUp?.()
      // Never arrive inside something (a kiosk, a car, a counter): take the nearest clear spot, rings outward.
      if (!interiors.inside && !homes?.inside && blocked(world.obstacles, x, z, PLAYER_R + 0.05)) {
        search: for (let r = 0.6; r <= 6; r += 0.6) for (let k = 0; k < 12; k += 1) {
          const a = (k / 12) * Math.PI * 2 + Math.PI / 2, nx = x + Math.cos(a) * r, nz = z + Math.sin(a) * r
          if (!blocked(world.obstacles, nx, nz, PLAYER_R + 0.05)) { x = nx; z = nz; break search }
        }
      }
      pos.x = x
      pos.z = z
      avatar.object.position.set(x, levelY, z)
      moveBasisYaw = null
      vel.x = 0
      vel.z = 0
      target = null
      cameraReady = false
  }

  // Map rows, pins and feed links name places loosely ("Plaza", "The Grind Ring"); the 3D spot is "Grind Ring".
  function findSpot(title: string): Hotspot | undefined {
    const bare = (t: string) => t.replace(/^the\s+/i, '').trim().toLowerCase()
    const alias: Record<string, string> = { 'chain atlas': 'chain gallery', mempool:'meme market desk', 'mempool road':'south road', plaza: 'grind ring', 'campus café': CAFE_NAME.toLowerCase(), 'campus cafe': CAFE_NAME.toLowerCase(), 'grind café': CAFE_NAME.toLowerCase(), 'grind cafe': CAFE_NAME.toLowerCase() }
    const want = alias[bare(title)] ?? bare(title)
    return world.hotspots.find((h) => bare(h.title) === want) ?? world.hotspots.find((h) => want.startsWith(bare(h.title)) || bare(h.title).startsWith(want))
  }
  must('#nav-profile').addEventListener('click', () => ui.open('profile'))
  must('#nav-boutique').addEventListener('click', () => ui.open('boutique'))
  document.getElementById('nav-trade')?.addEventListener('click', () => ui.open('trade'))
  // Life skills (the extra lessons) straight from the menu: Campus opens with that section unfolded and in view.
  document.getElementById('nav-extras')?.addEventListener('click', () => {
    ui.open('learn')
    let tries = 0
    const show = () => { const sec = document.querySelector<HTMLDetailsElement>('details.lx-life'); if (sec) { sec.open = true; sec.scrollIntoView({ behavior: 'smooth', block: 'start' }) } else if (++tries < 20) window.setTimeout(show, 100) }
    window.setTimeout(show, 120)
  })
  must('#nav-city').addEventListener('click', () => ui.open('city'))
  must('#nav-settings').addEventListener('click', () => ui.open('settings'))
  document.getElementById('nav-chains')?.addEventListener('click', () => void import('./chains.ts').then((m) => m.openChainAtlas()))
  document.getElementById('nav-hub')?.addEventListener('click', () => void import('./buildersHub.ts').then((m) => m.openBuildersHub()))
  document.getElementById('nav-quiz')?.addEventListener('click', () => void import('./teach.ts').then((m) => m.openJoin()))
  // Click-to-travel: tap a spot on the map and arrive outside the nearest door.
  const travelTo = (spot: Hotspot, then?: () => void) => {
    if (homeBusy || rideBusy || metro?.riding) { ui.toast('Wait until you arrive to travel again.'); return }
    ui.close()
    setCCRef?.(false)
    if (homes?.inside) leaveHome()
    if (interiors.inside) leaveRoom()
    // At the wheel of a car in the city: drive there by itself instead of jumping (places beyond the city's
    // roads, and a route that cannot be found, still travel the usual way).
    const inCity = Math.max(Math.abs(spot.x), Math.abs(spot.z)) < CITY_LIMIT - 1
    const len0 = Math.hypot(spot.x, spot.z) || 1, back = Math.min(3, len0)
    const dest = { x: spot.x - (spot.x / len0) * back, z: spot.z - (spot.z / len0) * back }
    if (ride && ride.driving && ride.kind === 'car' && ride.mode === 'free' && !drive.passenger && !interiors.inside && inCity) {
      if (drive.autoTo(spot.title, dest, { x: ride.x, z: ride.z }, world.obstacles, CITY_LIMIT - 1)) { ui.close(); setCCRef?.(false); return }
    }
    // On foot in the city, with Cab or Premium chosen on the map: a car comes and drives you there.
    const by = (() => { try { return localStorage.getItem('gd.travelBy') } catch { return null } })()
    if (!(guide && spot.id === 'learn') && (by === 'cab' || by === 'premium') && !ride?.driving && !interiors.inside && !homes?.inside && !metro?.riding && inCity && Math.hypot(dest.x - pos.x, dest.z - pos.z) > 12) {
      void callCab(spot, dest, by, then).then((ok) => {
        if (ok) return
        const distance = Math.hypot(dest.x - pos.x, dest.z - pos.z)
        if (distance > QUICK_MAX && !LEARN_SPOTS.test(spot.id)) rideChoice(spot, dest, Math.round(distance), then)
        else quickTravel(spot, then)
      })
      return
    }
    // Quick is for places close by (the owner's rule, 2 Dec): a long trek across the city is a Cab or a Premium
    // ride, or a free walking route.
    const trek = Math.hypot(dest.x - pos.x, dest.z - pos.z)
    if (!LEARN_SPOTS.test(spot.id) && !ride?.driving && !interiors.inside && !homes?.inside && !metro?.riding && inCity && trek > QUICK_MAX) { rideChoice(spot, dest, Math.round(trek), then); return }
    if (ride?.driving) endRide()
    quickTravel(spot, then)
  }
  const QUICK_MAX = 55
  // Learning is never behind a fare: Campus, its guide and Graduation stay one tap away from anywhere.
  const LEARN_SPOTS = /^(learn|campus|campus-cafe|zahra|graduation)$/
  const rideChoice = (spot: Hotspot, dest: { x: number; z: number }, metres: number, then?: () => void) => {
    document.getElementById('gd-modal')?.remove()
    const shade = document.createElement('div'); shade.className = 'gm-shade'; shade.id = 'gd-modal'
    shade.setAttribute('role', 'dialog'); shade.setAttribute('aria-modal', 'true'); shade.setAttribute('aria-label', `Getting to ${spot.title}`)
    const card = document.createElement('div'); card.className = 'gm-card ride-pick'
    const close = () => shade.remove()
    shade.onclick = (e) => { if (e.target === shade) close() }
    const walk = () => {
      ui.close()
      setCCRef?.(false)
      const goal = { x: spot.x, z: spot.z }
      const quietHome = spot.id === 'yours' && then && ownsFreeWill() ? { slot: slotKey(), save: getSave() } : undefined
      resolveCollision(goal, { x: 0, z: 0 }, world.obstacles, PLAYER_R + 0.1)
      const route = (avoidCrowd: boolean) => {
        const obstacles = avoidCrowd ? [...world.obstacles, ...crowdObstacles] : world.obstacles
        const points = planRoute(pos, goal, obstacles, CITY_LIMIT, PLAYER_R + 0.4, false)
        if (!points?.length) return false
        walkTrip = { points: points.slice(1), quietHome, reroute: () => route(true),
          arrive: quietHome ? () => enterRoom(spot, quietHome) : then }
        if (walkTrip.points.length === 0) walkTrip.points.push(goal)
        advanceWalk()
        return true
      }
      retries = 0
      if (route(false)) ui.toast(`Walking to ${spot.title}. Move the stick to take over.`)
      else ui.toast('No clear walking route from here. Move closer or choose a ride.')
    }
    const kick = document.createElement('p'); kick.className = 'gm-kick'; kick.textContent = `${metres} m away`
    const title = document.createElement('h3'); title.className = 'gm-title'; title.textContent = `Travel to ${spot.title}`
    const sub = document.createElement('p'); sub.className = 'gm-sub'; sub.textContent = 'Choose a ride or walk for free. Quick travel covers nearby stops.'
    const opt = (label: string, note: string, cls: string, go: () => void) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = `gm-key ride-opt ${cls}`
      const w = document.createElement('b'); w.textContent = label; const n = document.createElement('small'); n.textContent = note
      b.append(w, n); b.onclick = () => { close(); go() }; return b
    }
    card.append(kick, title, sub,
      opt(`Grind Cab · ${money(4)}`, 'A car picks you up at the kerb', 'gm-go', () => { void callCab(spot, dest, 'cab', then).then((ok) => { if (!ok) document.body.append(shade) }) }),
      opt(`Grind Premium · ${money(9)}`, 'An executive car, door to door', '', () => { void callCab(spot, dest, 'premium', then).then((ok) => { if (!ok) document.body.append(shade) }) }),
      opt('Walk there', 'Free · follows a walking route', 'gm-ghost', () => walk()))
    shade.append(card); document.body.append(shade)
  }
  const quickTravel = (spot: Hotspot, then?: () => void) => {
    if (interiors.inside) leaveRoom()
    const len = Math.hypot(spot.x, spot.z) || 1
    // The launch radius is 2.4 m; stop well inside it so Cast off is immediately available.
    const step = Math.min(spot.id === 'cruise' ? 0.8 : 2.4, len)
    ui.close()
    // The menu holds the city still while it is open: close it too, so the city keeps drawing during the trip.
    setCCRef?.(false)
    const tx = spot.x - (spot.x / len) * step, tz = spot.z - (spot.z / len) * step
    const gallery = spot.id === 'chains'
    const doorway = spot.id === 'climate' || spot.id === 'mcgrind'
    if (gallery) ensureGallery()
    hooksTeleport(gallery || doorway ? spot.x : tx, gallery || doorway ? spot.z : tz)
    camYaw = gallery ? Math.PI : spot.id === 'climate' ? Math.PI / 2 : spot.id === 'mcgrind' ? 0 : Math.atan2(pos.x - spot.x, pos.z - spot.z)
    camDistGoal = 5.2
    camPitch = 0.27
    reanchorView()
    ui.setPlace(districtName(pos.x, pos.z))
    ui.toast(`You are at ${spot.title}.`)
    // A destination panel freezes rendering. Present one frame before opening it.
    if (then) requestAnimationFrame(() => requestAnimationFrame(() => {
      if (!ui.isOpen() && !ride?.driving && Math.hypot(pos.x - spot.x, pos.z - spot.z) < 8) then()
    }))
  }
  travelHook = (title, enter) => {
    observeYou(`place:${title}`)
    const bare = (t: string) => t.replace(/^the\s+/i, '').replace(/[’']/g, "'").trim().toLowerCase()
    const want = bare(title)
    // Every name a place goes by: the street's doors first, then the places that load after the city opens
    // (the mall, the hotel, the metro stops), then the places beyond the centre (Grind Park, the airport).
    const MOSQUE = /^(grand )?(masjid|mosque)$/
    if (want === 'influencer row') title = 'Meme Gallery'
    let spot = MOSQUE.test(want) ? world.hotspots.find((h) => h.id === 'prayer') : findSpot(title)
    if (!spot) {
      const named = (h: Hotspot) => bare(h.title).replace(/^grind metro · /, 'metro · ')
      spot = streetSpots.find((h) => named(h) === want || bare(h.title) === want)
        ?? streetSpots.find((h) => !h.id.startsWith('bench-') && (named(h).startsWith(want) || want.startsWith(named(h))) && want.length > 3)
    }
    if (!spot && /^(grind )?(metro|train|station)( station| stop)?$/.test(want)) {
      // "The metro": the nearest station on foot.
      const stops = streetSpots.filter((h) => /^metro-(beach|marina|raceway|skytower)$/.test(h.id))
      spot = stops.sort((a, b) => Math.hypot(a.x - pos.x, a.z - pos.z) - Math.hypot(b.x - pos.x, b.z - pos.z))[0]
      if (!spot) { ui.toast('The trains are starting up. Try again in a moment.'); return }
    }
    if (!spot) {
      const far = FAR.find((p) => !p.inside && (bare(p.title) === want || bare(p.title).startsWith(want) || want === p.area || want === `grind ${p.area}`))
        ?? FAR.find((p) => bare(p.title) === want)
      if (far) { travelFar(far.area, far.at, far.title); return }
    }
    if (!spot) { ui.toast(`Couldn't find ${title} on the map.`); return }
    travelTo(spot, () => {
      if (!enter) return
      if (interiors.roomFor(spot.id)) enterRoom(spot)
      else if (spot.action) ui.open(spot.action as Parameters<typeof ui.open>[0])
    })
  }
  // Test hook: ?room=<hotspot id|action> walks you into that room after boot. Only moves the local player.
  const roomParam = new URLSearchParams(location.search).get('room')
  if (roomParam) Object.assign(window, { __roomObstacles: () => ({ obs: homes?.inside ? homes.obstacles() : interiors.obstacles(), r: PLAYER_R, at: { ...pos }, area: homes?.inside ?? interiors.inside, avatarY: avatar.object.position.y, cameraYaw: camYaw }) }) // read-only, for walking and floor grounding checks
  if (roomParam) window.setTimeout(() => {
    const spot = world.hotspots.find((h) => (h.id === roomParam || h.action === roomParam) && interiors.roomFor(h.id))
    if (spot) travelTo(spot, () => enterRoom(spot))
  }, 1500)
  map.addEventListener('click', (event) => {
    const rect = map.getBoundingClientRect()
    const wx = (((event.clientX - rect.left) / rect.width) - 0.5) * 2 * MAP_LIMIT
    const wz = (((event.clientY - rect.top) / rect.height) - 0.5) * 2 * MAP_LIMIT
    let best: Hotspot | null = null
    let bestD = Infinity
    for (const h of world.hotspots) {
      if (!h.action) continue
      const d = (h.x - wx) ** 2 + (h.z - wz) ** 2
      if (d < bestD) { bestD = d; best = h }
    }
    if (best && bestD < 14 * 14) travelTo(best)
    else ui.open('city')
  })
  must('#pill-rank').addEventListener('click', () => ui.open('profile'))
  must('#pill-ledger').addEventListener('click', () => ui.open('profile', { tab: 'books' }))
  must('#pill-season').addEventListener('click', () => ui.open('season'))
  must('#pill-place').addEventListener('click', () => ui.open('city'))
  // Screenshot (taken from My Gallery or the selfie shutter): render a frame and copy it in the same task (the
  // drawing buffer is only valid until the frame ends), add the watermark, save it to the gallery.
  // The game's logo goes on every screenshot (the same mark as the HUD), loaded once up front.
  const shotLogo = new Image(); shotLogo.decoding = 'async'; shotLogo.src = '/brand/logo-new.webp'
  const capture = (): Promise<File | null> => {
    // Photos are 4K: this one frame is drawn with the long side at 3840 px (2560 on phones with little memory,
    // and never past what the GPU allows), copied, and the normal resolution comes straight back.
    // Phones: 2560 at most (1920 with little memory, or once the phone has dropped the 3D view this visit). A 4K
    // frame through the effects stack needs several full-size buffers at once, and that is what made phones
    // drop the 3D view and leave the screen black.
    const coarse = matchMedia('(pointer: coarse)').matches
    const lowMem = ((navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8) <= 4 && coarse
    const side = Math.min(gpuDropped || lowMem ? 1920 : coarse ? 2560 : 3840, renderer.capabilities.maxTextureSize || 4096)
    const r4k = side / Math.max(1, window.innerWidth, window.innerHeight)
    let big = false
    try { if (r4k > renderer.getPixelRatio() + 0.01) { post.snapshot(r4k); big = true } else post.render() } catch { /* use the last frame */ }
    const out = document.createElement('canvas'); out.width = canvas.width; out.height = canvas.height
    const g = out.getContext('2d')!
    g.drawImage(canvas, 0, 0)
    if (big) { try { post.restore() } catch { /* the next frame resizes anyway */ } }
    const s = Math.max(1, out.width / 1200)
    if (shotLogo.complete && shotLogo.naturalWidth > 0) {
      // Bottom right, a quarter of the shorter side wide, with a soft shadow so it reads on sky or floor.
      const w = Math.round(Math.min(out.width, out.height) * 0.26), h = Math.round(w * shotLogo.naturalHeight / shotLogo.naturalWidth)
      const m = Math.round(Math.min(out.width, out.height) * 0.035)
      g.save(); g.shadowColor = 'rgba(0,0,0,0.55)'; g.shadowBlur = Math.round(10 * s); g.shadowOffsetY = Math.round(2 * s)
      g.drawImage(shotLogo, out.width - w - m, out.height - h - m, w, h)
      g.restore()
    } else {
      g.font = `600 ${Math.round(18 * s)}px -apple-system, BlinkMacSystemFont, "Inter Variable", Inter, sans-serif`
      const label = 'GRIND DISTRICT', w = g.measureText(label).width
      g.fillStyle = 'rgba(11,10,8,0.55)'; g.beginPath(); g.roundRect(out.width - w - 44 * s, out.height - 52 * s, w + 28 * s, 34 * s, 10 * s); g.fill()
      g.fillStyle = '#d9b26a'; g.fillText(label, out.width - w - 30 * s, out.height - 29 * s)
    }
    // A 4K PNG is 15-20 MB: big photos are high-quality JPEG (about 2-3 MB) so the gallery and sharing stay quick.
    const type = out.width * out.height > 4_000_000 ? 'image/jpeg' : 'image/png'
    return new Promise((ok) => out.toBlob((b) => ok(b ? new File([b], `grind-district-${Date.now()}.${type === 'image/jpeg' ? 'jpg' : 'png'}`, { type }) : null), type, 0.93))
  }
  // The round key beside the menu opens My Gallery; screenshots, selfies and skits are taken from there.
  const shotBtn = document.querySelector<HTMLButtonElement>('#shot')
  shotBtn?.addEventListener('click', () => openGallery())
  // Screenshots go to My Gallery (media.ts): download or share them from there. If the browser will not store
  // them (a private window), the old way: the share sheet, or a download.
  const saveShot = (pending: Promise<File | null>) => {
    personaNote('photo')
    const download = (f: File) => {
      const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name
      document.body.append(a); a.click(); a.remove()
      setTimeout(() => URL.revokeObjectURL(a.href), 10000)
      ui.toast('Screenshot saved to Downloads.')
    }
    void pending.then(async (file) => {
      if (!file) { ui.toast('This browser blocked the screenshot.'); return }
      const [{ saveMedia }, { flashSaved }] = await Promise.all([import('./media.ts'), import('./myGallery.ts')])
      const id = await saveMedia(selfie ? 'selfie' : 'screenshot', file)
      if (id) { flashSaved(selfie ? 'Selfie' : 'Screenshot', openGallery); return }
      if (navigator.canShare?.({ files: [file] })) {
        navigator.share({ files: [file] }).catch((e: Error) => { if (e.name !== 'AbortError') download(file) })
      } else download(file)
    })
  }
  // From the gallery: the panel closes first, so the next frame is the city alone.
  const takeShot = () => { window.requestAnimationFrame(() => window.requestAnimationFrame(() => saveShot(capture()))) }
  // My Gallery (myGallery.ts), Selfie mode and Skits (skit.ts).
  let selfie: { angle: number; dist: number } | null = null
  let afterRender: (() => void) | null = null
  const selfieBar = document.createElement('div'); selfieBar.id = 'selfie-bar'; selfieBar.className = 'selfie-bar'; selfieBar.hidden = true
  {
    const b = (label: string, aria: string, on: () => void, cls = '') => { const x = document.createElement('button'); x.type = 'button'; x.textContent = label; x.setAttribute('aria-label', aria); x.className = `selfie-key ${cls}`; x.onclick = on; return x }
    selfieBar.append(
      b('×', 'Leave selfie mode', () => endSelfie(), 'selfie-x'),
      b('↺', 'Turn the camera left', () => { if (selfie) selfie.angle = Math.max(-1.3, selfie.angle - 0.35) }),
      b('−', 'Closer', () => { if (selfie) selfie.dist = Math.max(0.9, selfie.dist - 0.45) }),
      b('', 'Take the selfie', () => saveShot(capture()), 'selfie-shutter'),
      b('+', 'Further away', () => { if (selfie) selfie.dist = Math.min(4.6, selfie.dist + 0.45) }),
      b('↻', 'Turn the camera right', () => { if (selfie) selfie.angle = Math.min(1.3, selfie.angle + 0.35) }),
    )
    document.body.append(selfieBar)
  }
  const startSelfie = () => {
    if (ride?.driving || metro?.riding || homes?.flying) { ui.toast('Step out first, then take a selfie.'); return }
    target = null; vel.x = 0; vel.z = 0
    selfie = { angle: 0.35, dist: 1.5 }
    selfieBar.hidden = false; document.body.classList.add('selfie-mode')
    ui.toast('Selfie mode: frame it with the arrows and − +, then tap the shutter.')
  }
  const endSelfie = () => { selfie = null; selfieBar.hidden = true; document.body.classList.remove('selfie-mode'); cameraReady = false }
  // Free overview is a camera-only mode, separate from purchased drones.
  let overview: CityOverview | null = null
  const overviewBar = document.createElement('div');overviewBar.id='city-overview-controls';overviewBar.hidden=true
  const overviewTitle=document.createElement('strong');overviewTitle.textContent='City overview'
  const overviewHint=document.createElement('small');overviewHint.textContent='Drag to orbit · pinch or scroll to zoom · WASD to pan on PC'
  const overviewActions=document.createElement('div');overviewActions.className='overview-actions'
  const overviewButton=(label:string,action:()=>void)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=action;return b}
  const endOverview=()=>{overview=null;overviewBar.hidden=true;document.body.classList.remove('city-overview');cameraReady=false;input.clear()}
  const fitOverview=()=>{if(overview){overview.wide=false;overview.x=0;overview.z=0;overview.pitch=1.35;overview.distance=cityOverviewFit(innerWidth/Math.max(1,innerHeight),camera.fov);overviewTitle.textContent='City overview'}}
  const fitSurroundings=()=>{if(overview){overview.wide=true;overview.x=0;overview.z=195;overview.pitch=.96;overview.distance=outerDistrictFit(innerWidth/Math.max(1,innerHeight),camera.fov);overviewTitle.textContent='Surrounding districts · scenic'}}
  overviewActions.append(overviewButton('Return to player',endOverview),overviewButton('+',()=>{if(overview)overviewZoom(overview,-115)}),overviewButton('−',()=>{if(overview)overviewZoom(overview,115)}),overviewButton('Whole city',fitOverview),overviewButton('Surroundings',fitSurroundings))
  overviewBar.append(overviewTitle,overviewHint,overviewActions);document.body.append(overviewBar)
  const startOverview=()=>{
    if(ride?.driving||metro?.riding||interiors.inside||homes?.inside){ui.toast('Step outside the building or vehicle to view the city from above.');return}
    if(selfie)endSelfie();if(glassCam)endGlassCam();if(droneCam)endDroneCam();if(firstPerson)setFirstPerson(false)
    ui.close();setCC(false);input.clear();target=null;vel.x=0;vel.z=0;stopPassingSpeech()
    overviewTitle.textContent='City overview';overview={x:0,z:0,yaw:Math.PI*.85,pitch:1.35,distance:cityOverviewFit(innerWidth/Math.max(1,innerHeight),camera.fov)};overviewBar.hidden=false;document.body.classList.add('city-overview')
  }
  window.addEventListener('gd:city-overview',startOverview)
  window.addEventListener('keydown',e=>{if(overview&&e.key==='Escape'){e.preventDefault();endOverview()}})
  // Drone camera: your own drone lifts off and you fly it round the city. The move stick flies it (forward, back,
  // sideways, the way the camera looks), drag to turn, hold ▲ and ▼ to climb and descend, ⌂ brings it back to
  // you. Take photos or record a video (the skit recorder) from up there; both go to My Gallery. You stand still
  // where you launched it, and the drone keeps out of the buildings' walls.
  let droneCam: { x: number; y: number; z: number; vx: number; vy: number; vz: number; climb: number } | null = null
  const droneBar = document.createElement('div'); droneBar.id = 'drone-bar'; droneBar.className = 'selfie-bar drone-bar'; droneBar.hidden = true
  const droneHint = document.createElement('p'); droneHint.className = 'drone-hint'; droneHint.hidden = true
  droneHint.textContent = matchMedia('(pointer: coarse)').matches ? 'Stick: fly · Drag: turn · Hold ▲ ▼: up and down' : 'WASD: fly · Drag: turn · R / F: up and down'
  {
    const b = (label: string, aria: string, on: () => void, cls = '') => { const x = document.createElement('button'); x.type = 'button'; x.textContent = label; x.setAttribute('aria-label', aria); x.title = aria; x.className = `selfie-key ${cls}`; x.onclick = on; return x }
    // ▲ and ▼ work while held (a finger, the mouse or the keyboard's Enter/Space)
    const hold = (label: string, aria: string, dir: number) => {
      const x = b(label, aria, () => undefined, 'drone-hold')
      const on = (e: Event) => { e.preventDefault(); if (droneCam) droneCam.climb = dir }
      const off = () => { if (droneCam && droneCam.climb === dir) droneCam.climb = 0 }
      x.addEventListener('pointerdown', on); for (const ev of ['pointerup', 'pointerleave', 'pointercancel'] as const) x.addEventListener(ev, off)
      x.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') on(e) }); x.addEventListener('keyup', off)
      return x
    }
    droneBar.append(
      b('×', 'Land the drone', () => endDroneCam(), 'selfie-x'),
      hold('▲', 'Climb (hold)', 1),
      hold('▼', 'Descend (hold)', -1),
      b('', 'Take a photo', () => saveShot(capture()), 'selfie-shutter'),
      b('●', 'Record a video', () => startSkit(), 'drone-rec'),
      b('⌂', 'Bring the drone back to me', () => { if (droneCam) { droneCam.x = pos.x + Math.sin(camYaw) * 3; droneCam.z = pos.z + Math.cos(camYaw) * 3; droneCam.y = avatar.object.position.y + 3; droneCam.vx = droneCam.vz = droneCam.vy = 0 } }),
    )
    document.body.append(droneBar, droneHint)
  }
  const startDroneCam = () => {
    if (getSave().drone === 'none') { ui.toast('Buy a drone in Gadgets (and equip it) to fly the drone camera.'); return }
    if (ride?.driving || metro?.riding || homes?.flying || interiors.inside || homes?.inside) { ui.toast(interiors.inside || homes?.inside ? 'Drones fly over the city: step outside first.' : 'Step out first, then launch the drone.'); return }
    if (selfie) endSelfie()
    ui.close()
    syncDrone()
    target = null; vel.x = 0; vel.z = 0
    droneCam = { x: pos.x + Math.sin(camYaw) * 1.5, y: avatar.object.position.y + 2.6, z: pos.z + Math.cos(camYaw) * 1.5, vx: 0, vy: 0, vz: 0, climb: 0 }
    droneBar.hidden = false; droneHint.hidden = false; document.body.classList.add('drone-mode')
    window.setTimeout(() => { droneHint.hidden = true }, 7000)
    ui.toast('Drone up! Fly it with the stick, drag to turn, hold ▲ ▼ to climb. Take a photo or record a video.')
  }
  const endDroneCam = () => { droneCam = null; droneBar.hidden = true; droneHint.hidden = true; document.body.classList.remove('drone-mode'); cameraReady = false }
  /** Each frame in drone mode: the stick and ▲ ▼ move the drone with a little inertia, inside the city's limits. */
  const flyDrone = (dt: number, fx: number, fy: number) => {
    const d = droneCam!
    const fwdX = -Math.sin(camYaw), fwdZ = -Math.cos(camYaw), rX = Math.cos(camYaw), rZ = -Math.sin(camYaw)
    const top = 11 // metres a second
    const k = 1 - Math.exp(-3.2 * dt)
    d.vx += ((fwdX * fy + rX * fx) * top - d.vx) * k
    d.vz += ((fwdZ * fy + rZ * fx) * top - d.vz) * k
    d.vy += (d.climb * 5 - d.vy) * k
    d.x = THREE.MathUtils.clamp(d.x + d.vx * dt, -CITY_LIMIT - 30, CITY_LIMIT + 30)
    d.z = THREE.MathUtils.clamp(d.z + d.vz * dt, -CITY_LIMIT - 30, CITY_LIMIT + 30)
    d.y = THREE.MathUtils.clamp(d.y + d.vy * dt, 1.2, 60)
    // Low down, the drone slides along walls instead of flying into buildings.
    if (d.y < 16) { const p = { x: d.x, z: d.z }; resolveCollision(p, { x: d.vx, z: d.vz }, world.obstacles, 0.5); d.x = p.x; d.z = p.z }
  }
  window.addEventListener('gd:dronecam', startDroneCam)
  // On a keyboard: WASD or the arrows fly the drone (the move keys), R climbs and F descends while held.
  window.addEventListener('keydown', (e) => { if (!droneCam || e.repeat || (e.target as HTMLElement | null)?.closest?.('input, textarea')) return; const k = e.key.toLowerCase(); if (k === 'r') droneCam.climb = 1; else if (k === 'f') droneCam.climb = -1 })
  window.addEventListener('keyup', (e) => { if (!droneCam) return; const k = e.key.toLowerCase(); if ((k === 'r' && droneCam.climb === 1) || (k === 'f' && droneCam.climb === -1)) droneCam.climb = 0 })
  // Camera glasses (Grind Lens): see the city through your own eyes and keep walking; take a photo or film what you
  // see. The figure steps out of view while you look through the glasses, and comes back when you take them off.
  let glassCam = false
  const glassBar = document.createElement('div'); glassBar.id = 'glass-bar'; glassBar.className = 'selfie-bar glass-bar'; glassBar.hidden = true
  {
    const b = (label: string, aria: string, on: () => void, cls = '') => { const x = document.createElement('button'); x.type = 'button'; x.textContent = label; x.setAttribute('aria-label', aria); x.title = aria; x.className = `selfie-key ${cls}`; x.onclick = on; return x }
    glassBar.append(b('×', 'Take the glasses off', () => endGlassCam(), 'selfie-x'), b('', 'Take a photo', () => saveShot(capture()), 'selfie-shutter'), b('●', 'Record a video', () => startSkit(), 'drone-rec'))
    const rec = document.createElement('span'); rec.className = 'glass-led'; rec.setAttribute('aria-hidden', 'true'); glassBar.prepend(rec)
    document.body.append(glassBar)
  }
  const startGlassCam = () => {
    if (!((getSave().ownedVehicles ?? []) as string[]).includes('camglasses')) { ui.toast('Get Grind Lens camera glasses in Gadgets to film what you see.'); return }
    if (firstPerson) setFirstPerson(false)
    if (ride?.driving || metro?.riding || homes?.flying) { ui.toast('Step out first, then put the glasses on.'); return }
    if (selfie) endSelfie()
    if (droneCam) endDroneCam()
    ui.close(); setCC(false)
    glassCam = true
    glassBar.hidden = false; document.body.classList.add('glass-mode')
    ui.toast('Glasses on: you see what they see. Walk, drag to look, take a photo or record. The light by the lens is on while you film.')
  }
  const endGlassCam = () => { glassCam = false; glassBar.hidden = true; document.body.classList.remove('glass-mode'); avatar.object.visible = !ride?.driving && !metro?.riding; cameraReady = false }
  window.addEventListener('gd:glasscam', startGlassCam)
  // First-person view inside homes and places (venues, rooms, the park): V on a keyboard, or the eye key. Your own
  // eyes, no gadget needed: walk as usual, drag to look round. It steps back out on its own when you leave or ride.
  let firstPerson = false
  // The eye key is a round key in the top-right group, right under the camera key, so it never sits over a menu
  // or a panel: it hides with that group whenever the menu is open.
  // The eye key lives inside the camera key's panel (the owner's call, 2 Dec), with zoom, look round and body turn.
  const viewKey = document.createElement('button'); viewKey.type = 'button'; viewKey.id = 'view-key'; viewKey.className = 'cam-btn view-key'; viewKey.hidden = true; viewKey.dataset.label = 'View'
  viewKey.onclick = (e) => { e.stopPropagation(); setFirstPerson(!firstPerson) }
  { const panel = document.getElementById('cam-panel'); if (panel) panel.prepend(viewKey); else document.body.append(viewKey) }
  // interiors is declared further down main(); a key pressed while the game loads must not throw.
  const inPlace = () => { try { return !!(interiors.inside || homes?.inside) } catch { return false } }
  const setFirstPerson = (on: boolean) => {
    if (on && (!inPlace() || ride?.driving || metro?.riding || homes?.flying || homes?.moving)) { ui.toast('First person works inside homes and places.'); return }
    if (on) { if (glassCam) endGlassCam(); if (selfie) endSelfie(); if (droneCam) endDroneCam() }
    firstPerson = on
    document.body.classList.toggle('fp-mode', on)
    if (!on) { avatar.object.visible = !ride?.driving && !metro?.riding; cameraReady = false }
    paintViewKey()
    if (on) ui.toast('First person: walk as usual and drag to look round. V or the eye key steps back out.')
  }
  let viewKeyAt = ''
  // Keep the home colour row below the home chips.
  const placeHud = () => {
    const hud = document.getElementById('home-hud'), sw = document.getElementById('home-swatch')
    const lead = hud && !hud.hidden ? hud : null
    if (!lead) return
    if (sw && !sw.hidden) { const b = lead.getBoundingClientRect().bottom; sw.style.top = `${Math.round(b + 8)}px` }
  }
  const EYE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/></svg>'
  const BEHIND = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="7" r="3"/><path d="M6.5 20a5.5 5.5 0 0 1 11 0"/><path d="M3 13.5l2.2 2.2L3 18M21 13.5l-2.2 2.2L21 18"/></svg>'
  const paintViewKey = () => {
    viewKey.hidden = !inPlace()
    viewKey.innerHTML = firstPerson ? BEHIND : EYE
    viewKey.dataset.label = firstPerson ? '3rd person' : '1st person'
    viewKey.setAttribute('aria-pressed', String(firstPerson))
    const label = firstPerson ? 'Third person: the camera behind you (V)' : 'First person: see through your own eyes (V)'
    viewKey.title = label; viewKey.setAttribute('aria-label', label)
  }
  window.addEventListener('keydown', (e) => {
    if (cityInputBlocked(e.target) || e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.key.toLowerCase() !== 'v' || (e.target as HTMLElement | null)?.closest?.('input, textarea, select, [contenteditable]')) return
    if (inPlace()) setFirstPerson(!firstPerson)
  })
  // The other cameras, from Gadgets: the phone (a selfie or a photo of the view) and the computer (record a clip).
  // The leaderboard (and other panels) open a player's profile, or show a toast, by event.
  window.addEventListener('gd:player-profile', (e) => {
    const u = String((e as CustomEvent).detail ?? '').trim()
    if (!/^[a-z0-9_.-]{2,32}$/i.test(u)) return
    document.getElementById('gd-modal')?.remove(); document.getElementById('gd-modal-under')?.remove(); ui.close()
    setCC(true); void openProfile(u)
  })
  window.addEventListener('gd:toast', (e) => { const m = String((e as CustomEvent).detail ?? ''); if (m) ui.toast(m) })
  window.addEventListener('gd:selfie', () => { ui.close(); setCC(false); startSelfie() })
  window.addEventListener('gd:photo', () => { ui.close(); setCC(false); takeShot() })
  // Mirror selfie: stand in front of the glass facing it, frame the reflection over your shoulder, and save the
  // picture to My Gallery like any photo.
  window.addEventListener('gd:mirror-shot', (e) => {
    const m = (e as CustomEvent<{ mirror?: THREE.Object3D }>).detail?.mirror
    if (!m) return
    ui.close(); setCC(false)
    if (firstPerson) setFirstPerson(false) // the mirror shows you, so step back out of your own eyes
    m.updateWorldMatrix(true, false)
    const c = new THREE.Vector3().setFromMatrixPosition(m.matrixWorld)
    const n = new THREE.Vector3(0, 0, 1).transformDirection(m.matrixWorld); n.y = 0; n.normalize()
    // You stand a little left of the glass and the camera looks in from your right shoulder, so your reflection
    // shows beside you instead of hiding behind your own back.
    const side = new THREE.Vector3(-n.z, 0, n.x)
    pos.x = c.x + n.x * 1.1 - side.x * 0.22; pos.z = c.z + n.z * 1.1 - side.z * 0.22
    avatar.object.rotation.y = Math.atan2(n.x, n.z) // the figure's front is its local -z: this turns it to the glass
    debugView = [[c.x + n.x * 2.75 + side.x * 1.0, c.y + 1.55, c.z + n.z * 2.75 + side.z * 1.0], [c.x - side.x * 0.1, c.y + 1.05, c.z - side.z * 0.1]]
    window.setTimeout(() => { takeShot(); window.setTimeout(() => { debugView = null }, 900) }, 500)
  })
  window.addEventListener('gd:skit', () => { ui.close(); setCC(false); startSkit() })
  const startSkit = () => void import('./skit.ts').then((m) => m.openSkit({
    canvas, logo: shotLogo, onFrame: (fn) => { afterRender = fn }, toast: (t) => ui.toast(t),
    sounds: async () => { const [a, mu] = await Promise.all([import('./ambient-audio.ts'), import('./music.ts')]); return [a.ambientTap(), mu.musicTap()].filter((x): x is MediaStream => !!x) },
    saved: (id) => { if (id) void import('./myGallery.ts').then((g) => g.flashSaved('Skit', openGallery)); else ui.toast('The skit could not be saved on this device (storage full or a private window).') },
  }))
  const openGallery = () => { setCC(false); void import('./myGallery.ts').then((g) => g.openMyGallery({ toast: (t) => ui.toast(t), shot: takeShot, selfie: startSelfie, skit: startSkit })) }
  window.addEventListener('gd:gallery', openGallery)


  performance.mark('gd:pre-input')
  const input = createInput(canvas, stick, nub, cityInputBlocked)
  // Hidden stubs kept for any legacy callers.
  must('#cam-in').addEventListener('click', () => input.nudgeZoom(-260))
  must('#cam-out').addEventListener('click', () => input.nudgeZoom(260))
  must('#cam-turn').addEventListener('click', () => input.nudgeLook(-150))
  // All three shortcuts share a CSS row; opening the camera drawer never repositions its button.
  const camDock = document.getElementById('cam-dock')
  const camToggle = document.querySelector<HTMLButtonElement>('#cam-toggle')
  const camPanel = document.querySelector<HTMLElement>('#cam-panel')
  if (camDock) camDock.hidden = false
  camToggle?.addEventListener('click', (e) => {
    e.stopPropagation()
    if (!camPanel || !camToggle) return
    const open = camPanel.hidden
    camPanel.hidden = !open
    camToggle.setAttribute('aria-expanded', open ? 'true' : 'false')
  })
  document.addEventListener('pointerdown', (e) => {
    if (!camPanel || camPanel.hidden || !camDock) return
    if (camDock.contains(e.target as Node)) return
    camPanel.hidden = true
    camToggle?.setAttribute('aria-expanded', 'false')
  })
  document.querySelector('#cam-overview')?.addEventListener('click', () => {if(camPanel)camPanel.hidden=true;camToggle?.setAttribute('aria-expanded','false');startOverview()})
  document.querySelector('#cam-zoom-in')?.addEventListener('click', () => input.nudgeZoom(-260))
  document.querySelector('#cam-zoom-out')?.addEventListener('click', () => input.nudgeZoom(260))
  document.querySelector('#cam-orbit')?.addEventListener('click', () => input.nudgeLook(-150))
  document.querySelector('#cam-turn-left')?.addEventListener('click', () => input.nudgeLook(150))
  // Body control: turn on the spot to face something (a mirror, a friend, the view). The body keys on the camera
  // panel, the Controls page in the menu, or Q and R on a keyboard. Left is the player's own left.
  let turnAnim = 0
  const turnBody = (to: number) => {
    if (seating.sitting || ride?.driving || metro?.riding) { ui.toast('Stand up first, then turn.'); return }
    const from = faceYaw, d = Math.atan2(Math.sin(to - from), Math.cos(to - from)), t0 = performance.now()
    cancelAnimationFrame(turnAnim)
    const stepT = () => {
      const k = Math.min(1, (performance.now() - t0) / 260), y = from + d * (1 - (1 - k) ** 3)
      faceYaw = y
      avatar.face(Math.sin(y), Math.cos(y), 1, true)
      if (k < 1) turnAnim = requestAnimationFrame(stepT)
    }
    stepT()
  }
  const turnBy = (a: number) => turnBody(faceYaw + a)
  const faceCamera = () => turnBody(Math.atan2(camera.position.x - avatar.object.position.x, camera.position.z - avatar.object.position.z))
  document.querySelector('#cam-body-left')?.addEventListener('click', (e) => { e.stopPropagation(); turnBy(Math.PI / 4) })
  document.querySelector('#cam-body-right')?.addEventListener('click', (e) => { e.stopPropagation(); turnBy(-Math.PI / 4) })
  document.querySelector('#cam-face-me')?.addEventListener('click', (e) => { e.stopPropagation(); faceCamera() })
  const companion = cityMentor()
  // Keep the existing feature-flag read and optional Ask action; local Help never waits for the service.
  void import('./askZahra.ts').then(async m => {
    if (await m.askZahraOn()) companion.enableAsk(() => m.openAskZahra())
  }).catch(() => {})
  window.addEventListener('keydown', (e) => {
    if (cityInputBlocked(e.target) || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return
    const k = e.key.toLowerCase()
    if (k === 'q') turnBy(Math.PI / 4); else if (k === 'r') turnBy(-Math.PI / 4)
  })
  // Dock active state follows whichever panel is open.
  const navButtons = [...document.querySelectorAll<HTMLButtonElement>('#nav .icon-btn')]
  for (const b of navButtons) b.addEventListener('click', () => { for (const o of navButtons) o.classList.toggle('active', o === b) })
  new MutationObserver(() => { if (!document.body.classList.contains('sheet-open')) for (const o of navButtons) o.classList.remove('active') })
    .observe(document.body, { attributes: true, attributeFilter: ['class'] })

  mountNotifications()
  let findCityUpdate = cityUpdateIndex([])
  // What's new: public/updates.json, one list of release notes. Each entry lands once in the notifications (newest
  // on top, with a link where there is one); the newest is also sent once as a phone alert by the server to players
  // who turned phone alerts on (api/_notify.ts, broadcastUpdate). Adding an entry to that file is all it takes.
  window.setTimeout(() => {
    void fetch('/updates.json', { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null)).then((d: { updates?: CityUpdate[] } | null) => {
      const list = (Array.isArray(d?.updates) ? d.updates : []).filter((u) => u && typeof u.id === 'string' && typeof u.title === 'string' && (u.body === undefined || typeof u.body === 'string'))
      if (!list.length) return
      // Extras wait: a new player hears about them only after passing a first lesson (the core loop comes first).
      findCityUpdate = cityUpdateIndex(list)
      if (!ccSheet.hidden && ccSheet.classList.contains('cc-notifications')) renderNotes()
      const send = () => { for (const u of list) notify(u.title, u.body ?? '', u.id, cityUpdateAction(u)?.go) }
      if (!needsFirstCourse()) send()
      else { const wait = window.setInterval(() => { if (!needsFirstCourse()) { window.clearInterval(wait); window.setTimeout(send, 20_000) } }, 5000) }
      // The newest note as a phone alert: the server sends it once, to everyone with alerts on (at most one a day).
      const latest = list[list.length - 1]!
      try {
        if (latest.push !== false && localStorage.getItem('gd.newsPing') !== latest.id) {
          window.setTimeout(() => { void fetch(`/api/messages?op=news-ping&id=${encodeURIComponent(latest.id)}`).then((r) => { if (r.ok) localStorage.setItem('gd.newsPing', latest.id) }).catch(() => undefined) }, 30_000)
        }
      } catch { /* private mode */ }
    }).catch(() => undefined)
  }, 4000)
  // A newer version of the game, live since this tab opened: offered (or loaded on the title screen).
  void import('./freshness.ts').then((m) => m.watchForUpdates({ onTitle: () => !document.getElementById('menu')?.hidden }))
  // Phones with alerts on pick up the newest notification design (sw.js) on their next visit.
  try { if ('serviceWorker' in navigator) void navigator.serviceWorker.getRegistration('/sw.js').then((r) => r?.update()).catch(() => undefined) } catch { /* unsupported */ }
  installLayers()
  if (!localStorage.getItem('gd.welcomed') && !localStorage.getItem('gd.privy.username')) notify('Welcome to Grind District', 'Choose Learn in the city menu or tap this notification to meet Zahra at Campus. Pass the checks to add a certificate to your CV.', 'welcome', 'place:Campus')
  localStorage.setItem('gd.welcomed', '1')
  // Good surprise: one soft dawn greeting per local day (streak-aware, no network).
  try {
    const day = new Date().toLocaleDateString('en-CA') // YYYY-MM-DD in local tz
    if (localStorage.getItem('gd.dawnGreeting') !== day) {
      localStorage.setItem('gd.dawnGreeting', day)
      const streak = Math.max(0, Number(getSave().streak) || 0)
      const line = streak >= 2
        ? `Sunrise over the Plaza · ${streak}-day streak. Keep showing up.`
        : 'Sunrise over the Plaza. The district is waking up with you.'
      window.setTimeout(() => notify('Good morning', line, 'dawn', 'place:The Grind Ring'), 900)
    }
  } catch { /* private mode */ }
  onActivity((kind, label, detail) => {
    if (kind === 'tax') notify('Family request', `${label}. ${detail}`, undefined, 'panel:profile')
    else if (kind === 'skill' && label.startsWith('Passed')) {
      notify('Course complete', `${label}. ${detail}`, undefined, 'panel:profile')
      // The last Campus course: graduation is ready.
      if (canGraduate() && !graduatedOn()) window.setTimeout(() => notify('You finished Campus 🎓', 'Every course in all six worlds passed. Your graduation is ready: cap and gown are waiting in the Great Hall.', 'grad-ready', 'panel:diploma'), 1500)
    }
    else if (label === 'Sign-up bonus') notify('Sign-up bonus', detail, undefined, 'balance')
  })
  const careerOpeners: Record<'career' | 'feed', () => void> = { career: () => {}, feed: () => {} }
  initCareer({ toast: (m) => ui.toast(m), rankUp: feedRankUp })
  startNeeds((m) => ui.toast(m))
  // The long-term play record behind the personality reading (persona.ts), and home staff (staff.ts).
  startPersona()
  initStaff({ toast: (m) => ui.toast(m), openPanel: (p) => ui.open(p), openMap: () => ui.open('city') })
  { const open = ui.open; ui.open = (p, extra) => { notePanel(p); open(p, extra) } }
  startCashAlert()
  startReputation()
  void import('./cards.ts').then((m) => m.startCards((t) => ui.toast(t)))
  // startMoments ticks immediately when a moment is live; interiors is declared further down, so guard the TDZ.
  startMoments(() => { try { return interiors.inside ? { x: 1e4, z: 1e4 } : { x: pos.x, z: pos.z } } catch { return { x: pos.x, z: pos.z } } })
  subscribe((rankedUp) => { if (rankedUp) feedRankUp(rankFor(getSave().xp).label) })
  subscribe((rankedUp) => { if (rankedUp) notify('Rank up', `You are now ${rankFor(getSave().xp).label}.`, undefined, 'panel:profile') })
  // Map lives inside the three-line menu; the menu starts collapsed so the screen stays clear.
  document.body.classList.add('rail-shut')
  const railToggle = must<HTMLButtonElement>('#rail-toggle')
  railToggle.setAttribute('aria-expanded', 'false')
  // Control Centre (iPhone-style): one menu button on screen; everything else lives inside.
  const nav = must<HTMLElement>('#nav')
  const ccSheet = must<HTMLElement>('#cc-sheet')
  const sheetTitle = must<HTMLElement>('#cc-sheet-title')
  const sheetBody = must<HTMLElement>('#cc-sheet-body')
  const paintStatus = () => {
    must('#cc-balance').textContent = `$${getSave().ledger.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    must('#cc-rank').textContent = 'Play money and history'
  }
  // These are shortcuts; full Needs and personalised suggestions live behind their buttons.
  startForYou()
  const picks = document.createElement('section')
  picks.id = 'cc-quick-choices'
  picks.setAttribute('aria-label', 'Quick city actions')
  const needsKey = must<HTMLButtonElement>('#cc-needs')
  needsKey.before(picks)
  needsKey.className = 'cc-quick-choice'
  picks.append(needsKey)
  const forYouKey = document.createElement('button'); forYouKey.className = 'cc-quick-choice'
  const previewKey = document.createElement('small')
  forYouKey.append(document.createTextNode('For You'), previewKey)
  forYouKey.type = 'button'
  forYouKey.id = 'cc-for-you-key'
  forYouKey.onclick = () => openSheet('For You', () => {
    const card = el('div', '', 'cc-ideas-sheet')
    sheetBody.replaceChildren(card)
    paintForYou(card, picks.querySelector<HTMLElement>('#cc-featured')?.dataset.destination)
    if (card.hidden) sheetBody.replaceChildren(el('p', 'No suggestions right now. Try a lesson or visit a place and check back.'))
  })
  picks.append(forYouKey)
  if (__STUDIO_TITLE__) {
    picks.classList.add('cc-wallet-needs')
    picks.prepend(must<HTMLButtonElement>('#cc-status'))
    forYouKey.hidden = true
  }
  const scamKey = document.createElement('button')
  scamKey.type = 'button'; scamKey.id = 'cc-scam-resume'; scamKey.className = 'cc-quick-choice'; scamKey.hidden = true
  scamKey.textContent = 'Resume Scam Inbox'
  scamKey.onclick = () => {
    setCC(false)
    void import('./practiceLab.ts').then(m => m.runLab('scams', true, { space: 'scamInbox' }))
  }
  picks.after(scamKey)
  // Menu keys that open a page straight away (not through a link or a panel) teach it too.
  const MENU_DID: Record<string, string> = { 'cc-radar': 'go:radar', 'nav-chains': 'go:chains', 'nav-hub': 'go:roles', 'nav-quiz': 'go:quiz', 'cc-quests': 'go:quests', 'cc-msg': 'go:messages', 'cc-career': 'go:learn', 'nav-players': 'go:players' }
  nav.addEventListener('click', (e) => { const id = (e.target as HTMLElement | null)?.closest?.('button')?.id; const k = id ? MENU_DID[id] : undefined; if (k) observeYou(k) }, true)
  window.addEventListener('gd:gallery', () => observeYou('go:gallery'))
  nav.inert = true
  const closeSheet = () => { ccSheet.hidden = true; ccSheet.classList.remove('dm-chat', 'dm-inbox','cc-notifications'); document.body.classList.remove('cc-sheet-on'); sheetBody.replaceChildren() }
  let bakeWhenStill = () => { /* set once the map helpers exist */ }
  let syncStudioMenu = (_open: boolean) => { /* mounted after the menu routes */ }
  const setCC = (open: boolean) => {
    if (open) stopPassingSpeech()
    document.body.classList.toggle('rail-shut', !open)
    nav.inert = !open // keyboard and screen readers skip the shut menu too
    railToggle.setAttribute('aria-expanded', String(open))
    syncStudioMenu(open)
    // One layer at a time: opening the menu shuts any open panel, so the two never stack.
    if (open) { if (ui.isOpen()) ui.close(); paintStatus(); paintNeedsCard(needsKey, true); scamKey.hidden = !scamInboxReady(); previewKey.textContent = forYouPreview(picks.querySelector<HTMLElement>('#cc-featured')?.dataset.destination) ?? 'Find something to do'; window.setTimeout(() => bakeWhenStill(), 350) }
    else closeSheet()
  }
  setCCRef = setCC
  const el = <K extends keyof HTMLElementTagNameMap>(tag: K, text = '', cls = '') => { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n }
  const when = (at: number) => new Date(at).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
  // Deep links from notifications/messages: travel to a place, open a panel, chat or balance.
  const follow = (go?: string) => {
    if (!go) return false
    observeYou(go.startsWith('dm:') ? 'go:messages' : `go:${go}`)
    setCC(false)
    if (go === 'chat' || go === 'messages') { setCC(true); void openInbox(); return true }
    if (go.startsWith('dm:')) { setCC(true); void openThread(go.slice(3)); return true }
    if (go === 'balance') { setCC(true); openBalance(); return true }
    if (go.startsWith('invite:')) { setCC(true); void openFriends(); return true }
    if (go === 'feed' || go === 'career') { setCC(true); careerOpeners[go](); return true }
    if (go === 'tool:post-meme') { setCC(true); openMemes(true); return true }
    if (go.startsWith('place:')) { travelHook(go.slice(6), true); return true }
    if (go.startsWith('desk:')) {
      const requested = go.slice(5)
      const desk = requested === 'sol' ? 'base' : requested
      if (['spot','perps','convert','stake','defi','p2p','sol','base'].includes(desk)) {
        ui.open('trade', { desk: (desk === 'sol' ? 'base' : desk) as import('./lessonLinks.ts').Desk })
        return true
      }
    }
    if (go === 'course:marketing') { ui.open('learn', { course: 'marketing' }); return true }
    if (go === 'profile:cards') {
      ui.open('profile')
      window.requestAnimationFrame(() => {
        const cards = document.querySelector<HTMLDetailsElement>('#sheet details[data-profile-section=cards]')
        if (!cards) return
        cards.open = true; cards.scrollIntoView({ block: 'nearest' })
        cards.querySelector('summary')?.focus({ preventScroll: true })
      })
      return true
    }
    if (go.startsWith('panel:')) { ui.open(go.slice(6) as Parameters<typeof ui.open>[0]); return true }
    if (go === 'gallery' || go === 'players') { window.dispatchEvent(new Event(`gd:${go}`)); return true }
    if (go === 'reload') { location.reload(); return true }
    if (go === 'radar') { void import('./rugRadar.ts').then((m) => m.openRugRadar((t) => ui.toast(t))); return true }
    if (go === 'chains') { void import('./chains.ts').then((m) => m.openChainAtlas()); return true }
    if (go === 'roles') { void import('./buildersHub.ts').then((m) => m.openBuildersHub()); return true }
    if (go === 'quiz' || go === 'teach') { void import('./teach.ts').then((m) => (go === 'teach' ? m.openTeach() : m.openJoin())); return true }
    if (go === 'quests') { setCC(true); window.setTimeout(() => document.getElementById('cc-quests')?.click(), 60); return true }
    if (go === 'streak') { setCC(true); window.dispatchEvent(new Event('gd:streak-claim')); return true }
    return false
  }
  setNoteFollow(follow)
  window.addEventListener('gd:follow', (e) => { follow(String((e as CustomEvent).detail ?? '')) })
  const openSheet = (title: string, fill: () => void, view?: 'inbox' | 'quests' | 'career' | 'notes') => {
    sheetTitle.textContent = title
    if (view) ccSheet.dataset.view = view
    else delete ccSheet.dataset.view
    ccSheet.classList.toggle('dm-inbox', view === 'inbox')
    ccSheet.classList.toggle('cc-notifications', view === 'notes')
    ccSheet.hidden = false; ccSheet.classList.remove('dm-chat'); document.body.classList.add('cc-sheet-on')
    fill()
  }
  const openMemes = (templates = false, story?: string) => {
    openSheet('Memes', () => {
      sheetBody.replaceChildren(el('p', 'Opening meme history…'))
      sheetBody.scrollTop = 0
      sheetTitle.tabIndex = -1
      sheetTitle.focus({preventScroll:true})
      void import('./memeHistory.ts').then(({memeCollection}) => {
        if (!ccSheet.hidden && sheetTitle.textContent === 'Memes') sheetBody.replaceChildren(memeCollection(() => { setCC(false); travelHook('Meme Gallery', false) }, templates, story, () => {setCC(false);ui.open('trench')}))
      }).catch(() => {
        if (!ccSheet.hidden && sheetTitle.textContent === 'Memes') sheetBody.replaceChildren(el('p', 'Could not open meme history. Go back and try again.'))
      })
    })
  }
  must('#cc-memes').addEventListener('click', () => openMemes())
  for (const h of world.hotspots) if (h.id.startsWith('meme-exhibit-') || h.id === 'meme-gallery' || h.id === 'meme-gallery-host') h.use = () => { setCC(true); openMemes(false, h.id.startsWith('meme-exhibit-') ? h.id.slice('meme-exhibit-'.length) : undefined) }
  const noteInbox = createNotificationInbox({
    notes: getNotes, mark: markRead,
    action: (note) => {
      const city = findCityUpdate(note)
      if (city) return city.action
      if (note.go === 'reload') return { go: 'reload', label: 'Load the update' }
      if (note.go === 'streak') return { go: 'streak', label: 'View daily streak reward' }
      if (note.go === 'tool:post-meme') return { go: note.go, label: 'Open Meme templates' }
      return notificationAction(note)
    },
    follow, isCurrent: (note) => getNotes().some((current) => current.id === note.id),
  })
  const renderNotes = () => noteInbox.render(sheetBody)
  const enterNotes = () => {
    noteInbox.reset()
    openSheet('Notifications', renderNotes, 'notes')
    sheetBody.scrollTop = 0
    sheetTitle.tabIndex = -1
    sheetTitle.focus({ preventScroll: true })
  }
  /** The rank ladder (Profile). The next rank can be bought with in-game balance once more than $5 has been topped
   *  up, exactly as it was on the Balance sheet; ranks are still earned free by learning. */
  const rankLadder = (into: HTMLElement) => {
    const paint = () => {
      const b = balanceSplit()
      const road = el('div')
      renderRankRoad(road, { toppedUp: b.toppedUp, total: b.total, buy: (i) => {
        const r = RANKS[i]!, price = RANK_START[r.id]
        const paid = spendInGame(price, 'Bought ' + r.label + ' rank', 'Rank purchase with in-game balance.')
        if (!paid.ok) { ui.toast(paid.message); return }
        bonusXp(Math.max(1, r.xp - getSave().xp), 'Reached ' + r.label, 'Rank bought with in-game balance.')
        paint()
      } })
      into.replaceChildren(road)
    }
    paint()
  }
  const openBalance = () => openSheet('Balance', () => {
    const save = getSave()
    // Keep the account, quick actions and player transfers together on short phones.
    const hero = el('div', '', 'wal-hero city-balance-compact')
    const greet = el('div', '', 'wal-greet')
    const ini = (save.name || save.username || 'G').trim().split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase()
    const hasHandle = !!save.username && save.username !== 'guest'
    const who = el('div')
    who.append(el('b', hasHandle ? (save.name || '@' + save.username) : 'Guest wallet'))
    who.append(el('small', __STUDIO_TITLE__ ? 'In-game balance · play money' : 'Available play money'))
    let hideBal = false; try { hideBal = localStorage.getItem('gd.wallet.hide') === '1' } catch { /* private mode */ }
    const eye = el('button', '', 'wal-eye'); eye.type = 'button'
    greet.append(el('span', ini, 'wal-avatar'), who, eye)
    const big = el('p', '', 'cc-big wal-big')
    const paintBig = () => {
      const v = getSave().ledger
      big.dataset.v = v.toFixed(2)
      eye.setAttribute('aria-label', hideBal ? 'Show balance' : 'Hide balance')
      eye.innerHTML = hideBal ? '<svg viewBox="0 0 24 24"><path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9.9 5.2A9.8 9.8 0 0 1 12 5c5 0 9 4.5 10 7-.4 1-1.3 2.4-2.6 3.7M6.6 6.6C4.5 8 3 10 2 12c1 2.5 5 7 10 7 1.6 0 3-.4 4.3-1"/></svg>' : '<svg viewBox="0 0 24 24"><path d="M2 12c1-2.5 5-7 10-7s9 4.5 10 7c-1 2.5-5 7-10 7S3 14.5 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>'
      if (hideBal) { big.replaceChildren('$ ••••••'); return }
      const [w, c] = v.toFixed(2).split('.')
      big.replaceChildren(`$${Number(w).toLocaleString('en-US')}`, el('small', `.${c}`))
    }
    eye.onclick = () => { hideBal = !hideBal; try { localStorage.setItem('gd.wallet.hide', hideBal ? '1' : '0') } catch { /* private mode */ } paintBig(); paintSplit() }
    paintBig()
    const idRow = el('div', '', 'wal-id')
    const chips = __STUDIO_TITLE__ ? [] : gameWalletChip()
    // Players who signed in with a NEAR wallet see that wallet here too: its account and real NEAR balance.
    const nearChip = __STUDIO_TITLE__ ? null : nearWalletChip()
    if (nearChip) chips.push(nearChip)
    if (chips.length) idRow.append(...chips)
    else idRow.append(el('small', `Wallet ID ${hasHandle ? '@' + save.username : 'guest'}`))
    const details = el('details', '', 'wal-wallet-details')
    details.append(el('summary', 'Wallet details'), idRow)
    const split = el('p', '', 'cc-split wal-split')
    const paintSplit = () => { const b = balanceSplit(); split.replaceChildren(); for (const [k, v] of [['Earned in the city', b.earned], ['Topped up', b.toppedUp]] as const) { const c = el('span'); c.append(el('small', k), el('b', hideBal ? '$ ••••' : `$${v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`)); split.append(c) } }
    paintSplit()
    // Which money goes first, in one line (state.ts settleBuckets): earned, then topped up.
    const splitNote = el('p', __STUDIO_TITLE__ ? 'Play money cannot be withdrawn.' : 'Earned balance is spent first. Play money cannot be withdrawn.', 'wal-split-note')
    const tick = window.setInterval(() => {
      if (ccSheet.hidden || sheetTitle.textContent !== 'Balance' || !big.isConnected) { clearInterval(tick); return }
      if (big.dataset.v !== getSave().ledger.toFixed(2)) { paintBig(); paintSplit(); paintSpend(); paintAssets(); paintRecent() }
    }, 1000)
    const topBtn = el('button', 'Top up', 'topup-go')
    topBtn.type = 'button'
    const credited = () => { paintStatus(); paintBig(); paintSplit(); paintSpend(); paintAssets(); paintRecent(); if (recent instanceof HTMLDetailsElement) recent.open = true; recent.scrollIntoView({ behavior: 'smooth', block: 'nearest' }) }
    // Ranks moved to the Profile and "Things to buy" to the shop: the Balance is the money, what it bought and
    // the wallets you watch.
    const spend = el('div', '', 'cc-spend')
    const go = (fn: () => void) => () => { closeSheet(); setCC(false); fn() }
    const paintSpend = () => { spend.replaceChildren() }
    topBtn.onclick = () => {
      topBtn.disabled = true; topBtn.textContent = 'Opening…'
      // The chunk can 404 if the site was redeployed after this tab loaded: say so and offer a reload instead of failing silently.
      topupModule().then((m) => { topBtn.remove(); m.renderTopup(topSlot, credited) }).catch(() => {
        topBtn.remove()
        const fix = el('button', 'Reload to top up', 'topup-go'); fix.type = 'button'; fix.onclick = () => location.reload()
        topSlot.replaceChildren(el('p', 'The game was updated since you opened it. Reload to load the top-up.', 'cc-muted'), fix)
      })
    }
    const topSlot = el('div', '', __STUDIO_TITLE__ ? 'studio-wallet-topup' : '')
    const openBuyBalance = () => {
      if (__STUDIO_TITLE__) {
        if (!topSlot.querySelector('.studio-buy-packs')) renderStudioBuyBalance(topSlot)
      } else topBtn.click()
      window.setTimeout(() => topSlot.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 150)
    }
    // Everything held, valued at practice prices.
    const assets = el('div', '', 'wal-assets')
    // Assets, NFTs and Watchlist tabs (walletHoldings.ts).
    const paintAssets = () => renderHoldings(assets, { profile: go(() => ui.open('profile')) })
    paintSpend(); paintAssets()
    // The transfer buttons go straight to the existing cash hub. Opening is
    // play money only; authentication, balance and review checks stay there.
    const cash = (mode: 'send' | 'request' | 'receive') => () => void import('./cash.ts').then((c) => c.openCashHub(mode))
    const keys = walletQuickKeys({
      topup: openBuyBalance,
      send: cash('send'), request: cash('request'), receive: cash('receive'),
      shop: go(() => ui.open('boutique')),
      trade: go(() => ui.open('trade')),
    })
    if (__STUDIO_TITLE__) {
      hero.classList.add('studio-wallet-compact')
      const topLabel=keys.querySelector('[data-wallet-action="topup"] small')
      if(topLabel)topLabel.textContent='Buy balance'
    }
    hero.append(greet, big)
    if (!__STUDIO_TITLE__) hero.append(split)
    hero.append(splitNote, keys)
    if (!__STUDIO_TITLE__) hero.append(details)
    sheetBody.replaceChildren(hero)
    const TX_ICO: Record<string, string> = {
      in: '<svg viewBox="0 0 24 24"><path d="M17 7 7 17m0 0h7.5M7 17V9.5"/></svg>',
      out: '<svg viewBox="0 0 24 24"><path d="M7 17 17 7m0 0H9.5M17 7v7.5"/></svg>',
      trade: '<svg viewBox="0 0 24 24"><path d="M4 16.5 9.5 11l3.5 3.5L20 7.5M15 7.5h5v5"/></svg>',
      gig: '<svg viewBox="0 0 24 24"><rect x="3.5" y="7.5" width="17" height="12" rx="2.5"/><path d="M9 7.5V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1.5M3.5 12.5h17"/></svg>',
      tax: '<svg viewBox="0 0 24 24"><path d="M4 11 12 4.5l8 6.5v8.5h-5v-5H9v5H4V11Z"/></svg>',
      coin: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M14.6 9.4c-.5-.9-1.4-1.4-2.6-1.4-1.5 0-2.6.8-2.6 1.9 0 1.2 1 1.7 2.6 2.1 1.7.4 2.8 1 2.8 2.2 0 1.2-1.1 2-2.8 2-1.3 0-2.4-.6-2.9-1.6M12 6.4v1.6m0 8v1.6"/></svg>',
    }
    // Recent: the balance moves, newest first, with the amount on the right.
    const recent = __STUDIO_TITLE__ ? el('details', '', 'wal-recent studio-wallet-activity') : el('div', '', 'wal-recent')
    const recentItems = __STUDIO_TITLE__ ? el('div', '', 'studio-wallet-activity-items') : recent
    if (__STUDIO_TITLE__) recent.append(el('summary', 'Recent activity'), recentItems)
    let showAll = false
    const paintRecent = () => {
      const moves = getSave().activities.filter((a) => a.kind === 'money' || a.kind === 'trade' || a.kind === 'gig' || a.kind === 'tax' || /\$/.test(a.detail + a.label))
      const head = el('div', '', 'wal-recent-head')
      if (!__STUDIO_TITLE__) head.append(el('b', 'Recent activity'))
      if (moves.length > 4) { const all = el('button', showAll ? 'Show less' : 'See all', 'wal-see'); all.type = 'button'; all.onclick = () => { showAll = !showAll; paintRecent() }; head.append(all) }
      recentItems.replaceChildren()
      if (head.hasChildNodes()) recentItems.append(head)
      for (const a of showAll ? moves : moves.slice(0, 4)) {
        const m = a.detail.match(/^([+-])?\$([\d,]+(?:\.\d+)?)/) ?? a.label.match(/([+-])\$([\d,]+(?:\.\d+)?)/)
        const sign = m?.[1] ?? (/^(Bought|Paid|Grind Pass ·|Grind Pass tier skip|Staked)/.test(a.label) ? '-' : /^(Top-up|Starting|Sign-up|Sold|Unstaked)/.test(a.label) ? '+' : '')
        const row = el('div', '', 'wal-tx')
        // An icon for what kind of move it was (money in, money out, a trade, a job, family), not initials.
        const kind = a.kind === 'trade' ? 'trade' : a.kind === 'gig' ? 'gig' : a.kind === 'tax' ? 'tax' : sign === '+' ? 'in' : sign === '-' ? 'out' : 'coin'
        const ico = el('span', '', `wal-tx-ico t-${kind}`); ico.innerHTML = TX_ICO[kind]!
        // A trade says how much of what, at what price: "0.0021 BTC at $64,281.50".
        const deal = a.kind === 'trade' ? (a.detail.match(/:\s*(.+? at \$[\d,]+(?:\.\d+)?)/)?.[1] ?? a.detail.match(/practice at (\$[\d,]+(?:\.\d+)?)/)?.[1]?.replace(/^/, 'at ') ?? '') : ''
        const nm = el('div'); nm.append(el('b', a.label === 'World 1 reward' ? 'The Internet reward' : a.label), el('small', deal ? `${when(a.at)} · ${deal}` : when(a.at)))
        row.append(ico, nm, el('span', m ? `${sign}$${m[2]}` : '', `wal-tx-amt${sign === '+' ? ' in' : sign === '-' ? ' out' : ''}`))
        recentItems.append(row)
      }
      if (!moves.length) recentItems.append(el('p', 'No balance moves yet. Pass a course or check in to earn your first dollars.', 'cc-muted'))
    }
    paintRecent()
    // Keep saved public addresses available, but not as a primary wallet
    // action or an automatic third-party lookup when Balance opens.
    const monitor = el('details', '', 'wal-watch-secondary')
    const watched = el('div', '', 'watch-card')
    monitor.append(el('summary', 'Monitor a public address'), watched)
    monitor.addEventListener('toggle', () => {
      if (monitor.open && !watched.hasChildNodes() && watched.dataset.loading !== '1') {
        watched.dataset.loading = '1'
        void import('./watchWallet.ts').then((m) => { if (monitor.open && monitor.isConnected) m.renderWatch(watched) }).catch(() => { watched.textContent = 'Address monitor unavailable.' }).finally(() => { delete watched.dataset.loading })
      }
    })
    if (__STUDIO_TITLE__) sheetBody.append(studioRealWalletCard({ signedIn: save.signedUp, ownerName:save.name,ownerHandle:save.username,onBuy: openBuyBalance }))
    sheetBody.append(topSlot, recent, assets, monitor)
    sheetBody.scrollTop = 0
  })
  must('#cc-sheet-back').addEventListener('click', () => {
    const wasNotes = ccSheet.classList.contains('cc-notifications')
    if (wasNotes && noteInbox.back(sheetBody)) return
    closeSheet()
    if (wasNotes) must<HTMLButtonElement>('#cc-bell').focus({preventScroll:true})
  })
  railToggle.addEventListener('click', () => { const opening = document.body.classList.contains('rail-shut'); if (opening) journeyStep('menu_open'); setCC(opening) })
  nav.addEventListener('click', (event) => {
    const target = event.target as HTMLElement
    if (target === nav) { setCC(false); return } // tap outside the modules closes
    // composedPath, not closest: a sheet button that removes itself on click (Top up) is detached by now and would close everything.
    if (event.composedPath().includes(ccSheet) || !target.isConnected) return
    const hit = target.closest('button, a')
    if (hit?.id === 'cc-dismiss') { setCC(false); railToggle.focus({ preventScroll: true }); return }
    // Buttons that open a sheet inside the control centre (Career, Feed, ...) must not close it: closing runs
    // closeSheet, so the sheet flashed open then vanished. Only close when the tap left no sheet open.
    if (!hit || hit.closest('#cc-keylist') || ['cc-keys', 'cc-bell', 'cc-status', 'cc-msg', 'cc-career', 'cc-feed', 'cc-needs', 'cc-for-you-key', 'cc-quests', 'cc-memes'].includes(hit.id)) return
    window.setTimeout(() => { if (ccSheet.hidden) setCC(false) }, 0)
  })
  window.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || document.body.classList.contains('rail-shut')) return
    if (!ccSheet.hidden) closeSheet(); else setCC(false)
  })
  // Shortcuts: the keyboard keys, as a page in the menu (it used to unfold under the grid, behind the joystick on
  // phones). View, zoom and turning live on the camera key at the top right.
  must('#cc-keys').addEventListener('click', () => openSheet('Shortcuts', () => {
    const keys = document.createElement('div'); keys.className = 'cc-keys cc-keys-sheet'
    const dl = document.querySelector('#cc-keylist dl')?.cloneNode(true)
    if (dl) keys.append(dl)
    const tip = document.createElement('p'); tip.className = 'cc-ctl-note'; tip.textContent = 'On a phone, the camera key at the top right has the same moves: first or third person, zoom, look round, turn your body and Face me.'
    sheetBody.replaceChildren(keys, tip)
  }))
  // Quests: today's quests as a page in the menu, each with where it happens and a Go key; the streak on top.
  // The number on the key is how many are left today.
  const QUEST_AT: Record<string, [string, string]> = { 'Pass a course': ['Campus', '\u{1F393}'], 'Gym set': ['Gym', '\u{1F3CB}\uFE0F'], [QUEST_CAFE]: [CAFE_NAME, '\u2615'], 'Post a meme': ['', '\u{1F4E3}'], 'Visit the Chain Atlas': ['Chain Gallery', '\u26D3\uFE0F'], 'Carbon desk': ['Carbon desk', '\u{1F331}'] }
  const questsLeft = must<HTMLElement>('#cc-quests-left')
  const paintQuestKey = () => { try { const left = todayTasks(getSave()).filter((t) => !t.done).length; questsLeft.hidden = left === 0; questsLeft.textContent = String(left) } catch { /* save still loading */ } }
  const renderQuests = () => {
    const s = getSave(), tasks = todayTasks(s), done = tasks.filter((t) => t.done).length
    const head = el('div', '', 'qs-head')
    head.append(el('b', done === tasks.length ? 'All done today. Well played!' : `${done} of ${tasks.length} done today`),
      el('small', s.streak > 0 ? `\u{1F525} ${s.streak}-day streak \u00B7 one quest a day keeps it going` : 'Finish one quest today to start a streak'))
    const bar = el('div', '', 'qs-bar'); const fill = el('i'); fill.style.width = `${tasks.length ? Math.round((done / tasks.length) * 100) : 0}%`; bar.append(fill)
    const list = el('div', '', 'qs-list')
    for (const t of tasks) {
      const [place, icon] = QUEST_AT[t.label] ?? ['', '\u2B50']
      const row = el('div', '', `qs-row${t.done ? ' done' : ''}`)
      const txt = el('div', '', 'qs-text'); txt.append(el('b', t.label), el('small', t.done ? 'Done today' : place ? `At ${place}` : 'Anywhere in the city'))
      row.append(el('span', icon, 'qs-ico'), txt)
      if (t.done) row.append(el('span', '\u2713', 'qs-tick'))
      else if (t.label === 'Post a meme') { const go = el('button', 'Go', 'qs-go'); go.type = 'button'; go.onclick = () => openMemes(true); row.append(go) }
      else if (place) { const go = el('button', 'Go', 'qs-go'); go.type = 'button'; go.onclick = () => { setCC(false); travelHook(place, true) }; row.append(go) }
      list.append(row)
    }
    sheetBody.replaceChildren(head, bar, list, el('p', 'New quests every day. They come back at midnight.', 'cc-ctl-note'))
  }
  must('#cc-quests').addEventListener('click', () => openSheet('Daily quests', renderQuests, 'quests'))
  // The Rug Radar: three new tokens a day, results tomorrow (the reason to come back). Its key glows with a 1
  // when results or today's tokens are waiting; a once-a-day note says which.
  const openRadar = () => { setCC(false); void import('./rugRadar.ts').then((m) => m.openRugRadar((t) => ui.toast(t))) }
  must('#cc-radar').addEventListener('click', openRadar)
  const paintRadar = () => void import('./rugRadar.ts').then((m) => {
    const st = m.radarState(), dot = document.getElementById('cc-radar-dot')
    if (dot) dot.hidden = st === 'done'
    const day = new Date().toISOString().slice(0, 10)
    if (st === 'results') notify('Your Rug Radar results are in', 'See what happened to yesterday\'s three tokens, and whether you were right.', `radar-res-${day}`, 'radar')
    else if (st === 'call') notify('Today\'s Rug Radar', 'Three brand-new tokens to read. Make your calls; the results unlock tomorrow.', `radar-call-${day}`, 'radar')
  })
  window.addEventListener('gd:revealed', () => window.setTimeout(paintRadar, 9000), { once: true })
  window.setInterval(paintRadar, 120_000)
  paintQuestKey(); window.setInterval(paintQuestKey, 5000)
  // Messages tab: private threads (server-side).
  must('#cc-msg').addEventListener('click', () => void openInbox())
  mountMessages({
    openSheet,
    body: () => sheetBody,
    isOpen: (title) => !ccSheet.hidden && sheetTitle.textContent === title,
  })
  must('#cc-bell').addEventListener('click', enterNotes)
  const openCareer = (tab?: unknown) => openSheet('Career', () => renderCareer(sheetBody, (to) => { follow(to) }, () => { void publishProfile() }, typeof tab === 'string' ? tab : 'courses'), 'career')
  const openFeed = () => openSheet('City Feed', () => renderFeed(sheetBody, (to) => { follow(to) }))
  window.addEventListener('gd:career', (e) => { setCC(true); openCareer((e as CustomEvent).detail) })
  // Career > Lessons: close the control centre first (same order as every other menu item), then open that exact
  // course in the lesson sheet on the next tick, so the menu's own close can never swallow the course sheet.
  window.addEventListener('gd:marketing', (e) => {
    const startClip = (e as CustomEvent<number>).detail
    setCC(false)
    window.setTimeout(() => ui.open('learn', { course: 'marketing', startClip }), 0)
  })
  window.addEventListener('gd:content-story', e => {
    setCC(false); const storyId=(e as CustomEvent).detail
    window.setTimeout(()=>ui.open('learn',{storyId}),0)
  })
  window.addEventListener('gd:content-memes',()=>{
    setCC(false);window.setTimeout(()=>ui.open('learn',{memeHistory:true}),0)
  })
  window.addEventListener('gd:course', (e) => {
    const requested = (e as CustomEvent).detail as SkillId
    const course = requested === 'solCheck' ? 'memes' : requested
    setCC(false)
    window.setTimeout(() => ui.open('learn', { course }), 0)
  })
  careerOpeners.career = openCareer; careerOpeners.feed = openFeed
  const runStep = (go: string) => {
    if (go === 'mentor') {
      mentor.undismiss()
      if (interiors.inside) leaveRoom()
      if (Math.hypot(pos.x, pos.z + 40.4) < 4) { firstOpened = true; mentor.start(nextMission() ?? 'internet') }
      else { firstOpened = false; travelHook('Campus', false) }
      return
    }
    if (go === 'practice:scamInbox') { setCC(false); ui.close(); void import('./practiceLab.ts').then(m => m.runLab('scams',true,{space:'scamInbox'})); return }
    if (go.startsWith('career:')) { window.dispatchEvent(new CustomEvent('gd:career', { detail: go.slice(7) })); return }
    if (go.startsWith('course:')) { window.dispatchEvent(new CustomEvent('gd:course', { detail: go.slice(7) })); return }
    if (go.startsWith('cert:')) { void import('./certs.ts').then((m) => m.openCertificate(go.slice(5) as SkillId)); return }
    follow(go)
  }
  // Free Will upgrade: residents live their own day; your character keeps earning while you are away.
  crowd.setFreeWill(ownsFreeWill())
  window.addEventListener('gd:freewill', () => crowd.setFreeWill(ownsFreeWill()))
  // The away pay is settled once per signed-in save before "last seen" is moved on. On a cold open the account
  // (and its save) can arrive after this code first runs; marking "seen" before settling wiped the hours away,
  // which is why Free Will often paid nothing.
  let settledFor = ''
  const awayCheck = () => { const line = settleAway(); settledFor = ownsFreeWill() ? slotKey() : ''; if (line) notify('While you were away', line, `away-${Date.now()}`, 'balance') }
  const seenNow = () => { if (settledFor !== slotKey()) awayCheck(); else markSeen() }
  window.setTimeout(awayCheck, 4000)
  window.setInterval(() => { if (document.visibilityState === 'visible') seenNow() }, 30_000)
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') seenNow(); else awayCheck() })
  // Back from a locked screen or another app: many phones quietly wipe what the GPU drew once (the reflected light
  // every surface gets) without reporting a lost context, and the city came back dark under a bright sky. Draw it
  // again whenever the game returns after a few seconds away, on the next frame (cheap, and only then).
  {
    let hiddenAt = 0
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') { hiddenAt = performance.now(); return }
      if (!hiddenAt || performance.now() - hiddenAt < 1500) return
      hiddenAt = 0
      requestAnimationFrame(() => {
        if (renderer.getContext().isContextLost()) return // the restore handler redraws it when the context is back
        refreshGpu('resume'); redrawSoon(); watchBlank()
      })
    })
  }
  // Back from the browser's page cache (some phones keep the page frozen there when the browser is minimised).
  window.addEventListener('pageshow', (e) => { if ((e as PageTransitionEvent).persisted && !renderer.getContext().isContextLost()) { refreshGpu('pageshow'); redrawSoon(); watchBlank() } })
  // Leaving (app switch, closing the tab): note whether the player is at home right now, not up to 2 s ago.
  const noteHome = () => { if (homeRestored) rememberHome(atHome()?.home ?? null) }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') noteHome() })
  window.addEventListener('pagehide', noteHome)
  window.addEventListener('pagehide', () => seenNow())
  // Free Will lives on the Needs & mood page now (the owner's call, 2 Dec), at $100 in-game.
  const freeWillCard = () => {
    const card = el('div', '', 'cr-card fw-card')
    const owned = ownsFreeWill()
    card.append(el('strong', `Free Will${owned ? ' · on' : ` · ${money(FREE_WILL_PRICE)} in-game`}`),
      el('p', 'City people live their own day (work, lunch, prayer, home), have moods and talk to you. Your character keeps working or studying while you are offline (up to 8 h of modest in-game pay).', 'cc-muted'))
    if (!owned) {
      const b = el('button', `Unlock for ${money(FREE_WILL_PRICE)} in-game`, 'cr-btn primary')
      b.onclick = () => { const r = buyFreeWill(); ui.toast(r.ok ? r.message : `${r.message} Earn it in the city or add funds with a top-up.`); if (r.ok) card.replaceWith(freeWillCard()) }
      card.append(b, el('p', 'Paid from your in-game balance. Top up from Balance if you need more.', 'cc-muted'))
    }
    return card
  }
  setStepSource(() => { const st = nextStep(); return { ...st, run: () => runStep(st.go) } })
  runStepRef = runStep
  // Keep the existing learning route reachable from the city menu without an always-visible HUD.
  const learnKey = document.getElementById('cc-learn')
  let learnGo = 'mentor'
  const paintLearn = () => {
    const s = getSave(), passed = PATH_LESSONS.filter((id) => s.skills[id]?.passed)
    const t = document.getElementById('cc-learn-title'), sub = document.getElementById('cc-learn-sub')
    const nextId = nextMission()
    if (!passed.length) { learnGo = 'mentor'; if (t) t.textContent = 'Learn at Campus'; if (sub) sub.textContent = translate('How the internet works') }
    else if (nextId) { learnGo = `course:${nextId}`; if (t) t.textContent = `Next lesson: ${lessonDisplayTitle(nextId)}`; if (sub) sub.textContent = `${passed.length} passed · finish a section to earn its certificate` }
    else { learnGo = 'panel:profile'; if (t) t.textContent = 'Every course passed'; if (sub) sub.textContent = 'Your CV and certificates' }
    // Other city controls remain available before the first lesson.
    for (const id of ['nav-boutique']) { const b = document.getElementById(id); if (b) b.hidden = false }
    if (learnKey) { learnKey.hidden = __STUDIO_TITLE__; if (t) learnKey.setAttribute('aria-label', t.textContent ?? 'Learn') }
    const grid = document.querySelector('#nav .cc-grid')
    if (grid) grid.classList.toggle('few', [...grid.querySelectorAll<HTMLElement>('.cc-item')].filter((b) => !b.hidden).length <= 4)
  }
  learnKey?.addEventListener('click', () => { setCC(false); runStep(learnGo) })
  paintLearn()
  // Daily check-in: many players never found it. When today's reward is ready, a card sits under the next lesson
  // with a Claim key that claims it right there, and the bell carries a reminder. The reward maths is luxury.ts's.
  const streakCard = document.createElement('div')
  streakCard.className = 'cc-card cc-wide'
  streakCard.id = 'cc-streak'
  streakCard.hidden = true
  const streakText = document.createElement('span'); streakText.className = 'cc-learn-text'
  const streakTitle = document.createElement('strong'), streakSub = document.createElement('small')
  streakText.append(streakTitle, streakSub)
  const streakIcon = document.createElement('span'); streakIcon.className = 'cc-circle cc-accent'
  streakIcon.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-3-1-6 1-9z"/></svg>'
  const claimKey = document.createElement('button'); claimKey.type = 'button'; claimKey.className = 'cc-claim'; claimKey.textContent = 'Claim'
  streakCard.append(streakIcon, streakText, claimKey)
  learnKey?.after(streakCard)
  const streakReward = (st: ReturnType<typeof loginState>) => {
    // Same rule as claimDaily: the streak goes on from yesterday, or starts again at day 1.
    const y = new Date(); y.setDate(y.getDate() - 1)
    const next = st.last === y.toLocaleDateString('en-CA') ? st.streak + 1 : 1
    return { day: next, usd: Math.min(15, 4 + next) }
  }
  const paintStreak = () => {
    const st = loginState()
    streakCard.hidden = !st.claimable || quietStart()
    if (!st.claimable || quietStart()) return
    const r = streakReward(st)
    streakTitle.textContent = `Daily streak · day ${r.day}`
    streakSub.textContent = `Your check-in reward is ready: +$${r.usd} in-game`
    notify('Daily streak reward ready', `Day ${r.day} · +$${r.usd} in-game. Tap to claim it.`, `streak-${new Date().toLocaleDateString('en-CA')}`, 'streak')
  }
  const claimStreak = () => {
    if (!loginState().claimable) { paintStreak(); return }
    claimKey.disabled = true
    const line = claimDaily()
    ui.toast(`Daily streak claimed · ${line}`)
    for (const n of getNotes()) if (!n.read && n.go === 'streak') markRead(n.id)
    try { paintStatus() } catch { /* the balance card repaints on the next open */ }
    claimKey.disabled = false
    paintStreak()
  }
  claimKey.addEventListener('click', (e) => { e.stopPropagation(); claimStreak() })
  window.addEventListener('gd:streak-claim', claimStreak)
  window.addEventListener('gd:revealed', () => window.setTimeout(paintStreak, 2500), { once: true })
  window.setInterval(paintStreak, 60_000) // a new day while playing
  window.setInterval(() => { try { paintLearn() } catch { /* booting */ } }, 2000)
  // Featured this visit: one activity tile in the menu, a different one each session, cycling in order so the
  // same one never shows twice in a row (the last one is kept on this device). Hidden on the first city entry.
  {
    const FEATURES = [
      { id: 'trade', title: 'Trading floor', sub: 'Practise with play money only', go: 'place:Trading floor', icon: '<path d="M4 5v14h16M8 15l3.5-4 3 2.5L19 8"/>' },
      { id: 'beach', title: 'The beach', sub: 'Take the metro south to the sand and the sea', go: 'place:Beach', icon: '<circle cx="12" cy="8" r="3.2"/><path d="M3 17c2-1.5 4-1.5 6 0s4 1.5 6 0 4-1.5 6 0M3 21c2-1.5 4-1.5 6 0s4 1.5 6 0 4-1.5 6 0"/>' },
      { id: 'wardrobe', title: 'Wardrobe', sub: 'Everyday looks are free: try one on', go: 'panel:boutique', icon: '<path d="M6 7h12l-1 13H7L6 7Zm3 0a3 3 0 0 1 6 0"/>' },
      { id: 'mcgrind', title: 'McGrind job', sub: 'Work a shift at the counter for in-game pay', go: 'place:McGrind', icon: '<path d="M5 10h14l-1.5 9h-11L5 10Zm2-4h10l1 4H6l1-4Z"/>' },
    ]
    let pick = FEATURES[0]!
    try {
      const now = sessionStorage.getItem('gd.featured.now')
      const held = FEATURES.find((f) => f.id === now)
      if (held) pick = held
      else {
        const last = FEATURES.findIndex((f) => f.id === localStorage.getItem('gd.featured.last'))
        pick = FEATURES[(last + 1) % FEATURES.length]!
        sessionStorage.setItem('gd.featured.now', pick.id); localStorage.setItem('gd.featured.last', pick.id)
      }
    } catch { /* private mode: the trading floor */ }
    const card = document.createElement('button')
    card.type = 'button'; card.className = 'cc-quick-choice'; card.id = 'cc-featured'
    card.hidden = true // Keep the route and rotation, but show only For You and Needs in the menu.
    card.dataset.feature = pick.id
    card.dataset.destination = pick.go
    card.setAttribute('aria-label', `Featured: ${pick.title}. ${pick.sub}`)
    card.append(el('strong', pick.title))
    card.addEventListener('click', () => { runStep(pick.go) })
    picks.append(card)
  }
  must('#cc-career').addEventListener('click', () => { setCC(false); ui.open('learn') })
  must('#cc-feed').addEventListener('click', openFeed)
  onCareer(() => { paintStatus(); if (!ccSheet.hidden && sheetTitle.textContent === 'City Feed') renderFeed(sheetBody, (to) => { follow(to) }) })
  must('#cc-status').addEventListener('click', openBalance)
  // Fetch the top-up chunk now (while this build's assets are live) and re-sync credited top-ups for a known wallet.
  void topupModule().then((m) => m.autoSyncTopups(paintStatus)).catch(() => {})
  onNotesChange(() => { if (!ccSheet.hidden && ccSheet.classList.contains('cc-notifications')) renderNotes() })
  // Camera zoom/turn: external #cam-dock buttons + pinch/scroll (input.ts).
  const dot = railToggle.querySelector('.cc-dot') as HTMLElement
  const bellBadge = must<HTMLElement>('#cc-bell-badge')
  // Unread things are hard to miss: a red count on the menu key (notifications and messages together), and a
  // banner that slides in when notifications arrive (once per visit for what was already waiting). Tap it to open.
  const menuCount = document.createElement('span'); menuCount.className = 'cc-count'; menuCount.hidden = true; railToggle.append(menuCount)
  let banner: HTMLElement | null = null, bannerTimer = 0, seenUnread = -1
  const openNotes = () => { setCC(true); enterNotes() }
  if (__STUDIO_TITLE__) {
    const metasKey = must<HTMLButtonElement>('#nav-metas')
    metasKey.hidden = false
    metasKey.addEventListener('click', () => {
      setCC(false)
      void import('./web3Metas.ts').then(m => m.openWeb3Metas(railToggle))
    })
    syncStudioMenu = mountStudioPhoneMenu(nav, {
      lesson: () => { const id = nextMission(); return id ? lessonDisplayTitle(id) : null },
      play: () => { const id = nextMission(); setCC(false); if (id) runStep(`course:${id}`); else ui.open('profile') },
      playground: () => { setCC(false); void import('./practiceLab.ts').then(m => m.runLab('risk', true)) },
      needs: () => { must<HTMLButtonElement>('#cc-needs').click() },
      profile: () => { setCC(false); ui.open('profile') },
      wallet: openBalance,
      settings: () => { setCC(false); ui.open('settings') },
      close: () => { setCC(false); railToggle.focus({ preventScroll: true }) },
      soundBlocked: () => ui.toast('This browser blocked the music. Tap again.'),
    })
    const hud = mountStudioHud(stick, {
      campus: () => ui.open('learn'),
      playground: () => { void import('./practiceLab.ts').then(m => m.runLab('risk', true)) },
      profile: () => ui.open('profile'),
      map: () => ui.open('city'),
      alerts: openNotes,
      balance: () => { setCC(true); openBalance() },
    })
    const readout = () => {
      const save = getSave()
      hud.readout(`$${save.ledger.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, rankFor(save.xp).label)
    }
    readout()
    subscribe(readout)
    const alertCount = () => hud.badge(quietStart() ? 0 : unreadCount())
    alertCount()
    onNotesChange(alertCount)
  }
  // Calm: the banner waits until nothing else is on screen (a panel, a menu sheet, Zahra's card), then shows
  // for five seconds. It never lands on top of something the player is reading.
  let bannerWait = 0
  const showBanner = (n: number) => {
    const busy = document.body.classList.contains('sheet-open') || document.body.classList.contains('cc-sheet-on') || document.body.classList.contains('mentor-on') || !!document.getElementById('cert-dlg') || !!document.getElementById('gd-modal')
    if (busy) { window.clearTimeout(bannerWait); bannerWait = window.setTimeout(() => { const now = unreadCount(); if (now > 0) showBanner(now) }, 4000); return }
    banner?.remove(); window.clearTimeout(bannerTimer)
    const first = getNotes().find((x) => !x.read)
    const b = document.createElement('button'); b.type = 'button'; b.className = 'note-banner'
    b.setAttribute('aria-label', `${n} new notification${n === 1 ? '' : 's'}. Open them.`)
    const bell = el('span', '🔔', 'nb-bell')
    const text = el('span', '', 'nb-text')
    text.append(el('b', n === 1 ? '1 new notification' : `${n > 9 ? '9+' : n} new notifications`), el('span', first?.title ?? 'Tap to see what is new', 'nb-line'))
    const go = el('span', 'Open', 'nb-go')
    b.append(bell, text, go)
    b.onclick = () => { b.remove(); banner = null; openNotes() }
    document.body.append(b); banner = b
    requestAnimationFrame(() => b.classList.add('in'))
    bannerTimer = window.setTimeout(() => { b.classList.remove('in'); window.setTimeout(() => { b.remove(); if (banner === b) banner = null }, 400) }, 5000)
  }
  // Prayer reminders (prayer.ts, opt-in on the Masjid card): the same banner, with the crescent; tap for the times.
  // Prayer reminders stay off with the places of worship (FAITH_PLACES, the owner's call, 3 Dec).
  if (FAITH_PLACES) startPrayerReminders((title, line) => {
    banner?.remove(); window.clearTimeout(bannerTimer); banner = null
    const b = document.createElement('button'); b.type = 'button'; b.className = 'note-banner pt-banner'
    b.setAttribute('aria-label', `${title}. Open prayer times.`)
    const icon = el('span', '', 'nb-bell'); icon.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15.5 3.2A8.5 8.5 0 1 0 20.8 15 7 7 0 0 1 15.5 3.2Z"/></svg>'
    const text = el('span', '', 'nb-text'); text.append(el('b', title), el('span', line, 'nb-line'))
    b.append(icon, text, el('span', 'Times', 'nb-go'))
    b.onclick = () => { b.remove(); ui.open('prayertimes') }
    document.querySelector('.pt-banner')?.remove()
    document.body.append(b)
    requestAnimationFrame(() => b.classList.add('in'))
    window.setTimeout(() => { b.classList.remove('in'); window.setTimeout(() => b.remove(), 400) }, 15000)
  })
  window.setInterval(() => {
    const n = unreadCount()
    const total = quietStart() ? 0 : n + dmUnread()
    menuCount.hidden = total === 0
    menuCount.textContent = total > 9 ? '9+' : String(total)
    dot.hidden = true
    bellBadge.hidden = n === 0 || quietStart()
    bellBadge.textContent = n > 9 ? '9+' : String(n)
    must('#cc-msg').classList.toggle('has-unread', dmUnread() > 0)
    // The banner: only in the open city (not over the menu, a panel, the title, a selfie or a skit).
    const clear = performance.getEntriesByName('gd:revealed').length > 0 && document.body.classList.contains('rail-shut') && !ui.isOpen() && ccSheet.hidden
      && !document.body.classList.contains('selfie-mode') && !document.body.classList.contains('drone-mode') && !document.body.classList.contains('glass-mode') && !document.getElementById('sk-bar') && !document.querySelector('.mentor:not([hidden])')
    // A prayer reminder on screen keeps its place; the notifications banner waits for it to go.
    if (!clear || document.querySelector('.pt-banner') || quietStart()) return
    if (n > 0 && (seenUnread < 0 || n > seenUnread)) showBanner(n)
    seenUnread = n
  }, 800)
  const identity = () => {
    const save = getSave()
    return { name: save.name, username: save.username, body: save.body, tint: save.tint }
  }
  const onlineChip = document.createElement('button')
  onlineChip.type = 'button'; onlineChip.id = 'online-chip'; onlineChip.className = 'pill'; onlineChip.hidden = true
  let onlineNow = 1
  // Live presence stays separate from the all-time visitor tally and powers Players and lessons.
  let activeToday = 0
  let visitorsAll: number | null = null
  let statsSettled = false
  const paintChip = () => {
    const today = Math.max(activeToday, onlineNow)
    const now = document.createElement('b')
    if (__STUDIO_TITLE__) {
      // Presence and today's count are different measures; neither is a visitor tally.
      const label = document.createElement('span'); label.className = 'studio-hud-visitor-label'; label.textContent = 'Visitors'
      const total = visitorsAll?.toLocaleString('en-US')
      now.textContent = total ?? '—'
      onlineChip.replaceChildren(label, now)
      onlineChip.hidden = false
      const detail = total !== undefined ? `${total} visitors all time` : statsSettled ? 'All-time visitor total unavailable' : 'Loading all-time visitor total'
      onlineChip.setAttribute('aria-label', `${detail}. Open city stats.`)
      onlineChip.title = `${detail}. Tap for city stats.`
    } else {
      const shown = visitorsAll || today
      now.textContent = `${shown.toLocaleString('en-US')}${visitorsAll ? '+' : ''}`
      onlineChip.replaceChildren(now)
      onlineChip.hidden = !shown
      onlineChip.setAttribute('aria-label', `${onlineNow} online now${activeToday ? `, ${today} played today` : ''}${visitorsAll ? `, ${visitorsAll} visitors all time` : ''}`)
      onlineChip.title = `${onlineNow} in the city right now${activeToday ? ` · ${today} played today` : ''}${visitorsAll ? ` · ${visitorsAll.toLocaleString('en-US')} visitors all time` : ''}. Tap for city stats.`
    }
    // The count lives on the Players key in the menu now (the owner's call, 2 Dec): a green live badge.
    const pk = document.getElementById('nav-players')
    if (pk) {
      let badge = pk.querySelector<HTMLElement>('.cc-live')
      if (!badge) { badge = document.createElement('span'); badge.className = 'cc-live'; pk.querySelector('.cc-circle')?.append(badge) }
      badge.textContent = onlineNow > 99 ? '99+' : String(onlineNow)
      pk.setAttribute('aria-label', `Players: ${onlineNow} online now${activeToday ? `, ${today} played today` : ''}. Profiles, messages and home invites`)
    }
  }
  // Tap: city stats under the pill. Stays open and refreshes on its own until you close it.
  const onlineCard = document.createElement('div'); onlineCard.id = 'online-card'; onlineCard.hidden = true
  onlineCard.setAttribute('role', 'dialog'); onlineCard.setAttribute('aria-label', 'City stats')
  let onlineCardTimer = 0
  let statsDashboard = false
  let lastStats: PublicStats | null = null
  const closeOnlineCard = () => {
    const restoreFocus = onlineCard.contains(document.activeElement)
    onlineCard.hidden = true
    statsDashboard = false
    if (restoreFocus) onlineChip.focus({ preventScroll: true })
    document.body.classList.remove('online-open')
    window.clearInterval(onlineCardTimer)
    onlineCardTimer = 0
  }
  // Keep the opened City stats card to three useful numbers.
  const paintOnlineCard = (st: PublicStats | null) => {
    const mk = <K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, text = '') => { const e = document.createElement(tag); e.className = cls; if (text) e.textContent = text; return e }
    const card = statsCard(st, onlineNow)
    const summary = [card.sections[0]?.tiles.find(t => t.label === 'Active today'), card.sections.find(sec => sec.title === 'Learning')?.tiles[0] ?? card.hero[1], card.hero[2]].filter((t): t is NonNullable<typeof t> => !!t)
    const head = mk('div', 'sc-head')
    const words = mk('div', 'sc-words'); words.append(mk('p', 'stat-title', statsDashboard ? 'Stats dashboard' : 'City stats'))
    onlineCard.setAttribute('aria-label', statsDashboard ? 'Stats dashboard' : 'City stats')
    head.append(words)
    const tile = (t: { label: string; value: string; sub?: string }) => { const d = mk('div', 'sc-tile sc-big'); d.append(mk('b', '', t.value), mk('span', '', t.label)); if (t.sub && !(__STUDIO_TITLE__ && t.label === 'Learners')) d.append(mk('small', '', t.sub)); return d }
    const dismiss = mk('button', 'sc-dismiss', '×')
    dismiss.setAttribute('aria-label', 'Close city stats')
    dismiss.onclick = closeOnlineCard
    head.append(dismiss)
    const nodes: HTMLElement[] = [head]
    if (!st || statsFailed) {
      const message = mk('div', 'sc-message', statsFailed ? (st ? 'Showing the last available totals.' : 'City totals are unavailable.') : 'Loading city totals…')
      if (statsFailed) {
        const retry = mk('button', 'sc-retry', 'Retry')
        retry.onclick = () => { void loadOnlineStats(); paintOnlineCard(st) }
        message.append(retry)
      }
      nodes.push(message)
    }
    if (!statsDashboard && summary.length) { const hero = mk('div', 'sc-hero'); hero.append(...summary.map(tile)); nodes.push(hero) }
    if (statsDashboard) {
      const previousScroll = onlineCard.querySelector('.sc-detail')?.scrollTop ?? 0
      const back = mk('button', 'sc-dashboard', '‹ Back to City stats'); back.type = 'button'
      back.onclick = () => {
        statsDashboard = false
        paintOnlineCard(lastStats)
        onlineCard.querySelector<HTMLButtonElement>('.sc-dashboard')?.focus({ preventScroll: true })
      }
      nodes.push(back)
      const detail = mk('div', 'sc-detail')
      detail.setAttribute('role', 'region')
      detail.setAttribute('aria-label', 'City counts')
      detail.tabIndex = 0
      const counts = mk('dl', 'sc-detail-counts')
      for (const row of formatStatsRows(st, onlineNow)) {
        if (row.kind === 'row') {
          const pair = mk('div', 'sc-count-row')
          pair.append(mk('dt', '', row.label), mk('dd', '', row.value))
          counts.append(pair)
        }
        if (row.kind === 'note') {
          const notes = mk('details', 'sc-detail-notes')
          notes.append(mk('summary', '', 'How these numbers are counted'), mk('p', 'sc-detail-note', row.label))
          detail.append(notes)
        }
      }
      detail.prepend(counts)
      nodes.push(detail)
      const focused = onlineCard.contains(document.activeElement)
      const focusClass = focused ? (document.activeElement as HTMLElement).className : ''
      onlineCard.replaceChildren(...nodes)
      detail.scrollTop = previousScroll
      if (focused) (focusClass === 'sc-dismiss' ? dismiss : focusClass === 'sc-dashboard' ? back : detail).focus({ preventScroll: true })
      return
    }
    const dashboard = mk('button', 'sc-dashboard', 'Stats dashboard'); dashboard.type = 'button'
    dashboard.onclick = () => {
      statsDashboard = true
      paintOnlineCard(lastStats)
      onlineCard.querySelector<HTMLButtonElement>('.sc-dashboard')?.focus({ preventScroll: true })
    }
    nodes.push(dashboard)
    const who = mk('button', 'stat-players', 'Players online') as HTMLButtonElement; who.type = 'button'
    who.onclick = () => { closeOnlineCard(); window.dispatchEvent(new Event('gd:players')) }
    // Share the numbers as a picture card (logo, live figures, a call to play and a QR code).
    const share = mk('button', 'stat-share', 'Share stats') as HTMLButtonElement; share.type = 'button'
    share.onclick = () => {
      share.disabled = true; share.textContent = 'Making the picture…'
      void Promise.all([import('./shareArt.ts'), import('./sharePicture.ts')]).then(async ([A, S]) => {
        if (!lastStats) await loadOnlineStats()
        const statsTheme = S.statsShareTheme()
        const canvas = await A.statsShareArt(lastStats, statsTheme)
        const cap = statsCaption(lastStats)
        await S.sharePicture({ canvas, statsTheme, returnFocus: share, name: 'grind-district-city-stats', heading: 'Share the city stats', text: cap.short, caption: cap.full, url: `${S.SITE}/s/stats`, toast: (m) => ui.toast(m) })
      }).catch(() => ui.toast('Sharing is not available just now.')).finally(() => { share.disabled = false; share.textContent = 'Share stats' })
    }
    const actions = mk('div', 'sc-actions')
    if (st) actions.append(share)
    actions.append(who)
    nodes.push(actions)
    onlineCard.replaceChildren(...nodes)
  }
  let fetchingTotals = false
  let statsFailed = false
  const loadOnlineStats = async () => {
    if (fetchingTotals) return
    fetchingTotals = true
    statsFailed = false
    const request = new AbortController()
    const timeout = window.setTimeout(() => request.abort(), 22000)
    const raw = await fetch('/api/track?op=stats', { signal: request.signal }).then((r) => r.ok ? r.json() : null).catch(() => null)
    window.clearTimeout(timeout)
    fetchingTotals = false
    statsSettled = true
    statsFailed = !isPublicStats(raw)
    const st = isPublicStats(raw) ? raw : lastStats
    if (isPublicStats(raw)) garden.set(raw.lessonsPassed, raw.certificates)
    if (st) {
      lastStats = st; activeToday = st.activeToday
      const total = st.visitorsAll
      if (typeof total === 'number' && Number.isSafeInteger(total) && total >= 0) visitorsAll = total
      else if (!__STUDIO_TITLE__) visitorsAll = null
    }
    if (st || __STUDIO_TITLE__) paintChip()
    if (!onlineCard.hidden) paintOnlineCard(st)
  }
  const openOnlineCard = () => {
    onlineCard.hidden = false
    document.body.classList.add('online-open')
    void loadOnlineStats()
    paintOnlineCard(lastStats)
    window.clearInterval(onlineCardTimer)
    onlineCardTimer = window.setInterval(() => {
      if (onlineCard.hidden || !document.body.classList.contains('rail-shut')) { closeOnlineCard(); return }
      void loadOnlineStats()
    }, 45_000)
  }
  onlineChip.onclick = () => { if (!onlineCard.hidden) closeOnlineCard(); else openOnlineCard() }
  document.addEventListener('pointerdown', (event) => {
    if (onlineCard.hidden) return
    const t = event.target as Node | null
    if (!t || onlineCard.contains(t) || onlineChip.contains(t) || (t instanceof Element && t.closest('.shr-stats'))) return
    closeOnlineCard()
  })
  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !onlineCard.hidden) { event.preventDefault(); closeOnlineCard() }
  })
  // The top-bar stats pill keeps the existing public city dashboard one tap away.
  const refreshFeaturedLesson = mountFeaturedLesson(onlineChip)
  if (!__STUDIO_TITLE__) mountFirstLessonCard()
  onActivity((kind) => { if (kind === 'skill') refreshFeaturedLesson() })
  paintChip()
  // Studio shows the public tally as soon as the existing aggregate is available, without blocking entry.
  window.setTimeout(() => { void loadOnlineStats(); window.setInterval(() => { if (!document.hidden) void loadOnlineStats() }, 600_000) }, __STUDIO_TITLE__ ? 0 : 6000)
  document.body.append(onlineCard)
  performance.mark('gd:pre-net')
  // Grind Market (market.ts): your stall sells while you play; online players see it and can buy.
  const market = createMarket({ toast: (m) => ui.toast(m), myName: () => getSave().name || getSave().username || 'Trader', inMarket: () => interiors.inside === 'market' })
  const buyFood = (usd: number, label: string, detail: string, fill: Partial<Record<'hunger' | 'energy' | 'social', number>>) => {
    const r = spendInGame(usd, label, detail)
    if (!r.ok) { ui.toast(r.message); return }
    ui.toast(adjustNeeds(fill, 'now') || `${label}. Fed and ready.`)
  }
  const net = createNet({
    scene,
    me: identity(),
    onVisit: (v) => void import('./players.ts').then((m) => m.showVisitInvite(v, () => acceptVisit(v))),
    onMarket: (m) => { if (!receiveBounty(m)) market.receive(m) },
    getProfile: () => encodeShare(getSave()),
    onCount: (n) => {
      onlineNow = n
      // Lessons read this to offer "players nearby" only when somebody else is actually here.
      document.documentElement.dataset.online = String(n)
      paintChip()
      if (!onlineCard.hidden) paintOnlineCard(lastStats)
    },
  })
  // The same account joined on another device: this one steps out of the shared city so nobody sees two of you.
  window.addEventListener('gd:elsewhere', () => {
    if (document.getElementById('elsewhere')) return
    const bar = document.createElement('div'); bar.id = 'elsewhere'; bar.className = 'elsewhere'; bar.setAttribute('role', 'status')
    const txt = document.createElement('p'); txt.textContent = 'You are playing on another device, so this one has stepped out of the shared city.'
    const go = document.createElement('button'); go.type = 'button'; go.className = 'primary'; go.textContent = 'Play here'
    go.onclick = () => { net.playHere(); bar.remove(); ui.toast('You are back in the city on this device.') }
    bar.append(txt, go); document.body.append(bar)
  })
  market.attach({ send: (m) => net.market(m), id: () => net.id() })
  void import('./voice.ts').then((v) => v.attach(net))
  attachBountyNet({ send: (m) => net.market(m), id: () => net.id(), toast: (t) => ui.toast(t) })

  // Profiles show the whole body: your own figure, or another player's figure in the room right now.
  setPresence({
    find: (u) => net.findPeer(u),
    shot: (u, self) => {
      if (self) return portraitShot()
      const o = net.peerObject(u)
      if (!o) return null
      peerTarget = o
      try { return peerShot() } finally { peerTarget = null }
    },
  })
  // Rooms (net.ts): who you can see. The city, a shared venue, or one person's own home: your house on the home
  // row, or a home you own. Visiting someone keeps you in their room until you leave.
  const PRIVATE_HOMES = new Set(['duplex', 'mansion', 'penthouse', 'skyhouse'])
  const HOME_LABEL: Record<string, string> = { house: 'home', duplex: 'garden duplex', mansion: 'hillside mansion', penthouse: 'crown penthouse', skyhouse: 'sky house' }
  let visiting: { room: string; kind: string } | null = null
  let homeRestored = false // the saved home spot is not overwritten until the restore has run
  const hostKey = () => { const u = getSave().username; return u && u !== 'guest' ? u : `guest-${net.id().slice(0, 8)}` }
  const myRoom = (): string => {
    if (interiors.inside === 'house') return visiting?.kind === 'house' ? visiting.room : `house:${hostKey()}`
    if (interiors.inside) return `room:${interiors.inside}`
    const hi = homes?.inside
    if (hi && PRIVATE_HOMES.has(hi)) return visiting?.kind === hi ? visiting.room : `home:${hi}:${hostKey()}`
    if (hi) return `area:${hi}`
    return ''
  }
  const atHome = () => {
    const r = myRoom()
    if (visiting || !(r.startsWith('house:') || r.startsWith('home:'))) return null
    const kind = interiors.inside === 'house' ? 'house' : homes!.inside!
    // A home you own goes with its look (floor, furniture, lamps, outside), so the guest sees the same room.
    return { room: r, home: kind, label: HOME_LABEL[kind] ?? 'home', look: PRIVATE_HOMES.has(kind) ? lookOf(kind as HomeId) : undefined }
  }
  const acceptVisit = (v: { room: string; home: string; from: string; look?: unknown }) => {
    if (ride?.driving) { ui.toast('Park the car first, then accept again.'); return }
    if (homes?.inside) { ui.toast('Leave where you are first, then accept the invite.'); return }
    if (v.home === 'house') {
      if (interiors.inside && interiors.inside !== 'house') leaveRoom()
      const door = world.hotspots.find((h) => h.id === 'yours')
      if (!door) return
      visiting = { room: v.room, kind: 'house' }
      if (interiors.inside !== 'house') enterRoom(door)
      ui.toast(`You are at @${v.from}'s home.`)
    } else if (PRIVATE_HOMES.has(v.home)) {
      if (interiors.inside) leaveRoom()
      visiting = { room: v.room, kind: v.home }
      void enterHome(v.home as AreaId, true, undefined, cleanLook(v.look)).then(() => ui.toast(`You are at @${v.from}'s ${HOME_LABEL[v.home]}.`))
    }
  }
  const openPlayersPanel = () => { setCC(false); void import('./players.ts').then((m) => m.openPlayers({
    me: () => ({ username: getSave().username, signedIn: !!localStorage.getItem('gd.privy.username') }),
    players: () => net.players(), online: () => net.online(), myRoom, atHome,
    invite: (u, v) => net.invite(u, v),
    profile: (u) => { setCC(true); void openProfile(u) },
    message: (u) => { setCC(true); void openThread(u) },
    find: (u) => { const at = net.findPeer(u); if (at) window.dispatchEvent(new CustomEvent('gd-find', { detail: { u, x: at.x, z: at.z } })); else ui.toast(`@${u} is somewhere else right now.`) },
    toast: (t) => ui.toast(t),
    dance: () => { if (seating.sitting) seating.stand(); setDance(true); ui.toast('Dancing · move to stop') },
    pic: (u, name, size, here) => playerPic(u, name, size, here),
    counts: () => ({ now: onlineNow, today: Math.max(activeToday, onlineNow) }),
    stats: () => { document.getElementById('gd-modal')?.remove(); openOnlineCard() },
  })) }
  document.getElementById('nav-players')?.addEventListener('click', openPlayersPanel)
  window.addEventListener('gd:players', openPlayersPanel)
  // Dance: started from the Players panel (it used to be a key that sat on screen the whole time), any move stops
  // it. Everyone in the room sees it (net.ts emote), and skits film it.
  let dancing = false
  const setDance = (on: boolean) => {
    if (dancing === on) return
    dancing = on
    avatar.object.userData.dance = on ? 1 : 0
    if (on) { target = null; personaNote('dance') }
  }
  // Tapped city resident: a small card (name, persona, what they are doing). Auto-hides; never blocks play.
  const showNpcCard = (n: { name: string; trait: string; routine: string; doing: string }) => {
    npcCard?.remove()
    const c = document.createElement('div'); c.id = 'npc-card'; c.setAttribute('role', 'status')
    const h = document.createElement('strong'); h.className = 'npc-head'; h.textContent = n.name
    // An NPC tag and their role instead of a level, so a resident never reads as a real player.
    const pill = document.createElement('span'); pill.className = 'npc-pill'; pill.textContent = 'NPC'
    const role = document.createElement('span'); role.className = 'npc-role'; role.textContent = n.trait
    h.append(pill, role)
    const d = document.createElement('div'); d.className = 'npc-doing'; d.textContent = n.doing
    // Career mentors say so on the card: tap them for a tip and the lesson they would set you next.
    void import('./residentProfile.ts').then((rp) => { const label = rp.mentorLabel(n.trait); if (label && c.isConnected) { const m = document.createElement('div'); m.className = 'npc-mentor'; m.textContent = `${label} · tap them for a tip`; h.after(m) } })
    const r = document.createElement('div'); r.className = 'npc-routine'; r.textContent = n.routine
    c.append(h, d, r); c.onclick = () => { c.remove(); if (npcCard === c) npcCard = null }
    // Friendship and the resident's own wallet (town.ts): say hello once a day, or bring a small gift.
    let hide = window.setTimeout(() => { c.remove(); if (npcCard === c) npcCard = null }, 6000)
    void import('./town.ts').then((town) => {
      if (!c.isConnected) return
      const f = document.createElement('div'); f.className = 'npc-friend'; f.textContent = town.friendLine(n.name); if (!SHOW_NPC_LEVELS) f.hidden = true
      const row = document.createElement('div'); row.className = 'npc-acts'
      const act = (label: string, run: () => { ok: boolean; message: string }) => {
        const b = document.createElement('button'); b.type = 'button'; b.textContent = label
        b.onclick = (e) => {
          e.stopPropagation()
          // One action at a time: both keys rest while one runs (a quick second tap does nothing).
          if (row.dataset.busy === '1') return
          row.dataset.busy = '1'
          const keys = [...row.querySelectorAll('button')]
          for (const k of keys) k.disabled = true
          const label0 = b.textContent
          b.textContent = '…'
          const out = run(); ui.toast(out.message); f.textContent = town.friendLine(n.name)
          window.setTimeout(() => { delete row.dataset.busy; for (const k of keys) k.disabled = false; b.textContent = out.ok ? `${label0} ✓` : label0; if (out.ok) b.disabled = true }, 1800)
          window.clearTimeout(hide); hide = window.setTimeout(() => { c.remove(); if (npcCard === c) npcCard = null }, 4000)
        }
        return b
      }
      row.append(act('Say hello', () => town.hello(n.name)), act('Gift · $10', () => town.gift(n.name)))
      c.append(f, row)
    })
    document.body.append(c)
    npcCard = c
  }
  // Guests: after the first reward or purchase, offer to save progress to an account (once per session);
  // on leaving with progress, the browser asks to confirm. Signed-in players sync their save every minute.
  {
    // Already loaded: no await here (an await let a queue of other work run before the city could open).
    const st = { onActivity, isAccountBound }
    st.onActivity(() => {
      // Sign-in is offered on the title screen only; never pop it up mid-game.
      if (st.isAccountBound() || sessionStorage.getItem('gd.savePrompted')) return
      sessionStorage.setItem('gd.savePrompted', '1')
    })
    window.addEventListener('beforeunload', (e) => {
      if ((window as unknown as { __gdReloading?: boolean }).__gdReloading) return // our own update reload: the save was just written
      if (st.isAccountBound() || !sessionStorage.getItem('gd.savePrompted')) return
      e.preventDefault(); e.returnValue = ''
    })
    window.setInterval(() => { if (st.isAccountBound() && !document.hidden) void import('./login.ts').then((m) => m.syncProgress()) }, 60_000)
  }
  // Tap another player: their public profile (full-body shot + what they chose to share), then Message.
  let peerTarget: THREE.Object3D | null = null
  performance.mark('gd:pre-peershot')
  const peerShot = createPortrait(renderer, () => peerTarget!)
  // Player pictures for chats and profiles: their picked character, head and shoulders, drawn once each (one at a
  // time, so a long inbox never stalls the city) and kept for the visit.
  {
    const shots = new Map<string, Promise<string | null>>()
    let line: Promise<unknown> = Promise.resolve()
    setPortraitMaker((c, full) => {
      const key = JSON.stringify(c) + (full ? ':full' : '')
      let p = shots.get(key)
      if (!p) {
        p = line.then(() => new Promise<string | null>((done) => {
          let g: THREE.Group | null = null, finished=false
          const finish = (url: string | null) => {
            if(finished)return
            finished=true;window.clearTimeout(timer)
            if (g) { g.removeFromParent(); releaseHuman(g) } done(url)
          }
          const timer = window.setTimeout(() => finish(null), 15000)
          try {
            g = posedHuman(c.m as HumanModel, { pose: 'stand', look: c.l as Look, extras:c.e as Extras | undefined, height: c.h, detail: 0.5, onReady: () => {
              if(finished)return
              if(!g?.getObjectByName('Person')){finish(null);return}
              // In the scene for this one shot, so it gets the city's reflected light; out again in the same moment.
              g.position.set(0, -500, 0); scene.add(g)
              let url: string | null = null
              try { url = createPortrait(renderer, () => g!, full ? { w: 240, h: 380 } : { w: 256, h: 256, head: true, headY: c.h * 0.89 })() } catch { url = null }
              finish(url)
            } })
          }catch{finish(null)}
        }))
        line = p.catch(()=>null)
        shots.set(key, p)
        // A transient timeout must not pin a missing portrait for the whole visit.
        void p.then(url=>{if(!url&&shots.get(key)===p)shots.delete(key)},()=>{if(shots.get(key)===p)shots.delete(key)})
      }
      return p
    })
  }
  // Live Space and mock interview portraits: the cast's actual 3D game figures, head and shoulders, drawn once each
  // with this same renderer (no extra WebGL context) and kept for the visit.
  {
    const shots = new Map<string, Promise<string | null>>()
    let line: Promise<unknown> = Promise.resolve()
    setLivePortraitMaker((c) => {
      const key = JSON.stringify(c)
      let p = shots.get(key)
      if (!p) {
        p = line.then(() => new Promise<string | null>((done) => {
          let g: THREE.Group | null = null
          let finished = false
          const finish = (url: string | null) => { if (finished) return; finished = true; if (g) { g.removeFromParent(); releaseHuman(g) } done(url) }
          const timer = window.setTimeout(() => finish(null), 15000)
          g = posedHuman(c.m, { pose: 'stand', look: c.l, height: c.h, extras: c.extras, detail: 0.5, onReady: () => {
            window.clearTimeout(timer)
            if (finished || !g!.getObjectByName('Person')) { finish(null); return }
            g!.position.set(0, -500, 0); scene.add(g!)
            let url: string | null = null
            try { url = createPortrait(renderer, () => g!, { w: 256, h: 256, head: true, headY: c.h * 0.9 })() } catch { url = null }
            finish(url)
          } })
        }))
        line = p
        shots.set(key, p)
        void p.then((url) => { if (!url) shots.delete(key) })
      }
      return p
    })
  }
  let peerBusy = false
  const openPeer = async (p: { id: string; name: string; username: string; object: THREE.Object3D }) => {
    if (peerBusy) return
    // Signed-in players open the full server profile (Message, Add friend, Invite, Go near them).
    if (p.username && p.username !== 'guest' && localStorage.getItem('gd.privy.username')) { setCC(true); void openProfile(p.username); return }
    peerBusy = true
    ui.toast(`Opening ${p.name || 'player'}…`)
    try {
      peerTarget = p.object
      const shot = peerShot()
      const raw = await net.requestProfile(p.id)
      const full = raw ? decodeShare(raw) : null
      const shared = full ?? { n: p.name || 'Player', u: p.username, x: 0, p: 0, s: 0, k: [], a: [] }
      if (full && p.username) shared.u = p.username // the plate everyone sees wins over the payload
      ui.open('shared', { shared, peer: { shot, partial: !full, onMessage: () => { setCC(true); void openThread(shared.u || p.username) } } })
    } finally { peerBusy = false; peerTarget = null }
  }
  // Tapped resident: their public profile (full-body shot, who they are, what they study, how well you know them).
  const openResident = (n: CrowdInfo) => {
    if (ride?.driving || metro?.riding) return
    npcCard?.remove(); npcCard = null
    peerTarget = n.object
    let shot: string | null = null
    try { shot = peerShot() } catch { shot = null } finally { peerTarget = null }
    void import('./residentProfile.ts').then((m) => m.openResidentProfile(n, {
      shot, toast: (t) => ui.toast(t),
      friend: () => import('./town.ts').then((town) => ({ level: town.LEVELS[town.levelOf(n.name)] ?? 'Stranger', hello: () => town.hello(n.name), gift: () => town.gift(n.name) })),
    }))
  }
  void showNpcCard
  window.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' || cityInputBlocked(event.target)) return
    if (event.target instanceof HTMLInputElement || event.target instanceof HTMLButtonElement || event.target instanceof HTMLTextAreaElement) return
    event.preventDefault()
    setCC(true)
    void openInbox()
  })
  act.addEventListener('click', () => input.requestInteract())

  const marker = new THREE.Mesh(
    new THREE.RingGeometry(0.28, 0.4, 28),
    new THREE.MeshBasicMaterial({ color: 0x17f790, transparent: true, opacity: 0.85, side: THREE.DoubleSide, toneMapped: false }),
  )
  marker.rotation.x = -Math.PI / 2
  marker.position.y = 0.04
  marker.visible = false
  marker.userData.ghost = true
  scene.add(marker)

  // Start at a 3/4-front angle so the player's face is visible. Until the first lesson is passed, the camera looks
  // toward Campus instead, so the gold light over its door is in front of a new player (3 Dec: "I can't see the
  // gold marker"; it was behind the camera).
  let camYaw = needsFirstCourse() ? Math.atan2(pos.x, pos.z + 40.4) + 0.06 : Math.PI + 0.45
  let moveBasisYaw: number | null = null // phones: the walk direction is held while the stick is held (see update)
  // Swimming (see the pool block in update): state, and the swimwear chosen in the Boutique (gd.swimwear).
  let swimming = false, swimMove = 0, swimY = 0, swimPosed = false, outOfWater = 0
  let swimSaved: Record<string, unknown> | null = null
  const swimwearOn = () => {
    const apply = avatar.object.userData.applyLook as ((l: Record<string, unknown>) => void) | undefined
    const cur = avatar.object.userData.look as Record<string, unknown> | undefined
    if (swimSaved || !apply || !cur) return
    swimSaved = cur
    let w: { kind?: string; color?: number; color2?: number } = {}
    try { w = JSON.parse(localStorage.getItem('gd.swimwear') ?? '{}') as typeof w } catch { /* default */ }
    const color = typeof w.color === 'number' ? w.color : 0x1f6fb2
    const second = w.kind === 'set' ? (typeof w.color2 === 'number' ? w.color2 : 0x1c2230) : color
    apply({ ...cur, top: color, bottom: second, shoes: 0x1c2230, robe: false, figure: undefined })
  }
  const swimwearOff = () => {
    const apply = avatar.object.userData.applyLook as ((l: Record<string, unknown>) => void) | undefined
    if (swimSaved && apply) apply(swimSaved)
    swimSaved = null
  }
  let faceYaw = Math.PI
  let stillFor = 0
  let camPitch = needsFirstCourse() ? 0.16 : 0.42 // new players: a level look down the street to Campus and its light
  // Zoom range. Close enough to frame the face (was 3.2 m); not below cameraBoom's MIN_BOOM (1.15 m), so the camera never pokes into the head.
  const CAM_ZMIN = 1.2, CAM_ZMAX = 12
  let camDist = 5.6
  let camDistGoal = camDist
  let sprinting = false
  let introT = __STUDIO_TITLE__ ? 1 : 0
  let introStart = 0
  const introPos = new THREE.Vector3()
  const studioLook = new THREE.Vector3()
  // Both fly-ins start above the actual boulevard. Desktop gets a slightly wider
  // composition without sending the entire city to the GPU on the first frame.
  const arrivalCamera = new THREE.CubicBezierCurve3(
    mobileArrival ? new THREE.Vector3(-8, 10, 42) : new THREE.Vector3(-13, 12, 45),
    mobileArrival ? new THREE.Vector3(-4, 7, 31) : new THREE.Vector3(-6, 8.5, 32),
    mobileArrival ? new THREE.Vector3(0, 4.6, 19) : new THREE.Vector3(0, 5.8, 20), new THREE.Vector3(),
  )
  const arrivalAim = new THREE.CubicBezierCurve3(
    mobileArrival ? new THREE.Vector3(0, 3, -18) : new THREE.Vector3(0, 3.5, -18),
    mobileArrival ? new THREE.Vector3(0, 3, -9) : new THREE.Vector3(0, 3.2, -9),
    mobileArrival ? new THREE.Vector3(0, 2, 0) : new THREE.Vector3(0, 2.2, 0), new THREE.Vector3(),
  )
  let studioIntroT = useStudioMotion ? 0 : 1
  let studioStart: number | null = null
  let slowArrivalFrames = 0
  const arrivalDuration = mobileArrival ? MOBILE_STUDIO_ARRIVAL_MS : STUDIO_ARRIVAL_MS
  let studioSkip = false
  let studioOverlay: ReturnType<typeof arrivalOverlay> | null = null
  const drawStudioCamera = () => {
    const ease = 1 - (1 - studioIntroT) ** 2.1
    arrivalCamera.getPoint(ease, camera.position)
    camera.lookAt(arrivalAim.getPoint(ease, studioLook))
  }
  const studioFirstStep = () => {
    if (studioArrival && needsFirstCourse()) showStudioFirstStep(() => {
      firstOpened = true
      window.dispatchEvent(new CustomEvent('gd:course', { detail: nextMission() ?? 'internet' }))
    })
  }
  const shoulder = new THREE.Vector3()
  let lookIdle = 0
  const springDelta = new THREE.Vector3()
  const camVel = new THREE.Vector3()
  const lookSmooth = new THREE.Vector3()
  const vel = { x: 0, z: 0 }
  let target: THREE.Vector3 | null = null
  type Waypoint = { x: number; z: number }
  type QuietHomeOwner = { slot: string; save: ReturnType<typeof getSave> }
  let walkTrip: { points: Waypoint[]; arrive: (() => void) | undefined; reroute: () => boolean; quietHome?: QuietHomeOwner } | null = null
  const validHomeOwner = (owner: QuietHomeOwner) => owner.save === getSave() && owner.slot === slotKey() && ownsFreeWill()
  const cancelWalk = () => { walkTrip = null; target = null; vel.x = vel.z = 0 }
  let retries = 0
  function advanceWalk() {
    const next = walkTrip?.points.shift()
    stuck = 0
    prevDist = Infinity
    target = next ? new THREE.Vector3(next.x, 0, next.z) : null
  }
  // Go home uses the existing travel choices; only a confirmed free walk can continue behind a panel.
  const goHome = () => {
    if (interiors.inside === 'house') { ui.close(); setCC(false); ui.toast('You are home.'); return }
    const spot = world.hotspots.find((h) => h.house === 'yours' && interiors.roomFor(h.id))
    if (!spot) { ui.toast('Your house is on the east row.'); return }
    setCC(false)
    travelTo(spot, () => enterRoom(spot))
  }
  // One contextual menu key. Travel choices belong in the city map, never over the room.
  const homeKey = must<HTMLButtonElement>('#go-home')
  let canStepOutside = false
  homeKey.addEventListener('click', () => {
    if (!canStepOutside) return goHome()
    setCC(false)
    if (homes?.inside) leaveHome()
    else if (interiors.inside) leaveRoom()
  })
  must('#cc-needs').addEventListener('click', () => openSheet('Needs & mood', () => renderNeeds(sheetBody, goHome, [freeWillCard()])))
  onNeeds(() => { if (!document.body.classList.contains('rail-shut')) paintNeedsCard(needsKey, true); if (!ccSheet.hidden && sheetBody.querySelector('.nd-hero')) renderNeeds(sheetBody, goHome, [freeWillCard()]) })
  window.addEventListener('keydown', (event) => {
    const worldInput = !cityInputBlocked(event.target)
    if (event.key === 'Home' && worldInput) {
      event.preventDefault()
      goHome()
    }
    const typing = event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement
    if (typing || event.repeat || event.ctrlKey || event.metaKey) return
    if ((event.key === 'h' || event.key === 'H') && worldInput) goHome()
    // M opens the map on its own: shut the menu first so the map does not open on top of it.
    const unfocusedMenu = ccSheet.hidden && event.target === document.body && !document.body.classList.contains('rail-shut')
      && !document.querySelector('dialog[open], #gd-modal, #login-dlg, #cert-dlg')
    if ((event.key === 'm' || event.key === 'M') && (worldInput || unfocusedMenu)) { if (!document.body.classList.contains('rail-shut')) setCC(false); must<HTMLButtonElement>('#nav-city').click() }
  })
  let busyFor = 0
  let busyTotal = 0
  let actTitle = ''
  let actEl: HTMLElement | null = null
  let actShown = ''
  const actClock = (title: string, left: number, total: number) => {
    if (!title) {
      const e = actEl; actEl = null; actShown = ''
      if (e) { e.classList.remove('in'); window.setTimeout(() => e.remove(), 300) }
      return
    }
    if (!actEl) {
      actEl = document.createElement('div'); actEl.className = 'act-clock'; actEl.setAttribute('role', 'timer')
      actEl.innerHTML = '<span class="ac-ring"><svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15"/><circle class="ac-fill" cx="18" cy="18" r="15"/></svg></span><span class="ac-t"><b></b><small></small></span>'
      document.body.append(actEl)
      const e = actEl; requestAnimationFrame(() => e.classList.add('in'))
    }
    const secs = Math.max(0, Math.ceil(left))
    const key = `${title}|${secs}`
    if (key === actShown) return
    actShown = key
    actEl.querySelector('b')!.textContent = title
    actEl.querySelector('small')!.textContent = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')} left`
    const fill = actEl.querySelector<SVGCircleElement>('.ac-fill')!, c = 2 * Math.PI * 15
    fill.style.strokeDasharray = `${c}`
    fill.style.strokeDashoffset = `${c * (1 - Math.min(1, Math.max(0, left / Math.max(0.01, total))))}`
  }
  let exitCooldown = 0
  performance.mark('gd:ui-net')
  const interiors = createInteriors(scene, {
    player: () => pos,
    rankIndex: () => RANKS.findIndex((r) => r.id === rankFor(getSave().xp).id),
    toast: (text) => ui.toast(text),
    openPanel: (panel) => ui.open(panel),
    onLook: () => applyLook(),
    busy: (seconds, x, z, yaw) => {
      // Get up first: an action started from a chair or the bed is done standing.
      if (seating.sitting) seating.stand()
      busyFor = seconds
      busyTotal = seconds
      pos.x = x
      pos.z = z
      faceYaw = yaw
      // Face the counter by turning the body, as walking does. (This used to turn the whole figure and never turned
      // it back, so after cooking, a shower or the stairs the player walked sideways or backward.) Twice: the second
      // call settles the lean the first big turn would leave.
      for (let i = 0; i < 2; i++) avatar.face(Math.sin(yaw), Math.cos(yaw), 1, true)
    },
    sit: (s) => sitOn(s),
    openCareer: (tab) => { setCC(true); openCareer(tab) },
    shift: () => void import('./mcgrind.ts').then((m) => m.openShift({ toast: (t) => ui.toast(t) })),
    eatMeal: () => ui.open('cafe'),
    snack: () => buyFood(2, 'Market snack', 'Something hot from a trader.', { hunger: 22 }),
    bank: (tab) => void import('./bank.ts').then((m) => m.openBank({ tab, toast: (t) => ui.toast(t) })),
    dine: () => buyFood(5, 'Dinner at Barakah Club', 'Shared with friends at the table.', { hunger: 55, social: 15 }),
    wellness: (room) => ui.open(room),
    market,
    openCerts: () => ui.open('profile'),
  })
  // Sitting: move onto the seat, hold still, pose the rig; any stick, key or tap stands up.
  const seating = createSeating()
  standUp = () => { if (seating.sitting) seating.stand() }
  const sitOn = (s: Seat) => {
    // One person per seat: a resident already sitting there keeps it.
    if (crowd.occupied(s.x, s.z)) { ui.toast('Someone is sitting there. Try another seat.'); return }
    seating.sit(s, avatar.object)
    if (!seating.sitting) return
    pos.x = s.x
    pos.z = s.z
    vel.x = 0
    vel.z = 0
    target = null
    faceYaw = s.yaw
  }
  // A bench seats two or three: take the free place nearest to you (tap again on yours to stand up).
  const sitBench = (slots: Seat[]) => {
    const mine = seating.sitting && slots.find((q) => Math.hypot(q.x - seating.sitting!.x, q.z - seating.sitting!.z) < 0.05)
    if (mine) { seating.stand(); return }
    const free = pickBenchSlot(slots, (x, z) => crowd.occupied(x, z), pos.x, pos.z)
    if (!free) { ui.toast('Bench is full. Try another one.'); return }
    sitOn(free)
  }
  // Zahra at the Campus steps: walk up (or tap her) and she introduces herself, any time.
  const zahraSpot: Hotspot = { id: 'zahra', x: ada.position.x, z: ada.position.z, r: 1.9, title: 'Zahra', body: 'Campus guide · onboarding', enter: 'Talk to Zahra', use: () => mentor.hello() }
  const streetSpots: Hotspot[] = [zahraSpot, ...world.hotspots, ...[...plazaSeats().map((s) => ({ s, len: PLAZA_BENCH_LEN })), ...ambient.benchSeats.map((s) => ({ s, len: STREET_BENCH_LEN }))].map(({ s, len }, i) => seatSpot(`bench-${i}`, 'Bench', s, () => sitBench(benchSlots(s, len)))),
    ...workoutSpots().map((s, i) => ({ ...seatSpot(`workout-${i}`, 'Workout spot', s, sitOn), body: 'Do a few squats. Move to stop.', enter: 'Exercise' }))]
  // Grind Ring kiosk: stand at the front of the counter to order tea or coffee, or take a free stool.
  const freeStools = () => kioskSeats().filter((s) => !crowd.occupied(s.x, s.z))
  // Graduation, by the Campus steps: progress until every Campus course is passed, then the ceremony.
  // Every side of every house on the row answers, not only the door: walk up to any wall and you can ring the
  // bell (or go home), and you are let in through the front door.
  for (const home of HOUSES) {
    if(home.id==='adaeze')continue
    const sides: Array<[string, number, number]> = [['nx', -1, 0], ['px', 1, 0], ['nz', 0, -1], ['pz', 0, 1]]
    for (const [side, sx, sz] of sides) {
      if (side === home.door) continue
      const x = home.x + sx * (home.w / 2 + 1.1), z = home.z + sz * (home.d / 2 + 1.1)
      streetSpots.push({ id: `${home.id}-side-${side}`, x, z, r: 1.8, title: home.spotTitle, body: `${home.body} The front door is round the ${home.door === 'nx' ? 'west' : home.door === 'px' ? 'east' : home.door === 'nz' ? 'north' : 'south'} side.`, enter: home.id === 'yours' ? 'Go inside' : 'Ring the bell', use: () => { const door = world.hotspots.find((h) => h.id === home.id); if (door) enterRoom(door) } })
    }
  }
  // Share any poster in the city: walk up to it and tap Share poster. The picture goes with the post (share.ts).
  const shareFlyer = (id: string) => {
    void Promise.all([import('./posters.ts'), import('./shareArt.ts'), import('./sharePicture.ts')]).then(async ([P, A, S]) => {
      const f = P.flyerById(id); if (!f) return
      const canvas = await A.flyerShareArt(f)
      const cap = P.flyerCaption(f)
      await S.sharePicture({ canvas, name: `grind-district-${f.id}`, heading: 'Share this poster', text: cap.short, caption: cap.full, url: `${S.SITE}/p/${f.id}`, toast: (m) => ui.toast(m) })
    }).catch(() => ui.toast('Sharing is not available just now.'))
  }
  flyerSpots.forEach((f, i) => streetSpots.push({ id: `share-flyer-${i}`, x: f.x, z: f.z, r: 1.25, title: 'McGrind poster', body: 'McGrind is hiring. Share this poster: the picture goes with your post.', enter: 'Share poster', use: () => shareFlyer(f.flyer) }))
  streetSpots.push({ id: 'graduation', x: 4.6, z: -41.2, r: 1.4, title: 'Graduation 🎓', body: 'Pass every course in the six Campus worlds to graduate: cap and gown, your name called, the diploma from Zahra.', enter: 'Graduation', use: () => ui.open('diploma') })
  window.addEventListener('gd:graduated', () => { notify('Graduate 🎓', 'Diploma in Web3 Foundations. Download it or share it from Graduation.', 'graduated', 'panel:diploma'); window.setTimeout(() => ui.open('diploma'), 4200) })
  // Unit 4, the labelled agent, has a job: walk up (it stops and turns to you) and ask it about agents.
  const unitSpot: Hotspot = { id: 'unit4', x: 10.1, z: 7.6, r: 1.9, title: 'Unit 4 · labelled agent', body: 'The city\u2019s labelled agent. Ask it what agents are and which are in the city now.', enter: 'Ask Unit 4', use: () => ui.open('robot') }
  if (!__STUDIO_TITLE__) {
    streetSpots.push(unitSpot)
    window.setInterval(() => { const at = crowd.robotAt(); unitSpot.x = at.x; unitSpot.z = at.z }, 250)
  }
  streetSpots.push({ id: 'kiosk', x: 0, z: 3.15, r: 1.5, title: 'Grind Ring kiosk', body: 'Welcome to Grind. Tea or coffee?', enter: 'Order', use: () => {
    const line = SERVER_LINES[Math.floor(Math.random() * SERVER_LINES.length)]!
    speakNpc(line, { npc: 'server', gender: 'm', seed: 7 }); sayLine('server', line)
    ui.open('kiosk')
  } })
  // The drink you ordered is set on the counter in front of you (or your stool) for a minute.
  const cupMat = new THREE.MeshStandardMaterial({ color: 0xf3efe6, roughness: 0.6 })
  const sleeveMat = new THREE.MeshStandardMaterial({ color: 0x1f5a4c, roughness: 0.8 })
  const teaMat = new THREE.MeshStandardMaterial({ color: 0xd8efe6, roughness: 0.15, transparent: true, opacity: 0.7 })
  let servedCup: THREE.Group | null = null
  let cupTimer = 0
  const serveCup = (label: string) => {
    if (servedCup) { scene.remove(servedCup); servedCup = null }
    const g = new THREE.Group()
    if (/tea/i.test(label)) {
      g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.03, 0.09, 12), teaMat))
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 4), sleeveMat); leaf.position.y = 0.05; g.add(leaf)
    } else {
      g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.032, 0.12, 12), cupMat))
      const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.041, 0.036, 0.04, 12), sleeveMat); sleeve.position.y = -0.005; g.add(sleeve)
      const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.012, 12), sleeveMat); lid.position.y = 0.065; g.add(lid)
    }
    g.children[0]!.position.y = 0
    g.position.set(THREE.MathUtils.clamp(pos.x, -1.3, 1.3), 1.31 + 0.06, 1.12)
    g.traverse((o) => { o.castShadow = true; o.userData.ghost = true })
    scene.add(g)
    servedCup = g
    cupTimer = 60
  }
  let streetDoor = { x: 0, z: 0 }
  // The first visit to a room builds it (walls, furniture, people) and its shaders: on a phone that is a freeze of
  // a second or more. So the screen fades to black first, the room is built and its shaders prepared behind it,
  // and then it fades in. Later visits are instant.
  let roomBusy = false
  let autoSitHold: { x: number; z: number } | null = null, autoSitStill = 0
  /** Prepare the shaders for one place and the player (lit and fogged as the scene is now), not the whole city. */
  const prepareShaders = async (place: THREE.Object3D | null): Promise<void> => {
    try {
      const jobs = [renderer.compileAsync(avatar.object, camera, scene)]
      if (place) jobs.push(renderer.compileAsync(place, camera, scene))
      await Promise.all(jobs)
    } catch { /* drawn on first sight instead */ }
  }
  const enterRoom = (doorSpot: Hotspot, quietHome?: QuietHomeOwner) => {
    const room = interiors.roomFor(doorSpot.id)
    if (!room || (quietHome && (room !== 'house' || !validHomeOwner(quietHome) || document.hidden))) return false
    if (roomBusy) return true
    const behindPanel = quietHome && cityInputBlocked()
    if (!behindPanel) stopNpcSpeech()
    if (interiors.isBuilt(room)) return stepInto(doorSpot, room, quietHome)
    roomBusy = true
    // A normal walk-in retains its fade; a background Home arrival never puts a veil over a lesson.
    const veil = behindPanel ? null : document.createElement('div')
    if (veil) { veil.className = 'room-fade'; document.body.append(veil); requestAnimationFrame(() => veil.classList.add('on')) }
    const done = () => { if (veil) { veil.classList.remove('on'); window.setTimeout(() => veil.remove(), 320) } roomBusy = false }
    const enter = () => {
      if (quietHome && (!validHomeOwner(quietHome) || !!interiors.inside || !!homes?.inside || ride?.driving || metro?.riding
        || Math.hypot(pos.x - doorSpot.x, pos.z - doorSpot.z) > 2.6)) { done(); return }
      if (quietHome && document.hidden) { document.addEventListener('visibilitychange', enter, { once: true }); return }
      const t0 = performance.now()
      try { stepInto(doorSpot, room, quietHome) } catch (e) { console.warn('[grind] room', e); done(); return }
      const t1 = performance.now()
      // Only the room and the player need shaders made for indoors (no street fog in here). Compiling the whole
      // scene re-made every city material's indoor version too: three seconds and more of black on a phone.
      void Promise.race([prepareShaders(interiors.group(room)), new Promise((r) => window.setTimeout(r, 1200))]).then(() => {
        if (import.meta.env.DEV) ((window as unknown as { __roomTimes?: unknown[] }).__roomTimes ??= []).push({ room, build: Math.round(t1 - t0), compile: Math.round(performance.now() - t1) })
        done()
      })
    }
    window.setTimeout(enter, veil ? 240 : 0)
    return true
  }
  // Which room or area the player is in, on this device only (the save keeps the city spot and the home): the next
  // visit opens there again. Cleared on the way out.
  const noteInside = (v: { k: 'room' | 'home'; id: string } | null) => { try { if (v) localStorage.setItem('gd.lastIn', JSON.stringify({ ...v, at: Date.now() })); else localStorage.removeItem('gd.lastIn') } catch { /* private mode */ } }
  const stepInto = (doorSpot: Hotspot, room: NonNullable<ReturnType<typeof interiors.roomFor>>, quietHome?: QuietHomeOwner) => {
    // Get up first: a seat in one place must never carry over (a player left sitting on the floor by a door).
    if (seating.sitting) seating.stand()
    if (!quietHome) notePlace(room)
    noteInside({ k: 'room', id: doorSpot.id })
    streetDoor = { x: doorSpot.x, z: doorSpot.z }
    const at = interiors.enter(room)
    companion.room(room)
    levelY = 0
    pos.x = at.x
    pos.z = at.z
    vel.x = 0
    vel.z = 0
    target = null
    camYaw = at.yaw + Math.PI
    camDist = camDistGoal = 4.2
    camPitch = 0.27
    smoothCam.set(pos.x + Math.sin(camYaw) * 3, 2.6, pos.z + Math.cos(camYaw) * 3)
    reanchorView()
    exitCooldown = 1
    if (quietHome) {
      camera.position.copy(smoothCam)
      camera.lookAt(pos.x, 1.25, pos.z)
      startHomeRest(quietHome)
      redrawSoon()
    }
    return true
  }
  // Walk to a real starter-house chair, then use its normal sit pose. No needs actions,
  // progress callbacks, automatic purchases, lessons, or offline earnings run during this routine.
  const startHomeRest = (owner: QuietHomeOwner) => {
    if (!validHomeOwner(owner) || interiors.inside !== 'house' || visiting) return
    const seat = interiors.uses().find((u) => u.id === 'house-seat-arm0' && u.enter === 'Sit')
    if (!seat) return
    const solids = interiors.obstacles()
    const length = Math.hypot(seat.x - pos.x, seat.z - pos.z)
    if (length < 0.9 || length > 10) return
    // Stop beside the chair, not inside the collider. If the straight approach is blocked, stay by the door.
    const fraction = (length - 0.95) / length
    const dx = (seat.x - pos.x) * fraction, dz = (seat.z - pos.z) * fraction
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.18))
    for (let i = 1; i <= steps; i++) {
      const x = pos.x + dx * i / steps, z = pos.z + dz * i / steps
      const probe = { x, z }
      resolveCollision(probe, { x: 0, z: 0 }, solids, PLAYER_R + 0.04, true)
      if (Math.hypot(x - probe.x, z - probe.z) > 0.004 || interiors.waterY(x, z) !== null) return
    }
    const approach = { x: pos.x + dx, z: pos.z + dz }
    walkTrip = { points: [approach], quietHome: owner, reroute: () => false,
      arrive: () => { if (interiors.inside === 'house' && !visiting && validHomeOwner(owner) && !crowd.occupied(seat.x, seat.z)) seat.use?.() } }
    retries = 0
    advanceWalk()
  }
  const walkDirection = (dt: number): Waypoint => {
    if (!target) return { x: 0, z: 0 }
    const dx = target.x - pos.x, dz = target.z - pos.z, dist = Math.hypot(dx, dz)
    if (dist < 0.35) {
      advanceWalk()
      if (!target && walkTrip) {
        const finish = walkTrip.arrive
        walkTrip = null
        finish?.()
      }
    } else if (stuck > 0.7) {
      if (!walkTrip || retries++ >= 3 || !walkTrip.reroute()) {
        if (walkTrip && !walkTrip.quietHome) ui.toast('The path is blocked. Move the stick or choose a different route.')
        walkTrip = null; target = null
      }
    } else {
      if (dist > prevDist - 0.004) stuck += dt
      else stuck = 0
      prevDist = dist
      return { x: dx / dist, z: dz / dist }
    }
    return { x: 0, z: 0 }
  }
  // Panels normally freeze the city. Here only the chosen Home route takes footsteps; do not
  // call the full world update, which can tick needs, quests, presence or controls.
  const backgroundHomeStep = (dt: number) => {
    const owner = walkTrip?.quietHome
    if (!owner || !target) return false
    if (!validHomeOwner(owner)) { cancelWalk(); return false }
    if (document.hidden || roomBusy || busyFor > 0 || ride?.driving || metro?.riding || homes?.inside || selfie || droneCam
      || (interiors.inside && interiors.inside !== 'house') || document.querySelector('#gd-modal, #login-dlg, #cert-dlg, .gdesk, dialog[open]:not(.gd-lab)')) return false
    const x0 = pos.x, z0 = pos.z
    const { x, z } = walkDirection(dt)
    const moving = Math.hypot(x, z) > 0.01
    if (moving) {
      vel.x = x * TAP_WALK; vel.z = z * TAP_WALK
      const solids = interiors.inside ? interiors.obstacles() : [...world.obstacles, ...crowdObstacles]
      steerAround(pos, vel, solids)
      pos.x += vel.x * dt; pos.z += vel.z * dt
      resolveCollision(pos, vel, solids, PLAYER_R, !!interiors.inside)
      const room = interiors.bounds()
      if (room) {
        pos.x = THREE.MathUtils.clamp(pos.x, room.x - room.hw, room.x + room.hw)
        pos.z = THREE.MathUtils.clamp(pos.z, room.z - room.hd, room.z + room.hd)
      }
      camera.position.x += pos.x - x0; camera.position.z += pos.z - z0
      smoothCam.x += pos.x - x0; smoothCam.z += pos.z - z0
      lookSmooth.x += pos.x - x0; lookSmooth.z += pos.z - z0
    } else vel.x = vel.z = 0
    avatar.object.position.set(pos.x, interiors.inside ? interiors.floorY(pos.x, pos.z) : streetHeight(pos.x, pos.z), pos.z)
    const distance = moving ? Math.hypot(pos.x - x0, pos.z - z0) : 0
    if (distance > 0.002) {
      faceYaw = Math.atan2(pos.x - x0, pos.z - z0)
      avatar.face(Math.sin(faceYaw), Math.cos(faceYaw), dt, true)
    }
    avatar.object.userData.walkOnly = moving
    avatar.step(dt, distance > 0.002, distance / Math.max(dt, 0.001))
    seating.apply(avatar.object, dt)
    return true
  }
  const leaveRoom = () => {
    stopNpcSpeech()
    if (seating.sitting) seating.stand()
    noteInside(null)
    const out = interiors.exit(streetDoor.x, streetDoor.z)
    companion.room('street')
    levelY = 0
    pos.x = out.x
    pos.z = out.z
    vel.x = 0
    vel.z = 0
    target = null
    camYaw = Math.atan2(out.x - streetDoor.x, out.z - streetDoor.z)
    smoothCam.set(pos.x + Math.sin(camYaw) * 4, 3, pos.z + Math.cos(camYaw) * 4)
    reanchorView()
    exitCooldown = 1.2
  }
  let stuck = 0
  let prevDist = Infinity
  let traveled = 0
  let activeSpot: string | null = null
  // --- Driving and boating (ride.ts, loaded on the first ride). The stick drives; the action button gets out.
  let rideMod: typeof import('./ride.ts') | null = null
  let ride: Ride | null = null
  let rideBusy = false
  let rideCam = { dist: 0, pitch: 0 }
  const rideBlockers: Obstacle[] = []
  const loadRide = () => (rideMod ? Promise.resolve(rideMod) : import('./ride.ts').then((m) => (rideMod = m)))
  const HOME_CAR = { x: 40.4, z: 30.6, heading: Math.PI }
  const DEALER_ROAD = { x: -26, z: 1.6, heading: Math.PI / 2 }
  const HARBOUR = { x: 36, z: -44.6 }
  const RACEWAY_DOOR = { x: -12, z: 53.4 }
  const DRIVABLE = ['cityhatch', 'familysedan', 'saloon', 'tourer', 'evcoupe', 'sportsaloon', 'executive', 'supercar', 'hypercar']
  const drive = createDriveUi((m) => ui.toast(m), (t, cab) => {
    if (!cab) { ui.toast(`You are at ${t}. Tap Get out when you are ready.`); return }
    // A cab drops you at the door and walks you in, as quick travel does.
    const spot = cabSpot, then = cabThen
    cabSpot = cabThen = null
    endRide()
    if (spot) quickTravel(spot, then ?? undefined)
  }, {
    // Crowds and stalls right now (only the ones near the car matter to a 1 m grid round it).
    blockers: () => crowdObstacles.filter((b) => !ride || Math.hypot(b.x - ride.x, b.z - ride.z) < 30),
    stuck: (t, cab) => {
      if (!cab) { ui.toast('Auto-drive could not find a way through here. The wheel is yours.'); return }
      // A cab that cannot get through never strands you: the rest of the way is quick travel (the fare is kept).
      const spot = cabSpot ?? findSpot(t), then = cabThen
      cabSpot = cabThen = null; endRide()
      if (spot) { ui.toast('Traffic is heavy, so the cab took a shortcut.'); quickTravel(spot, then ?? undefined) }
    },
  })
  let cabThen: (() => void) | null = null
  let cabSpot: Hotspot | null = null
  /** Grind Cab and Grind Premium: a chic car pulls up where you stand and drives you to the place you picked. */
  const callCab = async (spot: Hotspot, dest: { x: number; z: number }, tier: 'cab' | 'premium', then?: () => void): Promise<boolean> => {
    if (rideBusy) return false
    // A building's entrance can sit inside a narrow footpath. Route the car
    // between accessible kerbs and use the original door for the final drop.
    const pick = nearestRoad(pos)
    const drop = nearestRoad(dest)
    const curbside = Math.hypot(drop.x - pick.x, drop.z - pick.z) > 4
    let stop = curbside ? drop : dest
    let route = planRoute(pick, stop, world.obstacles, CITY_LIMIT - 1)
    if (!route?.length && curbside) {
      stop = dest
      route = planRoute(pick, stop, world.obstacles, CITY_LIMIT - 1)
    }
    if (!route || route.length < 2) {
      ui.toast('No through road here. Choose another stop or walk for free.')
      return false
    }
    const fare = tier === 'premium' ? 9 : 4
    const label = tier === 'premium' ? 'Grind Premium' : 'Grind Cab'
    const paid = spendInGame(fare, `${label} ride`, `To ${spot.title}`)
    if (!paid.ok) { ui.toast(`${paid.message} No ride this time.`); return false }
    ui.close(); setCCRef?.(false)
    const first = route[1] ?? dest
    try { await beginRide({ kind: 'car', model: tier === 'premium' ? 'executive' : 'familysedan', cab: tier, label, mode: 'free', temp: true, at: { x: pick.x, z: pick.z, heading: Math.atan2(first.x - pick.x, first.z - pick.z) } }) }
    catch { quickTravel(spot, then); return true }
    if (!ride) { quickTravel(spot, then); return true }
    cabSpot = spot
    cabThen = then ?? null
    const started = drive.autoTo(spot.title, stop, { x: ride.x, z: ride.z }, world.obstacles, CITY_LIMIT - 1, { label: tier === 'premium' ? 'Premium ride' : 'Cab', stop: () => { cabSpot = cabThen = null; endRide(); ui.toast('Dropped off here. Thanks for riding.') } })
    if (!started) { cabSpot = cabThen = null; endRide(); quickTravel(spot, then); return true }
    ui.toast(`${label} is here (${money(fare)}). Sit back: next stop ${spot.title}.`)
    return true
  }
  // Gas, Brake and Horn show while you are at the wheel (a car or the boat), and go when you step out.
  let pedalsShown = false
  window.setInterval(() => {
    const driving = !!(ride && ride.driving)
    // Out of the car (Get out, a cab's Stop, a ride ended): any route it was following ends with it.
    if (!driving && drive.auto) { drive.stopAuto(); cabThen = null }
    const want = driving && !drive.passenger
    drive.raceMode(want&&ride?.mode==='race')
    if (want !== pedalsShown) { pedalsShown = want; drive.show(want) }
    // In a cab the driver drives: the move stick goes away until you get out.
    document.body.classList.toggle('cab-ride', driving && drive.passenger)
    document.body.classList.toggle('car-drive', driving && !drive.passenger)
    // Places of prayer stay quiet: no holiday confetti in the masjid or the Barakah Club.
    document.body.classList.toggle('in-prayer-space', interiors.inside === 'mosque' || interiors.inside === 'barakah')
  }, 200)
  const rideSpot: Hotspot = { id: '__ride__', x: 0, z: 0, r: 99, title: '', body: 'Stick up to go, back to brake, left and right to steer.', enter: 'Get out', use: () => endRide() }
  const parkedSpot: Hotspot = { id: '__parked__', x: 0, z: 0, r: 3.4, title: 'Your car', body: 'Parked. Take the wheel any time.', enter: 'Drive', use: () => takeWheel() }
  const bestOwnedCar = () => {
    const own = (getSave().ownedVehicles ?? []) as string[]
    return VEHICLES.filter((v) => DRIVABLE.includes(v.id) && own.includes(v.id)).sort((a, b) => b.price - a.price)[0] ?? null
  }
  const takeWheel = () => {
    if (!ride || interiors.inside) return
    stopNpcSpeech()
    npcCard?.remove(); npcCard = null; peerTarget = null
    if (seating.sitting) seating.stand()
    ride.resume()
    avatar.object.visible = ride.kind === 'boat'
    target = null; vel.x = 0; vel.z = 0
    rideCam = { dist: camDistGoal, pitch: camPitch }
    camDistGoal = ride.kind === 'boat' ? 14.5 : 7.4
    camPitch = ride.kind === 'boat' ? 0.34 : 0.28
    camYaw = ride.heading + Math.PI
    // A ride can start somewhere else (the circuit, the bay): the camera jumps there instead of gliding.
    if (Math.hypot(ride.x - pos.x, ride.z - pos.z) > 12) cameraReady = false
    pos.x = ride.x; pos.z = ride.z
  }
  /** Your own car waits by your house (the most valuable one you own). */
  const parkHomeCar = async () => {
    if (ride || rideBusy) return
    const v = bestOwnedCar()
    if (!v) return
    const m = await loadRide()
    if (ride || rideBusy) return
    ride = m.createRide(scene, { kind: 'car', model: v.id, label: v.label, mode: 'free', at: HOME_CAR }, { toast: (t) => ui.toast(t) })
    ride.park()
  }
  const beginRide = async (o: RideOpts) => {
    if (rideBusy) return
    if (interiors.inside || homes?.inside) { ui.toast('Step outside first.'); return }
    rideBusy = true
    try {
      const m = await loadRide()
      if (ride) { ride.dispose(); ride = null }
      if (ui.isOpen()) ui.close()
      const at = o.at ?? (o.mode === 'free' && o.kind === 'car' ? DEALER_ROAD : undefined)
      const r = m.createRide(scene, { ...o, at }, { toast: (t) => ui.toast(t) })
      // Compile the car's materials before the first frame with it, so taking the wheel never stalls.
      await Promise.race([renderer.compileAsync(scene, camera).catch(() => undefined), new Promise((done) => window.setTimeout(done, 3000))])
      ride = r
      takeWheel()
    } finally { rideBusy = false }
  }
  const endRide = () => {
    if (!ride) return
    const r = ride
    const safeExit = r.kind === 'boat' ? HARBOUR : r.mode === 'race' ? RACEWAY_DOOR : r.exitSpot(world.obstacles)
    if (!safeExit) {
      ui.toast('No room to get out. Move the car away from the obstacle.')
      return
    }
    drive.stopAuto()
    cabSpot = cabThen = null
    if (r.kind === 'boat') {
      r.dispose(); ride = null
      ui.toast('Back at the harbour.')
    } else {
      if (r.temp) { r.dispose(); ride = null; if (!/^Grind (Cab|Premium)$/.test(r.label)) ui.toast(r.mode === 'race' ? 'Back at the Raceway.' : `${r.label} handed back.`) }
      else r.park()
    }
    if (r.mode !== 'free') { const f = document.createElement('div'); f.className = 'ride-fade'; document.body.append(f); window.setTimeout(() => f.remove(), 900) }
    camYaw = r.heading + Math.PI
    pos.x = safeExit.x; pos.z = safeExit.z
    avatar.object.visible = true
    avatar.object.position.set(pos.x, 0, pos.z)
    camDistGoal = rideCam.dist || 5.6
    camPitch = rideCam.pitch || 0.42
    reanchorView()
    vel.x = 0; vel.z = 0; target = null
    exitCooldown = 0.8
    if (!ride) window.setTimeout(() => void parkHomeCar(), 600)
  }
  window.addEventListener('gd:ride', (e) => void beginRide((e as CustomEvent<RideOpts>).detail))
  window.addEventListener('gd:revealed', () => window.setTimeout(() => void parkHomeCar(), 3500), { once: true })
  // Back where you left off: a player who was inside their own home opens there again (reload or next sign-in).
  window.addEventListener('gd:revealed', () => window.setTimeout(() => {
    const kind = getSave().homeAt
    const finish = () => { homeRestored = true }
    if (interiors.inside || homes?.inside) return finish()
    if (!kind) {
      // Not at home: back into the room or area this device was last in (a day or two at most).
      let last: { k?: string; id?: string; at?: number } | null = null
      try { last = JSON.parse(localStorage.getItem('gd.lastIn') ?? 'null') } catch { /* none */ }
      if (last?.id && Date.now() - (last.at ?? 0) < 3 * 86_400_000) {
        if (last.k === 'room') { const door = world.hotspots.find((h) => h.id === last!.id); if (door && interiors.roomFor(door.id)) enterRoom(door) }
        else if (last.k === 'home' && /^(park|airport|yacht|hotel|mall|surf|gallery)$/.test(last.id) && (SHOW_AIRPORT || last.id !== 'airport')) void enterHome(last.id as AreaId, false)
      }
      return void window.setTimeout(finish, 1500)
    }
    if (kind === 'house') {
      const door = world.hotspots.find((h) => h.id === 'yours')
      if (door) enterRoom(door)
      return void window.setTimeout(finish, 1500)
    }
    void import('./homesShop.ts').then((m) => {
      if (!m.readHomes().owned.includes(kind as never)) return finish()
      void enterHome(kind as AreaId, false).finally(finish)
    }).catch(finish)
  }, 400), { once: true })
  {
    // A car bought at the dealership is waiting at home the moment you leave the showroom.
    let owned = (getSave().ownedVehicles ?? []).length
    subscribe(() => {
      const n = (getSave().ownedVehicles ?? []).length
      if (n === owned) return
      owned = n
      if (ride && ride.driving) return
      if (ride) { ride.dispose(); ride = null }
      void parkHomeCar()
    })
  }
  ;(window as unknown as { __ride?: () => Ride | null }).__ride = import.meta.env.DEV ? () => ride : undefined
  // --- Luxury homes (homes.ts, loaded on the first visit). levelY lifts the player to the home's floor.
  let homes: Homes | null = null
  let districtExplorer: DistrictExplorer | null = null
  let explorerOpening = false
  let levelY = 0
  let homeCam = { dist: 0, pitch: 0 }
  let ridePitchSaved: number | null = null
  const rideSeat: Seat = { x: 0, z: 0, yaw: 0, y: 0.45 }
  function reanchorView() {
    if (seating.sitting) seating.stand()
    avatar.object.rotation.set(0, 0, 0)
    faceYaw = camYaw + Math.PI
    avatar.face(Math.sin(faceYaw), Math.cos(faceYaw), 1, true)
    avatar.face(0, 0, 1, false)
    moveBasisYaw = null
    steerYaw = null
    introT = 1
    vel.x = vel.z = 0
    target = null
    camDist = camDistGoal = THREE.MathUtils.clamp(camDistGoal, 3.6, 6.4)
    camPitch = THREE.MathUtils.clamp(camPitch, 0.19, 0.46)
    camVel.set(0, 0, 0)
    cameraReady = false
  }
  let rideHid = false
  let boardingYaw: number | null = null
  function dismount() {
    camYaw = boardingYaw ?? camYaw
    boardingYaw = null
    reanchorView()
  }
  const loadHomes = async (): Promise<Homes> => {
    if (!homes) { const m = await import('./homes.ts'); homes ??= m.createHomes(scene, { toast: (t) => ui.toast(t), openPanel: () => ui.open('homes'), leave: () => leaveHome(), train: (id) => boardMetro(id), fade: () => fadeScreen(), you: () => (avatar.object.userData.ownFigure as (() => { model: HumanModel; look: Look; height: number }) | undefined)?.() ?? null }); parkPillars() }
    return homes
  }
  const fadeScreen = () => { const f = document.createElement('div'); f.className = 'ride-fade'; document.body.append(f); window.setTimeout(() => f.remove(), 900) }
  let homeBusy = false
  const enterHome = async (id: AreaId, viewing: boolean, at?: [number, number], hostLook: HomeLook | null = null) => {
    if (id === 'airport' && !SHOW_AIRPORT) return // hidden for now (metroRoute.ts SHOW_AIRPORT)
    notePlace(id)
    if (homeBusy) return
    if (ride?.driving) { ui.toast('Park the car first.'); return }
    if (interiors.inside) { ui.toast('Step outside first.'); return }
    homeBusy = true
    try {
      const h = await loadHomes()
      if (ui.isOpen()) ui.close()
      if (seating.sitting) seating.stand()
      const s = h.enter(id, viewing, hostLook)
      companion.area(id)
      // From the map: arrive at a particular place inside the area (the zoo, the golf course, the cliffs).
      if (at && (id === 'park' || id === 'airport')) { s.x = at[0]; s.z = at[1]; s.y = 0 }
      setHomeInView(id === 'park' || id === 'airport' || id === 'yacht' || id === 'hotel' || id === 'mall' || id === 'grad' || id === 'surf' || id === 'gallery' ? null : id)
      fadeScreen()
      await Promise.race([prepareShaders(h.group), new Promise((done) => window.setTimeout(done, 1500))])
      noteInside({ k: 'home', id })
      pos.x = s.x; pos.z = s.z; levelY = s.y
      vel.x = 0; vel.z = 0; target = null
      if (!homeCam.dist) homeCam = { dist: camDistGoal, pitch: camPitch }
      camDistGoal = id==='gallery'?5.4:6.4; camPitch = id==='gallery' ? .24 : .46
      camYaw = s.heading + Math.PI
      reanchorView()
      avatar.object.position.set(pos.x, levelY, pos.z)
      ui.toast(id === 'park' ? 'Grind Park: the Ferris wheel, the carousel, the lake and an ice cream. The train back is at the gate.' : id === 'airport' ? 'Grind International Airport. Check in for flight GA 101 over the city, or charter the party jet in the Grind One Lounge.' : id === 'yacht' ? 'All aboard the party yacht. The DJ\'s on, and we cast off in a moment.' : id === 'surf' ? 'Grind Surf School. Walk up to the shack and grab a board: paddle out, pop up, ride one in.' : id === 'gallery' ? 'Grind Art Gallery: ON-CHAIN. Original works on the ground floor, NFT communities upstairs. Take the glass lift to explore.' : id === 'hotel' ? 'The Grind Grand. Book a suite at reception, or take the lift to the rooftop pool and sky bar.' : id === 'mall' ? 'Grind Mall: Grind Fresh supermarket at the back, shops on the right, the food court and cinema upstairs.' : id === 'grad' ? 'The Great Hall. Cap and gown on: take your seat with the class.' : viewing ? `A free viewing of the ${h.title.toLowerCase()}. Try a look on, then buy at Grind Realty.` : `Welcome home to your ${h.title.toLowerCase()}.`)
    } finally { homeBusy = false }
  }
  const leaveHome = () => {
    districtExplorer?.close()
    if (!homes?.inside) return
    noteInside(null)
    if (seating.sitting) reanchorView()
    const out = homes.leave()
    companion.room('street')
    setHomeInView(null)
    fadeScreen()
    pos.x = out.x; pos.z = out.z; levelY = 0
    vel.x = 0; vel.z = 0; target = null
    camDistGoal = homeCam.dist || 5.6; camPitch = homeCam.pitch || 0.42
    homeCam = { dist: 0, pitch: 0 }
    cameraReady = false
    avatar.object.position.set(pos.x, 0, pos.z)
    exitCooldown = 0.8
  }
  window.addEventListener('gd:district-explorer', () => {
    if (!__STUDIO_TITLE__ || homes?.inside !== 'park' || districtExplorer || explorerOpening || homeBusy) return
    explorerOpening = true
    void import('./districtExplorer.ts').then(({ openDistrictExplorer }) => {
      if (homes?.inside !== 'park' || districtExplorer) return
      ensureGallery()
      ui.close(); cancelWalk(); input.clear()
      districtExplorer = openDistrictExplorer({ camera, obstacles: world.obstacles, onClose: () => {
        districtExplorer = null
        cameraReady = false; input.clear()
        // The world focus is the moving train, not the parked avatar at its original station.
    // This keeps window views, nearby pools of light and street detail attached to the landscape.
    const metroFocus = metro?.riding ? metro.view() : null
    world.tick(elapsed, focus.set(metroFocus?.x ?? pos.x, 0, metroFocus?.z ?? pos.z)); physSky.setPhase(dayPhase, focus)
      } })
    }).catch(() => ui.toast('District Explorer is unavailable on this device.')).finally(() => { explorerOpening = false })
  })
  window.addEventListener('gd:home', (e) => {
    const d = (e as CustomEvent<{ op: string; id?: HomeId; viewing?: boolean; style?: StyleId; at?: [number, number] }>).detail
    if (d.op === 'enter' && d.id) void enterHome(d.id, !!d.viewing, d.at)
    else if (d.op === 'try' && d.style) { if (homes?.inside) { ui.close(); homes.tryStyle(d.style) } else ui.toast('Go to a home first (a free viewing works), then try a look on.') }
    else if (d.op === 'restyle' && homes?.inside && !homes.guest) homes.restyle()
    else if (d.op === 'lamp' && homes?.inside && !homes.guest) homes.relamp()
    else if (d.op === 'yacht') {
      // The party yacht from the harbour: paid here, then you step aboard at the jetty.
      if (ride?.driving) { ui.toast('Park the car first.'); return }
      const paid = spendInGame(150, 'Party yacht cruise', 'DJ, guests and the bay at sunset')
      if (!paid.ok) { ui.toast(paid.message); return }
      void enterHome('yacht', true)
    }
    else if (d.op === 'surf') {
      // Surfing: free to walk down to the school; a session is paid at the shack.
      if (ride?.driving) { ui.toast('Park the car first.'); return }
      void enterHome('surf', true)
    }
  })
  ;(window as unknown as { __homes?: () => Homes | null }).__homes = import.meta.env.DEV ? () => homes : undefined
  // --- The Grind Metro (metro.ts): a train round the city and out to Grind Park, loaded once the city is open.
  let metro: Metro | null = null
  let pitchTick: ((dt: number, px: number, pz: number, busy: boolean) => void) | null = null
  // The Chain Gallery (cityGallery.ts): the Chain Atlas hall on the old Atlas site; its blocks open the atlas pages.
  let cityGallery: CityGallery | null = null
  function ensureGallery() {
    if (cityGallery) return
    cityGallery = buildCityGallery(scene, { obstacles: world.obstacles, toast: (t) => ui.toast(t) })
    streetSpots.push(...cityGallery.spots)
  }
  let metroCam = { dist: 0, pitch: 0 }
  // Inside the train the view turns with the car: the last heading seen, so a bend turns your look with it.
  let metroYawBase: number | null = null
  const metroSpot: Hotspot = { id: '__metro__', x: 0, z: 0, r: 99, title: 'Grind Metro', body: 'Ride round the city. Tap Get off to request the next stop.', enter: 'Get off at the next stop', use: () => { metro?.requestStop(); ui.toast(`Getting off at ${metro?.nextTitle() ?? 'the next stop'}.`) } }
  const parkPillars = () => { if (metro && homes) homes.setParkObstacles(metro.pillars.map((p) => ({ kind: 'circle' as const, x: p.x, z: p.z, r: 0.85 }))) }
  const boardMetro = (id: StationId) => {
    if (!metro) { ui.toast('The trains are starting up. Try again in a moment.'); return }
    if (ride?.driving) { ui.toast('Park the car first.'); return }
    if (interiors.inside || (homes?.inside && homes.inside !== 'park' && homes.inside !== 'airport')) { ui.toast('Step outside first.'); return }
    if (homes?.moving) { ui.toast('Wait for the ride to finish.'); return }
    const paid = spendInGame(2, 'Grind Metro fare', 'A ride on the train')
    if (!paid.ok) { ui.toast(paid.message); return }
    if (homes?.inside) { homes.leave(); companion.room('street') }
    if (seating.sitting) seating.stand()
    if (ui.isOpen()) ui.close()
    metro.board(id)
    const v = metro.view()
    fadeScreen()
    avatar.object.visible = false
    target = null; vel.x = 0; vel.z = 0
    if (!metroCam.dist) metroCam = { dist: homeCam.dist || camDistGoal, pitch: homeCam.pitch || camPitch }
    homeCam = { dist: 0, pitch: 0 }
    camDistGoal = 15; camPitch = metro.inside ? 0.12 : 0.3
    camYaw = v.heading + Math.PI
    metroYawBase = null
    pos.x = v.x; pos.z = v.z; levelY = v.y
    cameraReady = false
    ui.toast('Ticket bought, up the stairs and aboard. Drag to look round your window seat. Tap Get off to request the next stop.')
  }
  const metroArrive = (id: StationId) => {
    if (!metro) return
    avatar.object.visible = true
    camDistGoal = metroCam.dist || 5.6; camPitch = metroCam.pitch || 0.42
    metroCam = { dist: 0, pitch: 0 }
    if (id === 'park' || id === 'airport') { levelY = 0; void enterHome(id, true); return }
    const st = STATIONS_AT[id]
    camYaw = Math.atan2(st[0], st[1])
    reanchorView()
    fadeScreen()
    pos.x = st[0]; pos.z = st[1]; levelY = 0
    vel.x = 0; vel.z = 0; target = null
    avatar.object.position.set(pos.x, 0, pos.z)
    cameraReady = false
    exitCooldown = 0.8
    ui.toast(`${metro ? '' : ''}You are at the ${id === 'skytower' ? 'Sky Tower' : id[0]!.toUpperCase() + id.slice(1)} station.`)
  }
  const STATIONS_AT: Record<StationId, [number, number]> = { beach: [-8, -59.5], marina: [59, 8], raceway: [6, 59.5], park: [-118, 123], skytower: [-59, 10], airport: [141, 16] }
  // Places that load after the city opens are built hidden, their shaders compiled in the background
  // (compileAsync; in parallel on browsers that can), and only then shown, so they never freeze a frame by
  // compiling on the spot as they first come into view.
  const staged = (build: (into: THREE.Scene) => void) => {
    const holder = new THREE.Group(); holder.name = 'staged'; holder.visible = false
    scene.add(holder)
    build(holder as unknown as THREE.Scene)
    void renderer.compileAsync(holder, camera, scene).catch(() => undefined).finally(() => { holder.visible = true })
  }
  window.addEventListener('gd:revealed', () => window.setTimeout(() => {
    ensureGallery()
    void import('./metro.ts').then((m) => {
      staged((into) => { metro = m.createMetro(into, { onArrive: (id) => metroArrive(id), onView: (inside) => {
        // Window seat: the camera sits inside the car; outside: the chase view behind the train.
        metroYawBase = null
        if (!inside && metro) { camDistGoal = 15; camPitch = 0.3; camYaw = metro.view().heading + Math.PI }
        cameraReady = false
      } }) })
      void import('./venues.ts').then((v) => { staged((into) => { streetSpots.push(...v.cityVenues(into, (id) => void enterHome(id, true))) }) })
      // The Pitch: a promoter's coin booth beside the Conference Centre (scam awareness, practice money only).
      void import('./pitch.ts').then((p) => { staged((into) => { const b = p.buildPitch(into, { obstacles: world.obstacles, at: { x: 21.8, z: -48.8 }, toast: (t) => ui.toast(t), openCourse: (c) => window.dispatchEvent(new CustomEvent('gd:course', { detail: c })) }); streetSpots.push(b.spot); pitchTick = b.tick }) })
      // Each city station's stop at the city's edge, by its sign and ticket machine: buy the ticket here and the
      // stairs take you up onto the train (the platforms stand past the edge, where nobody can walk).
      for (const st of m.STATIONS) if (st.id !== 'park' && st.id !== 'airport') streetSpots.push({ id: `metro-${st.id}`, x: st.street[0] + 0.6, z: st.street[1], r: 3.4, title: `${st.title} station · Grind Metro`, body: 'Buy a $2 ticket at the machine and the stairs take you up onto the train. Trains go round the city and out to Grind Park every few minutes.', enter: 'Buy a ticket & board · $2', use: () => boardMetro(st.id) })
      // The ticket hall at the foot of each station's stairs: buy a ticket at the machine and climb up to the train.
      // The stations' approaches past the city's edge are walkable now: the ticket hall and the stairs up.
      if (metro) { walkPockets.push(...metro.pockets); world.obstacles.push(...metro.solid) }
      for (const e of metro?.entrances ?? []) streetSpots.push({ id: `metro-hall-${e.id}`, x: e.x, z: e.z, r: 2.6, title: `${e.title} station · tickets`, body: 'Buy a ticket at the machine, go through the gates and up the stairs to the platform. Trains every few minutes.', enter: 'Buy a ticket & board · $2', use: () => boardMetro(e.id) })
      parkPillars()
    })
  }, 2500), { once: true })
  ;(window as unknown as { __metro?: () => Metro | null }).__metro = import.meta.env.DEV ? () => metro : undefined
  let spot: Hotspot | null = null
  let cameraReady = false
  let revealed = false
  let failed = false
  let loopErrors = 0
  let elapsed = 0
  let season = seasonAt()
  let saveAcc = 0
  let taxLatch = false
  let crowdObstacles: Obstacle[] = []
  let ambientCarObstacles: Obstacle[] = []
  const blockers: Obstacle[] = []
  function collectNearby(source: readonly Obstacle[], reach: number) {
    for (const o of source) {
      if (Math.abs(pos.x - o.x) <= reach + (o.kind === 'circle' ? o.r : o.hx)
        && Math.abs(pos.z - o.z) <= reach + (o.kind === 'circle' ? o.r : o.hz)) blockers.push(o)
    }
  }

  const raycaster = new THREE.Raycaster()
  const floor = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)
  const pointer = new THREE.Vector2()
  const tapPoint = new THREE.Vector3()
  const lookTarget = new THREE.Vector3()
  const desiredCam = new THREE.Vector3()
  const smoothCam = new THREE.Vector3()
  const pulledCam = new THREE.Vector3()
  const rayDirection = new THREE.Vector3()
  const liftDir = new THREE.Vector3()
  const headPt = new THREE.Vector3()
  let boomBlocked = false
  let steerAcc = 0
  let steerYaw: number | null = null
  const focus = new THREE.Vector3()
  const mapCtx = map.getContext('2d')

  const resize = () => {
    const width = window.innerWidth
    const height = window.innerHeight
    camera.aspect = width / Math.max(1, height)
    camera.fov = width < 800 ? 57 : 50
    camera.updateProjectionMatrix()
    applyGraphics()
  }
  resize()
  window.addEventListener('resize', resize)

  // Clip the horizontal camera segment against the two slabs of each building.
  const keepOutOfBuildings = (from: THREE.Vector3, cam: THREE.Vector3) => {
    const dx = cam.x - from.x, dz = cam.z - from.z
    const len = Math.hypot(dx, dz)
    if (len < 0.3) return
    let first = 1
    for (const o of world.obstacles) {
      if (o.kind !== 'box' || Math.min(o.hx, o.hz) < 1.6) continue
      const x = o.x - from.x, z = o.z - from.z
      const w = o.hx + 0.2, d = o.hz + 0.2
      if (Math.abs(x) > w + Math.abs(dx) || Math.abs(z) > d + Math.abs(dz)) continue
      const ax = (x - w) / (dx || 1e-9), bx = (x + w) / (dx || 1e-9)
      const az = (z - d) / (dz || 1e-9), bz = (z + d) / (dz || 1e-9)
      const near = Math.max(0, Math.min(ax, bx), Math.min(az, bz))
      if (near < first && near <= Math.min(Math.max(ax, bx), Math.max(az, bz))) first = near
    }
    if (first < 1) {
      const t = Math.max(0, first - 0.2 / len)
      cam.x = from.x + dx * t
      cam.z = from.z + dz * t
      cam.y = Math.max(cam.y, from.y + 0.6)
    }
  }
  // Signboards and other boxes with a material per face draw once per material, not once per face (batch.ts).
  // Places that load later are picked up by the repeat; each mesh is only ever done once.
  window.addEventListener('gd:revealed', () => { const run = () => { sweepScene(scene) }; run(); for (const t of [4000, 10000, 25000]) window.setTimeout(run, t); window.setInterval(run, 20000) }, { once: true })
  // Camera rays test solid static meshes only, each with a bounding-volume hierarchy (camRays.ts).
  const camRays = createCamRays(scene, (o) => {
    if (o === avatar.object || o.userData.camPass) return 'tree'
    if (o.userData.ghost) return 'self'
    const mat = (o as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined
    if (mat && !Array.isArray(mat) && mat.userData?.foliage) return 'self'
    // Near-invisible effects (light cones, glows) never stop the camera.
    if (mat && !Array.isArray(mat) && mat.transparent && mat.opacity < 0.05) return 'self'
    return false
  })
  const pullCamera = (origin: THREE.Vector3, desired: THREE.Vector3) => {
    rayDirection.subVectors(desired, origin)
    const dist = rayDirection.length()
    if (dist < 0.05) return pulledCam.copy(desired)
    rayDirection.multiplyScalar(1 / dist)
    raycaster.set(origin, rayDirection)
    raycaster.far = dist
    const hits = camRays.hits(raycaster)
    for (const hit of hits) {
      if (hit.object.userData.ghost) continue
      // Only solid meshes stop the camera. Rain/dust Points have a 1 m pick radius, so they used to yank the
      // camera in at random (seen in the 8 Nov local repro: hits on Points at ~6 m with open street behind).
      if (!(hit.object as THREE.Mesh).isMesh) continue
      if (isUnder(avatar.object, hit.object)) continue
      // People walking past and leaf cards no longer yank the camera in and out by themselves.
      if (passesCamera(hit.object)) continue
      const travel = travelBeforeWall(hit.distance)
      if (travel < MIN_BOOM) boomBlocked = true
      if (travel >= MIN_BOOM) return pulledCam.copy(origin).addScaledVector(rayDirection, travel)
      // No room behind the player: rise over the head instead of pushing into it or through the wall.
      // A small sideways offset keeps lookAt from going straight down.
      const flat = Math.max(Math.min(0.2, hit.distance * 0.6), travel * Math.hypot(rayDirection.x, rayDirection.z))
      const up = overHead(origin, rayDirection, flat, interiors.inside ? 2.6 : Infinity)
      liftDir.set(up.x - origin.x, up.y - origin.y, up.z - origin.z)
      const climb = liftDir.length()
      if (climb > 0.05) {
        raycaster.set(origin, liftDir.multiplyScalar(1 / climb))
        raycaster.far = climb
        const blocker = camRays.hits(raycaster).find((h) => (h.object as THREE.Mesh).isMesh && !h.object.userData.ghost && !isUnder(avatar.object, h.object))
        if (!blocker) return pulledCam.set(up.x, up.y, up.z)
      }
      // Something overhead too: stay in front of the wall (close, but never on the far side of it).
      return pulledCam.copy(origin).addScaledVector(rayDirection, travel)
    }
    return pulledCam.copy(desired)
  }

  // Indoors the camera is not squeezed between walls any more: it keeps its normal boom and any tall wall,
  // partition or cupboard between it and the player is cut away (hidden) for that frame, like a doll's house.
  // Rooms have no ceilings and sit far from the city, so there is nothing else for the camera to hit outside.
  const cutHidden = new Set<THREE.Object3D>()
  const cutNow = new Set<THREE.Object3D>()
  const hips = new THREE.Vector3()
  const restoreCut = () => { for (const o of cutHidden) o.visible = true; cutHidden.clear() }
  const cutAway = (cam: THREE.Vector3) => {
    cutNow.clear()
    for (const target of [lookTarget, hips.set(pos.x, 0.9, pos.z)]) {
      rayDirection.subVectors(target, cam)
      const len = rayDirection.length()
      if (len < 0.05) continue
      raycaster.set(cam, rayDirection.multiplyScalar(1 / len))
      raycaster.far = Math.max(0.05, len - 0.15)
      for (const h of camRays.hits(raycaster)) {
        const o = h.object as THREE.Mesh
        // Whole instanced sets (benches, books) are never hidden; only single tall pieces: walls, partitions, shelves.
        if (!o.isMesh || (o as unknown as THREE.InstancedMesh).isInstancedMesh || o.userData.ghost || isUnder(avatar.object, o)) continue
        if (!o.geometry.boundingBox) o.geometry.computeBoundingBox()
        const bb = o.geometry.boundingBox!
        if ((bb.max.y - bb.min.y) * o.scale.y < 1.2) continue
        cutNow.add(o)
      }
    }
    for (const o of cutHidden) if (!cutNow.has(o)) { o.visible = true; cutHidden.delete(o) }
    for (const o of cutNow) if (!cutHidden.has(o) && o.visible) { o.visible = false; cutHidden.add(o) }
  }

  // Place caption: shows briefly on entering an area, then hides itself (the Enter button stays while in range).
  let captionTimer = 0
  let pillSpot: string | null = null, pillX = 0, pillZ = 0, pillAge = 0
  const showSpot = (next: Hotspot | null) => {
    // While seated: always offer Stand (never leave a gold Sit button up). Not on a ride: you get off at the end.
    if (seating.sitting && seating.sitting !== rideSeat) {
      if (activeSpot !== '__seated__') {
        activeSpot = '__seated__'
        spot = null
        clearTimeout(captionTimer)
        caption.hidden = true
        act.hidden = false
        if (__STUDIO_TITLE__) act.removeAttribute('aria-describedby')
        act.textContent = 'Stand'
      }
      return
    }
    const id = next?.id ?? null
    if (id === activeSpot) {
      // Keep label in sync if we stood up into the same hotspot.
      if (next && act.textContent !== (next.enter ?? 'Enter')) act.textContent = next.enter ?? 'Enter'
      return
    }
    activeSpot = id
    spot = next
    clearTimeout(captionTimer)
    if (!next) {
      caption.hidden = true
      act.hidden = true
      if (__STUDIO_TITLE__) act.removeAttribute('aria-describedby')
      return
    }
    captionTitle.textContent = next.title
    captionBody.textContent = next.body
    caption.classList.toggle('door-caption', next.id === 'mcgrind')
    caption.hidden = false
    // A walk-in venue can have a room without a separate panel action (McGrind).
    act.hidden = !(next.action || next.use || next.exit || (!interiors.inside && interiors.roomFor(next.id)))
    // In Studio the description and action fade together; retain the original timer for scenery captions.
    if (!__STUDIO_TITLE__ || act.hidden) captionTimer = window.setTimeout(() => { caption.hidden = true }, 4000)
    if (__STUDIO_TITLE__) {
      caption.tabIndex = act.hidden ? -1 : 0
      if (act.hidden) act.removeAttribute('aria-describedby')
      else act.setAttribute('aria-describedby', 'cap-title cap-body')
    }
    act.textContent = next.enter ?? 'Enter'
  }

  let mapAcc = 1
  // interiors is declared later in main(); a timer can fire before that, so read it defensively.
  const indoors = () => { try { return Boolean(interiors.inside) } catch { return true } }
  const bake = () => !indoors() && bakeSatellite(renderer, scene, 512, world.hemi, () => post.render()) // one-off render; 512 keeps rooftops/roads readable when zoomed
  // The satellite picture for the map is one full render read back from the GPU, which stalls everything for a
  // moment. It used to run four seconds after the city started loading, in the middle of the opening; now it
  // runs when the player opens the menu (the city holds still behind it, so nothing stutters), and the Map
  // still draws it on demand if it is not there yet.
  bakeWhenStill = () => { if (!satelliteUrl() && !indoors() && !document.body.classList.contains('rail-shut')) { try { bake() } catch { /* vector map */ } } }
  let debugView: [number[], number[]] | null = null
  // Dev only (?debugmap): how long the game logic and the draw submission take per frame, and one frame's draw calls.
  const DEV_PERF = import.meta.env.DEV && location.search.includes('debugmap')
  const perfStat = { n: 0, upd: 0, ren: 0, dt: 0 }
  if (DEV_PERF) Object.assign(window, {
    __camRays: () => ({ size: camRays.size(), pending: camRays.pending() }),
    __programs: () => (renderer.info.programs ?? []).map((p) => `${p.id} ${(p as unknown as { type: string }).type} ${p.cacheKey.slice(0, 160)}`),
    __still: (r: number) => { post.snapshot(r); const url = canvas.toDataURL('image/png'); post.restore(); return url },
    __drawBreakdown: (limit = 30) => {
      // Meshes that would be drawn now (visible chain, in the view frustum), grouped by their top-level parent.
      const fr = new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse))
      const sph = new THREE.Sphere(), groups = new Map<string, { draws: number; tris: number; shadow: number; kids: string[] }>()
      for (const top of scene.children) {
        const key = `${top.name || top.type}#${top.id}`
        const walk = (o: THREE.Object3D) => {
          if (!o.visible) return
          const m = o as THREE.Mesh
          if ((m.isMesh || (o as THREE.Points).isPoints || (o as THREE.Sprite).isSprite) && m.geometry) {
            if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere()
            sph.copy(m.geometry.boundingSphere!).applyMatrix4(m.matrixWorld)
            if (!m.frustumCulled || (m as THREE.InstancedMesh).isInstancedMesh || fr.intersectsSphere(sph)) {
              const g = groups.get(key) ?? { draws: 0, tris: 0, shadow: 0, kids: [] as string[] }
              if (g.kids.length < 4) g.kids.push(`${m.geometry.type.replace('Geometry', '')}/${Array.isArray(m.material) ? `${m.material.length}mats` : (m.material as THREE.Material).type.replace('Mesh', '').replace('Material', '')}${m.name ? `:${m.name}` : ''}@${sph.center.x.toFixed(0)},${sph.center.z.toFixed(0)}`)
              const mats = Array.isArray(m.material) ? m.material.length : 1
              g.draws += mats; g.tris += ((m.geometry.index ? m.geometry.index.count : m.geometry.getAttribute('position')?.count ?? 0) / 3) * ((m as THREE.InstancedMesh).count ?? 1)
              if (m.castShadow) g.shadow += mats
              groups.set(key, g)
            }
          }
          for (const c of o.children) walk(c)
        }
        walk(top)
      }
      return [...groups.entries()].sort((a, b) => b[1].draws - a[1].draws).slice(0, limit).map(([k, v]) => `${v.draws}d ${v.shadow}s ${Math.round(v.tris / 1000)}k ${k} | ${v.kids.join(' ')}`)
    },
    __rayCost: () => { const rc = new THREE.Raycaster(); const o = new THREE.Vector3(pos.x, 1.6, pos.z); camRays.hits(rc); const t0 = performance.now(); let n = 0; for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2; rc.set(o, new THREE.Vector3(Math.sin(a), 0.25, Math.cos(a))); rc.far = 8; n += camRays.hits(rc).length } return { msPerRay: +((performance.now() - t0) / 40).toFixed(3), n } },
    __perf: () => { const r = { frames: perfStat.n, fps: perfStat.dt ? +(perfStat.n / perfStat.dt).toFixed(1) : 0, updMs: +(perfStat.upd / Math.max(1, perfStat.n)).toFixed(2), renMs: +(perfStat.ren / Math.max(1, perfStat.n)).toFixed(2) }; perfStat.n = perfStat.upd = perfStat.ren = perfStat.dt = 0; return r },
    __blankCheck: () => { blankStage = 0; blankAt = 0 },
    __drawStats: () => { const i = renderer.info; i.autoReset = false; i.reset(); post.render(); const r = { calls: i.render.calls, tris: i.render.triangles, geos: i.memory.geometries, tex: i.memory.textures, progs: i.programs?.length ?? 0, ratio: +renderer.getPixelRatio().toFixed(2) }; i.autoReset = true; return r },
  })
  let clearAir = 1
  if (import.meta.env.DEV && location.search.includes('debugmap')) Object.assign(window, { __view: (p?: number[], t?: number[]) => { debugView = p && t ? [p, t] : null; introT = 1 }, __clearAir: (k: number) => { clearAir = k }, __skyline: (on: boolean) => skyline.show(on), __hide: (name: string, on = false) => { const o = scene.getObjectByName(name); if (o) o.visible = on; return !!o }, __res: () => +renderer.getPixelRatio().toFixed(3), __scene: () => scene, __facing: () => { const p = (avatar.object.userData.person as THREE.Object3D | undefined) ?? avatar.object; const v = new THREE.Vector3(0, 0, 1).applyQuaternion(p.getWorldQuaternion(new THREE.Quaternion())); return { root: +avatar.object.rotation.y.toFixed(3), body: +Math.atan2(v.x, v.z).toFixed(3), move: Math.hypot(vel.x, vel.z) > 0.3 ? +Math.atan2(vel.x, vel.z).toFixed(3) : null, speed: +Math.hypot(vel.x, vel.z).toFixed(2) } }, __setGraphics: (g: Graphics) => { setGraphics(g); applyGraphics() }, __npcs: () => crowd.debug(), __tapNpc: (i: number) => { const n = crowd.debug()[i]; if (!n) return null; const rc = new THREE.Raycaster(new THREE.Vector3(n.x + 3, 1.1, n.z), new THREE.Vector3(-1, 0, 0)); const hit = crowd.pick(rc); if (hit) openResident(hit); return hit?.name ?? null }, __info: () => ({ calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures }), __open: (p: string) => ui.open(p as Parameters<typeof ui.open>[0]), __pick: (sx: number, sy: number) => {
    const rc = new THREE.Raycaster(); rc.setFromCamera(new THREE.Vector2((sx / innerWidth) * 2 - 1, -(sy / innerHeight) * 2 + 1), camera)
    return rc.intersectObjects(scene.children, true).slice(0, 4).map((h) => { const o = h.object as THREE.Mesh; const chain: string[] = []; for (let n: THREE.Object3D | null = o; n; n = n.parent) chain.push(n.name || n.type)
      const m = (Array.isArray(o.material) ? o.material[0] : o.material) as THREE.MeshStandardMaterial | undefined
      return { d: +h.distance.toFixed(2), p: h.point.toArray().map((v) => +v.toFixed(2)), geo: o.geometry?.type, params: (o.geometry as unknown as { parameters?: unknown })?.parameters, col: m?.color?.getHexString?.(), chain: chain.join('<') } })
  }, __give: (n: number) => { getSave().ledger += n }, __swim: () => ({ swimming, swimMove: +swimMove.toFixed(2), tilt: +(((avatar.object.userData.person as THREE.Object3D | undefined)?.rotation.x ?? 0).toFixed(2)), top: (avatar.object.userData.look as { top?: number } | undefined)?.top, saved: !!swimSaved }), __traffic: () => traffic.debug(), __portraitHi: () => portraitShot(0, undefined, true), __sit: () => seating.sit({ x: pos.x, z: pos.z, yaw: 0, y: 0.45 } as Parameters<typeof seating.sit>[0], avatar.object), __tax: () => { getSave().taxOpen = true }, __use: (id: string) => { const u = (interiors.uses() as Array<{ id: string; use?: () => void }>).find((x) => x.id === id); u?.use?.(); return !!u }, __cam: (y: number, pi: number, d: number) => { camYaw = y; camPitch = pi; camDist = camDistGoal = d }, __camDist: () => camDist, __tp: (x: number, z: number) => { pos.x = x; pos.z = z }, __find: (t: string) => findSpot(t)?.id ?? null, __blockers: () => blockers.slice(), __bounds: () => interiors.bounds() ?? (homes?.inside ? homes.bounds() : null), __THREE: THREE, __travel: (t: string, enter = false) => travelHook(t, enter), __goSpot: (id: string) => { const h = streetSpots.find((x) => x.id === id) ?? world.hotspots.find((x) => x.id === id); if (h) travelTo(h); return !!h }, __spotTitles: () => world.hotspots.map((h) => h.title), __rooms: () => world.hotspots.filter((h) => interiors.roomFor(h.id)).map((h) => h.id), __enter: (q: string) => { const h = world.hotspots.find((x) => (x.id === q || x.action === q) && interiors.roomFor(x.id)); return h ? enterRoom(h) : false }, __pos: () => ({ x: pos.x, z: pos.z, y: +levelY.toFixed(2), sitting: !!seating.sitting }), __near: () => (interiors.inside ? (interiors.uses() as Hotspot[]) : streetSpots).map((u) => ({ id: u.id, enter: u.enter, d: +Math.hypot(u.x - pos.x, u.z - pos.z).toFixed(2) })).filter((u) => u.d < 2.5), __sat: () => { bakeSatellite(renderer, scene, 1024); return satelliteUrl() }, __obs: () => world.obstacles, __area: (id: string) => { void enterHome(id as Parameters<typeof enterHome>[0], true) }, __spots: (q: string) => streetSpots.filter((s) => s.id.includes(q)).map((s) => ({ id: s.id, x: +s.x.toFixed(1), z: +s.z.toFixed(1) })), __campos: () => [camera.position.x, camera.position.y, camera.position.z, camDist, camDistGoal], __crowdObs: () => crowdObstacles, __mk: () => { const r = avatar.object; const hd = r.getObjectByName("Head"); return { has: typeof r.userData.setMakeup, kids: hd ? hd.children.map((c) => c.type + ":" + c.children.length) : null, female: r.userData.person?.getObjectByName("Female") ? 1 : 0 } }, __shot: (a: number[], t: number[]) => {
    const c = new THREE.PerspectiveCamera(70, 0.6, 0.05, 200); c.position.set(a[0]!, a[1]!, a[2]!); c.lookAt(t[0]!, t[1]!, t[2]!)
    const W = 360, H = 600, rt = new THREE.WebGLRenderTarget(W, H); rt.texture.colorSpace = THREE.SRGBColorSpace
    renderer.setRenderTarget(rt); renderer.render(scene, c); renderer.setRenderTarget(null)
    const px = new Uint8Array(W * H * 4); renderer.readRenderTargetPixels(rt, 0, 0, W, H, px)
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d')!; const im = g.createImageData(W, H)
    for (let y = 0; y < H; y++) im.data.set(px.subarray((H - 1 - y) * W * 4, (H - y) * W * 4), y * W * 4)
    g.putImageData(im, 0, 0); return cv.toDataURL()
  }, __face: (dy = 0) => {
    const c = new THREE.PerspectiveCamera(20, 1, 0.05, 50)
    const hp = new THREE.Vector3(); (avatar.object.getObjectByName('Head') ?? avatar.object).getWorldPosition(hp)
    const fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(avatar.object.getWorldQuaternion(new THREE.Quaternion()))
    c.position.copy(hp).addScaledVector(fwd, -1.1); c.position.y += 0.05 + dy; c.lookAt(hp.x, hp.y + 0.05, hp.z)
    const rt = new THREE.WebGLRenderTarget(400, 400); rt.texture.colorSpace = THREE.SRGBColorSpace
    renderer.setRenderTarget(rt); renderer.render(scene, c); renderer.setRenderTarget(null)
    const px = new Uint8Array(400 * 400 * 4); renderer.readRenderTargetPixels(rt, 0, 0, 400, 400, px)
    const cv = document.createElement('canvas'); cv.width = cv.height = 400; const g = cv.getContext('2d')!; const im = g.createImageData(400, 400)
    for (let y = 0; y < 400; y++) im.data.set(px.subarray((399 - y) * 1600, (400 - y) * 1600), y * 1600)
    g.putImageData(im, 0, 0); return cv.toDataURL()
  } })
  setInterval(bake, 10 * 60 * 1000) // refreshed rarely
  const drawMap = () => {
    if (!mapCtx) return
    drawMinimap(mapCtx, map.width, map.height, pos, net.peers())
  }

  const update = (dt: number, stride: number) => {
    // Advance the idle clip before applying any existing talk gestures.
    zahraAvatar.step(dt, false, 0)
    zahraMoves.tick(dt)
    serverMoves?.tick(dt)
    market.tick(dt)
    interiors.tick(dt)
    const now = Date.now()
    tickMarket(dt, now)
    const nextSeason = seasonAt(now)
    if (nextSeason !== season) {
      season = nextSeason
      applyLook()
      ui.refresh()
    }
    const inVehicle = !!ride?.driving || !!metro?.riding
    const streetBusy = inVehicle || !!overview || !revealed || !!interiors.inside || !!homes?.inside || roomBusy || ui.isOpen() || mentor.isOpen()
      || document.body.classList.contains('sheet-open') || document.body.classList.contains('cc-sheet-on') || !!document.getElementById('gd-modal')
    if (streetBusy) stopPassingSpeech()
    const carShapes = ride?.driving && ride.kind === 'car' ? ride.shape() : []
    const avoidance = [...ambientCarObstacles, ...carShapes].filter((o): o is Extract<Obstacle, {kind: 'circle'}> => o.kind === 'circle')
    crowdObstacles = crowd.tick(dt, interiors.inside || homes?.inside ? undefined : { x: pos.x, z: pos.z }, streetBusy, avoidance, inVehicle)
    {
      // Greet: appears beside a resident, leaves 1.5 s after you walk off, and steps aside after 6 s even if
      // you linger in a crowd (comes back the next time you walk up to someone).
      const near = !overview && !inVehicle && !ui.isOpen() && !interiors.inside && !homes?.inside && crowd.nearest(avatar.object.position.x, avatar.object.position.z, 2.2)
      greetCool = Math.max(0, greetCool - dt)
      if (near && greetCool === 0) { greetAway = 0; greetShown += dt; if (greetShown > 4) { greetShown = 0; greetCool = 20 } }
      else if (!near) { greetAway += dt; if (greetAway > 0.4) greetShown = 0 }
      greetBtn.hidden = inVehicle || __STUDIO_TITLE__ || !(greetShown > 0 && greetCool === 0) || ui.isOpen()

    }
    agentBot.tick(dt, avatar.object.position)
    if (servedCup && (cupTimer -= dt) <= 0) { scene.remove(servedCup); servedCup = null }
    if (!streetBusy) {
      const d = Math.hypot(avatar.object.position.x - 0.35, avatar.object.position.z - 0.32)
      if (d > 5) stopPassingSpeech('server')
      if (d < 3.8 && elapsed - serverSpoke > 60) {
        serverSpoke = elapsed
        const line = SERVER_LINES[Math.floor(elapsed) % SERVER_LINES.length]!
        speakNpc(line, { npc: 'server', gender: 'm', seed: 7, passing: true })
        sayLine('server', line); serverMoves?.play('wave')
      }
    }
  apiAgents.tick(dt)
    metro?.tick(dt)
    if (!interiors.inside && !homes?.inside) pitchTick?.(dt, pos.x, pos.z, streetBusy)
    // Traffic gives way to the car you drive as it does to people.
    ambientCarObstacles = traffic.tick(dt, elapsed, pos, carShapes.length ? crowdObstacles.concat(carShapes) : crowdObstacles)
    crowdObstacles.push(...ambientCarObstacles)
    // Reduced motion holds the sky still at the chosen GN time.
    // The city is mostly in daylight: the clock runs slowly while the sun is up, briskly through dusk and dawn,
    // and quickly through the night (about 8 minutes of day to 2 of night).
    if (!calmSky() && !clockHeld()) { const up = Math.sin((dayPhase - 0.25) * Math.PI * 2); dayPhase = (dayPhase + (dt / DAY_SECONDS) * (up > 0.12 ? 0.55 : up < -0.12 ? 2.6 : 1.3)) % 1 }
    lightAcc += dt
    if (lightAcc > 0.25) {
      lightAcc = 0
      world.setDaylight(dayPhase)
      setCityPhase(dayPhase)
      carbonClimate?.light(scene.fog instanceof THREE.FogExp2 ? scene.fog : null, world.sun, nightLevel)
      if (homes?.flying && scene.fog instanceof THREE.FogExp2) scene.fog.density *= 0.45 // clearer air up high
      if (clearAir !== 1 && scene.fog instanceof THREE.FogExp2) scene.fog.density *= clearAir // dev only: poster stills
      if (interiors.inside && scene.fog instanceof THREE.FogExp2) scene.fog.density = 0 // no street haze indoors
      hemiBase = world.hemi.intensity
      physSky.setPhase(dayPhase, focus)
      const sunUp = Math.sin((dayPhase - 0.25) * Math.PI * 2)
      nightLevel = 1 - THREE.MathUtils.smoothstep(sunUp, -0.12, 0.3)
      // Night bloom (soft halos on lamps and signs) comes in as the sun goes down: with the low sun still in
      // the sky it flooded the whole screen at dusk.
      post.setNight(1 - THREE.MathUtils.smoothstep(sunUp, -0.12, 0.04), Boolean(interiors.inside || homes?.inside))
      ride?.setNight(nightLevel)
      // Ease everything with the same curve: env map and exposure fall away after dusk.
      scene.environmentIntensity = sceneReflectionIntensity(nightLevel, interiors.reflectionOverride)
      // Night: let the street lamps do the lighting (deeper blue between the warm pools).
      warmAmbient.intensity = (__STUDIO_TITLE__ ? 0.22 : 0.3) * (1 - nightLevel) + 0.035 * nightLevel
      renderer.toneMappingExposure = THREE.MathUtils.lerp(__STUDIO_TITLE__ ? .94 : .84, document.documentElement.dataset.gfx === 'high' ? .70 : .78, nightLevel)
      // Keep the real sky at night; the rocket alone switches to outer space.
  phoneFill.intensity = phoneFill.visible ? 0.15 * (1 - nightLevel) + 0.06 : 0
    }
    world.tick(elapsed, focus.set(pos.x, 0, pos.z))
    watch.tick(elapsed)
    skyline.tick(elapsed, nightLevel)
    beach.tick(dt)
    ambient.tick(elapsed, focus, nightLevel, !!(interiors.inside || homes?.inside) || calmSky(), getSave().graphics)
    if (homes?.inside) ui.setPlace(homes.title)
    else if (!interiors.inside) ui.setPlace(districtName(pos.x, pos.z))
    try {
      camera.getWorldDirection(earDir)
      setAmbientEnv(nightLevel, weather.rain(), camera.position.x, camera.position.z, earDir.x, earDir.z)
      setAmbientPlace(Boolean(interiors.inside), Math.hypot(pos.x, pos.z))
    } catch { /* */ }

    const frame = input.read()
    // In drone mode the stick flies the drone and you stand where you launched it.
    if (droneCam && !ui.isOpen()) flyDrone(dt, frame.x, frame.y)
    if(overview)overviewInput(overview,frame,dt)
    const paused = cityInputBlocked() || !!selfie || !!droneCam || !!overview
    if (frame.lookX !== 0 || frame.lookY !== 0) lookIdle = 0
    else lookIdle += dt
    if(!overview){camYaw -= frame.lookX * 0.0052
    // Outdoors, dragging upward can look at the sky without moving the boom underground.
    const canLookUp = !interiors.inside && !homes?.inside && !ride?.driving && !metro?.riding && !homes?.flying
    camPitch = THREE.MathUtils.clamp(camPitch - frame.lookY * 0.0036, glassCam ? -1.6 : canLookUp ? -1.22 : 0.18, 1.05)}
    // Wheel/pinch moves a goal; the camera eases to it (no jumps, no runaway trackpad zoom).
    // Zoom out further outdoors (the city, the park, the airport) to see the whole place and tap anywhere to walk;
    // rooms and homes keep the close limit so the camera never leaves the walls.
    const outdoorArea = homes?.inside === 'park' || homes?.inside === 'airport'
    const zMax = (ride?.driving && ride.kind === 'boat') || metro?.riding ? 18 : interiors.inside ? CAM_ZMAX : !ride?.driving && document.body.classList.contains('touch') ? 8 : homes?.inside ? (outdoorArea ? 36 : CAM_ZMAX) : 24
    const onFoot = !ride?.driving && !metro?.riding && !homes?.moving
    const minDist = onFoot ? Math.max(CAM_ZMIN, 3.6) : CAM_ZMIN
    if(!overview)camDistGoal = THREE.MathUtils.clamp(camDistGoal + THREE.MathUtils.clamp(frame.zoom * 0.012, -1.5, 1.5), minDist, zMax)
    camDist += (camDistGoal - camDist) * (1 - Math.exp(-10 * dt))

    exitCooldown = Math.max(0, exitCooldown - dt)
    busyFor = Math.max(0, busyFor - dt)
    // Activity clock: a ride (the carousel, the wheel, the coaster...) or a timed action shows what it is and how
    // long is left, so nobody wonders how long they are in for.
    {
      const mv = homes?.inside ? homes.moveClock : null
      if (mv && mv.dur > 3) { actTitle ||= spot?.title || 'On the ride'; actClock(actTitle, mv.dur - mv.t, mv.dur) }
      else if (busyFor > 0.3 && busyTotal >= 3) { actTitle ||= spot?.title || 'Busy'; actClock(actTitle, busyFor, busyTotal) }
      else if (actTitle) { actTitle = ''; actClock('', 0, 1) }
    }
    if (!paused && frame.interact) {
      if (seating.sitting && seating.sitting !== rideSeat) { seating.stand() }
      else if (seating.sitting === rideSeat) { /* riding: the ride brings you back */ }
      else if (spot) {
      if (spot.exit) leaveRoom()
      else if (spot.use) spot.use()
      else if (!enterRoom(spot) && spot.action) ui.open(spot.action, spot.house ? { house: spot.house } : undefined)
      }
    }

    let directed = false
    let moving = false
    const insideRoom = !!interiors.inside || /^(duplex|mansion|penthouse|skyhouse)$/.test(homes?.inside ?? '')
    if (insideRoom !== canStepOutside) {
      canStepOutside = insideRoom
      document.body.classList.toggle('in-room', insideRoom)
      const label = insideRoom ? 'Outside' : 'Home'
      homeKey.title = label
      homeKey.setAttribute('aria-label', label)
      homeKey.querySelector('.cc-btn-label')!.textContent = label
    }
    const homeRide = homes?.inside ? homes.tick(dt, pos.x, pos.z) : null
    if (!homeRide && seating.sitting === rideSeat) dismount()
    if (!homeRide && rideHid) { rideHid = false; avatar.object.visible = true }
    if (homeRide) {
      // A lift or escalator carries you: no walking until it stops.
      pos.x = homeRide.x; pos.z = homeRide.z; levelY = homeRide.y
      vel.x = 0; vel.z = 0; target = null
      avatar.object.position.set(pos.x, levelY, pos.z)
      // On a ride you sit: in the coaster car, on the wheel's bench, on a carousel horse, down the slides.
      const rs = homes!.rideSeat
      if (rs && seating.sitting !== rideSeat) {
        boardingYaw = camYaw
        if (seating.sitting) seating.stand()
      }
      if (rs) { rideSeat.x = pos.x; rideSeat.z = pos.z; rideSeat.yaw = rs.yaw; rideSeat.y = rs.y; if (!seating.sitting) seating.sit(rideSeat, avatar.object) }
      else if (seating.sitting === rideSeat) dismount()
      const rf = rs ? null : homes!.rideFace
      if (rf !== null) avatar.face(Math.sin(rf), Math.cos(rf), dt, true)
      // Following a golf ball: the player steps out of the picture until it stops.
      if (homes!.rideHidden) { avatar.object.visible = false; rideHid = true }
      // Stairs and ladders on a ride are stepped up, not floated up.
      const gait = rs ? 0 : homes!.rideGait
      avatar.step(dt, gait > 0.1, gait)
      seating.apply(avatar.object, dt)
    } else if (metro?.riding) {
      const v = metro.view()
      pos.x = v.x; pos.z = v.z; levelY = v.y
      vel.x = 0; vel.z = 0; target = null
      stillFor = 0
      avatar.object.position.set(pos.x, levelY, pos.z)
      if (metro.inside) {
        // Window seat: start looking along the car toward the right-hand windows, then turn with the train.
        if (metroYawBase === null) { camYaw = v.heading - Math.PI + 0.95; camPitch = 0.12 }
        else camYaw += Math.atan2(Math.sin(v.heading - metroYawBase), Math.cos(v.heading - metroYawBase))
        metroYawBase = v.heading
      }
    } else if (ride && ride.driving) {
      // At the wheel: the stick drives, taps on the ground do nothing, the body stays in the car.
      rideBlockers.length = 0
      rideBlockers.push(...world.obstacles, ...crowdObstacles)
      // The stick steers; the Gas and Brake keys (and auto-drive, when a place was picked on the map) drive.
      // Completing a route can drop the passenger and dispose the car inside input().
      // Never step a disposed vehicle or overwrite the restored walking position.
      const ticks = Math.max(1, Math.ceil(stride / 0.05))
      const sub = stride / ticks
      for (let i = 0; i < ticks; i++) {
        const wasAssisted = drive.auto || drive.passenger
        const controls = paused || busyFor > 0 ? null : drive.input({ x: frame.x, y: frame.y }, ride, 16, sub)
        if (!ride?.driving) return
        ride.step(sub, controls, rideBlockers, world.obstacles, wasAssisted || drive.auto || drive.passenger)
      }
      pos.x = ride.x; pos.z = ride.z
      vel.x = 0; vel.z = 0
      moving = Math.abs(ride.speed) > 0.5
      stillFor = Math.abs(ride.speed) > 0.2 ? 0 : stillFor + dt
      if (ride.kind === 'boat') {
        ride.placeCaptain(avatar.object.position)
        faceYaw = ride.heading
        avatar.face(Math.sin(faceYaw), Math.cos(faceYaw), 1, true)
        avatar.step(dt, false, 0)
      } else avatar.object.position.set(pos.x, 0, pos.z)
    } else {
    if (!paused && frame.tap) {
      pointer.set(frame.tap.nx, frame.tap.ny)
      raycaster.setFromCamera(pointer, camera)
      floor.constant = -levelY
      // A person only counts if they stand in front of where the tap meets the ground (plus a body's depth).
      const groundHit = raycaster.ray.intersectPlane(floor, tapPoint) !== null
      const reach = groundHit ? tapPoint.distanceTo(raycaster.ray.origin) + 0.9 : Infinity
      const inHome = Boolean(homes?.inside)
      const tapped = interiors.inside || inHome ? null : net.pick(raycaster, reach)
      const npc = !tapped && !interiors.inside && !inHome ? crowd.pick(raycaster, reach) : null
      const galleryHit = !tapped && !npc && !interiors.inside && !inHome && cityGallery ? cityGallery.pick(raycaster.ray, reach) : null
      const zahraHit = !tapped && !interiors.inside && !inHome && Math.hypot(pos.x - ada.position.x, pos.z - ada.position.z) < 30 && raycaster.intersectObject(ada, true).some((h) => h.distance < reach)
      if (inHome && homes!.arranging) homes!.arrangeTap(raycaster, groundHit ? tapPoint.clone() : null)
      else if (zahraHit) { if (!mentor.isOpen() && !ui.isOpen()) mentor.hello() }
      else if (tapped) void openPeer(tapped)
      else if (npc) openResident(npc)
      else if (galleryHit) cityGallery?.open(galleryHit)
      else if (groundHit) {
        walkTrip = null
        target = tapPoint.clone()
        const room = interiors.bounds() ?? (homes?.inside ? homes.bounds() : null)
        if (room) {
          target.x = THREE.MathUtils.clamp(target.x, room.x - room.hw, room.x + room.hw)
          target.z = THREE.MathUtils.clamp(target.z, room.z - room.hd, room.z + room.hd)
        } else if (!walkable(target.x, target.z)) {
          target.x = THREE.MathUtils.clamp(target.x, -CITY_LIMIT + 1, CITY_LIMIT - 1)
          target.z = THREE.MathUtils.clamp(target.z, -CITY_LIMIT + 1, CITY_LIMIT - 1)
        }
        // A tap on furniture or water would park the walk target inside a blocker, where the player
        // slides, stalls and gives up. Nudge the target out to the nearest free spot (e.g. the pool rim).
        const inRoom = homes?.inside ? homes.obstacles() : interiors.inside ? interiors.obstacles() : world.obstacles
        resolveCollision(target, { x: 0, z: 0 }, inRoom, PLAYER_R + 0.05, Boolean(interiors.inside || homes?.inside))
        stuck = 0
        prevDist = Infinity
      }
    }

    directed = !paused && Math.hypot(frame.x, frame.y) > 0.06
    // Phones: while the stick is held, the walking direction stays the one it was pressed in, so the camera can
    // come round behind the player (below) without bending the path. Looking around by drag still steers.
    if (!directed) moveBasisYaw = null
    else if (moveBasisYaw === null || lookIdle < 0.3 || !matchMedia('(pointer: coarse)').matches) moveBasisYaw = camYaw
    const basisYaw = moveBasisYaw ?? camYaw
    const forwardX = -Math.sin(basisYaw)
    const forwardZ = -Math.cos(basisYaw)
    const rightX = Math.cos(basisYaw)
    const rightZ = -Math.sin(basisYaw)
    // A person's card goes as soon as you walk on.
    if (npcCard && directed) { npcCard.remove(); npcCard = null }
    // Passing cards: a few times a second, who is the nearest real player (first) or resident within reach.
    passT += dt
    if (passT > 0.25) {
      passT = 0
      const busyNow = directed || insideRoom || mentor.isOpen() || !revealed || ui.isOpen() || document.body.classList.contains('sheet-open') || !!ride?.driving || !!metro?.riding || !!document.getElementById('gd-modal')
      if (busyNow) passCard.update(null)
      else {
        const peer = net.nearestPeer(pos.x, pos.z, 2.8)
        if (peer) {
          const named = peer.username && peer.username !== 'guest'
          passCard.update({ key: `p:${peer.id}`, kind: 'player', name: peer.name || (named ? `@${peer.username}` : 'Guest'), sub: named ? `@${peer.username}` : 'Playing as a guest', extra: named ? import('./humanCheck.ts').then((h) => h.isHuman(peer.username)).then((ok) => (ok ? '✓ Verified human' : null)).catch(() => null) : undefined, line: 'In the city now · say hi', hue: 42, open: () => void openPeer(peer) })
        } else {
          const npc = __STUDIO_TITLE__ || document.body.matches('.touch.first-entry') ? null : crowd.nearInfo(pos.x, pos.z, 2.4)
          if (npc) passCard.update({
            key: `n:${npc.name}`, kind: 'npc', name: npc.name, sub: npc.trait, line: npc.doing, hue: (npc.seed * 47) % 360,
            open: () => openResident(npc),
            extra: import('./residentProfile.ts').then((m) => m.mentorLabel(npc.trait)).catch(() => null),
          })
          else passCard.update(null)
        }
      }
    }
    let wishX = 0
    let wishZ = 0
    if (walkTrip?.quietHome && !validHomeOwner(walkTrip.quietHome)) cancelWalk()
    if (paused || directed || !target) walkTrip = null
    if (paused) {
      target = null
    } else if (directed) {
      wishX = forwardX * frame.y + rightX * frame.x
      wishZ = forwardZ * frame.y + rightZ * frame.x
      target = null
    } else if (target) {
      const direction = walkDirection(dt)
      wishX = direction.x
      wishZ = direction.z
    }

    const wishLen = Math.hypot(wishX, wishZ)
    const mag = Math.min(1, wishLen)
    const dirX = wishLen > 0.001 ? wishX / wishLen : 0
    const dirZ = wishLen > 0.001 ? wishZ / wishLen : 0
    // Walking to a tapped spot is always a walk; only the joystick and keys run.
    const tapWalk = !directed && target !== null
    const running = !tapWalk && !swimming && (frame.run || frame.stick > 0.88)
    sprinting = running && mag > 0.2
    // In a pool the player swims: slower than walking.
    const speed = (tapWalk ? TAP_WALK * mag : (running ? RUN : WALK) * mag) * (swimming ? 0.55 : 1)
    // Accelerate briskly, brake harder, and settle to an exact stop so the body never drifts.
    const rate = 1 - Math.exp(-(speed > 0.01 ? 10 : 16) * stride)
    vel.x += (dirX * speed - vel.x) * rate
    vel.z += (dirZ * speed - vel.z) * rate
    if (speed < 0.01 && Math.hypot(vel.x, vel.z) < 0.08) {
      vel.x = 0
      vel.z = 0
    }
    if (seating.sitting && (directed || target)) seating.stand()
    if (paused || busyFor > 0 || seating.sitting) {
      vel.x = 0
      vel.z = 0
    }
    // Cull directly into the reusable stride buffer. Only nearby shapes enter the collision loop.
    blockers.length = 0
    const reach = PLAYER_R + Math.hypot(vel.x, vel.z) * stride + 1
    if (homes?.inside) { const obs=homes.obstacles(); updateStudioDoors(obs,pos,stride); collectNearby(obs,reach) }
    else if (interiors.inside) collectNearby(interiors.obstacles(), reach)
    else {
      updateStudioDoors(world.obstacles,pos,stride)
      collectNearby(world.obstacles, reach)
      collectNearby(crowdObstacles, reach)
    }
    if (ride && !ride.driving && !interiors.inside) collectNearby(ride.shape(), reach)
    if (directed || tapWalk) steerAround(pos, vel, blockers)
    const startX = pos.x, startZ = pos.z
    // Sub-step so a fast frame on a slow phone can never tunnel through a wall; boxes slide.
    const steps = Math.max(1, Math.ceil((Math.hypot(vel.x, vel.z) * stride) / 0.2))
    for (let i = 0; i < steps && !seating.sitting; i += 1) {
      pos.x += (vel.x * stride) / steps
      pos.z += (vel.z * stride) / steps
      resolveCollision(pos, vel, blockers, PLAYER_R, Boolean(interiors.inside || homes?.inside))
    }
    {
      // Indoors: never leave the room shell, whatever pushed the player (seats, busy moves, fast taps).
      const room = interiors.bounds() ?? (homes?.inside ? homes.bounds() : null)
      if (room) {
        pos.x = THREE.MathUtils.clamp(pos.x, room.x - room.hw, room.x + room.hw)
        pos.z = THREE.MathUtils.clamp(pos.z, room.z - room.hd, room.z + room.hd)
      }
    }
    // Compute support once: luxury floors and hall seating tiers ease the camera, but dry-ground feet do not
    // sink into a higher step while the camera catches up. Pools retain their existing swim animation.
    const targetSupport = homes?.inside ? homes.floorY(pos.x, pos.z) : interiors.inside ? interiors.floorY(pos.x, pos.z) : streetHeight(pos.x, pos.z)
    if (homes?.inside) levelY += (targetSupport - levelY) * (1 - Math.exp(-9 * stride))
    else if (interiors.inside) levelY += (targetSupport - levelY) * (1 - Math.exp(-12 * stride))
    const footY = homes?.inside || interiors.inside ? (__STUDIO_TITLE__ && !swimming ? Math.max(levelY, targetSupport) : levelY) : targetSupport
    avatar.object.position.set(pos.x, footY, pos.z)
    // Collision resolution and room bounds can cancel the entire intended stride.
    const groundSpeed = Math.min(Math.hypot(vel.x, vel.z), Math.hypot(pos.x - startX, pos.z - startZ) / Math.max(stride, 0.001))
    moving = groundSpeed > 0.22
    // Face where the body actually goes (after collision), falling back to the input while starting.
    const faceX = groundSpeed > 0.3 ? pos.x - startX : dirX
    const faceZ = groundSpeed > 0.3 ? pos.z - startZ : dirZ
    if (groundSpeed > 0.3) faceYaw = Math.atan2(faceX, faceZ)
    stillFor = groundSpeed > 0.2 ? 0 : stillFor + dt
    // Only a seat turns the whole figure (seating.ts), and it turns it back on standing. Any other turn left on it
    // would add to the walking direction and make the player walk sideways or backward, so it is folded away here.
    if (!seating.sitting && avatar.object.rotation.y !== 0) {
      const left = avatar.object.rotation.y
      avatar.object.rotation.y = 0
      if (!(wishLen > 0.05 || groundSpeed > 0.3)) for (let i = 0; i < 2; i++) avatar.face(Math.sin(faceYaw + left), Math.cos(faceYaw + left), 1, true)
    }
    const faceLength = Math.hypot(faceX, faceZ) || 1
    avatar.face(faceX / faceLength, faceZ / faceLength, dt, wishLen > 0.05 || groundSpeed > 0.3)
    // Talking with Zahra: the two of you face each other while her card is open (she turns to you, you to her);
    // afterwards she eases back to her place by the Campus steps.
    {
      const dx = pos.x - ada.position.x, dz = pos.z - ada.position.z
      const talkingTo = mentor.isOpen() && !interiors.inside && Math.hypot(dx, dz) < 9
      if (talkingTo && groundSpeed < 0.2) avatar.face(-dx, -dz, dt, true)
      else if (groundSpeed < 0.2 && !interiors.inside) {
        const t = crowd.talker()
        if (t && Math.hypot(t.x - pos.x, t.z - pos.z) < 4) avatar.face(t.x - pos.x, t.z - pos.z, dt, true)
      }
      const want = talkingTo ? Math.atan2(dx, dz) : ZAHRA_REST
      // The animated rig owns its heading; rotating the root as well would
      // double the turn and make the mentor face away from the player.
      zahraAvatar.face(Math.sin(want), Math.cos(want), dt * (talkingTo ? 1 : .3), true)
    }
    // Tapping the ground walks (the walk animation, never the jog); the stick and keys pick walk or run by speed.
    avatar.object.userData.walkOnly = tapWalk
    avatar.step(dt, moving, groundSpeed)
    seating.apply(avatar.object, dt)
    // Pools (homes, the hotel and the indoor pool at home): tread water when still, swim face down when moving.
    {
      const waterY = homes?.inside ? homes.waterY(pos.x, pos.z) : interiors.waterY(pos.x, pos.z)
      const inWater = waterY !== null && !seating.sitting
      if (inWater && !swimming) personaNote('swim')
      swimming = inWater
      swimMove += ((inWater && moving ? 1 : 0) - swimMove) * (1 - Math.exp(-4 * dt))
      const baseY = footY
      const bob = inWater ? Math.sin(elapsed * 2.2) * 0.03 : 0
      const wantY = inWater ? waterY - (1.32 - 0.34 * swimMove) + bob : baseY
      swimY = Math.abs(swimY - wantY) > 3 ? wantY : swimY + (wantY - swimY) * (1 - Math.exp(-8 * dt))
      if (inWater || (swimPosed && Math.abs(swimY - baseY) > 0.01)) avatar.object.position.y = swimY
      else swimY = baseY
      const person = avatar.object.userData.person as THREE.Object3D | undefined
      if (person && !seating.sitting && (inWater || swimPosed)) {
        // Lie forward about the hips (0.9 m up) so the body stays where the player is, not out in front.
        const th = 1.35 * swimMove
        person.rotation.x = th
        person.position.set(0, 0.9 * (1 - Math.cos(th)), -0.9 * Math.sin(th))
        swimPosed = th > 0.002 || inWater
        if (!swimPosed) { person.rotation.x = 0; person.position.set(0, 0, 0) }
      }
      // Swimwear goes on in the water and the day's clothes come back a moment after climbing out.
      if (inWater) { outOfWater = 0; swimwearOn() } else if (swimSaved && (outOfWater += dt) > 1.2) swimwearOff()
    }
    }
    routeArrow.visible = Boolean(__STUDIO_TITLE__ && walkTrip && target && !interiors.inside && !homes?.inside && !ride?.driving && !metro?.riding)
    if (routeArrow.visible && target) {
      const dx=target.x-pos.x, dz=target.z-pos.z, d=Math.hypot(dx,dz)
      if (d>.6) {
        const step=Math.min(1.7,d*.55)
        const ax=pos.x+dx/d*step, az=pos.z+dz/d*step
        routeArrow.position.set(ax,streetHeight(ax,az)+.045,az)
        routeArrow.rotation.y=Math.atan2(-dx,-dz)
      } else routeArrow.visible=false
    }
    if (firstMarker.parent) {
      firstMarker.visible = !interiors.inside && !homes?.inside && !ride?.driving && !metro?.riding
      // Slow spin + tiny bob so it reads as a Campus waypoint, not a clipping toy.
      const gem = firstMarker.children[0]!
      gem.position.y = 1.15 + Math.sin(performance.now() / 900) * 0.12
      { // ground arrow: 4.5 m from the marker toward the player, pointing at the marker; hidden when close or far
        const dx = pos.x, dz = pos.z + 40.4, d = Math.hypot(dx, dz)
        groundArrow.visible = firstMarker.visible && d > 6 && d < 60
        if (groundArrow.visible) { groundArrow.position.x = (dx / d) * 4.5; groundArrow.position.z = -40.4 + (dz / d) * 4.5; groundArrow.rotation.y = Math.atan2(dx, dz) }
      }
      gem.rotation.y = performance.now() / 1400
      if (!needsFirstCourse()) scene.remove(firstMarker, groundArrow)
      else if (firstMarker.visible && !walkTrip) {
        const near = Math.hypot(pos.x, pos.z + 40.4) < 3.2 || Math.hypot(pos.x - ada.position.x, pos.z - ada.position.z) < 2.4
        if (revealed && !guide && near && !firstOpened && !ui.isOpen() && !mentor.dismissed()) { firstOpened = true; mentor.start(nextMission() ?? 'internet') }
        else if (!near && Math.hypot(pos.x, pos.z + 40.4) > 6) firstOpened = false
      }
    }
    if (guide && !paused) guide.observe(pos.x, pos.z, frame.lookX, frame.lookY, Math.hypot(pos.x, pos.z + 40.4) < 5)
    tickTvs(dt, pos.x, pos.z, camera)
    tickWater(dt, camera)
    if (follower && droneCam) {
      // flying: the drone is where you fly it, tilted into its motion, facing the way the camera looks
      follower.position.set(droneCam.x, droneCam.y + Math.sin(elapsed * 3) * 0.04, droneCam.z)
      follower.rotation.set(THREE.MathUtils.clamp(-droneCam.vz * 0.02, -0.25, 0.25), camYaw, THREE.MathUtils.clamp(droneCam.vx * 0.02, -0.25, 0.25))
      const rotors = follower.userData.rotors as THREE.Object3D[] | undefined
      if (rotors) for (const r of rotors) r.rotation.y += dt * 40
    } else if (follower) {
      const goalX = pos.x + 0.85
      const goalZ = pos.z + 0.45
      const glide = 1 - Math.exp(-3 * dt)
      follower.position.x += (goalX - follower.position.x) * glide
      follower.position.z += (goalZ - follower.position.z) * glide
      follower.position.y = 2.15 + Math.sin(elapsed * 3) * 0.08
      spinDrone(follower, dt, elapsed)
    }
    traveled += Math.hypot(vel.x, vel.z) * dt
    if (traveled > 10) hint.classList.add('quiet')

    marker.visible = Boolean(target) && !paused
    if (target) {
      marker.position.x = target.x
      marker.position.z = target.z
      marker.scale.setScalar(reduceMotion ? 1 : 1 + Math.sin(elapsed * 6) * 0.08)
    }

    let best: Hotspot | null = null
    let bestScore = Infinity
    if (ride && !ride.driving) { parkedSpot.x = ride.x; parkedSpot.z = ride.z; parkedSpot.title = ride.label }
    const candidates: Hotspot[] = ride?.driving || metro?.riding ? [] : homes?.inside ? homes.uses() : interiors.inside ? (interiors.uses() as Hotspot[]) : ride ? [...streetSpots, parkedSpot] : streetSpots
    for (const candidate of candidates) {
      const dist = Math.hypot(pos.x - candidate.x, pos.z - candidate.z)
      // Walking through a door enters or leaves the 3D room.
      if (!paused && exitCooldown === 0 && dist < 0.75) {
        if (candidate.exit) { leaveRoom(); break }
        if (!interiors.inside && interiors.roomFor(candidate.id) && enterRoom(candidate)) break
      }
      if (dist < candidate.r) {
        // Prefer Enter/Open actions over nearby Sit chairs (Campus desks were stealing the button).
        const sitOnly = !!candidate.use && !candidate.action && !candidate.exit && (candidate.enter === 'Sit' || candidate.enter === 'Exercise')
        const score = dist + (sitOnly ? 0.7 : 0)
        if (score < bestScore) { best = candidate; bestScore = score }
      }
    }
    // Walk up to a free seat anywhere (a bench, a chair, a row in a hall) and stop: you sit down by yourself.
    // After standing up you have to step away first, so moving off a seat never drops you straight back in.
    if (seating.sitting) { autoSitHold = { x: pos.x, z: pos.z }; autoSitStill = 0 }
    else if (autoSitHold && Math.hypot(pos.x - autoSitHold.x, pos.z - autoSitHold.z) > 1.4) autoSitHold = null
    if (!seating.sitting && !autoSitHold && !paused && !ride?.driving && !metro?.riding && !ui.isOpen() && !dancing && Math.hypot(vel.x, vel.z) < 0.25) {
      let seatSpot: Hotspot | null = null, seatD = 0.85
      for (const c of candidates) {
        if (c.enter !== 'Sit' || !c.use) continue
        const d = Math.hypot(pos.x - c.x, pos.z - c.z)
        if (d < seatD) { seatD = d; seatSpot = c }
      }
      autoSitStill = seatSpot ? autoSitStill + dt : 0
      if (seatSpot && autoSitStill > 0.35) { autoSitStill = 0; seatSpot.use!() }
    } else autoSitStill = 0
    if (ride?.driving) { rideSpot.enter = ride.kind === 'boat' ? 'Back to harbour' : 'Get out'; rideSpot.title = ride.label; best = rideSpot }
    if (metro?.riding) { metroSpot.enter = `Get off at ${metro.nextTitle()}`; best = metroSpot }
    showSpot(best)
    // Let the explanation retire, but preserve the nearby action: a slow reader or stationary PC player
    // must never need to move away just to bring back the button. Keep legacy HUD behavior unchanged.
    if (activeSpot) {
      if (activeSpot !== pillSpot || Math.hypot(pos.x - pillX, pos.z - pillZ) > 0.3) {
        pillSpot = activeSpot; pillX = pos.x; pillZ = pos.z; pillAge = 0; act.classList.remove('faded')
        if (__STUDIO_TITLE__ && !act.hidden && activeSpot !== '__seated__') caption.hidden = false
      } else if ((pillAge += dt) > 7) {
        if (__STUDIO_TITLE__ && !act.hidden) caption.hidden = true
        else act.classList.add('faded')
      }
    } else if (pillSpot) { pillSpot = null; act.classList.remove('faded') }

    if (!taxLatch && elapsed > 18 && !ui.isOpen() && getSave().taxOpen && Math.hypot(pos.x, pos.z) < 14) {
      taxLatch = true
      // A small chip, not a panel: it must never stop the player mid-walk. Tap it to answer; it fades on its own.
      const chip = document.createElement('button')
      chip.type = 'button'; chip.id = 'family-chip'; chip.className = 'glass-fab greet-fab family-fab'
      chip.textContent = 'Family request · Reply'
      chip.onclick = () => { chip.remove(); ui.open('tax') }
      document.getElementById('family-chip')?.remove()
      document.body.append(chip)
      window.setTimeout(() => chip.remove(), 20000)
    }

    // After a longer pause without manual look, ease the camera behind the walking direction (phones: less auto-swing).
    const coarseCam = matchMedia('(pointer: coarse)').matches
    // Coaster and water slides: the camera rides just behind you, looking where you are going.
    const rv = homes?.inside ? homes.rideView : null
    if (rv) {
      if (ridePitchSaved === null) ridePitchSaved = camPitch
      const behind = rv.heading + Math.PI
      const delta = Math.atan2(Math.sin(behind - camYaw), Math.cos(behind - camYaw))
      camYaw += delta * (1 - Math.exp(-7 * dt))
      camPitch += (THREE.MathUtils.clamp(rv.pitch, 0.1, 0.9) - camPitch) * (homes?.flying ? 1 : 1 - Math.exp(-4 * dt))
    } else if (ridePitchSaved !== null) { camPitch = ridePitchSaved; ridePitchSaved = null }
    if (metro?.riding && !metro.inside && lookIdle > 0.9) {
      const behind = metro.view().heading + Math.PI
      const delta = Math.atan2(Math.sin(behind - camYaw), Math.cos(behind - camYaw))
      camYaw += delta * (1 - Math.exp(-1.4 * dt))
    }
    if (ride?.driving && lookIdle > 0.9) {
      // Chase camera: settle behind the car (or boat), quicker at speed.
      const behind = ride.heading + Math.PI
      const delta = Math.atan2(Math.sin(behind - camYaw), Math.cos(behind - camYaw))
      camYaw += delta * (1 - Math.exp(-(Math.abs(ride.speed) > 1 ? 3.2 : 1.2) * dt))
    }
    // Phones, stick held: the camera comes round behind the walking direction, so a player who walks toward the
    // camera soon sees their character's back instead of walking face-first at the screen ("walking backward").
    if (coarseCam && directed && lookIdle > 0.6 && Math.hypot(vel.x, vel.z) > 1 && !paused && !ride?.driving) {
      const behind = Math.atan2(-vel.x, -vel.z)
      const delta = Math.atan2(Math.sin(behind - camYaw), Math.cos(behind - camYaw))
      camYaw += delta * (1 - Math.exp(-1.6 * dt))
    }
    if (lookIdle > (coarseCam ? 2.8 : 1.6) && directed === false && Math.hypot(vel.x, vel.z) > 1 && !paused) {
      const behind = Math.atan2(-vel.x, -vel.z)
      const delta = Math.atan2(Math.sin(behind - camYaw), Math.cos(behind - camYaw))
      camYaw += delta * (1 - Math.exp(-(coarseCam ? 0.55 : 1.2) * dt))
    }
    // (The desktop idle face-swing was removed: standing still, the camera turned by itself on PC.)
    void faceYaw
    if (!cameraReady) lookSmooth.set(pos.x, 1.15 + levelY, pos.z)
    // Over-the-shoulder: frame the player slightly left of centre, GTA style, on wide screens only.
    // A tall phone screen is so narrow that the same offset pushed the player half off the left edge: centre them.
    // Driving or riding the metro keeps the camera centred.
    const shoulderAmt = THREE.MathUtils.clamp((camera.aspect - 0.8) / 0.6, 0, 1)
    shoulder.set(Math.cos(camYaw), 0, -Math.sin(camYaw)).multiplyScalar((ride?.driving || metro?.riding ? 0 : 0.55) * shoulderAmt * Math.min(1, 6 / camDist) * THREE.MathUtils.clamp(camDist / 3.2, 0.3, 1)) // also eases off in a face close-up
    const flying = !!homes?.flying
    lookSmooth.lerp(lookTarget.set(pos.x + shoulder.x, (ride?.driving && ride.kind === 'boat' ? 2.7 : 1.45) + levelY, pos.z + shoulder.z), flying ? 1 : 1 - Math.exp(-12 * dt))
    lookTarget.copy(lookSmooth)
    const indoors = Boolean(interiors.inside)
    if (!indoors && cutHidden.size) restoreCut()
    const useDist = homes?.rideCam ?? (indoors ? Math.min(camDist, 4.6) : camDist) // walls between camera and player are cut away indoors
    const skyLook = !indoors && !homes?.inside && !ride?.driving && !metro?.riding && !flying && camPitch < 0.18
    const boomPitch = skyLook ? 0.18 : camPitch
    const horiz = useDist * Math.cos(boomPitch)
    desiredCam.set(pos.x + Math.sin(camYaw) * horiz, 1.15 + levelY + useDist * Math.sin(boomPitch), pos.z + Math.cos(camYaw) * horiz)
    // The over-the-shoulder offset must not put the look point inside a wall (player hugging a building).
    headPt.set(pos.x, 1.45 + levelY, pos.z)
    rayDirection.subVectors(lookTarget, headPt)
    const offLen = rayDirection.length()
    if (offLen > 0.05) {
      raycaster.set(headPt, rayDirection.multiplyScalar(1 / offLen))
      raycaster.far = offLen + 0.3
      if (camRays.hits(raycaster).some((h) => (h.object as THREE.Mesh).isMesh && !h.object.userData.ghost && !isUnder(avatar.object, h.object))) lookTarget.copy(headPt)
    }
    boomBlocked = false
    const ideal = indoors ? desiredCam : pullCamera(lookTarget, desiredCam)
    // At a doorway the default view may hit the building opposite. Probe both
    // sides once on arrival instead of leaving an idle player under a vertical camera.
    if (!cameraReady && !indoors && !ride?.driving && !metro?.riding && !homes?.moving && useDist > 3) {
      keepOutOfBuildings(lookTarget, ideal)
      let room = Math.hypot(ideal.x - pos.x, ideal.z - pos.z)
      if (room < 2.8) {
        const yaw = camYaw
        smoothCam.copy(ideal)
        for (const k of [1, -1, 2, -2, 3, -3, 4]) {
          const angle = yaw + k * Math.PI / 4
          desiredCam.x = pos.x + Math.sin(angle) * horiz
          desiredCam.z = pos.z + Math.cos(angle) * horiz
          const probe = pullCamera(lookTarget, desiredCam)
          keepOutOfBuildings(lookTarget, probe)
          const reach = Math.hypot(probe.x - pos.x, probe.z - pos.z)
          if (reach > room + 0.25) {
            room = reach
            smoothCam.copy(probe)
            camYaw = angle
          }
          if (room > 3.7) break
        }
        ideal.copy(smoothCam)
        boomBlocked = room < 2
      }
    }
    // Outdoors, backed against a building: turn the view toward the open side (8 flat probes, 4x a second),
    // unless the player is dragging the camera. Indoors, walls are cut away instead.
    steerAcc += dt
    if (!interiors.inside && !ride?.driving && boomBlocked && lookIdle > 0.4 && steerAcc > 0.25 && stillFor === 0) {
      steerAcc = 0
      const reach = Math.min(6, useDist * Math.cos(camPitch))
      let bestRoom = 0
      steerYaw = null
      for (let k = 0; k < 8; k++) {
        const a = camYaw + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * (Math.PI / 4)
        liftDir.set(Math.sin(a), 0, Math.cos(a))
        raycaster.set(headPt, liftDir)
        raycaster.far = reach
        const h = camRays.hits(raycaster).find((x) => (x.object as THREE.Mesh).isMesh && !x.object.userData.ghost && !isUnder(avatar.object, x.object))
        const room = h ? h.distance : reach
        if (room > bestRoom + 0.3) { bestRoom = room; steerYaw = a }
      }
      if (bestRoom < 2) steerYaw = null
    }
    if (!boomBlocked && steerAcc > 1) steerYaw = null
    if (steerYaw !== null && lookIdle > 0.7 && !interiors.inside && !ride?.driving) {
      const delta = Math.atan2(Math.sin(steerYaw - camYaw), Math.cos(steerYaw - camYaw))
      camYaw += delta * (1 - Math.exp(-1.6 * dt))
    }
    if (!cameraReady) {
      smoothCam.copy(ideal)
      cameraReady = true
    } else if (flying) {
      // In a plane at 60 m/s a spring would trail metres behind: the camera rides with the plane.
      smoothCam.copy(ideal); camVel.set(0, 0, 0)
    } else {
      // Critically damped spring toward the ideal spot; the collision pull below snaps in instantly.
      const k = 38
      camVel.addScaledVector(springDelta.subVectors(ideal, smoothCam), k * dt).multiplyScalar(Math.exp(-2 * Math.sqrt(k) * dt))
      smoothCam.addScaledVector(camVel, dt)
    }
    // The ideal camera ray was just tested. At rest, reuse it instead of querying the scene twice.
    const settled = !boomBlocked && ideal.distanceToSquared(smoothCam) < 1e-8
    const safe = indoors || settled ? pulledCam.copy(smoothCam) : pullCamera(lookTarget, smoothCam)
    if (safe.y < 0.4) safe.y = 0.4
    if (!indoors) keepOutOfBuildings(lookTarget, safe)
    if (indoors) {
      const bounds=interiors.bounds(); if(bounds)clampRoomCameraEye(safe,bounds)
      cutAway(safe)
    }
    // The art gallery is a closed hall: keep the camera inside its walls (it would look in from outside).
    if (!indoors && homes?.inside === 'gallery') { const b = homes.bounds(); if (b) { safe.x = THREE.MathUtils.clamp(safe.x, b.x - b.hw - 0.35, b.x + b.hw + 0.35); safe.z = THREE.MathUtils.clamp(safe.z, b.z - b.hd - 0.35, b.z + b.hd + 0.35); if(!homes.moving)safe.y = Math.min(safe.y, homes.floorY(pos.x,pos.z)+6.1) } }
    camera.position.copy(safe)
    { // Very subtle walk sway (off with reduced motion).
      const sp = Math.hypot(vel.x, vel.z)
      if (!calmSky() && sp > 0.3) bob += dt * (sprinting ? 11 : 7.5)
      const amp = calmSky() ? 0 : Math.min(1, sp / 4) * 0.018
      camera.position.y += Math.sin(bob * 2) * amp
      camera.position.x += Math.cos(bob) * amp * 0.5
    }
    carbonClimate?.tick(dt, camera, !interiors.inside && !homes?.inside && !homes?.flying, calmSky())
    { const pulse = weather.tick(dt, camera, !interiors.inside && homes?.inside !== 'gallery', calmSky())
      world.hemi.intensity = hemiBase * (1 - 0.18 * weather.rain()) + pulse * 0.9
      post.setFocus(camera.position.distanceTo(lookTarget)) }
    // Cinematic intro: a high crane sweep over the skyline that settles behind the player.
    if (introT < 1 && !calmSky()) {
      introStart ||= performance.now()
      introT = Math.min(1, (performance.now() - introStart) / 3200)
      const k = introT * introT * (3 - 2 * introT)
      const a = camYaw + (1 - k) * 1.6
      introPos.set(pos.x + Math.sin(a) * 34, 26, pos.z + Math.cos(a) * 34)
      camera.position.lerpVectors(introPos, safe, k)
    }
    if (!Number.isFinite(camera.position.x + camera.position.y + camera.position.z)) {
      camera.position.set(pos.x, 6, pos.z + 8)
      camVel.set(0, 0, 0)
      smoothCam.copy(camera.position)
      introT = 1
    }
    if (studioIntroT < 1) {
      // Sweep across the city from above the southwest green belt, across the plaza, then
      // settle onto the collision-tested player camera. Only the camera moves.
      arrivalCamera.v3.copy(safe)
      arrivalAim.v3.copy(lookTarget)
      drawStudioCamera()
    } else if (skyLook) {
      const span = Math.hypot(lookTarget.x - camera.position.x, lookTarget.z - camera.position.z)
      camera.lookAt(lookTarget.x, lookTarget.y + Math.tan(0.18 - camPitch) * Math.max(0.5, span), lookTarget.z)
    } else camera.lookAt(lookTarget)
    // Flights: see to the horizon, and keep the sky box round the camera at 150 m up.
    // A rocket: much further still, and in space a black sky with no haze.
    const space = homes?.space ?? 0
    const wantFar = overview ? (overview.wide?1400:850) : space >= 1 ? 60000 : space > 0 ? 3000 : flying ? 900 : studioIntroT < 1 ? 180 : 260
    // A distant overview can safely use a 2m near plane: keep depth precision
    // between the city paving and the scenery below it, even at long range.
    const wantNear = overview?.wide ? 2 : 0.1
    if (camera.far !== wantFar || camera.near !== wantNear) { camera.far = wantFar; camera.near = wantNear; camera.updateProjectionMatrix() }
    physSky.sky.visible = space < 1
    // High up (the skydive's climb, the rocket's first minute) the air is thin: the ground 1-2 km below stays clear.
    if (space > 0 && scene.fog instanceof THREE.FogExp2) scene.fog.density = space >= 1 ? 0 : 0.00025
    if (space >= 1) { physSky.sky.visible = false; if (scene.background instanceof THREE.Color) scene.background.setHex(0x000004) }
    if(overview){
      if(ride?.driving||metro?.riding||interiors.inside||homes?.inside)endOverview()
      else {const a=overviewPose(overview);camera.position.set(a.x,a.y,a.z);camera.lookAt(overview.x,0,overview.z);if(scene.fog instanceof THREE.FogExp2)scene.fog.density=Math.min(scene.fog.density,.0014)}
    }
    else if (debugView) { camera.position.fromArray(debugView[0]); camera.lookAt(debugView[1][0], debugView[1][1], debugView[1][2]) }
    else if (ride?.inCabin) { ride.placeDriverCamera(camera) }
    else if (metro?.riding && metro.inside) {
      // On the train: your seat by the window. Drag to look round the car or out at the city going by.
      const e = metro.eye()
      const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw)
      camera.position.set(e.x, e.y, e.z)
      camera.lookAt(e.x + fx * 4, e.y + 0.5 - camPitch * 2.6, e.z + fz * 4)
      // An elevated train travels far beyond the original station; keep the real sky with the rider.
      physSky.sky.position.copy(camera.position)
    }
    else if (firstPerson) {
      // First person: the camera at your eyes (lower when seated), looking where the camera looks.
      if (!inPlace() || ride?.driving || metro?.riding || homes?.flying || homes?.moving) setFirstPerson(false)
      else {
        const eye = avatar.object.position.y + (seating.sitting ? 1.12 : 1.6) * (avatar.object.scale.y || 1)
        const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw)
        camera.position.set(pos.x + fx * 0.12, eye, pos.z + fz * 0.12)
        camera.lookAt(pos.x + fx * 4, eye + 0.35 - camPitch * 3, pos.z + fz * 4)
        if (avatar.object.visible) avatar.object.visible = false
      }
    }
    else if (glassCam) {
      // Through the glasses: the camera at the player's eyes, looking where the camera looks (drag turns, pitch tilts).
      if (ride?.driving || metro?.riding || homes?.flying) endGlassCam()
      else {
        const eye = avatar.object.position.y + 1.6 * (avatar.object.scale.y || 1)
        const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw)
        camera.position.set(pos.x + fx * 0.12, eye, pos.z + fz * 0.12)
        camera.lookAt(pos.x + fx * 4, eye + 0.35 - camPitch * 3, pos.z + fz * 4)
        if (avatar.object.visible) avatar.object.visible = false
      }
    }
    else if (droneCam) {
      // Drone camera: a chase view just behind and above your drone, looking where it flies (pitch tilts it down).
      if (ride || interiors.inside || homes?.flying || homes?.inside) endDroneCam()
      else {
        const back = 3.4, lift = 1.1 + camPitch * 1.6
        camera.position.set(droneCam.x + Math.sin(camYaw) * back, droneCam.y + lift, droneCam.z + Math.cos(camYaw) * back)
        camera.lookAt(droneCam.x - Math.sin(camYaw) * 6, droneCam.y + 0.6 - camPitch * 6, droneCam.z - Math.cos(camYaw) * 6)
      }
    }
    else if (selfie) {
      // Selfie: the camera in front of the player at arm's length (or further back for a full-body shot with the
      // street behind), turned by the arrows. The player keeps facing the lens.
      const a = faceYaw + selfie.angle, base = avatar.object.position.y
      const lookY = base + Math.max(0.95, 1.55 - (selfie.dist - 1.2) * 0.17)
      camera.position.set(pos.x + Math.sin(a) * selfie.dist, base + 1.62 + (selfie.dist - 1.2) * 0.1, pos.z + Math.cos(a) * selfie.dist)
      camera.lookAt(pos.x, lookY, pos.z)
    }
    // Celestial bodies are infinitely distant, even in overview or on a moving train.
    physSky.sky.position.copy(camera.position)
    camera.updateMatrixWorld()
    setMixerViewer(camera)
    const baseFov = (window.innerWidth < 800 ? 57 : 50) + (new URLSearchParams(location.search).has('widefov') ? 6 : 0)
    const fov = baseFov + (sprinting ? 4 : 0)
    if (Math.abs(camera.fov - fov) > 0.05) {
      camera.fov += (fov - camera.fov) * (1 - Math.exp(-6 * dt))
      camera.updateProjectionMatrix()
    }
    if (visiting && !interiors.inside && !homes?.inside) visiting = null // left their home
    if (dancing && (moving || seating.sitting || ride)) setDance(false)
    net.tick(dt, { x: pos.x, z: pos.z, yaw: faceYaw, moving, act: seating.sitting, vx: vel.x, vz: vel.z, room: myRoom(), emote: dancing ? 'dance' : '' })
    mapAcc += dt
    if (mapAcc > 0.15) {
      mapAcc = 0; drawMap() // minimap at ~7 Hz is plenty
      const at = `${interiors.inside ?? ''}|${homes?.inside ?? ''}`
      if (at !== viewKeyAt) { viewKeyAt = at; paintViewKey() } // the eye key shows inside homes and places
      if (inPlace()) placeHud()
    }
    saveAcc += dt
    if (saveAcc > 2) {
      saveAcc = 0
      // Only a spot in the city is kept: rooms and homes are built far outside it, and a position from in there was
      // out of range on the next load, which put the player back at the plaza. Indoors, the door outside is kept.
      if (interiors.inside) { const st = STREET[interiors.inside]; const dx = streetDoor.x - st.cx, dz = streetDoor.z - st.cz, l = Math.hypot(dx, dz) || 1; rememberPlace(streetDoor.x + (dx / l) * 1.4, streetDoor.z + (dz / l) * 1.4) }
      else if (!homes?.inside && Math.max(Math.abs(pos.x), Math.abs(pos.z)) < CITY_LIMIT) rememberPlace(pos.x, pos.z)
      if (homeRestored) rememberHome(atHome()?.home ?? null)
    }
  }

  performance.mark('gd:interiors-loop')
  // Shader warm-up behind the loading screen. It used to stop after 1 s, so a phone compiled the rest inside the
  // first frame (a 3-8 s freeze with nothing moving). Now it gets up to 12 s (a desktop is done in well under 1 s)
  // and the Play button shows how far it has got. A failure or timeout still opens the city.
  // The touch fly-in warms only the final camera/lighting configuration below, not both configurations.
  if (!useStudioMotion) {
    const playBtn = __STUDIO_TITLE__ ? null : document.querySelector<HTMLButtonElement>('#play')
    const kinds = new Set<string>()
    scene.traverseVisible((o) => { const m = (o as THREE.Mesh).material; if ((o as THREE.Mesh).isMesh && m) for (const x of Array.isArray(m) ? m : [m]) kinds.add(`${x.type}:${(x as THREE.MeshStandardMaterial).map ? 1 : 0}:${(o as THREE.SkinnedMesh).isSkinnedMesh ? 1 : 0}:${(o as THREE.InstancedMesh).isInstancedMesh ? 1 : 0}`) })
    const start = renderer.info.programs?.length ?? 0
    const expect = Math.max(8, kinds.size)
    const tick = window.setInterval(() => {
      const done = (renderer.info.programs?.length ?? start) - start
      if (playBtn) playBtn.textContent = `Preparing graphics ${Math.min(99, Math.round((done / expect) * 100))}%`
    }, 250)
    try { await withTimeout(renderer.compileAsync(scene, camera).then(() => undefined), 12000, () => undefined, 'Shader warm-up') } finally { window.clearInterval(tick) }
    if (playBtn) playBtn.textContent = 'Opening the district'
  }
  performance.mark('gd:shaders')
  // While the full-screen menu is open the city holds still: no movement, no camera drift, no redraw.
  // The blurred backdrop keeps showing the last frame, so nothing behind the menu can shake or zoom,
  // and phones stop paying for a full 3D frame plus the blur on every tick. Dragging a zoom/look
  // slider (cc-peek) draws live again so the change is visible.
  let holdRedraw = 0, lastHomePanelDraw = 0
  redrawSoon = () => { holdRedraw = Math.max(holdRedraw, 3) }
  window.addEventListener('resize', () => { holdRedraw = 2 })
  let finalWarm: 'todo' | 'running' | 'done' = 'todo'
  const menuHold = () => {
    const cls = document.body.classList
    return !cls.contains('rail-shut') && !cls.contains('cc-peek')
  }
  let last = performance.now()
  // Frame pacing on phones. A phone that cannot hold 60 frames a second spends every last bit of its graphics
  // chip trying, and then the whole phone stutters (the notification shade, the keyboard, other apps). Such a
  // phone is locked to a steady 30 (remembered on the device), which leaves it room to breathe; and any phone
  // drops to 20 while nobody touches the screen and nothing moves. Computers draw every display frame.
  const coarseLoop = matchMedia('(pointer: coarse)').matches
  const FPS_KEY = 'gd.fps30'
  let lock30 = coarseLoop && (() => { try { return localStorage.getItem(FPS_KEY) === '1' } catch { return false } })()
  let lastInput = performance.now(), paceT = 0, paceN = 0, paceSum = 0
  let pcT = 0, pcN = 0, pcLast = performance.now(), pcStepAt = 0, revealedAt = Infinity
  let rafEma = 16.7, rafPrev = performance.now()
  // Opt-in, local-only performance diagnostics for actual phone testing. No events leave the device.
  const perfOverlay = __STUDIO_TITLE__ && new URLSearchParams(location.search).get('perf') === '1' ? document.createElement('output') : null
  let perfFrames=0,perfDuration=0,perfWorst=0,perfDraws=0,perfTris=0
  const renderMeasured = () => {
    if (!perfOverlay || perfOverlay.hidden) {post.render();return}
    const info=renderer.info, old=info.autoReset;info.autoReset=false;info.reset()
    try {post.render();perfDraws=info.render.calls;perfTris=info.render.triangles} finally {info.autoReset=old}
  }
  if(perfOverlay){
    perfOverlay.setAttribute('aria-label','Local performance diagnostics')
    perfOverlay.style.cssText='position:fixed;top:92px;left:8px;z-index:10003;max-width:calc(100vw - 16px);border:1px solid #d4b475;border-radius:8px;background:#07291fef;color:#f7efcf;font:11px/1.4 monospace;padding:6px 9px;pointer-events:none;white-space:pre-line'
    perfOverlay.textContent='Measuring active city frames…';document.body.append(perfOverlay)
  }

  for (const ev of ['pointerdown', 'pointermove', 'keydown', 'touchstart', 'wheel'] as const) window.addEventListener(ev, () => { lastInput = performance.now() }, { passive: true, capture: true })
  const frame = (now: number) => {
    if (abandoned) return
    requestAnimationFrame(frame)
    if (failed) return
    // High-refresh computer screens (120 to 165 Hz) asked the city for 2 to 3 times the frames a 60 Hz screen does:
    // hot, throttled graphics chips and stutter. There the city draws every other screen frame (60 to 82 a second).
    rafEma += (Math.min(50, now - rafPrev) - rafEma) * 0.05; rafPrev = now
    if (revealed && !coarseLoop && rafEma < 9.5 && now - last < 12) return
    const runningArrival = studioOverlay !== null
    if (runningArrival && now - last < 29) return // a steady 30 fps, even on high-refresh phones
    if (revealed && coarseLoop && !runningArrival) {
      const still = now - lastInput > 9000 && Math.hypot(vel.x, vel.z) < 0.05 && !ride
      const budget = still ? 50 : lock30 ? 1000 / 30 : 0
      // A few ms early, so a 60 Hz screen's 33.3 ms rhythm is not missed by a hair (which would make it 25).
      if (budget && now - last < budget - 4) return
      post.setBudget(budget || 1000 / 60)
      const actualPlay=!document.hidden&&document.body.classList.contains('rail-shut')&&!document.body.classList.contains('sheet-open')&&!document.querySelector('dialog.gd-lab[open]')
      if (!lock30 && !still && (!__STUDIO_TITLE__||actualPlay)) {
        // Judge the phone over 4 s of play: under about 45 a second on average, lock to 30.
        paceSum += now - last; paceN++; paceT += now - last
        if (paceT > 4000) {
          if (paceSum / paceN > 22) {
            lock30 = true; try { localStorage.setItem(FPS_KEY, '1') } catch { /* private mode */ }
            // A phone this slow also gets Lite, now and on later visits (unless Full was chosen in Settings).
            if (!__STUDIO_TITLE__&&noteStruggling()) { setLiteNow(true); applyGraphics(); if (!quietStart()) ui.toast('Light performance on for smoother play. Change it in Settings > Graphics > Performance.') }
          }
          paceT = paceSum = paceN = 0
        }
      }
    }
    // Clamp to 50 ms: a GC/compile hitch must not teleport the player or kick the camera spring.
    const frameTime = Math.max(0, (now - last) / 1000)
    const dt = Math.min(0.05, frameTime)
    last = now
    if (document.hidden && revealed) {studioGovernor.reset();return}
    const menuOpen = menuHold()
    const sheetOpen = document.body.classList.contains('sheet-open')
    const quietMentor = mentor.isOpen() && !!walkTrip?.quietHome
    if (revealed && districtExplorer) {
      if(perfOverlay)perfOverlay.hidden=true
      studioGovernor.reset(); input.clear()
      try {
        districtExplorer.frame(dt)
        const p = districtExplorer.position()
        world.tick(elapsed, focus.set(p.x, 0, p.z))
        physSky.setPhase(dayPhase, focus)
        post.render(); checkBlank()
      } catch { districtExplorer.close(); ui.toast('District Explorer returned you to the arcade.') }
      return
    }
    const practiceOpen = !!document.querySelector('dialog.gd-lab[open]')
    // Orbit/Reef own their WebGL renderer. Do not waste GPU on the hidden city behind the opaque arcade.
    if(revealed && document.querySelector('dialog.gd-park-vr[open]')){
      studioGovernor.reset();input.clear();if(perfOverlay)perfOverlay.hidden=true;return
    }
    if(perfOverlay){
      perfOverlay.hidden=practiceOpen||menuOpen||sheetOpen||runningArrival||!revealed||document.body.classList.contains('online-open')
      if(!perfOverlay.hidden && frameTime>0 && frameTime<1){
        perfFrames++;perfDuration+=frameTime;perfWorst=Math.max(perfWorst,frameTime)
        if(perfDuration>=1){
          const info=renderer.info
          perfOverlay.textContent=`FPS ${(perfFrames/perfDuration).toFixed(0)} • worst ${(perfWorst*1000).toFixed(0)}ms
Draws ${perfDraws} • tris ${Math.round(perfTris/1000)}k
Textures ${info.memory.textures} • DPR ${renderer.getPixelRatio().toFixed(2)}
${autoPerformance()?'Auto':liteOn()?'Light':'Full'} / ${getSave().graphics}`
          perfFrames=0;perfDuration=0;perfWorst=0
        }
      }else{perfFrames=0;perfDuration=0;perfWorst=0}
    }

    if (revealed && !runningArrival && (menuOpen || sheetOpen || quietMentor || practiceOpen)) {
      studioGovernor.reset()
      input.clear()
      if (sheetOpen && !menuOpen) tickMarket(dt, Date.now())
      try {
        let advanced = false
        // Give a busy frame at most 150 ms of footsteps without enlarging any collision step.
        let left = Math.min(0.15, frameTime)
        while (left > 0.001) {
          const step = Math.min(0.05, left)
          if (!backgroundHomeStep(step)) break
          advanced = true
          left -= step
        }
        // At most 20 redraws a second while the panel has priority.
        if (holdRedraw > 0 || (advanced && now - lastHomePanelDraw >= 50)) {
          if (holdRedraw > 0) holdRedraw--
          lastHomePanelDraw = now
          post.render(); checkBlank()
        }
      } catch { cancelWalk() /* keep the UI usable even if a home route fails */ }
      return
    }
    // Computers on Auto: the same watch as phones. Judged over 5 s of the city actually drawing (not behind a panel,
    // not in the first seconds after opening): under about 30 a second, Graphics steps down one notch (High, Medium,
    // Low), and a computer still slow on Low goes Light. Each step waits 8 s to show its effect. Full never steps.
    if (__STUDIO_TITLE__) {
      const idlePhone=coarseLoop&&now-lastInput>9000&&Math.hypot(vel.x,vel.z)<.05&&!ride
      const change=studioGovernor.observe({now,frameMs:frameTime*1000,active:revealed&&!runningArrival&&!idlePhone&&now-revealedAt>6000,auto:autoPerformance(),coarse:coarseLoop,graphics:getSave().graphics,lite:liteOn()})
      if(change){if(change==='light'){noteStruggling();setLiteNow(true)}else setGraphics(change);applyGraphics();if(!quietStart())ui.toast(`Graphics set to ${change==='light'?'Light':change==='medium'?'Medium':'Low'} for smoother play. You can choose Full in Settings.`)}
    }else if (revealed && !coarseLoop && autoPerformance()) {
      // Gaps longer than a quarter second are a panel or the menu just closing, not slow drawing: skipped.
      if (now - revealedAt > 6000 && now - pcLast < 250) {
        pcT += now - pcLast; pcN++
        if (pcT > 5000) {
          if (pcT / pcN > 34 && now - pcStepAt > 8000) {
            pcStepAt = now
            const g = getSave().graphics
            if (g !== 'low') { setGraphics(g === 'high' ? 'medium' : 'low'); applyGraphics(); if (!quietStart()) ui.toast(`Graphics set to ${g === 'high' ? 'Medium' : 'Low'} to keep the game smooth. Change it in Settings.`) }
            else if (!liteOn() && noteStruggling()) { setLiteNow(true); applyGraphics(); if (!quietStart()) ui.toast('Light performance on for smoother play. Change it in Settings > Graphics > Performance.') }
          }
          pcT = pcN = 0
        }
      }
      pcLast = now
    }
    // Second warm-up: the first update turns on what the opening scene really uses (the sun's shadow, the time
    // of day's lights), which changes some shaders. Those are compiled here, behind the loading screen, before
    // the first frame is drawn, instead of freezing that frame.
    if (!revealed && finalWarm === 'running') return
    if (studioStart !== null && studioIntroT < 1) {
      const arrivalAge = now - studioStart
      // If the lighter pass still can't draw roughly 12 fps, land instead of showing a slideshow.
      if (arrivalAge > 400) slowArrivalFrames = frameTime > 0.085 ? slowArrivalFrames + 1 : 0
      studioIntroT = studioSkip || slowArrivalFrames >= 3 || calmSky()
        ? 1 : Math.min(1, arrivalAge / arrivalDuration)
      studioOverlay?.update(studioIntroT)
    }
    elapsed += dt
    // On touch, the modal already blocks movement. The reveal frame sets a collision-tested
    // landing target; reuse it until the modal closes instead of running traffic, pathfinding,
    // avatar collisions and minimap/layout work on every cinematic frame.
    const cameraOnly = runningArrival && studioIntroT < 1
    if (revealed && !cameraOnly) tickNeeds(dt)
    try {
      const tu = DEV_PERF ? performance.now() : 0
      if (cameraOnly) drawStudioCamera()
      else update(dt, Math.min(0.15, frameTime))
      if (!revealed) performance.mark('gd:first-update')
      if (!revealed && finalWarm === 'todo') {
        finalWarm = 'running'
        const playBtn = __STUDIO_TITLE__ ? null : document.querySelector<HTMLButtonElement>('#play')
        if (playBtn) playBtn.textContent = 'Preparing graphics 99%'
        void withTimeout(renderer.compileAsync(scene, camera).then(() => undefined), 8000, () => undefined, 'Final shader warm-up')
          .then(() => { finalWarm = 'done'; performance.mark('gd:shaders-final'); if (playBtn) playBtn.textContent = 'Opening the district' })
        return
      }
      const tr = DEV_PERF ? performance.now() : 0
      if (!arrivalBudget) {
        post.setCinema(dayPhase, ride?.driving && ride.mode === 'race' ? ride.speed : 0, Boolean(interiors.inside || homes?.inside || homes?.flying || overview || ui.isOpen()), calmSky())
        post.frame(dt, elapsed)
      }
      if (!revealed) performance.mark('gd:first-render-request')
      // Arrival is a camera path through the same fully-lit scene, not a separate colour grade.
      renderMeasured()
      if (!revealed) performance.mark('gd:first-render-return')
      checkBlank()
      if (studioOverlay && studioIntroT === 1) {
        studioOverlay.finish()
        studioOverlay = null
        performance.mark('gd:arrival-landed')
        input.clear()
        studioFirstStep()
        if (arrivalBudget) {
          // Present the playable landing first. Restore the player's sharpness/effects, not their save.
          window.setTimeout(() => {
            arrivalBudget = false
            applyGraphics(false)
            redrawSoon()
          }, 450)
        }
      }
      if (DEV_PERF) { const te = performance.now(); perfStat.n++; perfStat.upd += tr - tu; perfStat.ren += te - tr; perfStat.dt += dt }
      afterRender?.()
      if (snapNext) { snapNext = false; takeShot() }
      if (revealed&&!__STUDIO_TITLE__) probe(dt)
      if (!revealed) {
        revealed = true
        revealedAt = performance.now()
        performance.mark('gd:revealed')
        window.dispatchEvent(new Event('gd:revealed'))
        onReveal()
        boot.classList.add('hidden')
        boot.setAttribute('aria-hidden', 'true')
        if (useStudioMotion) {
          studioOverlay = arrivalOverlay(() => { studioSkip = true })
          studioStart = performance.now()
          performance.mark('gd:arrival-start')
        } else studioFirstStep()
        const matched = location.hash.match(/^#profile=([A-Za-z0-9_-]+)/)
        if (matched?.[1]) {
          const shared = decodeShare(matched[1])
          history.replaceState(null, '', `${location.pathname}${location.search}`)
          if (shared) ui.open('shared', { shared })
        } else if (!guidedCity && /^[0-9a-f-]{36}$/i.test(cityRequest.get('summit')??'')) {
          void import('./summitDesk.ts').then(m=>m.openSummitDesk()).catch(()=>ui.toast('Open the Conference centre for registration.'))
        } else if (__STUDIO_TITLE__ && !guidedCity && cityRequest.get('first-case') === '1' && getSave().skills.internet?.passed) {
          // A starter receipt opens the existing profile and optional mission, never a grade or grant.
          ui.open('profile')
          cityRequest.delete('first-case')
          const query=cityRequest.toString();history.replaceState(null,'',location.pathname+(query?'?'+query:'')+location.hash)
        } else if (!guidedCity && linkedPractice) {
          // An explicit practice link opens the same real lab as a Campus practice button.
          // It never authorises a trade, a wallet signature or an external action.
          void Promise.all([import('./playgroundHome.ts'),import('./practiceLab.ts')]).then(([home,lab])=>{
            const target=linkedPractice==='careerReality'?{space:'careerReality'}:home.spaceForCourse(linkedPractice)
            void lab.runLab('risk',true,linkedPractice==='careerReality'?target:{...target,lesson:linkedPractice as SkillId})
          }).catch(()=>ui.toast('Playground could not open. Choose it from the city menu.'))
        } else if (!guidedCity && tryFirstLesson && !linkedLesson) {
          try { sessionStorage.removeItem('gd.tryFirstLesson') } catch { /* private mode */ }
          firstOpened = Math.hypot(pos.x, pos.z + 40.4) < 5
          if (__STUDIO_TITLE__) ui.open('learn', { course: 'internet', autoplayFirstLesson: true })
          else window.dispatchEvent(new CustomEvent('gd:course', { detail: nextMission() ?? 'internet' }))
        } else if (!guidedCity && linkedLesson && /^[a-zA-Z0-9]{2,30}$/.test(linkedLesson)) {
          // Demo, guide and shared lesson links wait for this one successful 3D reveal.
          // The usual course route still handles locks, progress and the decision checks.
          firstOpened = Math.hypot(pos.x, pos.z + 40.4) < 5
          window.dispatchEvent(new CustomEvent('gd:course', { detail: linkedLesson }))
        }
        // Only after the first frame of the actual world. Do not pause input or replace its camera.
        if (guidedCity) guide = startCityTour({
          touch: touchQuery.matches, x: pos.x, z: pos.z,
          openMap: () => ui.open('city'),
          openLesson: () => ui.open('learn', { course: 'internet' }),
          finish: () => {
            guide = undefined
            firstOpened = Math.hypot(pos.x, pos.z + 40.4) < 5
            const url = new URL(location.href)
            url.searchParams.delete('tour')
            history.replaceState(history.state, '', url)
          },
        })
        // Birthday and holiday greetings (each once a day), after the city has settled.
        window.setTimeout(() => void Promise.all([import('./calendar.ts'), import('./notify.ts')]).then(([c, n]) => c.celebrateToday((m) => ui.toast(m), (title, body, key) => n.notify(title, body, key))), tourSeen() ? 5000 : 60000)
      }
    } catch (error) {
      console.error('[grind] Render loop error.', error)
      if (!revealed) {
        failed = true
        onFail(error)
        return
      }
      // In game: never dim the screen for a glitch (e.g. a chunk from an older deploy). Keep running;
      // only after many consecutive failures stop and offer a quiet refresh toast.
      loopErrors++
      if (loopErrors < 90) return
      failed = true
      void import('./update.ts').then((m) => m.offerRefresh()).catch(() => undefined)
      return
    }
  }
  requestAnimationFrame(frame)
}
