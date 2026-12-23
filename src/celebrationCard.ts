import { subscribe } from './state.ts'
import { CELEBRATION_DESIGNS, CELEBRATION_URL, CelebrationAvatarUnavailable, drawCelebrationPicture, type CelebrationKind } from './celebrationArt.ts'
import './celebrationCard.css'

type Ui = { button: (label: string, cls: string, on: () => void) => HTMLElement }
const create = <K extends keyof HTMLElementTagNameMap>(tag: K, words = '') => {
  const n = document.createElement(tag); n.textContent = words; return n
}

// Small birthday-only frontispiece. It needs no avatar, canvas, or external image.
function cakeMark() {
  const ns = 'http://www.w3.org/2000/svg'
  const svg = document.createElementNS(ns, 'svg')
  svg.setAttribute('class', 'gd-celebration-cake')
  svg.setAttribute('viewBox', '0 0 132 94')
  svg.setAttribute('aria-hidden', 'true')
  svg.setAttribute('focusable', 'false')
  const piece = (tag: 'path' | 'rect' | 'ellipse', attrs: Record<string, string>) => {
    const n = document.createElementNS(ns, tag)
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v)
    svg.append(n)
  }
  piece('ellipse', { cx: '67', cy: '84', rx: '61', ry: '8', fill: '#13402c', opacity: '.23' })
  piece('ellipse', { cx: '67', cy: '79', rx: '58', ry: '10', fill: '#fff0ce', stroke: '#bf9a61' })
  piece('rect', { x: '20', y: '56', width: '94', height: '21', rx: '6', fill: '#c46570' })
  piece('path', { d: 'M20 59q0-7 9-8h76q9 1 9 8v5q-8 6-16 0-5-4-10 2-6 6-12-1-4-4-10 1-6 5-12-1-4-4-9 1-6 5-13-1-6-5-12 0z', fill: '#f9b9aa' })
  piece('rect', { x: '31', y: '38', width: '72', height: '18', rx: '6', fill: '#639b7d' })
  piece('path', { d: 'M31 40q0-6 7-7h58q7 1 7 7v5q-7 4-14 0-4-4-9 1-6 5-11-1-4-4-9 1-5 4-11-1-4-4-10 1-4 3-8-1z', fill: '#cce6ad' })
  for (const [x, y, color] of [[51, 21, '#b35c77'], [65, 15, '#3a7255'], [79, 21, '#b35c77']] as const) {
    piece('rect', { x: String(x), y: String(y), width: '5', height: String(36 - y), rx: '1.6', fill: color })
    piece('path', { d: `M${x + 2.5} ${y - 12} q7 6 3 10-3 3-6 0-4-4 3-10z`, fill: '#d4903b' })
  }
  piece('path', { d: 'M15 21l2 5 5 2-5 2-2 5-2-5-5-2 5-2zm107 13 1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5z', fill: '#bf9659' })
  return svg
}

// A captured picture must not survive a guest/account/save switch. Like the
// Daybook card, this guard is active only while this Profile UI is mounted.
class CelebrationOwnershipGuard extends HTMLElement {
  check?: () => void
  private readonly events = ['gd-auth-changed', 'storage', 'focus', 'pageshow']
  private readonly changed = () => this.check?.()
  private stop?: () => void
  connectedCallback() {
    for (const event of this.events) window.addEventListener(event, this.changed)
    this.stop = subscribe(this.changed)
    this.changed()
  }
  disconnectedCallback() {
    for (const event of this.events) window.removeEventListener(event, this.changed)
    this.stop?.(); this.stop = undefined
    this.dispatchEvent(new Event('gd-celebration-disconnect'))
  }
}
if (!customElements.get('gd-celebration-guard')) customElements.define('gd-celebration-guard', CelebrationOwnershipGuard)

/** Does not draw, save, copy, or share anything until the player taps its control. */
export function celebrationCardNodes(h: Ui, capture: () => string | null, say: (message: string) => void, ownsSave: () => boolean, kind: CelebrationKind) {
  const design = CELEBRATION_DESIGNS[kind]
  const filename = `grind-district-${kind}.png`
  const box = create('section'); box.className = 'gd-celebration-card'
  box.setAttribute('aria-label', design.label + ' picture')
  const heading = create('h4', design.label)
  const intro = create('p', kind === 'birthday' ? 'A birthday picture with your avatar. It does not show your name, age or birth date.' : 'A Web3 keepsake with your avatar and the story behind the milestone.')
  intro.className = 'gd-celebration-intro'
  const status = create('p'); status.className = 'gd-celebration-status'; status.setAttribute('role', 'status')
  const preview = create('div'); preview.className = 'gd-celebration-preview'; preview.hidden = true
  let url: string | undefined
  let version = 0, invalid = false
  const same = () => !invalid && ownsSave()
  const clear = () => {
    if (url) URL.revokeObjectURL(url)
    url = undefined; preview.replaceChildren(); preview.hidden = true
  }
  const make = h.button('Preview picture', 'ghost', () => {
    if (!same() || !box.isConnected || make.getAttribute('aria-busy') === 'true') return
    const pass = ++version
    const current = () => same() && box.isConnected && pass === version
    make.setAttribute('aria-busy', 'true'); clear(); status.textContent = 'Taking your avatar picture…'
    let portrait: string | null
    try { portrait = capture() } catch { portrait = null }
    void drawCelebrationPicture(kind, portrait).then(async canvas => {
      if (!current()) return
      const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/png'))
      if (!current()) return
      if (!blob) throw Error('Picture not encoded')
      const file = new File([blob], filename, { type: 'image/png' })
      const source = URL.createObjectURL(blob); url = source
      const img = create('img')
      img.src = source
      img.alt = design.label + '. ' + design.story + ' Your avatar stands next to the celebration artwork. The QR code opens Grind District.'
      img.width = 1080; img.height = 1350; img.decoding = 'async'
      const controls = create('div'); controls.className = 'gd-celebration-actions'
      const safe = () => current() && url === source && img.isConnected
      controls.append(h.button('Save picture', 'primary', () => {
        if (!safe()) return
        const a = create('a'); a.href = source; a.download = filename; a.click()
        say('Picture saved.')
      }))
      try {
        if (navigator.canShare?.({ files: [file] }) && typeof navigator.share === 'function') {
          controls.append(h.button('Share picture', 'ghost', () => {
            if (!safe()) return
            void navigator.share({ files: [file], title: design.label, text: design.caption + '\n' + CELEBRATION_URL }).catch((err: unknown) => {
              if (safe() && !(err instanceof Error && err.name === 'AbortError')) say('Use Save picture to share the file yourself.')
            })
          }))
        }
      } catch { /* The download still works if the device cannot share files. */ }
      const link = create('a', 'Play Grind District')
      link.href = CELEBRATION_URL; link.target = '_blank'; link.rel = 'noopener'
      const footer = create('p', 'Private preview. Nothing is posted automatically.'); footer.className = 'gd-celebration-intro'
      preview.append(img, controls, footer, link); preview.hidden = false
      status.textContent = ''; make.textContent = 'Refresh picture'
    }).catch((e: unknown) => {
      if (current()) status.textContent = e instanceof CelebrationAvatarUnavailable
        ? 'Your avatar isn’t ready for a picture. Return to the city, then try again.'
        : 'Could not make the picture. Please try again.'
    }).finally(() => { if (pass === version) make.removeAttribute('aria-busy') })
  })
  const guard = document.createElement('gd-celebration-guard') as CelebrationOwnershipGuard
  guard.check = () => {
    if (same()) return
    invalid = true; version++; clear(); make.hidden = true
    status.textContent = 'Reopen your own Profile to make this picture.'
  }
  // Also revoke the temporary object URL if the entire Profile is removed.
  guard.addEventListener('gd-celebration-disconnect', () => {
    version++; clear(); make.removeAttribute('aria-busy')
    make.textContent = 'Preview picture'; status.textContent = ''
  })
  box.append(guard)
  if (kind === 'birthday') {
    const lead = create('div'); lead.className = 'gd-celebration-birthday-lead'
    const words = create('div'); words.append(heading, intro)
    lead.append(words, cakeMark()); box.append(lead)
  } else box.append(heading, intro)
  box.append(make, status, preview)
  return { box }
}
