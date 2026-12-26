import { mentorFigure, mentorIcon } from './mentorAppearance.ts'
// Zahra Mentor as a silent "peeping" companion, in the style of the HackQuest
// peeping quack. While idle she only peeks in from the middle-right edge of the
// screen with no text at all. Tapping her opens a mentor card that holds her
// current tip, and tapping her inside the card gets a playful reply.

import { areaCues, coachCues } from './coachCues.ts'
import { isEnglish } from './i18n.ts'
import { ZAHRA_CLIPS } from './zahraVoice.ts'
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
let recordingSpace: string | undefined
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
  // The Playground Wallet dialog fills a phone screen, so tuck the bubble away
  // while it is open and bring it back when the wallet closes.
  peep.root.classList.toggle('gd-peep-tucked', !!document.querySelector('dialog.wallet-training[open]'))
  raise(peep.root)
  positionBubble()
}


// Dragging: the round bubble can be moved anywhere on screen with mouse or touch.
// Moving more than 6px counts as a drag (no card opens); a shorter press is a tap.
const POS_KEY = 'gd.zahra.pos'
const EDGE = 8
const DRAG_PX = 6
type Pos = { x: number; y: number }
let savedPos: Pos | null | undefined
function readPos(): Pos | null {
  if (savedPos !== undefined) return savedPos
  savedPos = null
  try {
    const raw = localStorage.getItem(POS_KEY)
    const p = raw ? JSON.parse(raw) : null
    if (p && Number.isFinite(p.x) && Number.isFinite(p.y)) savedPos = { x: p.x, y: p.y }
  } catch { /* storage blocked */ }
  return savedPos
}
function clampPos(x: number, y: number, size: number): Pos {
  const maxX = Math.max(EDGE, innerWidth - size - EDGE)
  const maxY = Math.max(EDGE, innerHeight - size - EDGE)
  return { x: Math.min(maxX, Math.max(EDGE, x)), y: Math.min(maxY, Math.max(EDGE, y)) }
}
function putPos(root: HTMLElement, p: Pos) {
  root.style.setProperty('left', `${Math.round(p.x)}px`, 'important')
  root.style.setProperty('top', `${Math.round(p.y)}px`, 'important')
}
/** Place the bubble at the saved spot, or middle-right by default, always inside the screen. */
function positionBubble() {
  if (!peep) return
  const root = peep.root
  const size = root.offsetWidth || (innerWidth <= 480 ? 56 : 64)
  const saved = readPos()
  // The free-position default should not cover a practice button. Use a reserved
  // header slot on phones; an explicitly dragged position remains the user's choice.
  const dock = root.parentElement?.matches('dialog.gd-pg, dialog.gd-chart-lab')
    ? root.parentElement.querySelector<HTMLElement>('.gd-pg-mentor-dock') : null
  const box = dock?.getBoundingClientRect()
  const docked = box && box.width >= size && box.height >= size
    ? { x: box.left + (box.width-size)/2, y: box.top + (box.height-size)/2 } : null
  const want = saved ?? docked ?? { x: innerWidth - size - 12, y: (innerHeight - size) / 2 }
  putPos(root, clampPos(want.x, want.y, size))
}
function enableDrag(root: HTMLElement, wasDrag: () => void) {
  let drag: { id: number; sx: number; sy: number; ox: number; oy: number; moved: boolean } | null = null
  root.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    root.dispatchEvent(new Event('gd-peep-press'))
    const r = root.getBoundingClientRect()
    drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, ox: r.left, oy: r.top, moved: false }
    try { root.setPointerCapture(e.pointerId) } catch { /* ignore */ }
  })
  root.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return
    const dx = e.clientX - drag.sx, dy = e.clientY - drag.sy
    if (!drag.moved && Math.hypot(dx, dy) <= DRAG_PX) return
    drag.moved = true
    root.classList.add('gd-peep-dragging')
    putPos(root, clampPos(drag.ox + dx, drag.oy + dy, root.offsetWidth))
    e.preventDefault()
  })
  const end = (e: PointerEvent) => {
    if (!drag || e.pointerId !== drag.id) return
    const moved = drag.moved && e.type === 'pointerup'
    drag = null
    root.classList.remove('gd-peep-dragging')
    try { if (root.hasPointerCapture(e.pointerId)) root.releasePointerCapture(e.pointerId) } catch { /* ignore */ }
    if (!moved) { if (e.type === 'pointercancel') return; return }
    wasDrag()
    const r = root.getBoundingClientRect()
    const size = root.offsetWidth
    savedPos = clampPos(r.left, r.top, size)
    putPos(root, savedPos)
    try { localStorage.setItem(POS_KEY, JSON.stringify({ x: Math.round(savedPos.x), y: Math.round(savedPos.y) })) } catch { /* ignore */ }
  }
  root.addEventListener('pointerup', end)
  root.addEventListener('pointercancel', end)
  root.addEventListener('dragstart', e => e.preventDefault())
}
if (typeof window !== 'undefined') {
  const reclamp = () => positionBubble()
  window.addEventListener('resize', reclamp)
  window.addEventListener('orientationchange', reclamp)
  window.addEventListener('pagehide', () => peep?.stopVoice())
  window.addEventListener('gd:lang', () => peep?.stopVoice())
  window.addEventListener('storage', e => {
    if (!e.key || e.key === 'gd.voices' || e.key === 'gd.lessonVoice') peep?.stopVoice()
  })
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) peep?.stopVoice()
  })
}


// Existing Campus clips only. The matching transcript is a separate tip, so
// context-specific live text never gets read with mismatched audio.
const recordings = new Map<string, readonly [key: string, text: string]>([
  ['home', ['beb70d20', coachCues.select]],
  ['chart', ['3902c697', 'Reading the trade screen: the chart is made of candles, each one a slice of time with its open, high, low and close. Green closed higher than it opened, red lower.']],
  ['wallets', ['d3741e1c', 'Check the address before you send: copy-paste malware and look-alike addresses exist.']],
  ['spot', ['19ac4e85', areaCues.spot]],
  ['perps', ['7dbe82db', areaCues.perps]],
  ['defi', ['5d7bf3dd', areaCues.defi]],
  ['p2p', ['495ff6bf', areaCues.p2p]],
  ['agents', ['0d35a967', areaCues.robot]],
  ['dao', ['362d8e82', areaCues.governance]],
  ['nft', ['bbe68b6c', areaCues.creator]],
])
function currentRecording() {
  const entry = recordingSpace && isEnglish() ? recordings.get(recordingSpace) : undefined
  return entry && ZAHRA_CLIPS.has(entry[0]) ? entry : undefined
}

function build(): Peep {
  const root = el('button', 'gd-peep')
  root.type = 'button'
  root.setAttribute('aria-label', 'Open Zahra Mentor')
  root.setAttribute('aria-haspopup', 'dialog')
  root.setAttribute('popover', 'manual')
  root.setAttribute('title', '')
  const pic = el('img', 'gd-peep-pic')
  // The Studio portrait has a deliberately light backing and face-centred framing.
  pic.src = __STUDIO_TITLE__ ? mentorIcon : mentorFigure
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
  full.src = __STUDIO_TITLE__ ? mentorIcon : mentorFigure
  full.alt = ''
  full.draggable = false
  avatar.append(full)
  stage.append(avatar, bubble)
  const recording = el('details', 'gd-peep-recording')
  recording.hidden = true
  recording.lang = 'en'
  recording.append(el('summary', '', 'Read the recorded tip'))
  const transcript = el('p')
  transcript.id = 'gd-peep-recorded-transcript'
  recording.append(transcript)
  const foot = el('div', 'gd-peep-foot')
  const replay = el('button', 'gd-peep-voice gd-peep-replay')
  replay.type = 'button'
  replay.setAttribute('aria-describedby', transcript.id)
  const mute = el('button', 'gd-peep-voice gd-peep-mute')
  mute.type = 'button'
  const hint = el('button', 'gd-peep-hint', 'Hint')
  hint.type = 'button'
  foot.append(replay, hint, mute)
  const note = el('p', 'gd-peep-note')
  note.setAttribute('role', 'status')
  panel.append(head, stage, foot, recording, note)

  const p: Peep = { root, shade, panel, line: bubble, quipIndex: 0, stopVoice: () => {}, paintVoice: () => {} }

  let muted = false
  let audio: HTMLAudioElement | null = null
  let activeKey: string | undefined
  const paintVoice = () => {
    const tip = currentRecording()
    const off = quiet() || muted
    recording.hidden = replay.hidden = mute.hidden = !tip
    transcript.textContent = tip?.[1] ?? ''
    replay.innerHTML = speakerIcon(false) + '<span>' + (audio ? 'Stop' : 'Listen') + '</span>'
    replay.setAttribute('aria-label', audio ? 'Stop recorded tip' : 'Listen to recorded tip')
    replay.disabled = off || !tip
    mute.innerHTML = speakerIcon(off) + '<span>' + (off ? 'Unmute' : 'Mute') + '</span>'
    mute.setAttribute('aria-label', quiet() ? 'Voices are off in Settings' : muted ? 'Unmute Zahra’s voice' : 'Mute Zahra’s voice')
    mute.setAttribute('aria-pressed', String(off))
    mute.disabled = quiet()
    if (tip && quiet()) note.textContent = 'Voices are off in Settings.'
    else if (!tip || note.dataset.keep !== '1') note.textContent = ''
    panel.classList.toggle('gd-peep-talking', !!audio)
  }
  const stopVoice = () => {
    const previous = audio
    audio = null
    activeKey = undefined
    if (previous) {
      previous.onended = previous.onerror = null
      previous.pause()
      previous.removeAttribute('src')
    }
    note.dataset.keep = ''
    paintVoice()
  }
  const updateVoice = () => {
    if (audio && (quiet() || currentRecording()?.[0] !== activeKey)) stopVoice()
    else paintVoice()
  }
  const playRecording = () => {
    const tip = currentRecording()
    if (!panel.open || !tip || quiet() || muted) return
    stopVoice()
    const media = new Audio()
    audio = media
    activeKey = tip[0]
    const fail = () => {
      if (audio !== media) return
      stopVoice()
      note.textContent = 'The recording couldn’t play. You can still read the tip.'
      note.dataset.keep = '1'
    }
    media.onended = () => { if (audio === media) stopVoice() }
    media.onerror = fail
    try {
      media.src = `/assets/voice/zahra/${tip[0]}.mp3`
      void media.play().catch(fail)
    } catch { fail() }
    paintVoice()
  }
  p.stopVoice = stopVoice
  p.paintVoice = updateVoice
  replay.onclick = e => {
    e.stopPropagation()
    if (audio) stopVoice()
    else playRecording()
  }
  mute.onclick = e => {
    e.stopPropagation()
    muted = !muted
    if (muted) stopVoice()
    else paintVoice()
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
    // Opening the card is silent; Listen starts the matching recording.
    paintVoice()
  }
  let dragged = false
  enableDrag(root, () => { dragged = true })
  root.addEventListener('gd-peep-press', () => { dragged = false })
  root.onclick = e => {
    e.stopPropagation()
    if (dragged) { dragged = false; return }
    openPanel()
  }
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
    stopVoice()
  }
  hint.onclick = e => {
    e.stopPropagation()
    if (hintHandler) current = hintHandler() || current
    bubble.textContent = current
    bubble.classList.remove('gd-peep-quip')
    stopVoice()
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
    recordingSpace = undefined
  }
}

/** Store the latest contextual mentor line. It is only shown inside the card. */
export function setZahraPeepLine(text: string, space?: string) {
  if (!text) return
  current = text
  recordingSpace = space
  if (peep?.panel.open && !peep.line.classList.contains('gd-peep-quip-hold')) {
    peep.line.textContent = text
  }
  peep?.paintVoice()
}
