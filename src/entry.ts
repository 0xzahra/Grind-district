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
// Kept, switched off (Zahra, 7 Dec): the sample CV block with its cash line, and the flat painted-canvas certificate.
const SHOW_SAMPLE_CV = false
const USE_CANVAS_CERT = false
const SEEN = 'gd.entrySeen'
const TITLE = 'GRIND DISTRICT'
function entrySeen(): boolean { try { return localStorage.getItem(SEEN) === '1' } catch { return false } }
function markEntrySeen(): void { try { localStorage.setItem(SEEN, '1') } catch { /* private mode */ } }

const SAMPLE: { n: string; u: string; c: 'internet'; t: string; at: number } = {
  n: 'Grind District Graduate', u: 'grind', c: 'internet', t: 'Web3 Foundations', at: Date.UTC(2026, 0, 1),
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
        <img class="en-logo" src="/brand/logo-new.webp" width="733" height="453" alt="Grind District" />
      </h1>
      <p class="en-head"><span class="en-head-full">Live in a city, learn <em>Web3</em> by doing, and walk out with a <em>CV and a certificate</em> to show for it.</span><span class="en-head-short">Learn <em>Web3</em>. Walk out with a <em>CV and certificate</em>.</span></p>
      ${SHOW_OLD_ONE_LINER ? '<p class="en-line">Live in a city, learn Web3 by doing, and walk out with a CV and a certificate to show for it.</p>' : ''}
      <div class="en-actions">
        <button type="button" class="en-play">Enter the City</button>
      </div>
      <p class="en-account">Already have an account? <button type="button" class="en-signin">Sign in</button></p>
      ${SHOW_BUILDER_LINE ? '<p class="en-foot">Builders: AI agents, MCP and onchain tools are inside.</p>' : ''}
    </div>
    <button type="button" class="en-cert" aria-label="See a sample certificate">
      <span class="en-sample-slot"></span>
      ${SHOW_SAMPLE_CV ? `<div class="en-cv"><b>Grind District Graduate</b><em>Web3 Foundations</em><ul><li>Knows how the internet and money work</li><li>Keeps accounts and recovery phrases safe</li><li>Spots scams before they cost money</li></ul><span class="en-cash"><i aria-hidden="true"></i><span>$250</span></span></div>` : ''}
      <span class="en-cap">Sample</span>
    </button>
    <div class="en-zoom cs-modal" hidden role="dialog" aria-label="Sample certificate" aria-modal="true">
      <p class="cs-line">This is what you walk out with.</p>
      <div class="en-zoom-art"></div>
      <p class="cs-cap">Sample certificate</p>
      <button type="button" class="en-zoom-close cs-close">Close</button>
    </div>`
  menu.appendChild(root)
  root.querySelector('.en-sample-slot')?.append(buildSampleCert())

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

  const zoom = root.querySelector<HTMLElement>('.en-zoom')!
  const art = root.querySelector<HTMLElement>('.en-zoom-art')!
  const closeZoom = () => { zoom.hidden = true; art.replaceChildren() }
  const openZoom = () => {
    zoom.hidden = false
    art.replaceChildren(stage(buildSampleCert()))
    confetti(zoom)
    zoom.querySelector<HTMLButtonElement>('.en-zoom-close')?.focus({ preventScroll: true })
    if (USE_CANVAS_CERT) {
      // Kept, switched off: the flat painted certificate (real renderer) instead of the 3D card.
      void import('./certs.ts').then(async (m) => {
        if (zoom.hidden) return
        const canvas = await m.paintCertificate('internet', SAMPLE)
        canvas.style.width = '100%'; canvas.style.height = 'auto'
        art.replaceChildren(canvas)
      }).catch(() => { /* keep the 3D card */ })
    }
  }
  root.querySelector('.en-cert')?.addEventListener('click', openZoom)
  zoom.querySelector('.en-zoom-close')?.addEventListener('click', closeZoom)
  zoom.addEventListener('click', (e) => { if (e.target === zoom) closeZoom() })

  // Real certificate art for the thumbnail, painted once when the browser is idle. The CSS card shows until then.
  const thumb = root.querySelector<HTMLElement>('.en-sample-slot')
  const upgradeThumb = () => {
    void import('./certs.ts').then(async (m) => {
      const canvas = await m.paintCertificate('internet', SAMPLE)
      canvas.className = 'en-thumb-art'
      canvas.setAttribute('aria-hidden', 'true')
      thumb?.replaceChildren(canvas)
    }).catch(() => { /* keep the CSS card */ })
  }
  const ric = (window as unknown as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback
  if (USE_CANVAS_CERT) { if (ric) ric(upgradeThumb, { timeout: 4000 }); else window.setTimeout(upgradeThumb, 2500) }

  let on = false
  const show = () => {
    on = true
    closeZoom()
    root.hidden = false
    root.style.pointerEvents = ''
    menu.classList.add('entry-on')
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
    markEntered(); opts.enter()
  })
  root.querySelector('.en-signin')?.addEventListener('click', () => {
    hide()
    document.querySelector<HTMLButtonElement>('#menu-signin')?.click()
  })
  window.addEventListener('keydown', (e) => {
    if (!on) return
    if (e.key === 'Escape') { if (!zoom.hidden) closeZoom(); else hide() }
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

