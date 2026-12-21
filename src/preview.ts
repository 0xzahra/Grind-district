import { arrivalOverlay, STUDIO_ARRIVAL_MS, MOBILE_STUDIO_ARRIVAL_MS } from './studioArrival.ts'
import { studioTitleHorizon } from './studioStreets.ts'
import * as THREE from 'three'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { createWorld } from './world.ts'
import { createCrowd } from './npcs.ts'
import { createTraffic } from './traffic.ts'
import { createSkyline } from './skyline.ts'
import { createAmbient } from './ambient.ts'
import { createPhysicalSky } from './sky.ts'
import { createMetro } from './metro.ts'
import { applyEnvironment, keepFoliageOutOfAO } from './quality.ts'

// Title-screen preview: the REAL city (same world, townspeople, traffic, skyline, ambient life) at golden hour
// with a physical sky, flown like a drone: a continuous loop over the plaza, out over Grind Park (the Ferris
// wheel, the coaster, the zoo and the golf course), high above the skyline, down over the bay and low along the
// beach, past the harbour and the marina and back. Desktop: soft shadows, AO, bloom. Phones: lighter, lower
// resolution. Disposed when the player enters.
export function startPreview(canvas: HTMLCanvasElement, studioTitle = false): () => void {
  // Decorative background only — never steal Sign up / Sign in taps.
  canvas.style.pointerEvents = 'none'
  const coarse = matchMedia('(pointer: coarse)').matches || innerWidth < 820
  let renderer: THREE.WebGLRenderer
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: !coarse, powerPreference: coarse ? 'low-power' : 'high-performance' })
    renderer.debug.checkShaderErrors = import.meta.env.DEV // no compile stalls on the title screen
  } catch {
    canvas.hidden = true
    document.getElementById('menu')?.classList.add('menu-fallback')
    return () => {}
  }
  // If the phone drops the GPU context, fall back to the title card's still backdrop (never the city behind it).
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); canvas.style.opacity = '0'; document.getElementById('menu')?.classList.add('menu-fallback') })
  canvas.addEventListener('webglcontextrestored', () => { canvas.style.opacity = ''; document.getElementById('menu')?.classList.remove('menu-fallback') })
  // Phones drew the title preview at 0.8x, which looked soft next to the crisp title card.
  renderer.setPixelRatio(studioTitle ? Math.min(coarse ? 1 : 1.2, devicePixelRatio) : coarse ? Math.min(1.15, devicePixelRatio) : Math.min(1.5, devicePixelRatio))
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 0.78
  renderer.outputColorSpace = THREE.SRGBColorSpace
  // Phones: no shadow maps (some mobile GPUs return an all-shadow depth map = black ground).
  renderer.shadowMap.enabled = !coarse
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(46, 1, 0.5, 700)
  const blank = new THREE.Texture()
  const world = createWorld({
    scene,
    anisotropy: Math.min(16, renderer.capabilities.getMaxAnisotropy()),
    mark: blank,
    aspect: 0.86,
    reduceMotion: false,
    rankLabel: 'Shrimp',
    getSeries: () => ({ unit: [], meme: [] }),
  })
  applyEnvironment(renderer, scene)
  const grade = coarse ? 'low' : 'high'
  const crowd = createCrowd(scene)
  const traffic = createTraffic(scene, world.lanes, grade)
  const skyline = createSkyline(scene, grade)
  if (studioTitle) studioTitleHorizon(scene)
  const ambient = createAmbient(scene, world.obstacles, coarse)
  const sky = createPhysicalSky(scene, studioTitle)
  // The Grind Metro runs round the city (and out to the park and the airport) in the preview too.
  const metro = studioTitle ? null : createMetro(scene, { onArrive: () => {} })
  // Clean cinematic shot: no name plates, label cards or floating markers (the game keeps them).
  const hideLabels = () => scene.traverse((o) => {
    if ((o as THREE.Sprite).isSprite && o.scale.x < 50) o.visible = false
    if (o.name === 'home-marker') o.visible = false
  })
  hideLabels()
  let relabel = 0
  const PHASE = studioTitle ? 0.725 : 0.69 // golden hour
  world.setDaylight(PHASE)
  sky.setPhase(PHASE)
  world.sun.castShadow = !coarse
  if (studioTitle) {
    world.sun.color.setHex(0xffcf91)
    world.sun.intensity *= 1.12
  }
  // Phones: same light as desktop. Firm shadow bias (no acne darkening), and a little more fill so
  // backlit figures never read as silhouettes on small, dim screens.
  world.sun.shadow.bias = -0.0004
  world.sun.shadow.normalBias = 0.04
  if (coarse) {
    renderer.toneMappingExposure = studioTitle ? .91 : .98
    scene.environmentIntensity = 0.55
    scene.add(new THREE.HemisphereLight(0xdfe6ee, 0x6b5a48, 0.45), new THREE.AmbientLight(0xfff4e6, 0.35))
  }
  world.sun.shadow.mapSize.setScalar(coarse || studioTitle ? 1024 : 2048)
  const cam = world.sun.shadow.camera
  cam.left = cam.bottom = -40
  cam.right = cam.top = 40
  cam.far = 120
  cam.updateProjectionMatrix()
  if (scene.fog instanceof THREE.FogExp2) {
    scene.fog.density = studioTitle ? 0.00435 : 0.0034
    if (studioTitle) scene.fog.color.lerp(new THREE.Color(0xf1c796), 0.45)
  }

  const composer = studioTitle ? null : new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { type: coarse ? THREE.UnsignedByteType : THREE.HalfFloatType, samples: coarse ? 0 : 4 }))
  composer?.addPass(new RenderPass(scene, camera))
  if (!coarse && composer) {
    try {
      const ao = new GTAOPass(scene, camera, 1, 1)
      ao.blendIntensity = 0.8
      keepFoliageOutOfAO(ao, scene) // no pale squares round the leaves or a disc in each crown
      composer.addPass(ao)
    } catch { /* AO optional */ }
  }
  // Bloom barely on: Zahra MacBook showed blown-out white panels behind buildings.
  if (!coarse) composer?.addPass(new UnrealBloomPass(new THREE.Vector2(256, 256), 0.018, 0.55, 0.985))
  composer?.addPass(new OutputPass())

  const resize = () => {
    const w = canvas.clientWidth || 1
    const h = canvas.clientHeight || 1
    renderer.setSize(w, h, false)
    composer?.setSize(w, h)
    camera.aspect = w / h
    camera.fov = studioTitle ? (camera.aspect < .8 ? 53 : 43) : (camera.aspect < 0.8 ? 58 : 46) // phone portrait: pull back so more of the district fits
    camera.updateProjectionMatrix()
  }
  resize()
  addEventListener('resize', resize)
  const focus = new THREE.Vector3()
  const look = new THREE.Vector3()
  // The drone's flight: camera points (P) and what it looks at (L), with the seconds each leg takes (D).
  const K: Array<[[number, number, number], [number, number, number], number]> = [
    [[26, 18, 22], [0, 3, 0], 6], [[-6, 16, 32], [0, 3, 0], 6], [[-30, 20, 8], [0, 4, -6], 8], // round the plaza
    [[-58, 32, 48], [-110, 6, 120], 9], [[-104, 28, 100], [-150, 10, 150], 7], // out to Grind Park
    [[-148, 22, 116], [-190, 4, 142], 7], [[-196, 16, 118], [-210, 3, 140], 7], // the coaster, the zoo
    [[-232, 26, 160], [-160, 8, 165], 9], [[-180, 58, 205], [-50, 12, 40], 10], // golf, then up, back at the skyline
    [[-40, 64, 30], [-20, 4, -70], 9], [[-40, 16, -112], [-10, 4, -60], 7], // high over the city, down to the bay
    [[10, 9, -106], [20, 5, -55], 7], [[44, 13, -98], [36, 4, -45], 7], // low along the beach to the harbour
    [[78, 34, -50], [20, 6, -10], 7], [[52, 24, 14], [0, 3, 0], 6], // over the marina and home to the plaza
  ]
  const camPath = new THREE.CatmullRomCurve3(K.map(([p]) => new THREE.Vector3(...p)), true, 'centripetal')
  const lookPath = new THREE.CatmullRomCurve3(K.map(([, l]) => new THREE.Vector3(...l)), true, 'centripetal')
  const legEnd: number[] = []; K.reduce((sum, [, , d]) => { legEnd.push(sum + d); return sum + d }, 0)
  const LOOP = legEnd[legEnd.length - 1]!
  /** Curve position (0..1) at flight time `ft`: each leg takes its own seconds, so the drone slows over the sights. */
  const along = (ft: number) => { const f = ft % LOOP; let i = 0; while (f > legEnd[i]!) i++; const t0 = i ? legEnd[i - 1]! : 0; return (i + (f - t0) / (legEnd[i]! - t0)) / K.length }
  const ahead = new THREE.Vector3(), prevAhead = new THREE.Vector3()
  let roll = 0
  // Grind Park and its zoo are built into this scene a few seconds in (homes.ts, the same code the game uses),
  // so the drone flies over the real rides and animals. Skipped if this device is already struggling.
  let park: { tick: (dt: number, x: number, z: number) => unknown } | null = null
  let disposed = false
  window.setTimeout(() => {
    // Computers only: on a phone the extra park can use up the GPU's memory and the preview drops out.
    if (disposed || studioTitle || coarse || cost > 26) return
    void import('./homes.ts').then(({ createHomes }) => {
      if (disposed) return
      const h = createHomes(scene, { toast: () => {}, openPanel: () => {}, leave: () => {}, train: () => {}, fade: () => {} })
      document.getElementById('home-hud')?.remove()
      h.enter('park', true)
      park = h
      hideLabels()
    }).catch(() => { /* the city alone still makes a fine preview */ })
  }, 4500)
  let raf = 0
  let last = performance.now()
  let t = 0
  // The preview must never make the title card slow to answer. It measures what a frame costs the main thread
  // and lowers its own frame rate on slow phones (30, 20, 15 or 10 fps), pauses for a moment whenever the
  // player touches or types (so Sign in and Continue answer at once), and stops while a sign-in dialog covers it.
  let frameGap = coarse || studioTitle ? 33 : 16
  let cost = 0
  let hush = 0
  const press = () => { hush = performance.now() + 700 }
  addEventListener('pointerdown', press, { capture: true, passive: true })
  addEventListener('keydown', press, { capture: true })
  // Compile every shader before the first frame, without blocking: drawing first made the browser wait for each
  // shader to finish (seconds on a slow phone, with the title card frozen). Until then the card shows its sky.
  let ready = false
  let told = false
  // A shallow golden-hour orbit of Campus, framed from the actual boulevard.
  const frameStudio = (seconds: number) => {
    const angle = -.24 - .10 * Math.cos(seconds * .085)
    camera.position.set(Math.sin(angle) * 54, 19.5, -46 + Math.cos(angle) * 54)
    look.set(-4.9, 12.4, -49)
    camera.lookAt(look)
  }
  let film: { began: number; overlay: ReturnType<typeof arrivalOverlay> } | undefined
  const filmPath = new THREE.CubicBezierCurve3(
    new THREE.Vector3(-2.2, 13.5, -8), new THREE.Vector3(-1.25, 11, -15),
    new THREE.Vector3(-.3, 5.6, -22), new THREE.Vector3(0, 3.4, -30),
  )
  const filmAim = new THREE.Vector3(0, 7.3, -47)
  const finishFilm = (restoreFocus = true) => {
    if (!film) return
    const overlay = film.overlay
    film = undefined
    document.body.classList.remove('studio-title-flying')
    overlay.finish()
    if (restoreFocus) document.querySelector<HTMLElement>('#entry .en-more > summary')?.focus({ preventScroll: true })
  }
  const playFilm = (event: Event) => {
    const menu = document.getElementById('menu')
    if (disposed || film || !told || menu?.classList.contains('menu-fallback') ||
        !menu?.classList.contains('preview-live') || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    event.preventDefault()
    document.body.classList.add('studio-title-flying')
    film = { began: performance.now(), overlay: arrivalOverlay(() => finishFilm()) }
  }
  const stopOnContextLoss = () => finishFilm(false)
  if (studioTitle) {
    frameStudio(0)
    addEventListener('gd-watch-city-intro', playFilm)
    canvas.addEventListener('webglcontextlost', stopOnContextLoss)
  }
  void Promise.race([renderer.compileAsync(scene, camera).catch(() => undefined), new Promise((r) => window.setTimeout(r, 6000))]).then(() => { ready = true })
  const loop = (now: number) => {
    raf = requestAnimationFrame(loop)
    if (!ready || document.hidden || (!film && now < hush) || now - last < (film && coarse ? 29 : frameGap)) return
    if (document.getElementById('login-dlg')) { last = now; return }
    const began = performance.now()
    const replaying = !!film
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    t += dt
    // The drone: along the flight path, with a little hover drift and a bank into the turns.
    if (film) {
      const progress = Math.min(1, (now - film.began) / (coarse ? MOBILE_STUDIO_ARRIVAL_MS : STUDIO_ARRIVAL_MS))
      const ease = 1 - (1 - progress) ** 2
      filmPath.getPoint(ease, camera.position)
      look.copy(filmAim)
      look.y += 2.4 * (1 - ease)
      camera.lookAt(look)
      film.overlay.update(progress)
      if (progress === 1) finishFilm()
    } else if (studioTitle) frameStudio(t)
    else {
      const u = along(t)
      camPath.getPoint(u, camera.position)
      lookPath.getPoint(u, look)
      camera.position.y += Math.sin(t * 0.9) * 0.25
      camera.position.x += Math.sin(t * 0.53) * 0.3
      camera.lookAt(look)
      camPath.getPoint((u + 0.004) % 1, ahead).sub(camera.position)
      const turn = prevAhead.lengthSq() ? Math.atan2(prevAhead.x * ahead.z - prevAhead.z * ahead.x, prevAhead.x * ahead.x + prevAhead.z * ahead.z) : 0
      prevAhead.copy(ahead)
      roll += (THREE.MathUtils.clamp(-turn * 6, -0.12, 0.12) - roll) * Math.min(1, dt * 1.5)
      camera.rotateZ(roll)
    }
    // On phones, give the short replay's render loop priority over ambient simulation.
    if (!coarse || !replaying) {
      park?.tick(dt, camera.position.x, camera.position.z)
      metro?.tick(dt)
      focus.set(look.x, 0, look.z)
      world.tick(t, focus)
      const people = crowd.tick(dt)
      traffic.tick(dt, t, focus, people)
      skyline.tick(t, 0.15)
      ambient.tick(t, focus, 0.1)
      relabel += dt
      if (relabel > 2) { relabel = 0; hideLabels() }
    }
    if (composer) composer.render(dt)
    else renderer.render(scene, camera)
    // boot.ts holds back the city warm-up until the title has drawn once (slow phone lines).
    if (!told) { told = true; window.dispatchEvent(new Event('gd-preview-ready')) }
    cost = cost ? cost * 0.85 + (performance.now() - began) * 0.15 : performance.now() - began
    frameGap = coarse ? (cost > 30 ? 100 : cost > 18 ? 66 : cost > 10 ? 50 : 33) : (studioTitle || cost > 20 ? 33 : 16)
  }
  raf = requestAnimationFrame(loop)
  if (import.meta.env.DEV) Object.assign(window, { __previewT: (v: number) => { t = v } })
  return () => {
    disposed = true
    finishFilm(false)
    removeEventListener('gd-watch-city-intro', playFilm)
    canvas.removeEventListener('webglcontextlost', stopOnContextLoss)
    cancelAnimationFrame(raf)
    removeEventListener('pointerdown', press, { capture: true })
    removeEventListener('keydown', press, { capture: true })
    removeEventListener('resize', resize)
    try { composer?.dispose() } catch { /* */ }
    try { renderer.dispose() } catch { /* */ }
    // Never forceContextLoss — poisons the next WebGL context on Mac Safari/Chrome.
    try { canvas.remove() } catch { /* */ }
  }
}
