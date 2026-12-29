Warning: truncated output (original token count: 79213)
Total output lines: 4924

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
import { nextMission } from './worlds.ts'
import { mountFeaturedLesson } from './featuredLesson.ts'
import { step as journeyStep } from './journey.ts'
import { createDriveUi, nearestRoad, planRoute } from './drive.ts'
import { talkGestures, sayLine } from './gestures.ts'
import { createGarden } from './cityGrowth.ts'
import { RANKS, RANK_START, SKILL_ORDER, todayTasks } from './logic.ts'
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
import { setMixerViewer, posedHuman, releaseHuman, type HumanModel, type Look, type Extras } from './humans.ts'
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
import { setLivePortraitMaker, ZAHRA_CAST } from './livePortraits.ts'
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
  // Zahra, the Campus mentor, stands beside the marker: walking up to her starts the first lesson in the street.
  const ada = posedHuman(ZAHRA_CAST.m, { pose: 'stand', height: ZAHRA_CAST.h, extras: ZAHRA_CAST.extras })
  ada.position.set(1.9, 0, -40.9)
  const ZAHRA_REST = -0.35
  ada.rotation.y = ZAHRA_REST
  {
    const tag = nameLabel('Zahra', 'NPC, Campus mentor')
    tag.position.y = 2.25
    ada.add(tag)
  }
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
  if (roomParam) Object.assign(window, { __roomObstacles: () => ({ obs: homes?.inside ? homes.obstacles() : interiors.obstacles(), r: PLAYER_R, at: { ...pos }, area: homes?.inside ?? interiors.in…44213 tokens truncated…ite(renderer, scene, 1024); return satelliteUrl() }, __obs: () => world.obstacles, __area: (id: string) => { void enterHome(id as Parameters<typeof enterHome>[0], true) }, __spots: (q: string) => streetSpots.filter((s) => s.id.includes(q)).map((s) => ({ id: s.id, x: +s.x.toFixed(1), z: +s.z.toFixed(1) })), __campos: () => [camera.position.x, camera.position.y, camera.position.z, camDist, camDistGoal], __crowdObs: () => crowdObstacles, __mk: () => { const r = avatar.object; const hd = r.getObjectByName("Head"); return { has: typeof r.userData.setMakeup, kids: hd ? hd.children.map((c) => c.type + ":" + c.children.length) : null, female: r.userData.person?.getObjectByName("Female") ? 1 : 0 } }, __shot: (a: number[], t: number[]) => {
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
    ambient.tick(elapsed, focus, nightLevel)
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
      const turnBy = Math.atan2(Math.sin(want - ada.rotation.y), Math.cos(want - ada.rotation.y))
      if (Math.abs(turnBy) > 0.002) ada.rotation.y += turnBy * Math.min(1, dt * (talkingTo ? 5 : 1.5))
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
    // An action button nobody used fades after a few seconds of standing still; it is back the moment the
    // player moves or reaches something else.
    if (activeSpot) {
      if (activeSpot !== pillSpot || Math.hypot(pos.x - pillX, pos.z - pillZ) > 0.3) { pillSpot = activeSpot; pillX = pos.x; pillZ = pos.z; pillAge = 0; act.classList.remove('faded') }
      else if ((pillAge += dt) > 7) act.classList.add('faded')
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
      if (!arrivalBudget) post.frame(dt, elapsed)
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
