// The interface uses a separate, lazily unlocked audio context. It never starts,
// suspends or alters the city's ambience, music or recorded narration.
let ctx: AudioContext | undefined
let mounted = false
let lastHover = 0

function level(): number {
  if (document.hidden) return 0
  try {
    if (localStorage.getItem('grind-district-ambient') === 'off') return 0
    const saved = Number(localStorage.getItem('grind-district-ambient-volume') ?? '55')
    return Number.isFinite(saved) ? Math.min(100, Math.max(0, saved)) / 100 : .55
  } catch { return .55 }
}

function cue(from: number, to: number, duration: number, amount: number, delay = 0, type: OscillatorType = 'triangle'): void {
  const volume = level()
  if (!ctx || ctx.state !== 'running' || !volume) return
  const at = ctx.currentTime + delay
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(from, at)
  osc.frequency.exponentialRampToValueAtTime(to, at + duration)
  gain.gain.setValueAtTime(.0001, at)
  gain.gain.linearRampToValueAtTime(amount * volume, at + .003)
  gain.gain.exponentialRampToValueAtTime(.0001, at + duration)
  osc.connect(gain).connect(ctx.destination)
  osc.onended = () => { osc.disconnect(); gain.disconnect() }
  osc.start(at)
  osc.stop(at + duration)
}

export const playHover = () => cue(1800, 1440, .012, .022)
export const playClick = () => cue(420, 180, .028, .075)
export const playOpen = () => cue(210, 520, .11, .032, 0, 'sine')
export const playClose = () => cue(450, 170, .09, .028, 0, 'sine')
export function playReward(): void {
  cue(523.25, 523.25, .15, .062, 0, 'sine')
  cue(783.99, 783.99, .20, .05, .095, 'sine')
}

export function mountUiSfx(): void {
  if (mounted) return
  mounted = true
  const selector = '#rail-toggle, #cc-dismiss, #nav .cc-grid button, #cc-sheet-back'
  const target = (e: Event) => e.target instanceof Element ? e.target.closest<HTMLButtonElement>(selector) : null
  const click = (button: HTMLButtonElement) => {
    if (button.id === 'rail-toggle') {
      if (button.getAttribute('aria-expanded') === 'true') playClose()
      else playOpen()
    } else if (button.id === 'cc-dismiss' || button.id === 'cc-sheet-back') playClose()
    else playClick()
  }
  document.addEventListener('pointerover', (e) => {
    const button = target(e)
    if (e.pointerType !== 'mouse' || !button || button.disabled || button.closest('[inert]') ||
      (e.relatedTarget instanceof Node && button.contains(e.relatedTarget))) return
    const now = performance.now()
    if (now - lastHover > 75) { lastHover = now; playHover() }
  }, { passive: true })
  document.addEventListener('click', (e) => {
    const button = target(e)
    if (!e.isTrusted || !button || button.disabled || !level()) return
    try { ctx ??= new AudioContext() } catch { return }
    // Capture the transition while the toggle still has its previous state.
    const expanded = button.id === 'rail-toggle' ? button.getAttribute('aria-expanded') === 'true' : null
    const play = () => expanded === null ? click(button) : expanded ? playClose() : playOpen()
    if (ctx.state === 'running') play()
    else void ctx.resume().then(play).catch(() => {})
  }, { capture: true })
  window.addEventListener('gd:ui-reward', playReward)
}
