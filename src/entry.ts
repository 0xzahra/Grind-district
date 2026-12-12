// Chapter One entry screen. It sits over the title poster (a real render of the city) and gives the player
// one plain choice: play as a guest, or sign in. No forms, no wallet prompt. Shown on every fresh page load
// for players who are not signed in. "Replay intro" on the title card brings it back any time.
import './entry.css'
import { buildSampleCert, stage, confetti } from './certStage.ts'

// Kept, switched off: the letter-scatter title and the permanent first-visit flag.
// Zahra's rule: hide features, do not delete them. Flip these to restore the old behaviour.
const USE_LETTER_TITLE = false
const USE_PERMANENT_ENTRY_SEEN = false
// Kept, switched off: the builder jargon line, the old one-liner and the side-by-side guest and Sign in pair.
const SHOW_BUILDER_LINE = false
const SHOW_OLD_ONE_LINER = false
// Kept, switched off (Zahra, 7 Dec): the "Chapter One" label and any world numbering. Entry shows the logo and one line only.
const SHOW_CHAPTER_LABEL = false
// Kept, switched off (Zahra, 7 Dec): the sample CV block with its cash line, and the CSS stand-in certificate.
const SHOW_SAMPLE_CV = false
// Kept, switched off (Zahra, 12 Dec): the floating SIM-style card and the floating sample certificate. The CV card opens the certificate instead.
const SHOW_SIM_CARD = false
const SHOW_FLOATING_CERT = false
// Kept, switched off (Zahra, 12 Dec): the old two-line credit. The opening screen shows one white line instead.
const SHOW_TWO_LINE_CREDIT = false
const USE_CSS_SAMPLE_CERT = false
const USE_CANVAS_CERT = true
// Lesson formats card (Listen, Read, Watch) in the middle of the city. Flip to false to hide it.
const SHOW_LESSON_FORMATS = true
const SEEN = 'gd.entrySeen'
const TITLE = 'GRIND DISTRICT'
function entrySeen(): boolean { try { return localStorage.getItem(SEEN) === '1' } catch { return false } }
function markEntrySeen(): void { try { localStorage.setItem(SEEN, '1') } catch { /* private mode */ } }

const SAMPLE: { n: string; u: string; c: 'internet'; t: string; at: number } = {
  // The day Grind District started being built: the repo's first commit, 31 October 2026, 08:04 West Africa Time (07:04 UTC).
  n: 'Grind District Graduate', u: 'you', c: 'internet', t: 'Web3 Foundations', at: Date.UTC(2026, 9, 31, 7, 4, 50),
}

const ENTERED = 'gd-entered-once'
/** Hold the browser's install banner back until the player has been inside the city once. Hidden, not removed. */
function holdInstallBanner(): void {
  let entered = false
  try { entered = localStorage.getItem(ENTERED) === '1' } catch { /* private mode */ }
  if (entered) return
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); (window as unknown as { __gdInstall?: Event }).__gdInstall = e })
}
function markEntered(): void { try { localStorage.setItem(ENTERED, '1') } catch { /* private mode */ } }

export function mountEntry(opts: { enter: () => void; signedIn: () => boolean }): void {
  holdInstallBanner()
  const menu = document.getElementById('menu')
  if (!menu) return
  const q = new URLSearchParams(location.search)
  // Links that deep-link into the title card (sign-in return, AI page, class quiz) skip the intro.
  const deep = q.has('privy_oauth_code') || q.has('ai') || q.has('quiz') || q.has('classquiz') || location.hash.startsWith('#profile=')

  const root = document.createElement('section')
  root.id = 'entry'
  root.hidden = true
  root.setAttribute('aria-label', SHOW_CHAPTER_LABEL ? 'Chapter One' : 'Welcome to Grind District')
  root.innerHTML = `
    <div class="en-shade" aria-hidden="true"></div>
    <div class="en-card">
      ${SHOW_CHAPTER_LABEL ? '<p class="en-label">Chapter One</p>' : ''}
      <h1 class="en-title">
        <span class="en-logo-wrap"><img class="en-logo" src="/brand/logo-new.webp" width="733" height="453" alt="Grind District" /><sup class="en-tm" aria-label="trademark" hidden>™</sup></span>
      </h1>
      <p class="en-head"><span class="en-head-full">Live in a city, learn <em>Web3</em> by doing, and walk out with a <em>CV and a certificate</em> to show for it.</span><span class="en-head-short">Learn <em>Web3</em>. Walk out with a <em>CV and certificate</em>.</span></p>
      ${SHOW_OLD_ONE_LINER ? '<p class="en-line">Live in a city, learn Web3 by doing, and walk out with a CV and a certificate to show for it.</p>' : ''}
      <div class="en-actions">
        <button type="button" class="en-play">Enter the City</button>
      </div>
      <p class="en-account">Already have an account? <button type="button" class="en-signin">Sign in</button></p>
      <p class="en-links"><a href="/how-it-works">How it works</a><a class="en-quiz-link" href="/?classquiz">Class quiz</a></p>
      <p class="en-company" data-no-i18n>${SHOW_TWO_LINE_CREDIT ? '<span class="en-copy">© 2026 ZU LABS LTD</span>A game by ZU LABS LTD, RC 10060779' : '© 2026 ZU LABS LTD, RC 10060779'}</p>
      ${SHOW_BUILDER_LINE ? '<p class="en-foot">Builders: AI agents, MCP and onchain tools are inside.</p>' : ''}
    </div>
    <button type="button" class="en-replay" aria-label="Replay intro" title="Replay intro">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 5V1L7 6l5 5V7a5 5 0 1 1-4.9 6.1L5.1 14A7 7 0 1 0 12 5z"/></svg>
    </button>
    <div class="en-stack">${SHOW_LESSON_FORMATS ? `<aside class="en-formats" aria-label="Every lesson can be taken three ways. Listen, read or watch. Mix them and it sticks.">
      <p class="en-formats-lead"><span class="en-formats-mark" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M3.5 12h17M12 3.5c2.6 3 3.8 6 3.8 8.5S14.6 17.5 12 20.5C9.4 17.5 8.2 14.5 8.2 12S9.4 6.5 12 3.5z" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>
      </span><span>Every lesson, three ways</span></p>
      <p class="en-formats-sub">Listen, read or watch. Mix them and it sticks.</p>
      <ul class="en-formats-list">
        <li>
          <span class="en-fi" aria-hidden="true"><svg viewBox="0 0 24 24"><path fill="currentColor" d="M4 12v5a2 2 0 0 0 2 2h1v-7H5a1 1 0 0 0-1 1zm15-1h-2v7h1a2 2 0 0 0 2-2v-5a1 1 0 0 0-1-1zM8 8.5A4.5 4.5 0 0 1 12 5c2 0 3.7 1.2 4.3 3H18a6.5 6.5 0 0 0-12.9.5H8z"/></svg></span>
          <span class="en-formats-name">Listen</span>
          <span class="en-formats-hint">On the go</span>
        </li>
        <li>
          <span class="en-fi" aria-hidden="true"><svg viewBox="0 0 24 24"><path fill="currentColor" d="M6 3h9l5 5v13a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zm8 1.5V9h4.5zM8 12h8v1.5H8zm0 3h8v1.5H8z"/></svg></span>
          <span class="en-formats-name">Read</span>
          <span class="en-formats-hint">At your pace</span>
        </li>
        <li>
          <span class="en-fi" aria-hidden="true"><svg viewBox="0 0 24 24"><path fill="currentColor" d="M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5v-13zM10 8.8v6.4l6-3.2-6-3.2z"/></svg></span>
          <span class="en-formats-name">Watch</span>
          <span class="en-formats-hint">See it done</span>
        </li>
      </ul>
    </aside>` : ''}
    <nav class="en-pills" aria-label="AI, MCP, CV and demo">
      <button type="button" class="en-pill en-pill-ai"><span class="en-pi" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="7" y="7" width="10" height="10" rx="2.2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M10 4v3M14 4v3M10 17v3M14 17v3M4 10h3M4 14h3M17 10h3M17 14h3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg></span><b>AI agents</b></button>
      <a class="en-pill" href="/mcp"><span class="en-pi" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 8h14M5 12h14M5 16h14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="8" cy="8" r="1.4" fill="currentColor"/><circle cx="8" cy="12" r="1.4" fill="currentColor"/><circle cx="8" cy="16" r="1.4" fill="currentColor"/></svg></span><b>MCP server</b></a>
      <button type="button" class="en-pill en-pill-cv"><span class="en-pi" aria-hidden="true"><svg viewBox="0 0 24 24"><path fill="currentColor" d="M6 3h9l5 5v13a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zm8 1.5V9h4.5zM8 12h8v1.5H8zm0 3h8v1.5H8z"/></svg></span><b>Walk out with a CV</b></button>
      <a class="en-pill" href="/demo?src=title"><span class="en-pi" aria-hidden="true"><svg viewBox="0 0 24 24"><path fill="currentColor" d="M9.5 7.2v9.6l7.6-4.8z"/></svg></span><b>Learn to play</b></a>
    </nav>
    </div>
    ${SHOW_SIM_CARD ? `<button type="button" class="en-sim" aria-label="See the Grind District city card"><span class="en-sim-chip"><i></i><i></i><i></i><i></i><i></i><i></i></span><b>GD</b></button>` : ''}
    ${SHOW_FLOATING_CERT ? `<button type="button" class="en-cert" aria-label="See a sample certificate">
      <span class="en-sample-slot"></span>
      ${SHOW_SAMPLE_CV ? `<div class="en-cv"><b>Grind District Graduate</b><em>Web3 Foundations</em><ul><li>Knows how the internet and money work</li><li>Keeps accounts and recovery phrases safe</li><li>Spots scams before they cost money</li></ul><span class="en-cash"><i aria-hidden="true"></i><span>$250</span></span></div>` : ''}
      <span class="en-cap">Sample</span>
    </button>` : ''}
    ${SHOW_SIM_CARD ? `<div class="en-simzoom cs-modal" hidden role="dialog" aria-label="Grind District city card" aria-modal="true">
      <p class="cs-line">Your city card.</p>
      <div class="en-sim en-sim-big" aria-hidden="true"><span class="en-sim-chip"><i></i><i></i><i></i><i></i><i></i><i></i></span><b>GD</b></div>
      <p class="cs-cap en-simzoom-cap">Sign in to keep your username, rank and CV with you.</p>
      <button type="button" class="en-simzoom-close cs-close">Close</button>
      <button type="button" class="en-zoom-x en-simzoom-x" aria-label="Close city card" title="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" d="M6 6l12 12M18 6L6 18"/></svg></button>
    </div>` : ''}
    <div class="en-aizoom cs-modal" hidden role="dialog" aria-label="AI agents in Grind District" aria-modal="true">
      <p class="cs-line">AI agents in the city</p>
      <p class="cs-cap en-aizoom-text">Claude, ChatGPT, Cursor or your own agent can plug in through the MCP server. They can read the lessons, check live coin prices, see the leaderboard and walk a robot around. An AI agent joins as a labelled robot.</p>
      <div class="en-aizoom-links"><a class="cs-close en-aizoom-go" href="/?ai=1">Open the AI agents page</a><a class="en-aizoom-mcp" href="/mcp">MCP server</a></div>
      <button type="button" class="en-aizoom-close cs-close">Close</button>
      <button type="button" class="en-zoom-x en-aizoom-x" aria-label="Close AI agents" title="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" d="M6 6l12 12M18 6L6 18"/></svg></button>
    </div>
    <div class="en-zoom cs-modal" hidden role="dialog" aria-label="Sample certificate" aria-modal="true">
      <p class="cs-line">This is what you walk out with.</p>
      <div class="en-zoom-art"></div>
      <p class="cs-cap">Sample certificate</p>
      <button type="button" class="en-zoom-close cs-close">Close</button>
      <button type="button" class="en-zoom-x" aria-label="Close sample certificate" title="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" d="M6 6l12 12M18 6L6 18"/></svg></button>
    </div>`
  menu.appendChild(root)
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
  logo?.addEventListener('click', revealLogo)

  // The SIM-style card is switched off (SHOW_SIM_CARD); its handlers stay, and do nothing when the card is not drawn.
  const simZoom = root.querySelector<HTMLElement>('.en-simzoom')
  const closeSim = () => { if (simZoom) simZoom.hidden = true }
  const openSim = () => { if (simZoom) { simZoom.hidden = false; simZoom.querySelector<HTMLButtonElement>('.en-simzoom-close')?.focus({ preventScroll: true }) } }
  root.querySelector('.en-sim')?.addEventListener('click', openSim)
  simZoom?.querySelector('.en-simzoom-close')?.addEventListener('click', closeSim)
  simZoom?.querySelector('.en-simzoom-x')?.addEventListener('click', closeSim)
  simZoom?.addEventListener('click', (e) => { if (!(e.target as Element).closest('.en-sim-big, .en-simzoom-close, .en-simzoom-x')) closeSim() })
  // AI agents card: a short explanation with a way on to the AI agents page and the MCP server.
  const aiZoom = root.querySelector<HTMLElement>('.en-aizoom')!
  const closeAi = () => { aiZoom.hidden = true }
  const openAi = () => { aiZoom.hidden = false; aiZoom.querySelector<HTMLButtonElement>('.en-aizoom-close')?.focus({ preventScroll: true }) }
  root.querySelector('.en-pill-ai')?.addEventListener('click', openAi)
  aiZoom.querySelector('.en-aizoom-close')?.addEventListener('click', closeAi)
  aiZoom.querySelector('.en-aizoom-x')?.addEventListener('click', closeAi)
  aiZoom.addEventListener('click', (e) => { if (!(e.target as Element).closest('.en-aizoom-text, .en-aizoom-links, .en-aizoom-close, .en-aizoom-x')) closeAi() })
  const zoom = root.querySelector<HTMLElement>('.en-zoom')!
  const art = root.querySelector<HTMLElement>('.en-zoom-art')!
  const closeZoom = () => { zoom.hidden = true; art.replaceChildren(); closeSim(); closeAi() }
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
  root.querySelector('.en-pill-cv')?.addEventListener('click', openZoom)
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

  root.querySelector('.en-replay')?.addEventListener('click', () => {
    closeZoom()
    revealLogo()
    const card = root.querySelector<HTMLElement>('.en-card')
    if (card && !reduceMotion) {
      card.classList.remove('en-card-replay')
      void card.offsetWidth
      card.classList.add('en-card-replay')
    }
  })

  // The lesson formats card sits just above the bottom sheet on phones; measure the sheet so nothing overlaps as it changes.
  const fit = () => {
    const card = root.querySelector<HTMLElement>('.en-card')
    if (!card || root.hidden) return
    root.style.setProperty('--en-sheet', `${Math.max(0, Math.round(card.getBoundingClientRect().height) - 30)}px`)
  }
  window.addEventListener('resize', fit)
  if (typeof ResizeObserver === 'function') { const ro = new ResizeObserver(fit); const c = root.querySelector('.en-card'); if (c) ro.observe(c) }

  let on = false
  const show = () => {
    on = true
    closeZoom()
    root.hidden = false
    root.style.pointerEvents = ''
    menu.classList.add('entry-on')
    fit()
    if (USE_LETTER_TITLE) {
      scatter()
      if (reduceMotion) assemble(); else assembleTimer = window.setTimeout(assemble, 1500)
    } else {
      revealLogo()
    }
    root.querySelector<HTMLButtonElement>('.en-play')?.focus({ preventScroll: true })
  }
  const hide = () => {
    on = false
    window.clearTimeout(assembleTimer)
    closeZoom()
    if (USE_PERMANENT_ENTRY_SEEN) markEntrySeen()
    root.hidden = true
    root.style.pointerEvents = ''
    menu.classList.remove('entry-on')
  }
  // Keep the entry cover up while the city loads, so the Sign up / Sign in card never flashes
  // and a tap cannot fall through onto those buttons.
  root.querySelector('.en-play')?.addEventListener('click', () => {
    on = false
    window.clearTimeout(assembleTimer)
    closeZoom()
    if (USE_PERMANENT_ENTRY_SEEN) markEntrySeen()
    root.style.pointerEvents = 'none'
    // Answer the tap at once: the city takes a moment to build, and the cover gave no sign anything was happening.
    const btn = root.querySelector<HTMLButtonElement>('.en-play')
    const label = btn?.textContent ?? 'Enter the City'
    if (btn) { btn.classList.add('en-busy'); btn.setAttribute('aria-busy', 'true'); btn.textContent = 'Opening the city' }
    const play = document.getElementById('play')
    if (btn && play) {
      const mirror = new MutationObserver(() => {
        const s = (play.textContent ?? '').trim()
        if (/^Preparing graphics/.test(s)) btn.textContent = s
        else if (s === 'Opening the district') btn.textContent = 'Opening the city'
        else if (s === 'Enter the district') {
          // The city could not open and the title card is back: give the entry button back too.
          mirror.disconnect(); btn.classList.remove('en-busy'); btn.removeAttribute('aria-busy'); btn.textContent = label
          root.style.pointerEvents = ''; on = true
        }
      })
      mirror.observe(play, { childList: true, characterData: true, subtree: true })
    }
    markEntered(); opts.enter()
  })
  root.querySelector('.en-quiz-link')?.addEventListener('click', (e) => { e.preventDefault(); void import('./teach.ts').then((m) => m.openJoin()) })
  root.querySelector('.en-signin')?.addEventListener('click', () => {
    // Keep the entry cover up so the Sign up card never flashes under the login dialog,
    // and a leftover tap cannot hit Continue / begin() and leave a black screen.
    void import('./login.ts').then((m) => m.openLogin('', 'signin'))
  })
  window.addEventListener('keydown', (e) => {
    if (!on) return
    if (e.key === 'Escape') { if (!zoom.hidden || !aiZoom.hidden || (simZoom && !simZoom.hidden)) closeZoom(); else hide() }
  })

  const guide = document.querySelector('.menu-guide')
  if (guide && !document.getElementById('menu-replay')) {
    const sep = document.createElement('span'); sep.setAttribute('aria-hidden', 'true'); sep.textContent = ' · '
    const a = document.createElement('a'); a.href = '#'; a.id = 'menu-replay'; a.textContent = 'Replay intro'
    a.addEventListener('click', (e) => { e.preventDefault(); show() })
    guide.append(sep, a)
  }

  const skip = deep || opts.signedIn() || (USE_PERMANENT_ENTRY_SEEN && entrySeen())
  if (!skip) show()
  else if (USE_PERMANENT_ENTRY_SEEN && !entrySeen() && (deep || opts.signedIn())) markEntrySeen()
}

