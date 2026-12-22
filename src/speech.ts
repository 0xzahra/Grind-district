// One spoken line at a time. Residents use installed voices where available;
// Zahra keeps her own recording player. Passing chatter never jumps the queue.
import { duckMusic, scenePlaying } from './music.ts'
import { ZAHRA_CLIPS } from './zahraVoice.ts'
import { mouthEnergy } from './mouthEnergy.ts'
import { deviceSpeechMouth } from './deviceSpeechMouth.ts'
import { isEnglish, speechLang, untranslated, isTranslation, sourceOf, t } from './i18n.ts'
const PREF = 'gd.voices'
let fallback: boolean | undefined
export const voicesOn = (): boolean => {
  if (fallback !== undefined) return fallback
  try { return localStorage.getItem(PREF) !== 'off' } catch { return true }
}
// A caller opting in to localLang never falls back to a remote device voice.
type SpeechRoute = { localLang?: string; unavailable?: () => void; completed?: () => void }
type Speaker = SpeechRoute & { gender: 'f' | 'm'; seed?: number; voice?: 'zahra'; npc?: string; passing?: boolean; done?: () => void }
let current: Speaker | null = null // Includes a still-loading guide or a device voice waiting to start.
let npcTimer = 0, nextGreeting = 0
// Zahra's recorded voice (scripts/gen-zahra-voice.py, a neural voice): the same warm voice on every phone. The owner
// brought it back on 3 Dec (after choosing the device voice on 1 Dec); lines not yet recorded use the device voice.
const ZAHRA_RECORDED = true
const norm = (t: string) => t.replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/[\u2013\u2014]/g, '-').replace(/\u2026/g, '...').split(/\s+/).filter(Boolean).join(' ').trim().toLowerCase()
export function clipKey(t: string): string { let h = 0x811c9dc5; for (const ch of norm(t)) { h ^= ch.codePointAt(0)!; h = Math.imul(h, 0x01000193) >>> 0 } return h.toString(16).padStart(8, '0') }
// One audio player for every recorded line, unlocked by the player's first tap: iPhones refuse to start sound
// from a fresh player outside a tap, which silenced Watch (it moves to the next card by itself) after card one.
let player: HTMLAudioElement | null = null
// Precomputed envelopes follow the actual media clock, so the mouth closes during pauses
// and buffering. Fetch lazily; no microphone, decoder or AudioContext on the critical path.
let mouthTracks:Record<string,string>|undefined, mouthLoading=false
let activeMouth:(()=>number|null)|undefined
function prepareMouthTracks(){
 if(!__STUDIO_TITLE__||mouthTracks||mouthLoading)return
 mouthLoading=true
 void fetch('/assets/voice/zahra-mouth.json',{priority:'low'} as RequestInit).then(r=>r.ok?r.json():{}).then(x=>{mouthTracks=x}).catch(()=>{}).finally(()=>{mouthLoading=false})
}
let playToken = 0
/** Who is speaking right now (a recorded clip or the phone's voice), so a stop can tell the face to close. */
let nowName: string | null = null
function began(my: number, name: string): boolean {
  if (my !== playToken || !current) return false
  if (!nowName) { nowName = name; duckMusic(true, 'dialogue'); talking(name, true) }
  return true
}
function ended(my: number, natural = false): void {
  if (my !== playToken || !current) return
  const speaker = current, name = nowName
  current = null; nowName = null; activeMouth=undefined
  if (npcTimer) { window.clearTimeout(npcTimer); npcTimer = 0 }
  if (name) { duckMusic(false, 'dialogue'); talking(name, false) }
  speaker.done?.()
  if (natural) speaker.completed?.()
}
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
const talking = (who: string, on: boolean) => window.dispatchEvent(new CustomEvent('gd:voice', { detail: { who, on, mouth: on?activeMouth:undefined } }))
export function setVoices(on: boolean): void {
  try { localStorage.setItem(PREF, on ? 'on' : 'off'); fallback = undefined } catch { fallback = on }
  if (!on) stopSpeaking()
}

let all: SpeechSynthesisVoice[] = []
const load = () => { try { all = speechSynthesis.getVoices() } catch { all = [] } }
if (typeof speechSynthesis !== 'undefined') { load(); speechSynthesis.addEventListener?.('voiceschanged', load) }

// The Web Speech API has no gender property. Avoid matching "male" in "female"
// or "man" in "woman"; unrecognised voices are still useful on a one-voice phone.
const FEMALE = /\b(female|woman|samantha|karen|moira|tessa|fiona|victoria|zira|hazel|susan|serena|allison|ava|joanna|salli|kimberly|libby|sonia|aria|jenny|natasha|google us english)\b/i
const MALE = /\b(male|man|daniel|alex|fred|oliver|arthur|george|david|mark|guy|ryan|thomas|rishi|aaron)\b/i
const QUALITY = /natural|neural|premium|enhanced|online|google|siri|wavenet/i
const matches = (v: SpeechSynthesisVoice, code: string) => {
  const lang = v.lang.toLowerCase().split(/[-_]/)[0]
  return lang === code || (code === 'zh' && lang === 'cmn')
}
export const hasVoiceFor = (code: string): boolean => { if (!all.length) load(); return all.some(v => matches(v, code)) }
function pick(gender: 'f' | 'm', code: string, seed: number, localOnly = false): SpeechSynthesisVoice | undefined {
  if (!all.length) load()
  const own = all.filter(v => (!localOnly || v.localService === true) && matches(v, code))
  if (!own.length) return undefined
  const want = gender === 'f' ? FEMALE : MALE, avoid = gender === 'f' ? MALE : FEMALE
  const rank = (v: SpeechSynthesisVoice) => (want.test(v.name) ? 0 : avoid.test(v.name) ? 8 : 3)
    + (QUALITY.test(v.name) ? 0 : 2) + (v.localService ? 0 : 1)
  const best = Math.min(...own.map(rank))
  // Voice order can change after voiceschanged. Give each resident a consistent
  // pick among equally suitable voices, without varying the pitch artificially.
  const pool = own.filter(v => rank(v) === best).sort((a, b) => a.name.localeCompare(b.name))
  return pool[seed % pool.length]
}
/** A computer with no spoken voices at all (Linux Chrome has none): the device voice would stay silent, and asking it to
 *  speak would also cut off the recorded line that is playing. Phones are left alone (their list can load late). */
const noDeviceVoice = (): boolean => { if (typeof speechSynthesis === 'undefined' || typeof SpeechSynthesisUtterance === 'undefined') return true; try { if (!all.length) load(); return !all.length && !matchMedia('(pointer: coarse)').matches } catch { return false } }

// The three released adult mentor quizzes opt into an installed matching voice.
const primary = (value: string) => value.toLowerCase().split(/[-_]/)[0]!
const localVoice = (value: string) => pick('f', primary(value), 0, true)
const localFor = (_text: string, who: SpeechRoute) => who.localLang

// Only pass authored character lines here, never player messages or account data.
export function speakNpc(text: string, who: { npc: string; gender: 'f' | 'm'; seed: number; passing?: boolean; done?: () => void }): boolean {
  if (document.hidden || scenePlaying()) return false
  if (who.passing && (current || performance.now() < nextGreeting || document.querySelector('dialog[open]'))) return false
  speak(t(text), who)
  if (current !== who) return false
  nextGreeting = performance.now() + 9000
  return true
}
export function stopNpcSpeech(npc?: string): void {
  if (current?.npc && (!npc || current.npc === npc)) stopSpeaking()
}
export function stopPassingSpeech(npc?: string): void {
  if (current?.passing) stopNpcSpeech(npc)
}
if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  window.addEventListener('gd:scene-audio', () => stopNpcSpeech())
  // The two food counters open their own panels just after the spoken welcome.
  window.addEventListener('gd:did', e => {
    const panel = (e as CustomEvent).detail
    if (!current?.npc || typeof panel !== 'string' || !panel.startsWith('panel:')) return
    if (panel === 'panel:kiosk' && current.npc === 'server') return
    if (panel === 'panel:cafe' && current.npc === 'mcgrind-cashier') return
    stopNpcSpeech()
  })
  window.addEventListener('pagehide', () => stopNpcSpeech())
  document.addEventListener('focusin', event => {
    if (current?.passing && event.target instanceof Element && event.target.closest('dialog[open],[role="dialog"]')) stopPassingSpeech()
  })
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopNpcSpeech() })
}

function failed(my: number, who: Speaker): void {
  if (my !== playToken || current !== who) return
  ended(my)
  who.unavailable?.()
}

/** Play one of Zahra's recorded lines (English, or a native recording of a translated line). If the clip cannot
 *  play (blocked, offline), the phone's own voice says the line instead, so Listen and Watch are never silent. */
function speakClip(text: string, name: string, who: Speaker): void {
  stopSpeaking()
  const a = audioEl(), my = ++playToken
  current = who
  if(__STUDIO_TITLE__){
   const key=clipKey(text);prepareMouthTracks()
   activeMouth=()=>{
    if(my!==playToken||a.paused||a.ended||a.readyState<3)return 0
    return mouthEnergy(mouthTracks?.[key],a.currentTime)
   }
  }
  let started = false
  const fail = () => {
    if (my !== playToken || !current) return
    const local = localFor(text, who)
    if (started || noDeviceVoice() || (local && !localVoice(local))) return failed(my, who)
    speakDevice(text, who, local ? primary(local) : 'en')
  }
  a.onplaying = () => { if (began(my, name)) started = true }
  a.onended = () => ended(my, true)
  a.onpause = () => { if (started && a.paused) ended(my, a.ended) }
  a.onerror = fail
  a.muted = false
  a.src = `/assets/voice/zahra/${clipKey(text)}.mp3`
  try { void a.play().catch((e: unknown) => { if ((e as { name?: string })?.name !== 'AbortError') fail() }) } catch { fail() }
}
/** Say a line as a person. Interrupts the last line. */
export function speak(text: string, who: Speaker = { gender: 'f' }): void {
  if (!voicesOn() || !text.trim()) return
  const name = who.voice ?? 'person'
  // In another language a UI line is spoken once its translation is on screen; other lines stay English.
  if (!isEnglish() && untranslated(text)) return
  if (ZAHRA_RECORDED && who.voice === 'zahra' && ZAHRA_CLIPS.has(clipKey(text))) return speakClip(text, name, who)
  const local = localFor(text, who)
  if (local) {
    if (localVoice(local)) speakDevice(text, who, primary(local))
    return
  }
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
function speakDevice(text: string, who: Speaker, want2: string): void {
  if (!voicesOn() || noDeviceVoice()) return
  const name = who.voice ?? who.npc ?? 'person'
  stopSpeaking()
  const my = ++playToken
  current = who
  try {
    // Web addresses read the way people say them ("revoke dot cash", not "revoke cache").
    const said = text.replace(/\b([a-z0-9-]+)\.(cash|com|app|org|io|xyz|near)\b/gi, '$1 dot $2')
    const clear = want2 === 'en' ? said.replace(/\b(CV|NFT|DAO|URL|USD|USDC|API|AI|ETF|DM)(s?)\b/g, (_, term, plural) => term.split('').join(' ') + plural)
      .replace(/\bWeb3\b/gi, 'Web three').replace(/\bP2P\b/g, 'peer to peer').replace(/\bMcGrind\b/g, 'Mc Grind') : said
    const u = new SpeechSynthesisUtterance(clear.replace(/[·•]/g, ',').replace(/[\u{1F300}-\u{1FAFF}]/gu, ''))
    const seed = who.npc ? (who.seed ?? 0) : 0
    const local = localFor(text, who)
    const v = local ? localVoice(local) : pick(who.gender, want2, seed)
    if (local && !v) return failed(my, who)
    if (v) u.voice = v
    u.lang = v?.lang ?? (want2 === 'en' && !isEnglish() ? 'en-GB' : speechLang())
    u.pitch = 1
    u.rate = (want2 === 'en' ? 0.94 : 0.92) + (who.npc ? [0, 0.04, -0.02, 0.02, -0.01][seed % 5]! : 0)
    u.volume = who.passing ? 0.78 : 1
    // Some mobile engines never report an error or completion. Bound only NPC
    // cues; recorded lessons and slow-loading mentor lines keep their own clock.
    if (who.npc) npcTimer = window.setTimeout(() => {
      if (my === playToken) stopSpeaking()
    }, Math.max(10000, 4000 + text.length * 130))
    const cue=__STUDIO_TITLE__?deviceSpeechMouth(u.text,u.rate):null
    if(cue)activeMouth=()=>my===playToken&&nowName===name?cue.value(performance.now()):0
    u.onstart = () => { if(my===playToken)cue?.start(performance.now()); began(my, name) }
    if(cue){
      u.onboundary=e=>{if(my===playToken)cue.boundary(e.charIndex,performance.now())}
      u.onpause=()=>{if(my===playToken)cue.pause(performance.now())}
      u.onresume=()=>{if(my===playToken)cue.resume(performance.now())}
    }
    u.onend = () => {cue?.end();ended(my, true)}
    u.onerror = () => {cue?.end();failed(my, who)}
    speechSynthesis.speak(u)
  } catch { failed(my, who) }
}
/** Stop whoever is talking (recorded or phone voice) and tell the face to close at once. */
export function stopSpeaking(): void {
  ++playToken
  try { speechSynthesis.cancel() } catch { /* */ }
  try { if (player && !player.paused) player.pause() } catch { /* */ }
  ended(playToken)
}
/** The shared player is reserved, including while the next line is still loading. */
export const speechBusy = (): boolean => current !== null
/** Someone is speaking right now. */
export const isSpeaking = (): boolean => nowName !== null

/** How a line would be said right now: Zahra's recording, the phone's own voice, or not at all. Listen and Watch
 *  wait for a recording (it may still be downloading on a slow connection) instead of moving the card on. */
export function voiceFor(text: string, who: { voice?: 'zahra' } = {}): 'clip' | 'device' | 'none' {
  if (!voicesOn() || !text.trim()) return 'none'
  if (!isEnglish() && untranslated(text)) return 'none'
  if (ZAHRA_RECORDED && who.voice === 'zahra' && ZAHRA_CLIPS.has(clipKey(text))) return 'clip'
  return !noDeviceVoice() ? 'device' : 'none'
}
export function voiceForLesson(text: string, who: SpeechRoute & { voice?: 'zahra' } = {}): 'clip' | 'device' | 'none' {
  const kind = voiceFor(text, who)
  return kind === 'device' && who.localLang && !localVoice(who.localLang) ? 'none' : kind
}
const fetched = new Set<string>()
let queue: Promise<unknown> = Promise.resolve()
/** Fetch Zahra's recordings for these lines ahead of time, one after another in order, so on a slow connection the
 *  next card's voice is already on the phone when its turn comes. */
export function prefetchVoice(lines: string[]): void {
  if (!voicesOn() || typeof fetch === 'undefined') return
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

export function speakLessonGuide(text: string, route: SpeechRoute = {}): () => void {
  // An MP3 failure switches playback tokens but keeps the same Speaker object.
  // Follow only this cue across that handoff, never the next lesson or NPC.
  const cue: Speaker = { gender: 'f', voice: 'zahra', seed: 3, ...route }
  speak(text, cue)
  return () => {
    if (current !== cue) return
    const token = playToken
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
