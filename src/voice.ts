/**
 * Voice chat between players in the same place.
 *
 * Opt in: nothing listens until the player taps Join voice chat (Settings or the Voice chip). Calls go straight between
 * browsers (WebRTC, audio only). Realtime only carries the call setup, through the same channel as positions (net.ts).
 * Players in the same room, within about 20 metres, hear each other, quieter the further away they stand.
 *
 * Calls use public STUN. A TURN relay (VITE_TURN_URL, VITE_TURN_USER, VITE_TURN_PASS) is used when the build has one,
 * for the few networks that block direct calls.
 */
import type { Net } from './net.ts'

type Sig = { from: string; t: string; n?: number; d?: string }
type Link = { id: string; username: string; pc: RTCPeerConnection; n: number; audio: HTMLAudioElement | null; gone: number; born: number; started: boolean }

const JOIN_R = 20
const KEEP_R = 30
const MAX_LINKS = 5
const FAR = 28
const NEAR = 4

let net: Net | null = null
let mic: MediaStream | null = null
let joined = false
let muted = false
let blocked = false
let loop = 0
const links = new Map<string, Link>()
const retryAt = new Map<string, number>()

const env = import.meta.env as Record<string, string | undefined>
function iceServers(): RTCIceServer[] {
  const list: RTCIceServer[] = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] }]
  if (env.VITE_TURN_URL && env.VITE_TURN_USER && env.VITE_TURN_PASS) list.push({ urls: env.VITE_TURN_URL.split(','), username: env.VITE_TURN_USER, credential: env.VITE_TURN_PASS })
  return list
}

const changed = () => window.dispatchEvent(new CustomEvent('gd:voicechat'))

export type VoiceStatus = { joined: boolean; muted: boolean; blocked: boolean; peers: Array<{ id: string; username: string; state: string; heard: boolean }> }
export function status(): VoiceStatus {
  return {
    joined, muted, blocked,
    peers: [...links.values()].map((l) => ({ id: l.id, username: l.username, state: l.pc.connectionState, heard: !!l.audio && !l.audio.paused && l.pc.connectionState === 'connected' })),
  }
}

export function attach(n: Net): void {
  net = n
  n.voice.onSignal((m) => void onSignal(m))
}

const MIC_CONSTRAINTS: MediaTrackConstraints = { echoCancellation: true, noiseSuppression: true, autoGainControl: true }

/** Ask for the microphone. Returns a short reason when it cannot. */
export async function openMic(): Promise<{ stream: MediaStream } | { error: string }> {
  if (!navigator.mediaDevices?.getUserMedia) return { error: 'This browser cannot use a microphone here. Open Grind District in Chrome, Safari or Edge over https.' }
  try {
    return { stream: await navigator.mediaDevices.getUserMedia({ audio: MIC_CONSTRAINTS }) }
  } catch (e) {
    const name = (e as DOMException)?.name
    if (name === 'NotAllowedError' || name === 'SecurityError') return { error: 'The microphone is blocked. Allow it in your browser settings for this site, then try again.' }
    if (name === 'NotFoundError' || name === 'OverconstrainedError') return { error: 'No microphone found. Plug one in or check your device sound settings.' }
    if (name === 'NotReadableError') return { error: 'Another app is using the microphone. Close it and try again.' }
    return { error: 'The microphone did not start. Try again.' }
  }
}

export async function join(): Promise<{ ok: true } | { ok: false; error: string }> {
  if (joined) return { ok: true }
  if (!net || !net.online()) return { ok: false, error: 'You are not in the shared city right now, so there is nobody to talk to. Check your connection.' }
  const got = await openMic()
  if ('error' in got) return { ok: false, error: got.error }
  mic = got.stream
  for (const t of mic.getAudioTracks()) { t.enabled = !muted; t.onended = () => { if (joined) leave() } }
  joined = true
  net.voice.setOn(true)
  window.clearInterval(loop)
  loop = window.setInterval(sweep, 1000)
  document.addEventListener('pointerdown', unblock, true)
  chip()
  changed()
  return { ok: true }
}

export function leave(): void {
  joined = false; blocked = false
  window.clearInterval(loop)
  document.removeEventListener('pointerdown', unblock, true)
  for (const l of [...links.values()]) close(l)
  mic?.getTracks().forEach((t) => t.stop())
  mic = null
  net?.voice.setOn(false)
  chip()
  changed()
}

export function setMuted(m: boolean): void {
  muted = m
  mic?.getAudioTracks().forEach((t) => { t.enabled = !m })
  chip()
  changed()
}

function close(l: Link): void {
  links.delete(l.id)
  try { l.pc.ontrack = null; l.pc.onconnectionstatechange = null; l.pc.close() } catch { /* already closed */ }
  if (l.audio) { l.audio.pause(); l.audio.srcObject = null; l.audio.remove() }
}

function volumeAt(d: number): number {
  if (d <= NEAR) return 1
  return Math.max(0.05, 1 - (d - NEAR) / (FAR - NEAR))
}

/** Safari and some phones block sound until a tap. Any tap after joining starts every voice that was held back. */
function unblock(): void {
  let still = false
  for (const l of links.values()) if (l.audio && l.audio.paused && l.audio.srcObject) { void l.audio.play().catch(() => { still = true }) }
  blocked = still
  chip(); changed()
}

function attachAudio(l: Link, stream: MediaStream): void {
  if (!l.audio) {
    const a = document.createElement('audio')
    a.autoplay = true; a.setAttribute('playsinline', ''); a.dataset.voicePeer = l.username || l.id
    a.style.display = 'none'
    document.body.append(a)
    l.audio = a
  }
  l.audio.srcObject = stream
  void l.audio.play().catch(() => { blocked = true; chip(); changed() })
}

function makeLink(id: string, username: string, n: number): Link {
  const pc = new RTCPeerConnection({ iceServers: iceServers() })
  const l: Link = { id, username, pc, n, audio: null, gone: 0, born: Date.now(), started: false }
  for (const t of mic?.getAudioTracks() ?? []) pc.addTrack(t, mic!)
  pc.ontrack = (e) => attachAudio(l, e.streams[0] ?? new MediaStream([e.track]))
  pc.onconnectionstatechange = () => {
    if (pc.connectionState === 'failed' || pc.connectionState === 'closed') { retryAt.set(id, Date.now() + 6000); if (links.get(id) === l) close(l) }
    changed()
  }
  links.set(id, l)
  return l
}

/** The whole description with every network route in it, so one message is enough (Realtime limits how fast messages go). */
async function complete(pc: RTCPeerConnection): Promise<string> {
  if (pc.iceGatheringState !== 'complete') {
    await new Promise<void>((resolve) => {
      const done = () => { if (pc.iceGatheringState === 'complete') { pc.removeEventListener('icegatheringstatechange', done); resolve() } }
      pc.addEventListener('icegatheringstatechange', done)
      window.setTimeout(resolve, 3500)
    })
  }
  return JSON.stringify(pc.localDescription)
}

async function call(id: string, username: string): Promise<void> {
  if (!net) return
  const n = Math.floor(Math.random() * 1e9)
  const l = makeLink(id, username, n)
  try {
    await l.pc.setLocalDescription(await l.pc.createOffer())
    const d = await complete(l.pc)
    if (links.get(id) === l) net.voice.send(id, { t: 'offer', n, d })
  } catch { close(l) }
}

async function onSignal(m: Sig): Promise<void> {
  if (!joined || !net || typeof m.d !== 'string') return
  try {
    if (m.t === 'offer' && typeof m.n === 'number') {
      const who = net.voice.nearby(KEEP_R).find((p) => p.id === m.from)
      if (!who || links.size >= MAX_LINKS && !links.has(m.from)) return
      const old = links.get(m.from)
      if (old) close(old)
      const l = makeLink(m.from, who.username, m.n)
      await l.pc.setRemoteDescription(JSON.parse(m.d))
      await l.pc.setLocalDescription(await l.pc.createAnswer())
      const d = await complete(l.pc)
      if (links.get(m.from) === l) net.voice.send(m.from, { t: 'answer', n: m.n, d })
    } else if (m.t === 'answer') {
      const l = links.get(m.from)
      if (!l || l.n !== m.n || l.pc.signalingState !== 'have-local-offer') return
      await l.pc.setRemoteDescription(JSON.parse(m.d))
    }
  } catch { const l = links.get(m.from); if (l) close(l) }
}

function sweep(): void {
  if (!joined || !net) return
  const near = net.voice.nearby(KEEP_R)
  const byId = new Map(near.map((p) => [p.id, p]))
  const now = Date.now()
  for (const l of [...links.values()]) {
    const p = byId.get(l.id)
    if (!p) { l.gone += 1; if (l.gone > 6) close(l); continue }
    l.gone = 0
    if (l.audio) l.audio.volume = volumeAt(p.d)
    // A call that never connected in 15 seconds is dropped and tried again.
    if (l.pc.connectionState !== 'connected' && now - l.born > 15000) { retryAt.set(l.id, now + 4000); close(l) }
  }
  for (const p of near) {
    if (p.d > JOIN_R || links.has(p.id) || links.size >= MAX_LINKS) continue
    if ((retryAt.get(p.id) ?? 0) > now) continue
    // The player with the smaller id makes the call, so two players never call each other at once.
    if (net.id() < p.id) void call(p.id, p.username)
  }
  chip()
}

// ----- the small chip on screen while you are on voice -----
function chip(): void {
  let el = document.getElementById('voice-chip') as HTMLDivElement | null
  if (!joined) { el?.remove(); return }
  if (!el) {
    el = document.createElement('div'); el.id = 'voice-chip'; el.setAttribute('role', 'group'); el.setAttribute('aria-label', 'Voice chat')
    document.body.append(el)
  }
  const heard = status().peers.filter((p) => p.heard).length
  const text = document.createElement('span')
  text.className = 'vc-text'
  text.textContent = blocked ? 'Tap anywhere to hear players' : muted ? 'Voice: you are muted' : heard ? `Voice: ${heard} nearby` : 'Voice on'
  const mute = document.createElement('button'); mute.type = 'button'; mute.textContent = muted ? 'Unmute' : 'Mute'; mute.onclick = () => setMuted(!muted)
  const off = document.createElement('button'); off.type = 'button'; off.textContent = 'Leave'; off.onclick = () => leave()
  el.replaceChildren(text, mute, off)
}

// ----- mic test (Settings): a live level and, only if asked, your own voice back in your headphones -----
export type MicTest = { level: () => number; hear: (on: boolean) => void; stop: () => void; stream: MediaStream }
export async function micTest(): Promise<{ test: MicTest } | { error: string }> {
  const got = joined && mic ? { stream: mic } : await openMic()
  if ('error' in got) return got
  const own = !(joined && mic)
  const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
  const ctx = new Ctx()
  void ctx.resume()
  const src = ctx.createMediaStreamSource(got.stream)
  const an = ctx.createAnalyser(); an.fftSize = 512
  src.connect(an)
  const echo = ctx.createGain(); echo.gain.value = 1
  const buf = new Uint8Array(an.fftSize)
  let peak = 0.02
  return {
    test: {
      stream: got.stream,
      level() {
        an.getByteTimeDomainData(buf)
        let sum = 0
        for (const v of buf) { const x = (v - 128) / 128; sum += x * x }
        const rms = Math.sqrt(sum / buf.length)
        peak = Math.max(rms, peak * 0.995)
        return Math.min(1, rms / Math.max(0.08, peak * 1.2))
      },
      hear(on) {
        try { src.disconnect(echo) } catch { /* not connected */ }
        try { echo.disconnect() } catch { /* not connected */ }
        if (on) { src.connect(echo); echo.connect(ctx.destination); void ctx.resume() }
      },
      stop() {
        try { src.disconnect() } catch { /* done */ }
        void ctx.close()
        if (own) got.stream.getTracks().forEach((t) => t.stop())
      },
    },
  }
}
