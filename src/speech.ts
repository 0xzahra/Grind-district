// Spoken lines for the city's people: Zahra while she onboards you, residents when they talk to you, the server at
// the Grind Ring stand. Uses the phone's own text-to-speech voices (nothing to download). A woman's voice for
// women, a man's for men, each person with their own pitch. Music dips while someone speaks. Settings has a
// Voices switch; it is on unless the player turned it off.
import { duckMusic } from './music.ts'
import { ZAHRA_CLIPS } from './zahraVoice.ts'
import { isEnglish, speechLang, untranslated, isTranslation, sourceOf } from './i18n.ts'
const PREF = 'gd.voices'
const read = () => { try { return localStorage.getItem(PREF) } catch { return null } }
export const voicesOn = () => read() !== 'off' && typeof speechSynthesis !== 'undefined'
const clipsOn = () => read() !== 'off'
// Zahra's recorded voice (scripts/gen-zahra-voice.py, a neural voice): the same warm voice on every phone. The owner
// brought it back on 3 Dec (after choosing the device voice on 1 Dec); lines not yet recorded use the device voice.
const ZAHRA_RECORDED = true
const norm = (t: string) => t.replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/[\u2013\u2014]/g, '-').replace(/\u2026/g, '...').split(/\s+/).filter(Boolean).join(' ').trim().toLowerCase()
export function clipKey(t: string): string { let h = 0x811c9dc5; for (const ch of norm(t)) { h ^= ch.codePointAt(0)!; h = Math.imul(h, 0x01000193) >>> 0 } return h.toString(16).padStart(8, '0') }
// One audio player for every recorded line, unlocked by the player's first tap: iPhones refuse to start sound
// from a fresh player outside a tap, which silenced Watch (it moves to the next card by itself) after card one.
let player: HTMLAudioElement | null = null
let playToken = 0
/** Who is speaking right now (a recorded clip or the phone's voice), so a stop can tell the face to close. */
let nowName: string | null = null
const began = (my: number, name: string): boolean => { if (my !== playToken) return false; nowName = name; duck(true); talking(name, true); return true }
const ended = (my: number): void => { if (my !== playToken || !nowName) return; const n = nowName; nowName = null; duck(false); talking(n, false) }
const audioEl = (): HTMLAudioElement => (player ??= Object.assign(new Audio(), { preload: 'auto' }))
/** A twentieth of a second of silence, made on the spot (no file to fetch), to unlock the player on a tap. */
function silence(): string {
  const n = 800, b = new ArrayBuffer(44 + n * 2), v = new DataView(b)
  const s = (o: number, t: string) => { for (let i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)) }
  s(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); s(8, 'WAVE'); s(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true)
  v.setUint32(24, 16000, true); v.setUint32(28, 32000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); s(36, 'data'); v.setUint32(40, n * 2, true)
  return URL.createObjectURL(new Blob([b], { type: 'audio/wav' }))
}
if (typeof window !== 'undefined' && typeof Audio !== 'undefined') {
  const unlock = () => {
    window.removeEventListener('pointerdown', unlock, true); window.removeEventListener('keydown', unlock, true)
    try { const a = audioEl(); if (!nowName && !a.src) { a.muted = true; a.src = silence(); void a.play().then(() => { a.pause(); a.muted = false }).catch(() => { a.muted = false }) } } catch { /* no audio here */ }
  }
  window.addEventListener('pointerdown', unlock, true); window.addEventListener('keydown', unlock, true)
}
/** Tells the cards who is talking, so Zahra's face can show she is speaking. */
const talking = (who: string, on: boolean) => window.dispatchEvent(new CustomEvent('gd:voice', { detail: { who, on } }))
export function setVoices(on: boolean): void { try { localStorage.setItem(PREF, on ? 'on' : 'off') } catch { /* session only */ } if (!on) stopSpeaking() }

let voices: SpeechSynthesisVoice[] = []
let all: SpeechSynthesisVoice[] = []
const load = () => { try { all = speechSynthesis.getVoices(); voices = all.filter((v) => v.lang.toLowerCase().startsWith('en')) } catch { all = []; voices = [] } }
if (typeof speechSynthesis !== 'undefined') { load(); speechSynthesis.addEventListener?.('voiceschanged', load) }

// Names the common phone and desktop voices go by, so a woman never gets a man's voice.
const FEMALE = /female|woman|samantha|karen|moira|tessa|fiona|victoria|zira|hazel|susan|serena|allison|ava|joanna|salli|kimberly|libby|sonia|aria|jenny|natasha|google uk english female|google us english/i
const MALE = /male|man\b|daniel|alex|fred|oliver|arthur|george|david|mark|guy|ryan|thomas|rishi|aaron|google uk english male/i
// Native-sounding voices first: the phone's natural / neural / premium voices before the basic ones.
const QUALITY = /natural|neural|premium|enhanced|online|google|siri|wavenet/i
// Chinese voices may be tagged zh-* or cmn-*; Portuguese prefers Brazil, Spanish any region.
const LANG_TAGS: Record<string, RegExp> = { zh: /^(zh|cmn)/i, pt: /^pt/i, ar: /^ar/i, sw: /^sw/i, ha: /^ha/i, yo: /^yo/i }
/** The phone has a voice for this language (primary language subtag). */
export const hasVoiceFor = (code: string): boolean => { if (!all.length) load(); const re = LANG_TAGS[code] ?? new RegExp(`^${code}`, 'i'); return all.some((v) => re.test(v.lang)) }
function pick(gender: 'f' | 'm', want2 = 'en'): SpeechSynthesisVoice | undefined {
  if (!all.length) load()
  if (want2 !== 'en') {
    // Another language: only that language's voices (an English voice reading it would mangle it).
    const re = LANG_TAGS[want2] ?? new RegExp(`^${want2}`, 'i')
    const own = all.filter((v) => re.test(v.lang))
    const avoid2 = gender === 'f' ? MALE : FEMALE, want3 = gender === 'f' ? FEMALE : MALE
    const rank = (v: SpeechSynthesisVoice) => (QUALITY.test(v.name) ? 0 : 2) + (want3.test(v.name) ? 0 : avoid2.test(v.name) ? 3 : 1) + (v.localService ? 0 : 0.5)
    return [...own].sort((a, b) => rank(a) - rank(b))[0]
  }
  const want = gender === 'f' ? FEMALE : MALE, avoid = gender === 'f' ? MALE : FEMALE
  // "female" contains "male": a man's pool never takes a voice named female or woman.
  const pool = voices.filter((v) => want.test(v.name) && !(gender === 'f' && /\bmale\b/i.test(v.name) && !/female/i.test(v.name)) && !(gender === 'm' && /female|woman/i.test(v.name)))
  const ordered = [...pool.filter((v) => QUALITY.test(v.name)), ...pool.filter((v) => /en-(gb|ng|za|au)/i.test(v.lang)), ...pool]
  return ordered.find(v => QUALITY.test(v.name)) ?? voices.find(v => QUALITY.test(v.name) && !avoid.test(v.name)) ?? ordered[0] ?? voices.find((v) => !avoid.test(v.name) && !(gender === 'm' && /female|woman/i.test(v.name))) ?? voices[0]
}
/** A computer with no spoken voices at all (Linux Chrome has none): the device voice would stay silent, and asking it to
 *  speak would also cut off the recorded line that is playing. Phones are left alone (their list can load late). */
const noDeviceVoice = (): boolean => { try { if (!all.length) load(); return !all.length && !matchMedia('(pointer: coarse)').matches } catch { return false } }

const duck = duckMusic

/** Play one of Zahra's recorded lines (English, or a native recording of a translated line). If the clip cannot
 *  play (blocked, offline), the phone's own voice says the line instead, so Listen and Watch are never silent. */
function speakClip(text: string, name: string, who: { gender: 'f' | 'm'; seed?: number; voice?: 'zahra' }): void {
  stopSpeaking()
  const a = audioEl(), my = ++playToken
  let started = false
  const fail = () => { if (my !== playToken) return; if (started) return ended(my); speakDevice(text, who, 'en') }
  a.onplaying = () => { if (began(my, name)) started = true }
  a.onended = a.onpause = () => ended(my)
  a.onerror = fail
  a.muted = false
  a.src = `/assets/voice/zahra/${clipKey(text)}.mp3`
  try { void a.play().catch((e: unknown) => { if ((e as { name?: string })?.name !== 'AbortError') fail() }) } catch { fail() }
}
/** Say a line as a person. Interrupts the last line. */
export function speak(text: string, who: { gender: 'f' | 'm'; seed?: number; voice?: 'zahra' } = { gender: 'f' }): void {
  if (!clipsOn() || !text.trim()) return
  const name = who.voice ?? 'person'
  // In another language a UI line is spoken once its translation is on screen; other lines stay English.
  if (!isEnglish() && untranslated(text)) return
  if (ZAHRA_RECORDED && who.voice === 'zahra' && ZAHRA_CLIPS.has(clipKey(text))) return speakClip(text, name, who)
  if (!voicesOn()) return
  let want2 = !isEnglish() && isTranslation(text) ? speechLang().split('-')[0]!.toLowerCase() : 'en'
  // No voice for that language on this phone (often Hausa or Yoruba): say the English line instead, in Zahra's
  // recorded voice where there is one, rather than an English voice mangling the other language.
  if (want2 !== 'en' && !hasVoiceFor(want2)) {
    const en = sourceOf(text)
    if (en) { if (ZAHRA_RECORDED && who.voice === 'zahra' && ZAHRA_CLIPS.has(clipKey(en))) return speakClip(en, name, who); text = en; want2 = 'en' }
  }
  speakDevice(text, who, want2)
}
/** Say a line with the phone's own voice (`want2` is the primary language subtag). */
function speakDevice(text: string, who: { gender: 'f' | 'm'; seed?: number; voice?: 'zahra' }, want2: string): void {
  if (!voicesOn() || noDeviceVoice()) return
  const name = who.voice ?? 'person'
  try {
    stopSpeaking()
    const my = ++playToken
    // Web addresses read the way people say them ("revoke dot cash", not "revoke cache").
    const said = text.replace(/\b([a-z0-9-]+)\.(cash|com|app|org|io|xyz|near)\b/gi, '$1 dot $2')
    const clear = want2 === 'en' ? said.replace(/\b(CV|NFT|DAO|URL|USD|USDC|API|AI)\b/g, term => term.split('').join(' ')).replace(/\bWeb3\b/gi, 'Web three') : said
    const u = new SpeechSynthesisUtterance(clear.replace(/[·•]/g, ',').replace(/[\u{1F300}-\u{1FAFF}]/gu, ''))
    const v = pick(who.gender, want2)
    if (v) { u.voice = v; u.lang = v.lang } else if (want2 !== 'en') u.lang = speechLang()
    // Keep formants natural even on phones with only one installed voice.
    u.pitch = 1
    u.rate = want2 === 'en' ? 0.94 : 0.92
    u.volume = 1
    u.onstart = () => { began(my, name) }
    u.onend = u.onerror = () => ended(my)
    speechSynthesis.speak(u)
  } catch { /* no speech on this device */ }
}
/** Stop whoever is talking (recorded or phone voice) and tell the face to close at once. */
export function stopSpeaking(): void {
  ++playToken
  try { speechSynthesis.cancel() } catch { /* */ }
  try { if (player && !player.paused) player.pause() } catch { /* */ }
  if (nowName) { const n = nowName; nowName = null; talking(n, false) }
  duck(false)
}
/** Someone is speaking right now. */
export const isSpeaking = (): boolean => nowName !== null

/** How a line would be said right now: Zahra's recording, the phone's own voice, or not at all. Listen and Watch
 *  wait for a recording (it may still be downloading on a slow connection) instead of moving the card on. */
export function voiceFor(text: string, who: { voice?: 'zahra' } = {}): 'clip' | 'device' | 'none' {
  if (!clipsOn() || !text.trim()) return 'none'
  if (!isEnglish() && untranslated(text)) return 'none'
  if (ZAHRA_RECORDED && who.voice === 'zahra' && ZAHRA_CLIPS.has(clipKey(text))) return 'clip'
  return voicesOn() && !noDeviceVoice() ? 'device' : 'none'
}
const fetched = new Set<string>()
let queue: Promise<unknown> = Promise.resolve()
/** Fetch Zahra's recordings for these lines ahead of time, one after another in order, so on a slow connection the
 *  next card's voice is already on the phone when its turn comes. */
export function prefetchVoice(lines: string[]): void {
  if (!clipsOn() || typeof fetch === 'undefined') return
  for (const t of lines) {
    const k = clipKey(t)
    if (!ZAHRA_CLIPS.has(k) || fetched.has(k)) continue
    fetched.add(k)
    queue = queue.then(() => fetch(`/assets/voice/zahra/${k}.mp3`, { priority: 'low' } as RequestInit).then((r) => r.blob()).catch(() => { fetched.delete(k) }))
  }
}

/** Stop only this cue when its panel closes. A lesson or character that has
 * since taken the shared player keeps its own audio. */
export function speakGuide(text: string): () => void {
  const before = playToken
  speak(text, { gender: 'f', voice: 'zahra', seed: 3 })
  const token = playToken
  return () => {
    if (before === token || token !== playToken) return
    // A paused player may still download a pending cue. Release only our own
    // unstarted recording, never a lesson or another character's audio.
    const pending = player && !nowName && player.networkState === player.NETWORK_LOADING
      && player.getAttribute('src')?.startsWith('/assets/voice/zahra/') ? player : null
    stopSpeaking()
    if (pending && playToken === token + 1) {
      pending.removeAttribute('src')
      pending.load()
    }
  }
}
