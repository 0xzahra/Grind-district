import { discoverLessonSource } from './discoverLessonSource.ts'
import './editorialIngame.css'
import { mentorIcon } from './mentorAppearance.ts'
// Opening-card entry: keep Three / city code out of the first paint. The playable city
// chunk (`main.ts`) loads only after Sign in / Continue → Enter.
import './style.css'
import './raceControls.css'
// Panel theme (Settings > Theme): applied before anything paints, so there is no flash of the other theme.
try { if (localStorage.getItem('gd.ui') === 'light') document.documentElement.dataset.ui = 'light' } catch { /* private mode: dark */ }
import './glass.css'
import './cityUI.css'
import './studioProximity.css'
// The game's typeface: the system face on Apple devices (San Francisco), and Inter, the open typeface drawn to
// the same model, everywhere else. Bundled, so Android and Windows see the same clean letters.
import '@fontsource-variable/inter/index.css'
// The brand face for titles, keys and labels (owner, 3 Dec: rich, bold, appealing): Outfit, bold weights only.
import '@fontsource/outfit/latin-700.css'
import '@fontsource/outfit/latin-800.css'
import { chooseAge } from './playControls.ts'
import { mountMenu, hasAccountSession } from './menu.ts'
import { mountEntry } from './entry.ts'
import { loadSave, currentRecapPlayer, slotKey } from './state.ts'
import { CITY_RESUME_KEY, shouldResumeCity } from './cityResume.ts'
import { initStudioGuestWardrobe } from './wardrobe.ts'
import { SAVE_KEY } from './logic.ts'
import { beginRecap } from './dayRecap.ts'
import { watchStarterReceipt } from './starterReceipt.ts'
import { startTracking } from './track.ts'
import { startJourney, step } from './journey.ts'
import { watchUpdates } from './update.ts'
import { resumeMusicOnFirstTap } from './music.ts'
import { languagePicker, startI18n } from './i18n.ts'
import { startStudioSlideshow } from './studioSlideshow.ts'
import { startPwa } from './pwa.ts'

if (__STUDIO_TITLE__) document.documentElement.classList.add('studio-mentor-art')
startPwa()
watchUpdates()
startI18n()
// The theme starts with the first tap on the title screen and carries on into the city.
resumeMusicOnFirstTap()

// The title preview comes first. On a slow phone line everything below (the city code, the people, the
// ground textures, about 1.5 MB) used to download at the same moment as the preview's own code, so the 3D
// title took ~15 s on slow 4G. Now the warm-up waits until the preview has drawn its first frame (or was
// skipped or failed), with a cap so the city is still fetched early if the preview never answers.
const studyMode = new URLSearchParams(location.search).get('study') === '1'
let settlePreview: () => void = () => {}
// Not signed in yet: the sign-in code (and Privy's) comes first, so tapping Sign up / Sign in answers in a few
// seconds on a slow line instead of queueing behind the city (it took ~12 s on slow 4G). The city and the people
// are fetched after it (or after 10 s at most). Signed-in players are unchanged.
const authReady: Promise<unknown> = hasAccountSession()
  ? Promise.resolve()
  : Promise.race([
    Promise.all([import('./login.ts'), import('@privy-io/js-sdk-core')]).catch(() => undefined),
    new Promise((done) => window.setTimeout(done, 10000)),
  ])
const previewSettled = Promise.all([new Promise<void>((done) => { settlePreview = done }), authReady]).then(() => undefined)
window.addEventListener('gd-preview-ready', () => settlePreview(), { once: true })
// The title shows a still of the preview at once (#menu-poster); the live 3D fades in over it when it has drawn.
window.addEventListener('gd-preview-ready', () => document.getElementById('menu')?.classList.add('preview-live'))
window.setTimeout(() => settlePreview(), 12000)

// Warm the cache from the title screen: the people of the city are fetched quietly while the player reads
// the opening card, so nobody is missing when the city opens. Plain fetch hints, no 3D code in this first
// chunk. The folder name is the one in humans.ts (FIGURES). The two motion clips are fetched by prefetchCity.
void previewSettled.then(() => window.setTimeout(() => {
  const connection=(navigator as Navigator & {connection?:{saveData?:boolean;effectiveType?:string;downlink?:number}}).connection
  // On handheld devices the 4G label can conceal a very slow link. Do not
  // queue nine model downloads ahead of the city module the player needs.
  if (studyMode || opening || connection?.saveData || (__STUDIO_TITLE__ && (matchMedia('(pointer: coarse)').matches || innerWidth<820 || (connection?.downlink??10)<1.5 || /(?:^|-)2g$|^3g$/.test(connection?.effectiveType??'')))) return
  for (const f of ['man1', 'man2', 'man3', 'man4', 'woman1', 'woman2', 'woman3', 'woman4', 'abaya']) {
    const link = document.createElement('link')
    link.rel = 'prefetch'
    link.href = `/models/figures/r2/${f}.glb`
    document.head.append(link)
  }
}, 1500))

function must<T extends Element>(selector: string): T {
  const node = document.querySelector<T>(selector)
  if (!node) throw new Error(`Missing ${selector}`)
  return node
}

const menu = must<HTMLElement>('#menu')
mountEntry({ enter: () => { void begin() }, signedIn: hasAccountSession })
document.getElementById('entry')?.prepend(languagePicker('lang-pick lang-title'))
const play = must<HTMLButtonElement>('#play')
const menuNote = must<HTMLParagraphElement>('#menu-note')
const launchStatus = document.getElementById('entry-launch-status')
let opening = false
let retriedLaunch = false
let stopPreview: () => void = () => {}
// A page reload while playing is not a new first-time visit. Consume this
// tab's last successful reveal marker, then set it again only on a real reveal.
const cityNavigationType=(performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming|undefined)?.type??''
let resumeCityMarker:string|null=null
try {
  resumeCityMarker=sessionStorage.getItem(CITY_RESUME_KEY)
  sessionStorage.removeItem(CITY_RESUME_KEY)
} catch { /* storage is optional */ }


function revealCity() {
  try { sessionStorage.setItem(CITY_RESUME_KEY,slotKey()) } catch { /* private mode */ }
  // A successful city reveal removes only the temporary cache-busting query.
  try { const current=new URL(location.href); if(current.searchParams.has('gdRetry')){current.searchParams.delete('gdRetry');history.replaceState(history.state,'',current)} } catch { /* history optional */ }
  beginRecap(currentRecapPlayer)
  step('enter_city')
  menu.hidden = true
  if (launchStatus) launchStatus.textContent = ''
  menu.classList.remove('studio-loading','city-entry-recovery')
  document.documentElement.classList.remove('title-on')
  const boot = document.querySelector('#boot')
  if (boot) {
    boot.classList.add('hidden')
    boot.setAttribute('aria-hidden', 'true')
  }
}

async function begin() {
  if (opening) return
  if (!await chooseAge() || opening) return
  opening = true
  performance.mark('gd:enter')
  const first = document.querySelector<HTMLButtonElement>('#try-lesson')
  let tryingLesson = false
  try { tryingLesson = __STUDIO_TITLE__ && sessionStorage.getItem('gd.tryFirstLesson') === '1' } catch { /* private mode */ }
  const launch = tryingLesson && first ? first : play
  play.disabled = true
  if (__STUDIO_TITLE__ && first) first.disabled = true
  const busyLabel = tryingLesson ? 'Opening your lesson…' : __STUDIO_TITLE__ ? 'Opening the district…' : 'Opening the district'
  launch.textContent = busyLabel
  if (__STUDIO_TITLE__) launch.setAttribute('aria-busy', 'true')
  // The button carries the visible message. Announce it separately without crowding the title.
  if (launchStatus) launchStatus.textContent = busyLabel
  menuNote.textContent = ''
  const restoreLaunch = (label: string) => {
    if (launchStatus) launchStatus.textContent = ''
    play.disabled = false
    if (first) first.disabled = false
    launch.removeAttribute('aria-busy')
    launch.textContent = label
    if (launch !== play) play.textContent = hasAccountSession() ? 'Continue' : 'Enter the City'
  }
  const freshReload = () => {
    // A newly deployed build can leave a cached old entry pointing at missing chunks.
    // Bypass stale navigation and the service-worker app-shell route without clearing saves or sign-in.
    try { sessionStorage.setItem('gd.autoEnter','1') } catch { /* private mode: reopen manually */ }
    const next=new URL(location.href);next.searchParams.set('gdRetry',Date.now().toString(36))
    location.replace(next.href)
  }
  const retryLaunch = (label: string) => {
    const previouslyArmed=play.dataset.launchRecovery==='true'
    restoreLaunch(label)
    play.dataset.launchRecovery='true'
    play.setAttribute('data-no-i18n','')
    play.textContent=label
    if(launch!==play)launch.textContent='Try First Lesson'
    if(!previouslyArmed)play.addEventListener('click', (event) => { event.stopImmediatePropagation(); freshReload() }, { capture: true, once: true })
  }
  // The title renderer is about to release its context. Reveal its already-loaded
  // still before disposing the canvas so the handoff never flashes an empty sky.
  if (__STUDIO_TITLE__) {
    menu.classList.add('studio-loading')
    menu.classList.remove('preview-live')
  }
  try { stopPreview() } catch { /* */ }
  stopPreview = () => {}
  // Studio guest lesson is independent of the city's WebGL startup. Keep the
  // age choice and signed-in/junior paths, and reuse the same guest save.
  if (tryingLesson && !hasAccountSession()) {
    try {
      if (sessionStorage.getItem('gd.guest.path') === 'city') {
        const query = new URLSearchParams({ lesson: 'internet', starter: '1' })
        const source = discoverLessonSource(location.search)
        if (source) query.set('src', source)
        location.assign('/watch.html?' + query.toString())
        return
      }
    } catch { /* private browsing keeps the existing city route */ }
  }
  // Two frames so Mac Safari frees the title-preview GL context before the city canvas asks for one.
  if (!__STUDIO_TITLE__) await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())))
  performance.mark('gd:frames')

  let shown = false
  let tryingFlat = false
  let recovering = false
  let watchdog = 0
  const reveal = () => { if(recovering)return; shown = true; window.clearTimeout(watchdog); revealCity() }

  const freshView = () => {
    const cur = document.querySelector<HTMLCanvasElement>('#view')
    const next = document.createElement('canvas')
    next.id = 'view'
    next.setAttribute('aria-label', 'Grind District')
    if (cur?.parentElement) cur.replaceWith(next)
    else document.getElementById('game')?.prepend(next)
    return next
  }

  const openFlat = async () => {
    freshView()
    const { startFlat } = await import('./flat.ts')
    await startFlat(revealCity)
    shown = true
    window.clearTimeout(watchdog)
  }

  const recoverLaunch = (why: unknown) => {
    if (shown || recovering) return
    recovering = true
    window.clearTimeout(watchdog)
    console.error('[grind] City entry recovery.',why)
    // Refresh once into the newest exact deployment rather than launching another
    // renderer while a slow network import or first frame is still in flight.
    if(!retriedLaunch && navigator.onLine && play.dataset.launchRecovery!=='true'){
      menuNote.textContent='Opening again…'
      freshReload()
      return
    }
    opening=false
    menu.hidden=false
    menu.classList.remove('studio-loading')
    menu.classList.add('menu-fallback','city-entry-recovery')
    showRecoveryNote(navigator.onLine?'The city could not open. Tap Try again or ':'Connection lost. Reconnect, tap Try again or ')
    retryLaunch('Try again')
  }

  function showRecoveryNote(message:string){
    const link=document.createElement('a');link.href='/watch.html?lesson=internet';link.textContent='watch the first lesson.'
    menuNote.replaceChildren(document.createTextNode(message),link)
  }
  // A pending import or first frame is not a failed import. Keep the same
  // renderer/download alive on a slow connection and let it reveal the city
  // when ready. A manual retry still reloads exactly once with the newest shell.
  const showSlowLaunch=()=>{
    if(shown||recovering||tryingFlat)return
    menu.hidden=false
    menu.classList.remove('studio-loading')
    menu.classList.add('menu-fallback','city-entry-recovery')
    showRecoveryNote(navigator.onLine?'City still loading. Wait, retry or ':'Connection lost or slow. Reconnect or ')
    retryLaunch('Try again')
  }

  const flatFallback = async (why: unknown) => {
    if (shown || tryingFlat || recovering) return
    tryingFlat = true
    window.clearTimeout(watchdog)
    if (new URLSearchParams(location.search).get('tour') === 'zahra') {
      // A guided 3D request must not silently hand off to the accessibility map.
      menu.hidden = false
      menu.classList.remove('studio-loading')
      retryLaunch('Retry 3D')
      menuNote.textContent = 'The 3D city could not open. Check your connection and WebGL 2 support.'
      const alternative = document.querySelector<HTMLAnchorElement>('#entry .en-demo')
      if (alternative) {
        alternative.href = '/?lesson=internet&src=demo&guided=1'
        alternative.textContent = 'Try a lesson instead'
      }
      return
    }
    console.error('[grind] 3D city failed to open; trying overhead map.', why)
    try {
      await openFlat()
      return
    } catch (error) {
      console.error('[grind] Overhead map failed.', error)
    }
    recoverLaunch(why)
  }

  if(studyMode && new URLSearchParams(location.search).get('tour') !== 'zahra') {
    try { await openFlat(); return } catch(error) { await flatFallback(error); return }
  }
  const connection=(navigator as Navigator & {connection?:{saveData?:boolean;effectiveType?:string;downlink?:number}}).connection
  const mobile=window.matchMedia('(pointer: coarse)').matches
  const constrained=connection?.saveData||/2g|3g/.test(connection?.effectiveType??'')||(connection?.downlink??10)<1.5
  // Slow mobile networks must finish downloading the city chunks before starting
  // the separate first-frame watchdog. Never start the map in parallel with pending imports.
  watchdog=window.setTimeout(showSlowLaunch,constrained||mobile?120000:90000)
  try {
    freshView()
    const [{ prepareAssets }, city] = await Promise.all([
      import('./assets.ts'),
      import('./main.ts'),
    ])
    if(recovering)return
    window.clearTimeout(watchdog)
    performance.mark('gd:imports')
    prepareAssets()
    performance.mark('gd:assets')
    watchdog=window.setTimeout(showSlowLaunch,mobile?90000:60000)
    await city.startCity(reveal, (error) => { void flatFallback(error) })
    // startCity schedules the first animation frame: clear the watchdog only when reveal occurs.
  } catch (error) {
    // A failed dynamic import often means a stale build or interrupted download.
    // Reopen the fresh entry first; a genuine WebGL/renderer failure still has its existing fallback.
    if(performance.getEntriesByName('gd:imports').length===0)recoverLaunch(error)
    else await flatFallback(error)
  }
}

// Signs in the 3D city are drawn with the typeface: have it ready (briefly) before the preview paints them.
const typeface = Promise.race([
  Promise.all(['500', '600', '800'].map((w) => document.fonts.load(`${w} 24px "Inter Variable"`))).catch(() => undefined),
  new Promise((done) => window.setTimeout(done, 1500)),
])
let loadingTitlePreview = false
const bootTitlePreview = () => {
  if (studyMode || loadingTitlePreview) return
  loadingTitlePreview = true
  void Promise.all([import('./preview.ts'), typeface]).then(([m]) => {
    const menuEl = document.getElementById('menu')
    if (!menuEl || opening || document.hidden) return
    const c = menuEl.querySelector<HTMLCanvasElement>('#menu-preview')
    try { stopPreview() } catch { /* first run */ }
    // Recreate canvas if a prior dispose removed it.
    let canvas = c
    if (!canvas || !canvas.isConnected) {
      canvas = document.createElement('canvas')
      canvas.id = 'menu-preview'
      canvas.setAttribute('aria-hidden', 'true')
      document.getElementById('menu')?.prepend(canvas)
    }
    canvas.hidden = false
    document.getElementById('menu')?.classList.remove('preview-live')
    stopPreview = m.startPreview(canvas, __STUDIO_TITLE__)
    // preview.ts hides the canvas + sets menu-fallback when WebGL fails; keep that sky.
    if (!canvas.hidden) document.getElementById('menu')?.classList.remove('menu-fallback')
    else { document.getElementById('menu')?.classList.add('menu-fallback'); settlePreview() }
  }).catch(() => {
    document.getElementById('menu')?.classList.add('menu-fallback')
    settlePreview()
  }).finally(() => { loadingTitlePreview = false })
}

// Title Three preview for everyone (signed in or not). Canvas is pointer-events:none so Sign up / Sign in stay tappable.
// Phones: start after a short idle so the opening card paints first. Fallback sky only if WebGL fails.
const schedulePreview = () => {
  if (studyMode) { document.getElementById('menu')?.classList.add('menu-fallback'); settlePreview(); return }
  if (opening) return
  // The weakest phones (2 GB of memory or less, or data saver on) keep the still sky behind the title card: the
  // 3D preview would make Sign in and Continue slow to answer, and the city itself matters more.
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } }
  if ((nav.deviceMemory ?? 8) <= 2 || nav.connection?.saveData || (__STUDIO_TITLE__ && matchMedia('(prefers-reduced-motion: reduce)').matches)) { document.getElementById('menu')?.classList.add('menu-fallback'); settlePreview(); return }
  const titleCoarse = matchMedia('(pointer: coarse)').matches || innerWidth < 820
  if (titleCoarse) {
    const ric = (window as unknown as { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number }).requestIdleCallback
    if (ric) ric(() => { if (!opening) bootTitlePreview() }, { timeout: 1800 })
    else window.setTimeout(() => { if (!opening) bootTitlePreview() }, 700)
  } else {
    bootTitlePreview()
  }
}
// The title is a still now: a sharp, retina-resolution picture of the whole district (#menu-poster), rendered from
// the real city. The moving 3D fly-over lagged on phones, so it is off; the city still loads quietly behind the card.
const TITLE_3D = false // No live WebGL title on Studio; the real city starts only on Enter.
if (__STUDIO_TITLE__) {
  const poster = document.getElementById('menu-poster')
  if (poster) stopPreview = startStudioSlideshow(poster)
}
if (TITLE_3D) schedulePreview()
else settlePreview() // the static opening never blocks the city warmup
// Phones: signing up with 𝕏 (or Google, or a wallet) opens another window over this tab. Let go of the 3D preview
// while the tab is out of sight so the phone has the memory for that window (Chrome on Android crashed with both
// open), and bring it back when the player returns to the title card.
if (matchMedia('(pointer: coarse)').matches) {
  let dropped = false
  document.addEventListener('visibilitychange', () => {
    if (opening || !TITLE_3D) return
    if (document.hidden) {
      try { stopPreview() } catch { /* none running */ }
      stopPreview = () => {}
      dropped = true
      document.getElementById('menu')?.classList.add('menu-fallback')
    } else if (dropped) {
      dropped = false
      window.setTimeout(() => { if (!opening && !document.hidden) bootTitlePreview() }, 900)
    }
  })
}
// Fetch the city while the title card is up: its code, the walking animations and the ground textures, so
// tapping Continue opens the district without waiting on a download. Low priority, after the card has painted.
const prefetchCity = () => {
  const network = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string; downlink?:number } }).connection
  if (opening || network?.saveData || /(^|-)2g$/.test(network?.effectiveType ?? '') || (__STUDIO_TITLE__ && (network?.effectiveType==='3g'||(network?.downlink??10)<1.5))) return
  // Handheld Studio visitors may only want the standalone first lesson.
  // Load the city on explicit entry instead of downloading it in the background.
  if (__STUDIO_TITLE__ && (matchMedia('(pointer: coarse)').matches || innerWidth < 820)) return
  void import('./main.ts').catch(() => undefined)
  void import('./assets.ts').catch(() => undefined)
  for (const u of ['/models/figures/r2/motion-m.glb', '/models/figures/r2/motion-f.glb', '/tex/nature/grass_t.webp', '/tex/nature/pavers_t.webp', '/tex/nature/wood_t.webp', '/tex/sky.hdr', '/tex/nature/asphalt.webp', '/tex/nature/grass.webp', '/tex/nature/leaves.webp', '/tex/nature/brick.webp']) {
    void fetch(u, { priority: 'low' } as RequestInit).catch(() => undefined)
  }
  // What the city asks for in its first seconds after Enter (seen in the network log): the theme music (2.9 MB, the sound
  // that arrived late), the robot guide, the outfit model, the people's skin masks and the street, metro, pitch and ride code. Fetched now, quietly, so Enter
  // does not wait on them. Computers on a normal connection only; phones and data saver keep to the list above.
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean; effectiveType?: string } }
  const roomy = !matchMedia('(pointer: coarse)').matches && (nav.deviceMemory ?? 8) >= 4 && !nav.connection?.saveData && !/(^|-)2g$/.test(nav.connection?.effectiveType ?? '')
  if (roomy) {
    const more = ['/assets/audio/market-velocity.mp3', mentorIcon, '/models/chars/RobotExpressive.glb', '/models/figures/r2/look_tux.glb', '/models/figures/r2/look_tux.mask.png']
    for (const f of ['man1', 'man2', 'man3', 'man4', 'woman1', 'woman2', 'woman3', 'woman4', 'abaya']) more.push(`/models/figures/r2/${f}.mask.png`)
    window.setTimeout(() => {
      if (opening) return
      for (const u of more) void fetch(u, { priority: 'low' } as RequestInit).catch(() => undefined)
      for (const m of [import('./metro.ts'), import('./venues.ts'), import('./pitch.ts'), import('./ride.ts')]) void m.catch(() => undefined)
    }, 1200)
  }
}
void previewSettled.then(() => {
  const ric = (window as unknown as { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number }).requestIdleCallback
  if (ric) ric(prefetchCity, { timeout: 2500 })
  else window.setTimeout(prefetchCity, 400)
})
window.addEventListener('gd-auth-changed', () => {
  // Never restart the title WebGL preview while entering the city — that race was burning the
  // only GL context on phones so Continue after avatar failed with "could not open on this device".
  if (opening || !TITLE_3D || document.getElementById('menu')?.classList.contains('preview-live')) return
  document.getElementById('menu')?.classList.remove('menu-fallback')
  schedulePreview()
})
// Login finish path: stop preview first, then open the city (avoids play.click racing a fresh preview).
window.addEventListener('gd-enter-city', () => {
  try { stopPreview() } catch { /* none */ }
  void begin()
})

watchStarterReceipt()
let newStudioGuest=false
try {
  newStudioGuest=__STUDIO_TITLE__&&!hasAccountSession()&&localStorage.getItem('gd.fresh')==='1'&&
    !localStorage.getItem(SAVE_KEY)&&!Object.keys(localStorage).some(k=>k.startsWith('gd.save.v1.'))
} catch { /* keep existing wardrobe */ }
const openingSave=loadSave(window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 900 ? 'low' : 'medium')
if(newStudioGuest&&(openingSave.body==='player'||openingSave.body==='zuri'))initStudioGuestWardrobe(openingSave.body)
try { localStorage.removeItem('gd.fresh') } catch { /* functional new-guest flag only */ }
startTracking()
startJourney()

mountMenu(() => { void begin() })
const entryUrl = new URL(location.href)
const lessonAccount = entryUrl.searchParams.get('lessonAccount')
if (entryUrl.searchParams.has('lesson') && (lessonAccount==='signin'||lessonAccount==='signup')) {
  entryUrl.searchParams.delete('lessonAccount')
  history.replaceState(history.state,'',entryUrl)
  void chooseAge().then(ok=>{if(ok)void import('./login.ts').then(m=>m.openLogin('',lessonAccount))})
}
window.dispatchEvent(new Event('gd:ready'))
// A shared Web3 Metas link (?metas=1 or ?practice=metas) opens the timeline and quiz straight away,
// on top of the title screen, so a first-time visitor never has to enter the city to find it.
{
  const metasParam = entryUrl.searchParams.get('metas')
  if (metasParam === '1' || entryUrl.searchParams.get('practice') === 'metas') {
    void import('./web3Metas.ts').then((m) => m.openWeb3Metas()).catch(() => undefined)
  }
}
// Explicit replay and guide links use the same path picker and renderer.
// "Play free" from either page still opens the lobby rather than forcing a tour.
const entrySource = entryUrl.searchParams.get('src')
const discoverSource = /^discover(?:-[a-z0-9._-]{1,15})?$/.test(entrySource ?? '')
const guidedStarter = entryUrl.searchParams.get('guided') === '1' && entryUrl.searchParams.get('lesson') === 'internet'
if (studyMode) { void begin() } else if (guidedStarter || ((entrySource === 'demo' || entrySource === 'guide' || discoverSource) && entryUrl.searchParams.get('tour') === 'zahra')) {
  // The explicit marketing CTA follows the exact existing Try First Lesson flow,
  // including age choice and the guest's own save. A normal Play link opens the lobby.
  if (__STUDIO_TITLE__ && guidedStarter && entryUrl.searchParams.get('tour') !== 'zahra') {
    try { sessionStorage.setItem('gd.tryFirstLesson', '1') } catch { /* private mode */ }
  }
  void begin()
}

// After a WebGL failure reload: auto-retry enter once (no dead-end "city could not open").
try {
  if (sessionStorage.getItem('gd.starterEnter') === '1') {
    sessionStorage.removeItem('gd.starterEnter')
    sessionStorage.removeItem('gd.tryFirstLesson')
    if (!hasAccountSession() && sessionStorage.getItem('gd.guest.path') === 'city') {
      window.setTimeout(() => { void begin() }, 0)
    }
  } else if (sessionStorage.getItem('gd.autoEnter') === '1') {
    retriedLaunch = true
    sessionStorage.removeItem('gd.autoEnter')
    const note = document.getElementById('menu-note')
    if (note) note.textContent = 'Opening again…'
    window.setTimeout(() => { void begin() }, 280)
  } else if (resumeCityMarker && shouldResumeCity({
    navigationType:cityNavigationType,marker:resumeCityMarker,slot:slotKey(),
    explicitRoute:studyMode||guidedStarter||entryUrl.searchParams.has('lesson')||entryUrl.searchParams.has('practice')||entryUrl.searchParams.has('metas')||entryUrl.searchParams.has('tour'),
    guestAllowed:sessionStorage.getItem('gd.guest.path')==='city',signedIn:hasAccountSession()
  })) {
    window.setTimeout(() => { if(!opening)void begin() }, 0)
  }
} catch { /* private mode */ }
