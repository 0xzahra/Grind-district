// Zahra Mentor as a silent "peeping" companion, in the style of the HackQuest
// peeping quack. While idle she only peeks in from the middle-right edge of the
// screen with no text at all. Tapping her opens a mentor card that holds her
// current tip, and tapping her inside the card gets a playful reply.

import './zahraPeep.css'

type Peep = {
  root: HTMLButtonElement
  shade: HTMLElement
  panel: HTMLDialogElement
  line: HTMLElement
  quipIndex: number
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
  const hint = el('button', 'gd-peep-hint', 'Hint')
  hint.type = 'button'
  foot.append(hint)
  panel.append(head, stage, foot)

  const p: Peep = { root, shade, panel, line: bubble, quipIndex: 0 }

  const closePanel = () => {
    if (!panel.open) return
    panel.open = false
    hideShade()
    root.hidden = false
    place()
    root.focus({ preventScroll: true })
  }
  const openPanel = () => {
    bubble.textContent = current
    bubble.classList.remove('gd-peep-quip')
    root.hidden = true
    const host = topHost()
    if (panel.parentElement !== host) host.append(panel)
    panel.open = true
    if (shade.parentElement !== host) host.append(shade)
    raise(shade)
    raise(panel)
    close.focus({ preventScroll: true })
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
  }
  hint.onclick = e => {
    e.stopPropagation()
    if (hintHandler) current = hintHandler() || current
    bubble.textContent = current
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
