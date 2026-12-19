// Zahra Mentor as a silent "peeping" companion, in the style of the HackQuest
// peeping quack. While idle she only peeks in from the middle-right edge of the
// screen with no text at all. Tapping her opens a mentor card that holds her
// current tip, and tapping her inside the card gets a playful reply.

import { speakGuide, voiceFor } from './speech.ts'
import './zahraPeep.css'

type Peep = {
  root: HTMLButtonElement
  shade: HTMLElement
  panel: HTMLDialogElement
  line: HTMLElement
  quipIndex: number
  stopVoice: () => void
  paintVoice: () => void
}

const quips = [
  'Hehe, you found me peeking!',
  'I am right here if you get stuck.',
  'Peekaboo! Want a hint?',
  'You are doing great, keep exploring.',
  'Tap Hint and I will point you to something fun.',
]

let peep: Peep | null = null
let owners = 0
let current = ''
let hintHandler: (() => string) | null = null
let watcher: MutationObserver | null = null

// Same preference the old Zahra guide bar used: the Settings voices switch and lesson sound.
const quiet = () => {
  try { return localStorage.getItem('gd.voices') === 'off' || localStorage.getItem('gd.lessonVoice') === 'off' }
  catch { return false }
}

const speakerIcon = (off: boolean) =>
  '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4z" fill="currentColor"/>'
  + (off
    ? '<path d="M16 9.5l5 5m0-5l-5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/>'
    : '<path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/>')
  + '</svg>'

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = '') => {
  const node = document.createElement(tag)
  if (cls) node.className = cls
  if (text) node.textContent = text
  return node
}

// Keep the peeker and its card in the top layer so they sit above modal dialogs
// such as the Playground and the practice desks. Re-showing moves them to the end
// of the top layer whenever a newer dialog opens.
function raise(node: HTMLElement) {
  const anyNode = node as HTMLElement & { showPopover?: () => void; hidePopover?: () => void }
  if (!('showPopover' in node)) return
  try {
    if (node.matches(':popover-open')) anyNode.hidePopover?.()
    anyNode.showPopover?.()
  } catch { /* popover unsupported, fixed positioning still applies */ }
}

function hideShade() {
  const shade = peep?.shade as (HTMLElement & { hidePopover?: () => void }) | undefined
  try { if (shade?.matches(':popover-open')) shade.hidePopover?.() } catch { /* ignore */ }
}

function topHost(): HTMLElement {
  const open = [...document.querySelectorAll<HTMLDialogElement>('dialog[open]')]
  return open.length ? open[open.length - 1] : document.body
}

function place() {
  if (!peep) return
  const host = peep.panel.open ? peep.panel : topHost()
  if (peep.root.parentElement !== host) host.append(peep.root)
  if (!peep.panel.open && peep.panel.parentElement !== host) host.append(peep.panel)
  raise(peep.root)
}

function build(): Peep {
  const root = el('button', 'gd-peep')
  root.type = 'button'
  root.setAttribute('aria-label', 'Open Zahra Mentor')
  root.setAttribute('aria-haspopup', 'dialog')
  root.setAttribute('popover', 'manual')
  const pic = el('img', 'gd-peep-pic')
  pic.src = '/notify/zahra.png'
  pic.alt = ''
  pic.draggable = false
  root.append(pic)

  const shade = el('div', 'gd-peep-shade')
  shade.setAttribute('popover', 'manual')
  shade.setAttribute('aria-hidden', 'true')

  const panel = el('dialog', 'gd-peep-card')
  panel.setAttribute('aria-label', 'Zahra Mentor')
  panel.setAttribute('popover', 'manual')
  const head = el('div', 'gd-peep-head')
  head.append(el('strong', 'gd-peep-title', 'Zahra Mentor'))
  const close = el('button', 'gd-peep-close', '\u00d7')
  close.type = 'button'
  close.setAttribute('aria-label', 'Close Zahra Mentor')
  head.append(close)
  const stage = el('div', 'gd-peep-stage')
  const bubble = el('p', 'gd-peep-bubble')
  bubble.setAttribute('role', 'status')
  const avatar = el('button', 'gd-peep-avatar')
  avatar.type = 'button'
  avatar.setAttribute('aria-label', 'Tap Zahra for a playful reply')
  const full = el('img')
  full.src = '/notify/zahra.png'
  full.alt = ''
  full.draggable = false
  avatar.append(full)
  stage.append(bubble, avatar, el('span', 'gd-peep-name', 'Zahra'))
  const foot = el('div', 'gd-peep-foot')
  const replay = el('button', 'gd-peep-voice gd-peep-replay')
  replay.type = 'button'
  const mute = el('button', 'gd-peep-voice gd-peep-mute')
  mute.type = 'button'
  const hint = el('button', 'gd-peep-hint', 'Hint')
  hint.type = 'button'
  foot.append(replay, hint, mute)
  const note = el('p', 'gd-peep-note')
  note.setAttribute('role', 'status')
  panel.append(head, stage, foot, note)

  const p: Peep = { root, shade, panel, line: bubble, quipIndex: 0, stopVoice: () => {}, paintVoice: () => {} }

  // Voice: only ever started from a tap inside the open card, never while she peeps.
  let muted = false
  let stopAudio: (() => void) | null = null
  let active = false
  const paintVoice = () => {
    const off = quiet() || muted
    replay.innerHTML = speakerIcon(false) + '<span>' + (active ? 'Stop' : 'Replay') + '</span>'
    replay.setAttribute('aria-label', active ? 'Stop Zahra’s voice' : 'Replay Zahra’s voice')
    replay.disabled = off
    mute.innerHTML = speakerIcon(off) + '<span>' + (off ? 'Unmute' : 'Mute') + '</span>'
    mute.setAttribute('aria-label', quiet() ? 'Voices are off in Settings' : muted ? 'Unmute Zahra’s voice' : 'Mute Zahra’s voice')
    mute.setAttribute('aria-pressed', String(off))
    mute.disabled = quiet()
    if (quiet()) note.textContent = 'Voices are off in Settings.'
    else if (note.dataset.keep !== '1') note.textContent = ''
    panel.classList.toggle('gd-peep-talking', active)
  }
  const stopVoice = () => {
    const stop = stopAudio
    stopAudio = null
    active = false
    stop?.()
    paintVoice()
  }
  const onVoice = (event: Event) => {
    const { who, on } = (event as CustomEvent).detail ?? {}
    if (!active) return
    if (who !== 'zahra' || !on) { stopAudio = null; active = false; window.removeEventListener('gd:voice', onVoice); paintVoice() }
  }
  const sayAloud = (text: string) => {
    note.dataset.keep = ''
    if (!panel.open || !text.trim()) return
    if (quiet() || muted) { stopVoice(); return }
    stopVoice()
    if (voiceFor(text, { voice: 'zahra' }) === 'none') {
      note.textContent = 'Voice unavailable on this device. You can still read the tip.'
      note.dataset.keep = '1'
    }
    active = true
    stopAudio = speakGuide(text)
    window.addEventListener('gd:voice', onVoice)
    paintVoice()
  }
  p.stopVoice = stopVoice
  p.paintVoice = paintVoice
  replay.onclick = e => {
    e.stopPropagation()
    if (active) stopVoice()
    else sayAloud(bubble.textContent ?? '')
  }
  mute.onclick = e => {
    e.stopPropagation()
    muted = !muted
    if (muted) stopVoice()
    else { paintVoice(); sayAloud(bubble.textContent ?? '') }
  }

  const closePanel = () => {
    if (!panel.open) return
    stopVoice()
    note.dataset.keep = ''
    panel.open = false
    hideShade()
    root.hidden = false
    place()
    root.focus({ preventScroll: true })
  }
  const openPanel = () => {
    bubble.textContent = current || 'Tap Hint and I will point you to something fun.'
    if (!current) current = bubble.textContent
    bubble.classList.remove('gd-peep-quip')
    root.hidden = true
    const host = topHost()
    if (panel.parentElement !== host) host.append(panel)
    panel.open = true
    if (shade.parentElement !== host) host.append(shade)
    raise(shade)
    raise(panel)
    close.focus({ preventScroll: true })
    // Called straight from the tap so phones allow the sound.
    paintVoice()
    sayAloud(bubble.textContent ?? '')
  }
  root.onclick = e => { e.stopPropagation(); openPanel() }
  close.onclick = e => { e.stopPropagation(); closePanel() }
  avatar.onclick = e => {
    e.stopPropagation()
    bubble.textContent = quips[p.quipIndex % quips.length]
    p.quipIndex++
    bubble.classList.remove('gd-peep-quip')
    void bubble.offsetWidth
    bubble.classList.add('gd-peep-quip')
    avatar.classList.remove('gd-peep-bounce')
    void avatar.offsetWidth
    avatar.classList.add('gd-peep-bounce')
    sayAloud(bubble.textContent ?? '')
  }
  hint.onclick = e => {
    e.stopPropagation()
    if (hintHandler) current = hintHandler() || current
    bubble.textContent = current
    bubble.classList.remove('gd-peep-quip')
    sayAloud(current)
  }
  panel.addEventListener('keydown', e => {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closePanel() }
  })
  shade.addEventListener('click', e => { e.stopPropagation(); closePanel() })
  return p
}

/** Show the silent peeping Zahra. Call the returned function when the owner closes. */
export function openZahraPeep(opts: { hint?: () => string } = {}) {
  owners++
  hintHandler = opts.hint ?? hintHandler
  if (!peep) peep = build()
  peep.root.hidden = peep.panel.open
  place()
  if (!watcher) {
    watcher = new MutationObserver(() => { if (peep && owners > 0) place() })
    watcher.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['open'] })
  }
  let released = false
  return () => {
    if (released) return
    released = true
    owners = Math.max(0, owners - 1)
    if (owners > 0 || !peep) return
    peep.stopVoice()
    peep.panel.open = false
    peep.root.remove()
    peep.panel.remove()
    hideShade()
    peep.shade.remove()
    watcher?.disconnect()
    watcher = null
    hintHandler = null
  }
}

/** Store the latest contextual mentor line. It is only shown inside the card. */
export function setZahraPeepLine(text: string) {
  if (!text) return
  current = text
  if (peep?.panel.open && !peep.line.classList.contains('gd-peep-quip-hold')) {
    peep.line.textContent = text
  }
}
