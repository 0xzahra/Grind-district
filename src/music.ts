// Theme music: "Market Velocity", supplied by the game's owner. It starts with the first tap on the title screen
// (browsers allow sound only after a tap), keeps playing through the intro and into the city without a break
// (one audio element for the whole session), and fades in. On unless the player turned it off in Settings;
// remembers on/off and volume; pauses while the tab is hidden.
const PREF = 'gd.music', LEVEL = 'gd.music.volume'
const TRACK = '/assets/audio/market-velocity.mp3'
let audio: HTMLAudioElement | null = null
const read = (k: string) => { try { return localStorage.getItem(k) } catch { return null } }
const write = (k: string, v: string) => { try { localStorage.setItem(k, v) } catch { /* session only */ } }
let volume = Math.max(0, Math.min(100, Number(read(LEVEL) ?? '40') || 0))
export const musicOn = () => read(PREF) !== 'off'
/** The music as a MediaStream (for the skit recorder), where the browser can capture an audio element. */
export function musicTap(): MediaStream | null {
  const a = audio as (HTMLAudioElement & { captureStream?: () => MediaStream; mozCaptureStream?: () => MediaStream }) | null
  if (!a || a.paused) return null
  try { return a.captureStream?.() ?? a.mozCaptureStream?.() ?? null } catch { return null }
}
export const musicPlaying = () => !!audio && !audio.paused
export const musicVolume = () => volume
// Changing the volume, switching music back on or finishing the delayed mobile
// start must not undo the mix while a voice is still playing.
let dialogue = false, scene = false
export const musicDucked = () => dialogue || scene
export const scenePlaying = () => scene
const level = () => (volume / 100) * 0.6 * (musicDucked() ? 0.25 : 1)
let fade = 0
function fadeTo(a: HTMLAudioElement, target: number, steps: number, ms: number): void {
  window.clearInterval(fade)
  const start = a.volume
  let step = 0
  // Bound the timer even on devices where hardware controls element volume.
  fade = window.setInterval(() => {
    if (++step >= steps) { window.clearInterval(fade); a.volume = target }
    else a.volume = start + (target - start) * (step / steps)
  }, ms)
}
function el(): HTMLAudioElement {
  if (!audio) {
    audio = new Audio(TRACK)
    audio.loop = true
    const notify = () => window.dispatchEvent(new Event('gd:music-change'))
    audio.addEventListener('play', notify)
    audio.addEventListener('pause', notify)
    audio.preload = 'auto'
    document.addEventListener('visibilitychange', () => { if (document.hidden) audio?.pause(); else if (musicOn()) void audio?.play().catch(() => {}) })
  }
  return audio
}
const start = () => { const a = el(); if (!a.paused) return; a.volume = 0; fadeTo(a, level(), 20, 60); void a.play().catch(() => {}) }
// Phones and slow connections: the 2.8 MB track would download alongside the city and slow its opening, so on
// the first tap the element is only unlocked (a play/pause inside the tap, nothing buffered) and the music
// starts once the city is on screen.
const phoneOrSlow = () => {
  const c = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection
  return !!c?.saveData || /(^|-)(2g|3g)$/.test(c?.effectiveType ?? '') || (typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches)
}
let cityUp = false
if (typeof window !== 'undefined') window.addEventListener('gd:revealed', () => { cityUp = true }, { once: true })
const startSoon = () => {
  if (cityUp || !phoneOrSlow()) { start(); return }
  const a = el()
  a.preload = 'none'
  try { const p = a.play(); a.pause(); void p?.catch(() => {}) } catch { /* unlock only */ }
  window.addEventListener('gd:revealed', () => window.setTimeout(() => { if (musicOn()) start() }, 1500), { once: true })
}
export function setMusicVolume(v: number): void { volume = Math.max(0, Math.min(100, v)); write(LEVEL, String(volume)); window.clearInterval(fade); if (audio) audio.volume = level(); void import('./ambient-audio.ts').then((a) => a.syncAmbientToMusic()).catch(() => {}) }
/** Fast dip, gentler release. A cancelled line never raises a lesson or flight's background. */
export function duckMusic(on: boolean, source: 'dialogue' | 'scene' = 'scene'): void {
  const before = musicDucked()
  if (source === 'dialogue') dialogue = on
  else {
    scene = on
    if (on) window.dispatchEvent(new Event('gd:scene-audio'))
  }
  if (before === musicDucked()) return
  window.dispatchEvent(new Event('gd:mix-change'))
  if (!audio) return
  if (audio.paused) { window.clearInterval(fade); audio.volume = level(); return }
  if (on) fadeTo(audio, Math.min(audio.volume, level()), 4, 20)
  else fadeTo(audio, level(), 16, 25)
}
/** Call only from a tap handler. Returns false if the browser refused playback. */
export async function setMusic(on: boolean): Promise<boolean> {
  write(PREF, on ? 'on' : 'off')
  if (!on) { window.clearInterval(fade); audio?.pause(); void import('./ambient-audio.ts').then((a) => a.syncAmbientToMusic()).catch(() => {}); return true }
  try { const a = el(); a.volume = level(); await a.play(); void import('./ambient-audio.ts').then((m) => m.syncAmbientToMusic()).catch(() => {}); return true } catch { write(PREF, 'off'); return false }
}
let armed = false
/** Start on the first tap or key of the session (title screen or city); nothing plays before a gesture. */
export function resumeMusicOnFirstTap(): void {
  if (armed || !musicOn()) return
  armed = true
  const go = (event:Event) => {
    if (event.target instanceof Element && event.target.closest('.en-theme')) return
    window.removeEventListener('pointerdown', go)
    window.removeEventListener('keydown', go)
    // The title music key handles its own activation. Avoid a play/pause double toggle.
    if (event.target instanceof Element && event.target.closest('.en-music')) return
    if (musicOn()) startSoon()
  }
  window.addEventListener('pointerdown', go, { passive: true })
  window.addEventListener('keydown', go)
}
