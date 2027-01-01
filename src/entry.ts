import './releaseReadability.css'
// Shared city opening for guests, returning players and the backdrop of deep links.
import './entry.css'
import './analyticsConsent.css'
import './studioTitle.css'
import '@fontsource/cormorant-garamond/latin-500.css'
import '@fontsource/cormorant-garamond/latin-500-italic.css'
import { entryCopy } from './entryCopy.ts'
import { musicPlaying, setMusic } from './music.ts'
import { setUiLight } from './playControls.ts'
import { buildSampleCert, stage, confetti } from './certStage.ts'
import { installControl } from './pwa.ts'
import { mountPrivacyChoice, openPrivacySettings } from './analyticsConsent.ts'

const USE_LETTER_TITLE = false
// Kept, switched off: the builder jargon line, the old one-liner and the side-by-side guest and Sign in pair.
const SHOW_BUILDER_LINE = false
const SHOW_OLD_ONE_LINER = false
// Kept, switched off (Zahra, 7 Dec): the sample CV block with its cash line, and the CSS stand-in certificate.
const SHOW_SAMPLE_CV = false
// Kept, switched off (Zahra, 12 Dec): the floating SIM-style card and the floating sample certificate. The CV card opens the certificate instead.
const SHOW_SIM_CARD = false
const SHOW_FLOATING_CERT = false
// Kept, switched off (Zahra, 12 Dec): the old two-line credit. The opening screen shows one white line instead.
const SHOW_TWO_LINE_CREDIT = false
const USE_CSS_SAMPLE_CERT = false
const USE_CANVAS_CERT = true
const TITLE = 'GRIND DISTRICT'
const SAMPLE: { n: string; u: string; c: 'internet'; t: string; at: number } = {
  // The day Grind District started being built: the repo's first commit, 31 October 2026, 08:04 West Africa Time (07:04 UTC).
  n: 'Grind District', u: 'you', c: 'internet', t: 'Web3 Foundations', at: Date.UTC(2026, 9, 31, 7, 4, 50),
}

const ENTERED = 'gd-entered-once'
function markEntered(): void { try { localStorage.setItem(ENTERED, '1') } catch { /* private mode */ } }

export function mountEntry(opts: { enter: () => void; signedIn: () => boolean }): void {
  const menu = document.getElementById('menu')
  if (!menu) return
  const root = document.createElement('section')
  root.id = 'entry'
  if (__STUDIO_TITLE__) root.classList.add('en-studio')
  root.setAttribute('aria-label', 'Welcome to Grind District')
  const campusImage = __STUDIO_TITLE__ ? '/screens/studio/hd/current-dusk-l.webp' : '/og-city-v9.jpg'
  const campusDescription = __STUDIO_TITLE__ ? 'The sun setting over the 3D Campus and boulevard.' : 'Zahra and the Grind District cast outside Campus, framed by the Graduation Garden flags.'
  root.innerHTML = `
    <div class="en-shade" aria-hidden="true"></div>
    <div class="en-hero">
    <div class="en-card">
      <div class="en-title">
        <span class="en-logo-wrap"><img class="en-logo" src="/brand/logo-new.webp" width="733" height="453" alt="Grind District" /><sup class="en-tm" aria-label="trademark" hidden>™</sup></span>
      </div>
      <h1 class="en-head">${__STUDIO_TITLE__ ? 'Learn real digital skills <em>by playing.</em>' : entryCopy.headline}</h1>
      <p class="en-sub"${__STUDIO_TITLE__ ? ' data-no-i18n' : ''}>${__STUDIO_TITLE__ ? 'A free 3D learning city in your browser for trading, AI, and digital safety.' : entryCopy.practice}</p>
      ${SHOW_OLD_ONE_LINER ? '<p class="en-line">Live in a city, learn Web3 by doing, and walk out with a CV and a certificate to show for it.</p>' : ''}
      <div class="en-actions">
        <button type="button" class="en-play" id="play">Enter the City</button>
        ${__STUDIO_TITLE__ ? '<button type="button" class="en-try" id="try-lesson">Try First Lesson</button>' : ''}
        <a class="en-demo" href="/demo">Interactive demo</a>
        ${__STUDIO_TITLE__ ? '' : '<button type="button" class="en-try" id="try-lesson">Try the first lesson</button>'}
        ${__STUDIO_TITLE__ ? '<p id="menu-note" role="status"></p>' : ''}
      </div>
      <p class="en-account en-guest"><span class="en-guest-note">No wallet needed to start.</span> <button type="button" class="en-signin">Sign in</button></p>

      <p class="en-account en-session" data-no-i18n hidden></p>
      ${__STUDIO_TITLE__ ? '' : '<p id="menu-note" role="status"></p>'}
      ${__STUDIO_TITLE__ ? '<p id="entry-launch-status" class="sr-only" role="status" aria-atomic="true"></p>' : ''}
      ${SHOW_BUILDER_LINE ? '<p class="en-foot">Builders: AI agents, MCP and onchain tools are inside.</p>' : ''}
    </div>
    <a class="en-campus-hero" href="${campusImage}" target="_blank" rel="noopener"
       aria-label="Open the full-size Campus image in a new tab">
      <img src="${campusImage}" width="1200" height="630" ${__STUDIO_TITLE__ ? 'loading="lazy" fetchpriority="low"' : 'fetchpriority="high"'} decoding="async"
           alt="${campusDescription}" />
    </a>
    </div>
    <p class="en-company" data-no-i18n>${SHOW_TWO_LINE_CREDIT ? '<span class="en-copy">© 2026 ZU LABS LTD</span>A game by ZU LABS LTD, RC 10060779' : '© 2026 ZU LABS LTD, RC 10060779'}</p>
    <div class="en-stack">
    <details class="en-more"><summary>More</summary><div class="en-options"><nav class="en-pills" aria-label="More options">
      <button type="button" class="en-pill en-pill-ai"><span class="en-pi" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="7" y="7" width="10" height="10" rx="2.2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M10 4v3M14 4v3M10 17v3M14 17v3M4 10h3M4 14h3M17 10h3M17 14h3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg></span><b>AI agents &amp; MCP</b></button>
    </nav>
      <p class="en-links">
        <a href="/discover"><svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M4 12h16M12 4c4 4 4 12 0 16M12 4c-4 4-4 12 0 16" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>Discover the city</a>
        <a href="/brand-kit">Brand kit</a>
        <a href="/privacy-safety.html">Privacy &amp; safety</a>
        <button type="button" class="en-privacy-settings">Privacy choices</button>
        <a href="/shipped.html"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 20h14a2 2 0 0 0 2-2V7h-4M5 20a2 2 0 0 0 2-2V4h10v14a2 2 0 0 0 2 2M5 20a2 2 0 0 1-2-2V9h4M10 8h4m-4 4h4m-4 4h2"/></svg>Updates</a>
        ${__STUDIO_TITLE__ ? '<button type="button" id="studio-slideshow-toggle" data-no-i18n aria-pressed="false">Pause slideshow</button>' : ''}
        <a href="/stats.html"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 3v18h18M8 16v-5m5 5V4m5 12V8"/></svg>Stats</a>
        <a class="en-quiz-link" href="/?classquiz"><svg aria-hidden="true" viewBox="0 0 24 24"><rect x="4" y="3" width="16" height="18" rx="3"/><path d="m8 13 3 3 5-7"/></svg>Class quiz</a>
      </p>
    </div></details>
    <button type="button" class="en-pref en-music" aria-label="Play music" title="Play music">
      <svg aria-hidden="true" viewBox="0 0 26 24">
        <path d="M12 17V4l9 3v4l-9-3M12 17a4 3.5 0 1 1-8 0 4 3.5 0 0 1 8 0Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>
        <path d="M17 13v9l7-4.5Z"/><path d="M16 14h3v8h-3zm5 0h3v8h-3z"/>
      </svg>
    </button>
    <button type="button" class="en-pref en-theme" aria-label="Switch to light theme" title="Switch to light theme">
      <svg aria-hidden="true" viewBox="0 0 24 24"><g><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></g><path d="M20 14A8.5 8.5 0 0 1 10 3a9 9 0 1 0 10 11Z"/></svg>
    </button>
    </div>
    ${SHOW_SIM_CARD ? `<button type="button" class="en-sim" aria-label="See the Grind District city card"><span class="en-sim-chip"><i></i><i></i><i></i><i></i><i></i><i></i></span><b>GD</b></button>` : ''}
    ${SHOW_FLOATING_CERT ? `<button type="button" class="en-cert" aria-label="See a sample certificate">
      <span class="en-sample-slot"></span>
      ${SHOW_SAMPLE_CV ? `<div class="en-cv"><b>Grind District</b><em>Web3 Foundations</em><ul><li>Knows how the internet and money work</li><li>Keeps accounts and recovery phrases safe</li><li>Spots scams before they cost money</li></ul><span class="en-cash"><i aria-hidden="true"></i><span>$250</span></span></div>` : ''}
      <span class="en-cap">Sample</span>
    </button>` : ''}
    ${SHOW_SIM_CARD ? `<div class="en-simzoom cs-modal" hidden role="dialog" aria-label="Grind District city card" aria-modal="true">
      <p class="cs-line">Your city card.</p>
      <div class="en-sim en-sim-big" aria-hidden="true"><span class="en-sim-chip"><i></i><i></i><i></i><i></i><i></i><i></i></span><b>GD</b></div>
      <p class="cs-cap en-simzoom-cap">Sign in to keep your username, rank and CV with you.</p>
      <button type="button" class="en-simzoom-close cs-close">Close</button>
      <button type="button" class="en-zoom-x en-simzoom-x" aria-label="Close city card" title="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" d="M6 6l12 12M18 6L6 18"/></svg></button>
    </div>` : ''}
    <div class="en-zoom cs-modal" hidden role="dialog" aria-label="Sample certificate" aria-modal="true">
      <p class="cs-line">This is what you walk out with.</p>
      <div class="en-zoom-art"></div>
      <p class="cs-cap">Sample certificate</p>
      <button type="button" class="en-zoom-close cs-close">Close</button>
      <button type="button" class="en-zoom-x" aria-label="Close sample certificate" title="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" d="M6 6l12 12M18 6L6 18"/></svg></button>
    </div>`
  // Report the loaded bundle, never a newer release.json sitting on the server.
  if (typeof __PREVIEW__ !== 'undefined' && __PREVIEW__ && /^[0-9a-f]{12}$/.test(__BUILD__)) {
    const release = document.createElement('footer')
    release.className = 'en-release'
    release.setAttribute('data-no-i18n', '')
    release.dir = 'ltr'
    release.textContent = 'Preview · ' + __BUILD__.slice(0, 7)
    root.querySelector('.en-options')?.append(release)
  }
  if (__STUDIO_TITLE__) {
    const options = root.querySelector('.en-options')
    const intro = document.createElement('button')
    intro.type = 'button'
    intro.className = 'en-pill en-pill-intro'
    // Kept in the page, hidden from More (Zahra, 26 Dec). The intro itself stays available.
    intro.hidden = true
    intro.setAttribute('aria-hidden', 'true')
    intro.tabIndex = -1
    intro.innerHTML = '<span class="en-pi" aria-hidden="true">▶</span><b>Watch city intro</b>'
    const more = root.querySelector<HTMLDetailsElement>('.en-more')
    intro.addEventListener('click', () => {
      if (!more) return
      const played = !window.dispatchEvent(new Event('gd-watch-city-intro', { cancelable: true }))
      if (played) more.open = false
    })
    options?.querySelector('.en-pills')?.append(intro)
    // The hero keeps one primary action. Try First Lesson stays in the page, with its id and handler, inside More.
    const tryLesson = root.querySelector('#try-lesson')
    if (tryLesson && options) {
      tryLesson.classList.add('en-try-in-more')
      options.prepend(tryLesson)
    }
    for (const selector of ['.en-demo', '.en-guest', '.en-session']) {
      const item = root.querySelector(selector)
      if (item && options) options.append(item)
    }
    const company = root.querySelector('.en-company')
    if (company) {
      const credit = document.createElement('span')
      credit.textContent = 'ZU LABS LTD, RC 10060779'
      // Keep the full original credit in code.
      const original = document.createElement('span')
      original.hidden = true
      original.append(...company.childNodes)
      company.append(credit, original)
    }
    const campus = root.querySelector<HTMLAnchorElement>('.en-campus-hero')
    if (campus) campus.hidden = true
  }
  root.querySelector('.en-options')?.append(installControl('en-pill'))
  menu.appendChild(root)
  mountPrivacyChoice(root)
  root.querySelector('.en-privacy-settings')?.addEventListener('click', openPrivacySettings)

  // A failed photo should never take space from reaching the city.
  const campus = root.querySelector<HTMLAnchorElement>('.en-campus-hero')
  const photo = campus?.querySelector('img')
  if (campus && photo) {
    const hidePhoto = () => { campus.hidden = true }
    photo.addEventListener('error', hidePhoto, { once: true })
    if (photo.complete && !photo.naturalWidth) hidePhoto()
  }
  if (USE_CSS_SAMPLE_CERT) root.querySelector('.en-sample-slot')?.append(buildSampleCert())

  const paintedSample = async (): Promise<HTMLCanvasElement> => {
    const m = await import('./certs.ts')
    const canvas = await m.paintCertificate('internet', SAMPLE)
    canvas.className = 'en-thumb-art'
    canvas.style.width = '100%'
    canvas.style.height = 'auto'
    canvas.setAttribute('aria-hidden', 'true')
    return canvas
  }


  const wordsHost = root.querySelector('.en-title')
  const letters: HTMLElement[] = []
  const scatter = () => {
    for (const l of letters) {
      l.classList.remove('on')
      l.style.setProperty('--x', `${Math.round((Math.random() - 0.5) * 90)}px`)
      l.style.setProperty('--y', `${Math.round((Math.random() - 0.5) * 70)}px`)
      l.style.setProperty('--r', `${Math.round((Math.random() - 0.5) * 100)}deg`)
    }
  }
  let assembleTimer = 0
  const assemble = () => {
    window.clearTimeout(assembleTimer)
    letters.forEach((l, i) => window.setTimeout(() => l.classList.add('on'), reduceMotion ? 0 : i * 45))
  }
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
  if (USE_LETTER_TITLE && wordsHost) {
    wordsHost.replaceChildren()
    wordsHost.setAttribute('aria-label', 'Grind District')
    TITLE.split(' ').forEach((w) => {
      const word = document.createElement('span')
      word.className = 'en-word'
      word.setAttribute('aria-hidden', 'true')
      for (const ch of w) {
        const span = document.createElement('span')
        span.className = 'en-l'
        span.textContent = ch
        word.appendChild(span)
        letters.push(span)
      }
      wordsHost.appendChild(word)
    })
    letters.forEach((l) => l.addEventListener('pointerenter', () => l.classList.add('on')))
    wordsHost.addEventListener('pointerdown', () => {
      if (letters.every((l) => l.classList.contains('on')) && !reduceMotion) { scatter(); assembleTimer = window.setTimeout(assemble, 650) } else assemble()
    })
  }

  const logo = root.querySelector<HTMLImageElement>('.en-logo')
  const revealLogo = () => {
    if (!logo || reduceMotion) { logo?.classList.add('on'); return }
    logo.classList.remove('on')
    void logo.offsetWidth
    logo.classList.add('on')
  }


  // The SIM-style card is switched off (SHOW_SIM_CARD); its handlers stay, and do nothing when the card is not drawn.
  const simZoom = root.querySelector<HTMLElement>('.en-simzoom')
  const closeSim = () => { if (simZoom) simZoom.hidden = true }
  const openSim = () => { if (simZoom) { simZoom.hidden = false; simZoom.querySelector<HTMLButtonElement>('.en-simzoom-close')?.focus({ preventScroll: true }) } }
  root.querySelector('.en-sim')?.addEventListener('click', openSim)
  simZoom?.querySelector('.en-simzoom-close')?.addEventListener('click', closeSim)
  simZoom?.querySelector('.en-simzoom-x')?.addEventListener('click', closeSim)
  simZoom?.addEventListener('click', (e) => { if (!(e.target as Element).closest('.en-sim-big, .en-simzoom-close, .en-simzoom-x')) closeSim() })
  root.querySelector('.en-pill-ai')?.addEventListener('click', () => {
    more.open = false
    window.dispatchEvent(new Event('gd:agents'))
  })
  const zoom = root.querySelector<HTMLElement>('.en-zoom')!
  const art = root.querySelector<HTMLElement>('.en-zoom-art')!
  const closeZoom = () => { zoom.hidden = true; art.replaceChildren(); closeSim() }
  const openZoom = () => {
    zoom.hidden = false
    if (USE_CSS_SAMPLE_CERT && !USE_CANVAS_CERT) {
      art.replaceChildren(stage(buildSampleCert()))
      confetti(zoom)
    } else {
      const hold = document.createElement('div')
      hold.className = 'cs-canvas-wrap'
      art.replaceChildren(stage(hold))
      confetti(zoom)
      void paintedSample().then((canvas) => { if (!zoom.hidden) hold.replaceChildren(canvas) }).catch(() => {
        if (!zoom.hidden && USE_CSS_SAMPLE_CERT) art.replaceChildren(stage(buildSampleCert()))
      })
    }
    zoom.querySelector<HTMLButtonElement>('.en-zoom-close')?.focus({ preventScroll: true })
  }
  root.querySelector('.en-cert')?.addEventListener('click', openZoom)
  zoom.querySelector('.en-zoom-close')?.addEventListener('click', closeZoom)
  zoom.querySelector('.en-zoom-x')?.addEventListener('click', closeZoom)
  // Tapping anywhere outside the certificate closes it (the certificate itself stays open when tapped).
  zoom.addEventListener('click', (e) => { if (!(e.target as Element).closest('.cs-stage, .cs-canvas-wrap, .en-zoom-close, .en-zoom-x')) closeZoom() })

  // Real certificate art for the teaser, painted at full resolution then scaled down.
  const thumb = root.querySelector<HTMLElement>('.en-sample-slot')
  const upgradeThumb = () => {
    void paintedSample().then((canvas) => { thumb?.replaceChildren(canvas) }).catch(() => { /* keep the CSS card if it was shown */ })
  }
  if (SHOW_FLOATING_CERT && (USE_CANVAS_CERT || !USE_CSS_SAMPLE_CERT)) upgradeThumb()

  const play = root.querySelector<HTMLButtonElement>('#play')!
  const guest = root.querySelector<HTMLElement>('.en-guest')!
  const session = root.querySelector<HTMLElement>('.en-session')!
  const more = root.querySelector<HTMLDetailsElement>('.en-more')!
  const theme = root.querySelector<HTMLButtonElement>('.en-theme')!
  const music = root.querySelector<HTMLButtonElement>('.en-music')!
  const syncPrefs = () => {
    const light = document.documentElement.dataset.ui === 'light'
    theme.dataset.light = String(light)
    theme.title = light ? 'Switch to dark theme' : 'Switch to light theme'
    theme.setAttribute('aria-label', theme.title)
    music.dataset.playing = String(musicPlaying())
    music.title = musicPlaying() ? 'Pause music' : 'Play music'
    music.setAttribute('aria-label', music.title)
  }
  theme.onclick = () => { setUiLight(document.documentElement.dataset.ui !== 'light'); syncPrefs() }
  music.onclick = async () => {
    const ok = await setMusic(!musicPlaying())
    syncPrefs()
    if (!ok) {
      music.title = 'Playback blocked. Tap to retry.'
      music.setAttribute('aria-label', music.title)
    }
  }
  window.addEventListener('gd:music-change', syncPrefs)
  const refresh = () => {
    syncPrefs()
    const signedIn = opts.signedIn()
    guest.hidden = signedIn
    session.hidden = !signedIn
    const handle = signedIn && localStorage.getItem('gd.privy.username')
    session.textContent = signedIn ? (handle ? `Signed in as @${handle}` : 'Signed in on this device') : ''
    if (!play.disabled && play.dataset.launchRecovery!=='true') play.textContent = signedIn && !__STUDIO_TITLE__ ? 'Continue' : 'Enter the City'
  }
  refresh()
  window.addEventListener('gd-auth-changed', refresh)
  window.addEventListener('gd:path-changed', refresh)
  window.addEventListener('pageshow', (event) => {
    // A player can tap More while the first images are loading. Only a restored page has a stale menu.
    if (event.persisted) more.open = false
    refresh()
  })
  window.addEventListener('storage', (event) => {
    if (!event.key || event.key.startsWith('gd.privy.') || event.key === 'gd.near.account') refresh()
  })
  if (USE_LETTER_TITLE) {
    scatter()
    if (reduceMotion) assemble()
    else assembleTimer = window.setTimeout(assemble, 1500)
  } else revealLogo()
  logo?.addEventListener('click', revealLogo)
  // "Try the first lesson": Studio guests open Campus without waiting for the 3D city; other paths stay intact.
  const TRY_FIRST = 'gd.tryFirstLesson'
  const tryFirst = root.querySelector<HTMLButtonElement>('#try-lesson')
  const rememberFirst = (on: boolean) => { try { if (on) sessionStorage.setItem(TRY_FIRST, '1'); else sessionStorage.removeItem(TRY_FIRST) } catch { /* private mode */ } }
  tryFirst?.addEventListener('click', () => {
    if (play.disabled) return
    window.clearTimeout(assembleTimer)
    closeZoom()
    markEntered()
    rememberFirst(true)
    void import('./track.ts').then((m) => m.track('step', { step: 'try_first_lesson', from: 'title' })).catch(() => undefined)
    opts.enter()
  })
  const enterCity = () => {
    window.clearTimeout(assembleTimer)
    closeZoom()
    rememberFirst(false)
    markEntered()
    opts.enter()
  }
  const admission = __STUDIO_TITLE__ ? document.createElement('dialog') : null
  if (admission) {
    admission.className = 'en-admission'
    admission.setAttribute('aria-labelledby', 'en-admission-title')
    admission.setAttribute('aria-describedby', 'en-admission-note')
    admission.innerHTML = `
      <h2 id="en-admission-title">Enter the City</h2>
      <p id="en-admission-note">Keep your progress with an account, or explore as a guest.</p>
      <form method="dialog">
        <button value="signup" class="en-admission-primary">Sign up</button>
        <button value="signin">Sign in</button>
        <button value="guest">Continue as guest</button>
        <button value="back" class="en-admission-back" autofocus>Back</button>
      </form>`
    root.append(admission)
    admission.addEventListener('close', () => {
      const action = admission.returnValue
      if (action === 'guest') enterCity()
      else if (action === 'signup' || action === 'signin') {
        rememberFirst(false)
        window.dispatchEvent(new CustomEvent('gd:title-account', { detail: action }))
      }
    })
  }
  play.addEventListener('click', () => {
    if (!admission || opts.signedIn()) { enterCity(); return }
    if (admission.open) return
    admission.returnValue = ''
    admission.showModal()
  })
  root.querySelector('.en-quiz-link')?.addEventListener('click', (e) => { e.preventDefault(); void import('./teach.ts').then((m) => m.openJoin()) })
  root.addEventListener('click', (event) => {
    if (!(event.target as Element).closest(__STUDIO_TITLE__ ? '.en-more' : 'summary')) more.open = false
  })
  root.addEventListener('focusout', (event) => {
    if (event.relatedTarget instanceof Node && !more.contains(event.relatedTarget)) more.open = false
  })
  window.addEventListener('keydown', (event) => {
    if (menu.hidden || event.key !== 'Escape' || event.defaultPrevented || root.querySelector('.en-first-win[open]')) return
    if (more.open || !zoom.hidden || (simZoom && !simZoom.hidden)) {
      closeZoom()
      more.open = false
      more.querySelector('summary')?.focus({ preventScroll: true })
    }
  })
}
