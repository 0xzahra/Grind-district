// Class quizzes: the Teach desk for teachers and mentors, and the join screen for their mentees.
//
// A teacher builds a quiz from the game's lessons (each question keeps its explanation) or writes their own,
// presses Run live, and shows a six-letter code or QR code. Mentees join on their own phones, no account needed.
// The teacher's screen runs everything: phones only send a join and their answers, and draw the latest state the
// teacher sends (the right answer only arrives with the reveal). Nothing is stored on a server: the room is a
// Supabase Realtime channel (broadcast and presence, like the city in net.ts); quizzes, a live run and past results
// stay on the teacher's device, and results download as a spreadsheet file. Logic lives in classQuiz.ts.

import qrcode from 'qrcode-generator'
import {
  LETTERS, LIMITS, TIMES, cleanCode, cleanQuiz, cleanQQ, cleanText, commonSlip, fromLesson, isCode, newCode, newId, ordinal, prepareRun,
  questionStats, readAns, readJoin, readSt, resultsCsv, secsText, tally, parseQuestions, draftQuestions,
  type ClassQuiz, type Phase, type Player, type QQ, type RunQ, type St,
} from './classQuiz.ts'
import { COURSES } from './courses.ts'
import { SKILL_META, type SkillId } from './logic.ts'
import { getSave } from './state.ts'

const K_QUIZZES = 'gd.teach.quizzes', K_RUNS = 'gd.teach.runs', K_LIVE = 'gd.teach.live', K_NAME = 'gd.quiz.name'
const HOST_BEAT_MS = 3000
const LIVE_KEEP_MS = 6 * 3600_000

// --- Small helpers -------------------------------------------------------------------------------------------

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = ''): HTMLElementTagNameMap[K] => {
  const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n
}
const key = (label: string, cls: string, on: () => void): HTMLButtonElement => { const b = el('button', `gm-key ${cls}`.trim(), label); b.type = 'button'; b.onclick = on; return b }
const keys = (...k: HTMLElement[]) => { const d = el('div', 'gm-keys tq-keys'); d.append(...k); return d }
const load = (k: string): unknown => { try { return JSON.parse(localStorage.getItem(k) ?? 'null') } catch { return null } }
const store = (k: string, v: unknown) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)) } catch { /* full or private mode */ } }
const lessonTitle = (id?: string) => (id && SKILL_META[id as SkillId]?.title) || ''
const inCity = () => document.getElementById('menu')?.hidden === true
const toastMsg = (body: HTMLElement, text: string) => { body.querySelector('.tq-flash')?.remove(); const p = el('p', 'gm-msg tq-flash', text); body.prepend(p); window.setTimeout(() => p.remove(), 3200) }
const fmtDate = (t: number) => new Date(t).toLocaleString(undefined, { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
const spaced = (code: string) => `${code.slice(0, 3)} ${code.slice(3)}`
const joinLink = (code: string) => `${location.origin}/?quiz=${code}`

function myName(): string {
  const typed = cleanText(load(K_NAME), LIMITS.name)
  if (typed) return typed
  try { const s = getSave(); return cleanText(s.name || (s.username && s.username !== 'guest' ? s.username : ''), LIMITS.name) } catch { return '' }
}
function lessonsPassed(): number {
  try { return Object.values(getSave().skills ?? {}).filter((x) => x?.passed).length } catch { return 0 }
}

async function copy(text: string): Promise<boolean> {
  try { await navigator.clipboard.writeText(text); return true } catch { /* older browsers */ }
  const t = el('textarea'); t.value = text; t.style.cssText = 'position:fixed;opacity:0'; document.body.append(t); t.select()
  let ok = false; try { ok = document.execCommand('copy') } catch { /* */ }
  t.remove(); return ok
}

function download(name: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }))
  const a = el('a'); a.href = url; a.download = name; document.body.append(a); a.click(); a.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 30000)
}
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'quiz'

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)
const PRINT_CSS = `body{font:14px/1.45 -apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#111;margin:28px}
h1{font-size:22px;margin:0 0 4px}.sub{color:#555;margin:0 0 18px}ol.qs>li{margin:0 0 16px;break-inside:avoid}
.ch{margin:4px 0 0 0;padding:0;list-style:none}.ch li{margin:2px 0}.ok{font-weight:700}.why{color:#444;font-size:13px;margin-top:4px}
table{border-collapse:collapse;width:100%;font-size:13px}th,td{border:1px solid #ccc;padding:5px 7px;text-align:left}th{background:#f2f2f2}
.name{display:inline-block;min-width:260px;border-bottom:1px solid #999;margin-bottom:16px}`
function printDoc(title: string, inner: string) {
  const f = el('iframe'); f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0'; f.setAttribute('aria-hidden', 'true')
  document.body.append(f)
  const d = f.contentDocument
  if (!d) { f.remove(); return }
  d.open(); d.write(`<!doctype html><html><head><meta charset="utf-8"><title>${esc(title)}</title><style>${PRINT_CSS}</style></head><body>${inner}</body></html>`); d.close()
  window.setTimeout(() => { try { f.contentWindow?.focus(); f.contentWindow?.print() } catch { /* */ } window.setTimeout(() => f.remove(), 60000) }, 300)
}
function printQuiz(q: ClassQuiz, withAnswers: boolean) {
  const items = q.qs.map((x) => `<li><div>${esc(x.prompt)}</div><ul class="ch">${x.choices.map((c, i) => `<li class="${withAnswers && i === x.answer ? 'ok' : ''}">${LETTERS[i]}. ${esc(c)}${withAnswers && i === x.answer ? ' ✓' : ''}</li>`).join('')}</ul>${withAnswers && x.why ? `<div class="why">Why: ${esc(x.why)}</div>` : ''}</li>`).join('')
  printDoc(q.title, `<h1>${esc(q.title)}${withAnswers ? ' · answer key' : ''}</h1><p class="sub">${q.qs.length} questions · Grind District class quiz</p>${withAnswers ? '' : '<p>Name: <span class="name">&nbsp;</span></p>'}<ol class="qs">${items}</ol>`)
}

function qrCanvas(link: string, px = 184): HTMLCanvasElement {
  const q = qrcode(0, 'M'); q.addData(link); q.make()
  const n = q.getModuleCount(), quiet = 2, cell = Math.max(2, Math.floor((px * 2) / (n + quiet * 2)))
  const c = el('canvas', 'tq-qr'); c.width = c.height = cell * (n + quiet * 2)
  const g = c.getContext('2d')!
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#111111'
  for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) g.fillRect((k + quiet) * cell, (r + quiet) * cell, cell, cell)
  c.style.width = c.style.height = `${px}px`
  c.setAttribute('role', 'img'); c.setAttribute('aria-label', `QR code that opens ${link}`)
  return c
}

// --- The card and the "return to the quiz" pill ---------------------------------------------------------------

type Shell = { card: HTMLElement; body: HTMLElement; title: (t: string, kick: string) => void }
function shell(title: string, kick: string, onClose: () => void, wide = false): Shell {
  document.getElementById('gd-modal')?.remove()
  unpill()
  const shade = el('div', 'gm-shade tq-shade'); shade.id = 'gd-modal'
  shade.setAttribute('role', 'dialog'); shade.setAttribute('aria-modal', 'true'); shade.setAttribute('aria-label', title)
  const card = el('div', `gm-card tq-card${wide ? ' tq-wide' : ''}`)
  const head = el('div', 'gm-head'), words = el('div'), k = el('p', 'gm-kick', kick), h = el('h3', 'gm-title', title)
  words.append(k, h)
  head.append(words, key('Close', 'gm-ghost', onClose))
  const body = el('div', 'tq-body')
  card.append(head, body); shade.append(card); document.body.append(shade)
  shade.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); onClose() } })
  return { card, body, title: (t, kk) => { h.textContent = t; k.textContent = kk; shade.setAttribute('aria-label', t) } }
}
const closeModal = () => document.getElementById('gd-modal')?.remove()
function pill(label: string, onTap: () => void) {
  unpill()
  const b = el('button', 'tq-pill', label); b.id = 'gd-quiz-pill'; b.type = 'button'
  b.onclick = () => { b.remove(); onTap() }
  document.body.append(b)
}
function unpill() { document.getElementById('gd-quiz-pill')?.remove() }
const showing = (card: HTMLElement) => card.isConnected

// --- The live room (Supabase Realtime broadcast + presence; no tables) ----------------------------------------

type Room = { send: (event: string, payload: object) => void; leave: () => void; ok: () => boolean; people: () => Array<Record<string, unknown>> }
async function openRoom(code: string, me: string, meta: Record<string, unknown>, events: string[], on: { msg: (event: string, payload: unknown) => void; sync?: () => void; status: (ok: boolean) => void }): Promise<Room | null> {
  const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
  const anon = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined
  if (!url || !anon) return null
  const { createClient } = await import('@supabase/supabase-js')
  const client = createClient(url, anon, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: 'gd-quiz-auth' }, realtime: { params: { eventsPerSecond: 20 } } })
  const ch = client.channel(`gd-quiz:${code}`, { config: { broadcast: { self: false }, presence: { key: me } } })
  for (const ev of events) ch.on('broadcast', { event: ev }, ({ payload }) => on.msg(ev, payload))
  ch.on('presence', { event: 'sync' }, () => on.sync?.())
  let ok = false, gone = false
  ch.subscribe((status) => {
    if (gone) return
    ok = status === 'SUBSCRIBED'
    on.status(ok)
    if (ok) void ch.track(meta)
  })
  return {
    send: (event, payload) => { if (ok && !gone) void ch.send({ type: 'broadcast', event, payload }) },
    leave: () => { gone = true; ok = false; void ch.untrack().catch(() => {}).finally(() => { void client.removeChannel(ch) }) },
    ok: () => ok,
    people: () => Object.values(ch.presenceState() as Record<string, Array<Record<string, unknown>>>).map((m) => m[0] ?? {}),
  }
}

// --- The teacher's quizzes and past sessions (this device only) -----------------------------------------------

function myQuizzes(): ClassQuiz[] {
  const raw = load(K_QUIZZES)
  return Array.isArray(raw) ? raw.map(cleanQuiz).filter((q): q is ClassQuiz => !!q) : []
}
function saveQuiz(q: ClassQuiz) { store(K_QUIZZES, [{ ...q, at: Date.now() }, ...myQuizzes().filter((x) => x.id !== q.id)].slice(0, 40)) }
function deleteQuiz(id: string) { store(K_QUIZZES, myQuizzes().filter((x) => x.id !== id)) }

type PastRun = { title: string; at: number; n: number; people: number; avg: number; csv: string }
function pastRuns(): PastRun[] {
  const raw = load(K_RUNS)
  if (!Array.isArray(raw)) return []
  return raw.filter((r): r is PastRun => !!r && typeof r === 'object' && typeof (r as PastRun).csv === 'string' && typeof (r as PastRun).title === 'string').slice(0, 20)
}

// --- Teacher: the live run ---------------------------------------------------------------------------------------

type Live = { code: string; hid: string; quiz: ClassQuiz; run: RunQ[]; ph: Phase; n: number; qStart: number; qEnds: number; seq: number; players: Player[]; out: string[]; at: number; saved?: boolean }
let live: Live | null = null
let hostRoom: Room | null = null
let hostLink: 'connecting' | 'live' | 'offline' | 'none' = 'connecting'
let hostPaint: (() => void) | null = null
let beatT = 0, revealT = 0, pushT = 0, saveT = 0

function readLive(): Live | null {
  const r = load(K_LIVE) as Live | null
  if (!r || typeof r !== 'object' || !isCode(String(r.code)) || typeof r.hid !== 'string') return null
  const quiz = cleanQuiz(r.quiz)
  if (!quiz || !Array.isArray(r.run) || !Array.isArray(r.players) || Date.now() - Number(r.at) > LIVE_KEEP_MS) return null
  const run = r.run.map((q) => { const c = cleanQQ(q); return c ? { ...c, src: Number((q as RunQ).src) || 0 } : null }).filter((q): q is RunQ => !!q)
  if (!run.length) return null
  const players = r.players.filter((p) => p && typeof p.pid === 'string' && typeof p.name === 'string' && Array.isArray(p.picks)).slice(0, LIMITS.players)
  const ph: Phase = ['lobby', 'q', 'reveal', 'end'].includes(r.ph) ? r.ph : 'lobby'
  return { code: r.code, hid: r.hid, quiz, run, ph, n: Math.min(run.length - 1, Math.max(0, Number(r.n) || 0)), qStart: Number(r.qStart) || Date.now(), qEnds: Number(r.qEnds) || 0, seq: Number(r.seq) || 0, players, out: Array.isArray(r.out) ? r.out.map(String).slice(0, 400) : [], at: Number(r.at), saved: r.saved === true }
}
function persist() { window.clearTimeout(saveT); saveT = window.setTimeout(() => store(K_LIVE, live), 400) }

/** Mentees in the room right now (presence), not removed. Without presence, everyone who joined. */
function hereNow(L: Live): Set<string> {
  const out = new Set(L.out)
  const ids = new Set((hostRoom?.people() ?? []).filter((m) => m.role === 'm' && typeof m.pid === 'string').map((m) => String(m.pid)))
  const known = L.players.filter((p) => !out.has(p.pid))
  return new Set((hostRoom?.ok() ? known.filter((p) => ids.has(p.pid)) : known).map((p) => p.pid))
}

function stateMsg(L: Live): St {
  const here = hereNow(L)
  const st: St = { h: L.hid, seq: ++L.seq, ph: L.ph, t: L.quiz.title, n: L.n, of: L.run.length, np: here.size }
  const q = L.run[L.n]!
  if (L.ph === 'q' || L.ph === 'reveal') st.q = { p: q.prompt, c: q.choices }
  if (L.ph === 'q') {
    st.left = L.qEnds ? Math.max(0, Math.ceil((L.qEnds - Date.now()) / 1000)) : -1
    st.got = L.players.filter((p) => p.picks[L.n]).map((p) => p.pid)
  }
  if (L.ph === 'reveal') st.rv = { a: q.answer, why: q.why, cnt: questionStats(q, L.n, L.players).counts, ...(q.from ? { from: q.from } : {}) }
  const upTo = L.ph === 'lobby' ? 0 : L.ph === 'q' ? L.n : L.ph === 'end' ? L.run.length : L.n + 1
  const last = L.ph === 'reveal' ? L.n : -1
  st.me = {}
  for (const r of tally(L.run, L.players.filter((p) => !L.out.includes(p.pid)), upTo)) {
    const p = L.players.find((x) => x.pid === r.pid)!
    const k = last >= 0 ? p.picks[last] : null
    st.me[r.pid] = [r.right, r.rank, k ? (k.c === L.run[last]!.answer ? 1 : 0) : -1]
  }
  if (L.out.length) st.out = L.out.slice(-200)
  return st
}
function push() { window.clearTimeout(pushT); pushT = 0; if (live && hostRoom) hostRoom.send('st', stateMsg(live)) }
function pushSoon() { if (!pushT) pushT = window.setTimeout(push, 350) }

function onHostMsg(event: string, payload: unknown) {
  const L = live
  if (!L) return
  if (event === 'join') {
    const j = readJoin(payload)
    if (!j) return
    if (!L.out.includes(j.pid)) {
      const p = L.players.find((x) => x.pid === j.pid)
      if (p) { p.passed = j.passed } else if (L.players.length < LIMITS.players) {
        // Two mentees called the same: the second shows as "Name 2" so the teacher can tell them apart.
        let name = j.name, k = 2
        while (L.players.some((x) => x.name.toLowerCase() === name.toLowerCase())) name = `${j.name.slice(0, LIMITS.name - 3)} ${k++}`
        L.players.push({ pid: j.pid, name, passed: j.passed, picks: [], at: Date.now() })
        persist()
      }
    }
    pushSoon(); hostPaint?.()
    return
  }
  if (event === 'ans') {
    const a = readAns(payload)
    if (!a) return
    const p = L.players.find((x) => x.pid === a.pid)
    if (!p || L.out.includes(p.pid)) return
    if (L.ph !== 'q' || a.n !== L.n || p.picks[L.n] || a.c >= L.run[L.n]!.choices.length || (L.qEnds && Date.now() > L.qEnds + 1500)) { pushSoon(); return }
    p.picks[L.n] = { c: a.c, ms: Math.max(0, Date.now() - L.qStart) }
    persist(); pushSoon(); hostPaint?.()
    // Everyone in the room has answered: reveal after a breath (the teacher can still reveal any time).
    const here = hereNow(L)
    if (here.size && [...here].every((pid) => L.players.find((x) => x.pid === pid)?.picks[L.n])) { window.clearTimeout(revealT); revealT = window.setTimeout(reveal, 1200) }
  }
}

async function connectHost() {
  const L = live
  if (!L) return
  hostRoom?.leave(); hostRoom = null
  hostLink = 'connecting'; hostPaint?.()
  const room = await openRoom(L.code, L.hid, { role: 'h', id: L.hid }, ['join', 'ans'], {
    msg: onHostMsg,
    sync: () => {
      // Another teacher already holds this code (very rare): take a fresh one before anyone joins.
      const clash = room?.people().some((m) => m.role === 'h' && m.id !== L.hid)
      if (clash && L.ph === 'lobby' && !L.players.length && live === L) { L.code = newCode(); persist(); void connectHost(); return }
      hostPaint?.()
    },
    status: (ok) => { if (live !== L) return; hostLink = ok ? 'live' : 'offline'; if (ok) push(); hostPaint?.() },
  }).catch(() => null)
  if (live !== L) { room?.leave(); return }
  hostRoom = room
  if (!room) { hostLink = 'none'; hostPaint?.() }
  window.clearInterval(beatT); beatT = window.setInterval(() => { if (live) push() }, HOST_BEAT_MS)
  if (L.ph === 'q' && L.qEnds) { window.clearTimeout(revealT); revealT = window.setTimeout(reveal, Math.max(0, L.qEnds - Date.now() + 900)) }
}

function startLive(quiz: ClassQuiz) {
  stopLive(false)
  live = { code: newCode(), hid: newId(), quiz, run: prepareRun(quiz), ph: 'lobby', n: 0, qStart: 0, qEnds: 0, seq: 0, players: [], out: [], at: Date.now() }
  persist(); void connectHost(); showHost()
}
function stopLive(tell: boolean) {
  if (tell && hostRoom) hostRoom.send('closed', { h: live?.hid ?? '' })
  window.clearInterval(beatT); window.clearTimeout(revealT); window.clearTimeout(pushT)
  hostRoom?.leave(); hostRoom = null; live = null; hostPaint = null
  store(K_LIVE, null); unpill()
}
function beginQ() {
  const L = live!
  L.ph = 'q'; L.qStart = Date.now(); L.qEnds = L.quiz.secs ? L.qStart + L.quiz.secs * 1000 : 0
  window.clearTimeout(revealT)
  if (L.qEnds) revealT = window.setTimeout(reveal, L.qEnds - Date.now() + 900)
  persist(); push(); hostPaint?.()
}
function addTime(s: number) {
  const L = live
  if (!L || L.ph !== 'q' || !L.qEnds) return
  L.qEnds = Math.max(Date.now(), L.qEnds) + s * 1000
  window.clearTimeout(revealT); revealT = window.setTimeout(reveal, L.qEnds - Date.now() + 900)
  persist(); push(); hostPaint?.()
}
function reveal() {
  const L = live
  if (!L || L.ph !== 'q') return
  window.clearTimeout(revealT)
  L.ph = 'reveal'; persist(); push(); hostPaint?.()
}
function next() {
  const L = live
  if (!L) return
  if (L.n + 1 < L.run.length) { L.n++; beginQ(); return }
  L.ph = 'end'
  if (!L.saved) {
    L.saved = true
    const rows = tally(L.run, L.players)
    const avg = rows.length ? Math.round(rows.reduce((s, r) => s + r.right, 0) / rows.length / L.run.length * 100) : 0
    const csv = resultsCsv(L.quiz.title, fmtDate(Date.now()), L.run, L.players.filter((p) => !L.out.includes(p.pid)))
    store(K_RUNS, [{ title: L.quiz.title, at: Date.now(), n: L.run.length, people: rows.length, avg, csv }, ...pastRuns()].slice(0, 20))
  }
  persist(); push(); hostPaint?.()
}
function runAgain() {
  const L = live
  if (!L) return
  L.run = prepareRun(L.quiz); L.n = 0; L.ph = 'lobby'; L.saved = false
  for (const p of L.players) p.picks = []
  persist(); push(); hostPaint?.()
}
function removePlayer(pid: string) {
  const L = live
  if (!L) return
  if (!L.out.includes(pid)) L.out.push(pid)
  L.players = L.players.filter((p) => p.pid !== pid)
  persist(); push(); hostPaint?.()
}

/** The teacher's live screen: big enough to put on a projector. */
function showHost() {
  const L0 = live
  if (!L0) return
  let big = false
  const sh = shell(L0.quiz.title, `Live class quiz · code ${spaced(L0.code)}`, () => {
    hostPaint = null
    closeModal()
    if (live) pill(`Class quiz live · ${spaced(live.code)}`, showHost)
  }, true)
  let shown = ''
  let tick = 0
  const gone = () => {
    // Another panel replaced this card: keep the quiz running and leave a way back.
    window.clearInterval(tick)
    if (hostPaint === paint) { hostPaint = null; if (live) pill(`Class quiz live · ${spaced(live.code)}`, showHost) }
  }
  const paint = () => {
    const L = live
    if (!L) { window.clearInterval(tick); return }
    if (!showing(sh.card)) { gone(); return }
    sh.title(L.quiz.title, `Live class quiz · code ${spaced(L.code)}`)
    const view = `${L.ph}:${L.n}:${L.code}`
    // The lobby redraws as people arrive; within a question, reveal or the results, only the live bits change.
    if (view === shown && L.ph !== 'lobby') { liveBits(L); return }
    shown = view
    sh.body.replaceChildren(...(L.ph === 'lobby' ? lobby(L) : L.ph === 'q' ? question(L) : L.ph === 'reveal' ? revealed(L) : results(L)))
  }
  // Bits of the screen that change every second.
  let clockEl: HTMLElement | null = null, countEl: HTMLElement | null = null, statusEl: HTMLElement | null = null
  const liveBits = (L: Live) => {
    paintStatus()
    if (clockEl) { const s = L.qEnds ? Math.max(0, Math.ceil((L.qEnds - Date.now()) / 1000)) : -1; clockEl.textContent = s < 0 ? '—' : String(s); clockEl.classList.toggle('low', s >= 0 && s <= 5) }
    if (countEl) { const here = hereNow(L), got = L.players.filter((p) => p.picks[L.n] && !L.out.includes(p.pid)).length; countEl.textContent = `${got} of ${Math.max(here.size, got)} answered` }
  }
  const paintStatus = () => {
    if (!statusEl) return
    statusEl.className = `tq-link ${hostLink}`
    statusEl.textContent = hostLink === 'live' ? 'Live: mentees can join now' : hostLink === 'connecting' ? 'Connecting…' : hostLink === 'none' ? 'Live rooms are not set up on this copy of the game.' : 'Connection lost. Trying again… (your quiz is safe)'
  }
  const status = () => { statusEl = el('p'); paintStatus(); return statusEl }
  const bigKey = () => key(big ? 'Normal size' : 'Big screen', 'gm-ghost', () => {
    big = !big
    sh.card.classList.toggle('tq-big', big)
    if (big) void document.documentElement.requestFullscreen?.().catch(() => {}); else if (document.fullscreenElement) void document.exitFullscreen().catch(() => {})
    shown = ''; paint()
  })
  const endKey = () => key('End quiz', 'gm-danger', () => {
    if (live && live.ph !== 'end' && live.players.length && !confirm('End this quiz for everyone? Results so far are kept only if you download them first.')) return
    stopLive(true); closeModal()
  })

  const lobby = (L: Live): HTMLElement[] => {
    const wrap = el('div', 'tq-lobby')
    const joinBox = el('div', 'tq-joinbox')
    joinBox.append(el('p', 'tq-step', 'On a phone, open'), el('p', 'tq-url', location.host.replace(/^www\./, '')), el('p', 'tq-step', 'tap Class quiz and type'), el('p', 'tq-code', spaced(L.code)), qrCanvas(joinLink(L.code), big ? 240 : 168), el('p', 'tq-small', 'or scan to join straight away'))
    const room = el('div', 'tq-room')
    const here = hereNow(L)
    const inRoom = L.players.filter((p) => !L.out.includes(p.pid))
    room.append(el('h4', 'od-title', `In the room · ${inRoom.length}`))
    if (!inRoom.length) room.append(el('p', 'an-says tq-wait', 'Waiting for mentees to join…'))
    const ul = el('ul', 'tq-people')
    for (const p of inRoom) {
      const li = el('li', here.has(p.pid) ? 'on' : 'off')
      const who = el('span', 'tq-who'); who.append(el('b', '', p.name), el('small', '', `${p.passed} lesson${p.passed === 1 ? '' : 's'} passed`))
      const x = key('Remove', 'gm-ghost tq-x', () => { if (confirm(`Remove ${p.name} from this quiz?`)) removePlayer(p.pid) }); x.setAttribute('aria-label', `Remove ${p.name}`)
      li.append(el('i', 'tq-dot'), who, x); ul.append(li)
    }
    room.append(ul)
    wrap.append(joinBox, room)
    const opts = `${L.run.length} question${L.run.length === 1 ? '' : 's'} · ${L.quiz.secs ? `${L.quiz.secs} s each` : 'no timer: you move on'}${L.quiz.shuffleA ? ' · answers shuffled' : ''}`
    const start = key(inRoom.length ? 'Start the quiz' : 'Start (no one has joined yet)', 'gm-go', () => { if (inRoom.length || confirm('No one has joined yet. Start anyway?')) { inRoom.forEach((p) => { p.picks = [] }); L.n = 0; beginQ() } })
    const tools = keys(
      key('Copy join link', 'gm-ghost', () => void copy(joinLink(L.code)).then((ok) => toastMsg(sh.body, ok ? 'Join link copied: paste it in your class chat.' : 'Could not copy. The link is ' + joinLink(L.code)))),
      key('Try it as a mentee', 'gm-ghost', () => { window.open(`${joinLink(L.code)}&try=1`, '_blank', 'noopener') }),
      bigKey(),
    )
    return [status(), wrap, el('p', 'gm-meta tq-opts', opts), keys(endKey(), start), tools]
  }

  const head = (L: Live) => {
    const top = el('div', 'tq-qhead')
    const bar = el('div', 'od-steps'); L.run.forEach((_, k) => bar.append(el('i', k < L.n ? 'done' : k === L.n ? 'on' : '')))
    top.append(el('p', 'gm-kick', `Question ${L.n + 1} of ${L.run.length}`), bar)
    return top
  }
  const question = (L: Live): HTMLElement[] => {
    const q = L.run[L.n]!
    const meter = el('div', 'tq-meter')
    clockEl = el('b', 'tq-clock'); countEl = el('span', 'tq-count')
    meter.append(clockEl, countEl)
    const grid = el('div', 'tq-grid')
    q.choices.forEach((c, i) => { const d = el('div', `tq-choice c${i}`); d.append(el('span', 'tq-letter', LETTERS[i]!), el('span', 'tq-ctext', c)); grid.append(d) })
    liveBits(L)
    const k = keys(...(L.qEnds ? [key('+15 s', 'gm-ghost', () => addTime(15))] : []), key('Reveal the answer', 'gm-go', reveal))
    return [status(), head(L), meter, el('h3', 'tq-prompt', q.prompt), grid, k]
  }
  const revealed = (L: Live): HTMLElement[] => {
    const q = L.run[L.n]!
    const s = questionStats(q, L.n, L.players.filter((p) => !L.out.includes(p.pid)))
    const grid = el('div', 'tq-grid tq-bars')
    q.choices.forEach((c, i) => {
      const pct = s.answered ? Math.round((100 * s.counts[i]!) / s.answered) : 0
      const d = el('div', `tq-choice c${i} ${i === q.answer ? 'right' : 'dim'}`)
      const fill = el('i', 'tq-fill'); fill.style.width = `${pct}%`
      d.append(fill, el('span', 'tq-letter', i === q.answer ? '✓' : LETTERS[i]!), el('span', 'tq-ctext', c), el('span', 'tq-n', `${s.counts[i]} · ${pct}%`))
      grid.append(d)
    })
    const out: HTMLElement[] = [status(), head(L), el('h3', 'tq-prompt', q.prompt), grid, el('p', 'tq-sum', s.answered ? `${s.right} of ${s.answered} got it right (${s.pct}%).` : 'No answers came in for this one.')]
    if (q.why) out.push(el('p', 'tq-why', `Why: ${q.why}`))
    const slip = commonSlip(q, s)
    if (slip) out.push(el('p', 'tq-slip', `${slip.n} of ${s.answered} picked ${LETTERS[slip.c]}: “${q.choices[slip.c]}”. Worth a word before moving on.`))
    const rows = tally(L.run, L.players.filter((p) => !L.out.includes(p.pid)), L.n + 1).slice(0, 5)
    if (rows.length) {
      const ol = el('ol', 'tq-lead')
      for (const r of rows) { const li = el('li'); li.append(el('b', '', r.name), el('span', '', `${r.right} of ${L.n + 1} right`)); ol.append(li) }
      out.push(el('h4', 'od-title tq-sub', 'Leading so far'), ol)
    }
    out.push(keys(key(L.n + 1 < L.run.length ? 'Next question' : 'See the results', 'gm-go', next)))
    return out
  }
  const results = (L: Live): HTMLElement[] => {
    const players = L.players.filter((p) => !L.out.includes(p.pid))
    const rows = tally(L.run, players)
    const avg = rows.length ? Math.round(rows.reduce((s, r) => s + r.right, 0) / rows.length / L.run.length * 100) : 0
    const out: HTMLElement[] = [el('p', 'tq-big-line', rows.length ? `${avg}% right on average · ${rows.length} took part` : 'No one answered this time.')]
    const pod = el('ol', 'tq-podium')
    for (const r of rows.slice(0, 3)) { const li = el('li', `p${r.rank}`); li.append(el('span', 'tq-place', ordinal(r.rank)), el('b', '', r.name), el('small', '', `${r.right} of ${L.run.length} right · ${secsText(r.ms)}`)); pod.append(li) }
    if (rows.length) out.push(pod)
    // What to go over again: the questions the room found hardest.
    const hard = L.run.map((q, i) => ({ q, i, s: questionStats(q, i, players) })).filter((x) => x.s.answered && x.s.pct < 60).sort((a, b) => a.s.pct - b.s.pct).slice(0, 5)
    if (hard.length) {
      out.push(el('h4', 'od-title tq-sub', 'Worth going over again'))
      const ul = el('ul', 'tq-hard')
      for (const h of hard) {
        const li = el('li')
        li.append(el('b', '', `Q${h.i + 1} · ${h.s.pct}% right`), el('span', '', h.q.prompt), el('small', '', `Right answer: ${LETTERS[h.q.answer]}. ${h.q.choices[h.q.answer]}${h.q.from ? ` · from the lesson “${lessonTitle(h.q.from)}”` : ''}`))
        ul.append(li)
      }
      out.push(ul)
    } else if (rows.length) out.push(el('p', 'an-says', 'Every question was answered right by most of the room.'))
    if (rows.length) {
      const wrap = el('div', 'tq-tablewrap'), t = el('table', 'tq-table')
      const hr = el('tr'); for (const h of ['Place', 'Name', 'Right', 'Time on right answers', 'Lessons passed']) hr.append(el('th', '', h))
      t.append(hr)
      for (const r of rows) { const tr = el('tr'); for (const v of [ordinal(r.rank), r.name, `${r.right} / ${L.run.length}`, secsText(r.ms), String(r.passed)]) tr.append(el('td', '', v)); t.append(tr) }
      wrap.append(t); out.push(wrap)
    }
    const csv = () => resultsCsv(L.quiz.title, fmtDate(L.at), L.run, players)
    out.push(keys(
      key('Download results', 'gm-go', () => download(`grind-district-${slug(L.quiz.title)}-results.csv`, '﻿' + csv(), 'text/csv;charset=utf-8')),
      key('Print results', 'gm-ghost', () => printDoc(`${L.quiz.title} · results`, `<h1>${esc(L.quiz.title)} · results</h1><p class="sub">${esc(fmtDate(L.at))} · ${rows.length} took part · ${avg}% right on average</p><table><tr><th>Place</th><th>Name</th><th>Right</th><th>Time</th><th>Lessons passed</th></tr>${rows.map((r) => `<tr><td>${ordinal(r.rank)}</td><td>${esc(r.name)}</td><td>${r.right} / ${L.run.length}</td><td>${esc(secsText(r.ms))}</td><td>${r.passed}</td></tr>`).join('')}</table>`)),
      key('Run it again', 'gm-ghost', runAgain),
      key('Close the room', 'gm-danger', () => { stopLive(true); closeModal(); openTeach() }),
    ))
    out.push(el('p', 'gm-meta', 'Results are also kept under Past sessions on the Teach desk, on this device.'))
    return out
  }

  hostPaint = paint
  if (!hostRoom) void connectHost()
  paint()
  tick = window.setInterval(() => { const L = live; if (!L) { window.clearInterval(tick); return } if (!showing(sh.card)) { gone(); return } if (L.ph === 'q') liveBits(L) }, 250)
}

// --- Teacher: the desk and the quiz editor -----------------------------------------------------------------

/** The Teach desk: your quizzes, past sessions, lesson links for homework, and how it works. */
export function openTeach(): void {
  if (!live) live = readLive()
  const sh = shell('Teach desk', 'For teachers and mentors', closeModal)
  const paint = () => {
    const nodes: HTMLElement[] = []
    nodes.push(el('p', 'an-says tq-lead-in', 'Run a live quiz for your class or mentees. They answer on their own phones: no account, nothing to install. You see who got what, and download the results.'))
    const steps = el('ol', 'tq-steps')
    for (const [b, t] of [['Make a quiz', 'From our lessons, your own questions, or your own file.'], ['Press Run live', 'A join code and QR code appear on your screen.'], ['Students join', 'They open grinddistrict.app, tap Class quiz and type the code.']] as const) {
      const li = el('li'); li.append(el('b', '', b), el('span', '', t)); steps.append(li)
    }
    nodes.push(steps)
    if (live) {
      const box = el('div', 'gm-row tq-live-now')
      box.append(el('b', '', `Live now: ${live.quiz.title}`), el('p', 'gm-meta', `Code ${spaced(live.code)} · ${live.players.length} joined · ${live.ph === 'lobby' ? 'waiting to start' : live.ph === 'end' ? 'finished' : `question ${live.n + 1} of ${live.run.length}`}`), keys(key('Return to it', 'gm-go', showHost)))
      nodes.push(box)
    }
    nodes.push(keys(key('Make a new quiz', 'gm-go', () => openEditor(null)), key('Make one from my file', 'gm-ghost', openImport)))
    const qs = myQuizzes()
    nodes.push(el('h4', 'od-title tq-sub', 'Your quizzes'))
    if (!qs.length) nodes.push(el('p', 'an-says', 'None yet. Tap Make a new quiz to pick questions from our lessons (each comes with its explanation) or write your own, or Make one from my file to bring in questions you already have.'))
    for (const q of qs) {
      const row = el('div', 'gm-row tq-qrow')
      row.append(el('b', '', q.title), el('p', 'gm-meta', `${q.qs.length} question${q.qs.length === 1 ? '' : 's'} · ${q.secs ? `${q.secs} s each` : 'no timer'} · saved ${fmtDate(q.at)}`))
      const more = el('details', 'tq-more'); more.append(el('summary', '', 'More'))
      more.append(keys(
        key('Print paper copy', 'gm-ghost', () => printQuiz(q, false)),
        key('Print answer key', 'gm-ghost', () => printQuiz(q, true)),
        key('Download quiz file', 'gm-ghost', () => download(`grind-district-${slug(q.title)}.quiz.json`, JSON.stringify({ kind: 'grind-district-quiz', v: 1, ...q }, null, 1), 'application/json')),
        key('Make a copy', 'gm-ghost', () => { saveQuiz({ ...q, id: newId(), title: cleanText(`${q.title} (copy)`, LIMITS.title) }); paint() }),
        key('Delete', 'gm-danger', () => { if (confirm(`Delete “${q.title}”? This cannot be undone.`)) { deleteQuiz(q.id); paint() } }),
      ))
      row.append(keys(key('Edit', 'gm-ghost', () => openEditor(q)), key('Run live', 'gm-go', () => {
        if (live && live.ph !== 'end' && !confirm(`“${live.quiz.title}” is still live. End it and start this one?`)) return
        if (live) stopLive(true)
        startLive(q)
      })), more)
      nodes.push(row)
    }
    const past = pastRuns()
    if (past.length) {
      const d = el('details', 'tq-fold'); d.append(el('summary', '', `Past sessions · ${past.length}`))
      for (const r of past) {
        const row = el('div', 'gm-row tq-qrow')
        row.append(el('b', '', r.title), el('p', 'gm-meta', `${fmtDate(r.at)} · ${r.people} took part · ${r.avg}% right on average`), keys(key('Download results', 'gm-ghost', () => download(`grind-district-${slug(r.title)}-results.csv`, '﻿' + r.csv, 'text/csv;charset=utf-8'))))
        d.append(row)
      }
      nodes.push(d)
    }
    nodes.push(homework())
    nodes.push(howItWorks(false))
    nodes.push(keys(key('I am a student: join a quiz', 'gm-ghost', () => openJoin())))
    sh.body.replaceChildren(...nodes)
  }
  paint()
}

/** Make a quiz from questions the teacher already has: a Word file, a text or CSV file, a quiz file from a
 *  colleague, or text pasted in. The questions open in the editor to check; any without a marked right answer
 *  wait there for the teacher to tap it. */
function openImport(): void {
  const sh = shell('Quiz from your file', 'Teach desk', openTeach)
  const box = el('textarea', 'tq-input tq-paste'); box.rows = 9; box.setAttribute('aria-label', 'Your questions')
  box.placeholder = '1. What does a wallet hold?\nA) Your coins\nB) Your keys\nAnswer: B\nWhy: The coins stay on the chain.\n\n2. Which one is a stablecoin?\na. BTC\nb. USDC *\nc. ETH'
  const err = el('p', 'gm-warn')
  let fileName = ''
  const read = (text: string) => {
    err.textContent = ''
    const t = text.trim()
    if (!t) { err.textContent = 'Choose a file or paste your questions first.'; return }
    // A quiz file from another teacher (Download quiz file) goes straight to the list.
    if (t.startsWith('{')) {
      let q: ClassQuiz | null = null
      try { q = cleanQuiz(JSON.parse(t)) } catch { /* not a quiz file: read it as text */ }
      if (q) { saveQuiz({ ...q, id: newId() }); openTeach(); return }
    }
    const r = parseQuestions(t)
    const qs = draftQuestions(r)
    if (!qs.length) { err.textContent = 'No questions found. Each question needs at least two choices under it: see the layout below.'; return }
    const open = qs.filter((q) => q.answer < 0).length
    const title = cleanText(r.title || fileName.replace(/\.[a-z0-9]+$/i, '').replace(/[-_]+/g, ' '), LIMITS.title)
    const said = `Read ${qs.length} question${qs.length === 1 ? '' : 's'}${r.qs.length > qs.length ? ` (a quiz holds ${LIMITS.qs})` : ''}.${open ? ` ${open} need${open === 1 ? 's' : ''} you to tap the right answer.` : ' Check them, then save.'}`
    openEditor({ id: newId(), title, secs: 30, shuffleQ: false, shuffleA: true, qs, at: Date.now() }, { fresh: true, say: said })
  }
  const pick = key('Choose a file', 'gm-go', () => {
    const inp = el('input'); inp.type = 'file'; inp.accept = '.docx,.txt,.md,.csv,.tsv,.json,text/plain,text/csv,application/json,application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    inp.onchange = () => {
      const f = inp.files?.[0]; if (!f) return
      fileName = f.name; err.textContent = ''
      void import('./quizImport.ts').then((m) => m.fileText(f)).then((r) => {
        if ('error' in r) { err.textContent = r.error; return }
        box.value = r.text.slice(0, 60_000)
        read(r.text)
      }).catch(() => { err.textContent = 'Could not read that file. Copy the questions and paste them below instead.' })
    }
    inp.click()
  })
  const how = el('details', 'tq-fold')
  how.append(el('summary', '', 'How to lay out your questions'))
  const ul = el('ul', 'gm-brief')
  for (const t of [
    'Word (.docx), plain text or a CSV spreadsheet. From Google Docs: File, Download, Word. From a PDF: copy the text and paste it here.',
    'Start each question on its own line: numbered (1. or Q1) or ending with a question mark.',
    'Put the choices under it, one a line: A) B) C), a. b. c., dashes, or just one per line.',
    'Mark the right one with a * at the end, or add a line Answer: B. Bold or highlighted answers in Word count too.',
    'Optional: a line Why: ... is shown to the class after the answer.',
    'Spreadsheet: one question a row. Question, then the choices, then the answer letter, then why (optional).',
    'Nothing marked? No problem: you tap the right answer for each question on the next screen.',
  ]) ul.append(el('li', '', t))
  how.append(ul)
  sh.body.replaceChildren(
    el('p', 'an-says', 'Bring in questions you already have. They open in the quiz editor so you can check them before you run the quiz.'),
    keys(pick),
    el('label', 'tq-label', 'Or paste your questions'), box, err,
    keys(key('Back', 'gm-ghost', openTeach), key('Read my questions', 'gm-go', () => read(box.value))),
    how,
  )
}

function homework(): HTMLElement {
  const d = el('details', 'tq-fold'); d.append(el('summary', '', 'Lesson links for homework'))
  d.append(el('p', 'an-says', 'Send a lesson before class. The link opens that lesson in the game, with Zahra reading it aloud if they choose Listen.'))
  const sel = el('select', 'tq-input'); sel.setAttribute('aria-label', 'Lesson')
  for (const c of COURSES) { const o = el('option', '', lessonTitle(c.id) || c.id); o.value = c.id; sel.append(o) }
  const link = el('p', 'tq-linkline')
  const show = () => { link.textContent = `${location.origin}/?lesson=${sel.value}` }
  sel.onchange = show; show()
  d.append(sel, link, keys(key('Copy lesson link', 'gm-ghost', () => void copy(link.textContent ?? '').then((ok) => { link.textContent = ok ? `Copied: ${location.origin}/?lesson=${sel.value}` : link.textContent }))))
  return d
}

function howItWorks(open: boolean): HTMLElement {
  const d = el('details', 'tq-fold'); d.open = open
  d.append(el('summary', '', 'How it works'))
  const ol = el('ol', 'gm-brief')
  for (const s of [
    `Build a quiz: pick questions from any of our ${COURSES.length} lessons, or write your own. Lesson questions come with the explanation shown after each answer.`,
    'Press Run live. Put your screen on a projector (Big screen), or read the code out.',
    'Mentees open grinddistrict.app on their phones, tap Class quiz and type the code, or scan the QR code. No account needed.',
    'Each question shows on every phone. You reveal the right answer and why, and see which wrong answer was popular.',
    'At the end you see who did best, which questions to go over again, and you can download or print the results.',
  ]) ol.append(el('li', '', s))
  const tips = el('ul', 'gm-brief tq-tips')
  for (const s of [
    'Test first: in the room, tap Try it as a mentee to join from a second tab.',
    'If your page reloads or the connection drops, open the Teach desk again: the quiz carries on where it was.',
    'Your quizzes and results stay on this device. Download a quiz file to move it to another computer or share it with a colleague.',
    'Mentees see their own result only. Names and lessons passed are visible to you, the teacher.',
  ]) tips.append(el('li', '', s))
  d.append(ol, el('h4', 'od-title tq-sub', 'Tips'), tips)
  return d
}

function openEditor(src: ClassQuiz | null, opts: { fresh?: boolean; say?: string } = {}): void {
  const draft: ClassQuiz = src ? { ...src, qs: src.qs.map((q) => ({ ...q, choices: [...q.choices] })) } : { id: newId(), title: '', secs: 30, shuffleQ: false, shuffleA: true, qs: [], at: Date.now() }
  let dirty = !!opts.fresh
  const leave = () => { if (dirty && !confirm('Leave without saving your changes?')) return; openTeach() }
  const sh = shell(src && !opts.fresh ? 'Edit quiz' : 'New quiz', 'Teach desk', leave)
  const mark = () => { dirty = true }

  const title = el('input', 'tq-input'); title.value = draft.title; title.maxLength = LIMITS.title; title.placeholder = 'Quiz name, e.g. Week 3: wallets and scams'
  title.oninput = () => { draft.title = title.value; mark() }
  const time = el('select', 'tq-input')
  for (const t of TIMES) { const o = el('option', '', t ? `${t} seconds a question` : 'No timer: I move on'); o.value = String(t); time.append(o) }
  time.value = String(draft.secs); time.onchange = () => { draft.secs = Number(time.value); mark() }
  const tick = (label: string, on: boolean, set: (v: boolean) => void) => { const l = el('label', 'tq-check'); const c = el('input'); c.type = 'checkbox'; c.checked = on; c.onchange = () => { set(c.checked); mark() }; l.append(c, document.createTextNode(` ${label}`)); return l }

  const list = el('div', 'tq-list')
  const count = el('p', 'gm-meta tq-count-line')
  const paintList = () => {
    const open = draft.qs.filter((q) => q.answer < 0).length
    count.textContent = `${draft.qs.length} of ${LIMITS.qs} questions${open ? ` · ${open} still need${open === 1 ? 's' : ''} the right answer` : ''}`
    list.replaceChildren()
    if (!draft.qs.length) list.append(el('p', 'an-says', 'No questions yet. Add some from a lesson, or write your own.'))
    draft.qs.forEach((q, i) => {
      const card = el('div', `gm-row tq-qcard${q.answer < 0 ? ' tq-needs' : ''}`)
      card.append(el('b', '', `${i + 1}. ${q.prompt}`))
      if (q.answer < 0) {
        // From a file that did not mark the right choice: the teacher taps it here.
        card.append(el('p', 'gm-warn tq-needs-say', 'Tap the right answer:'))
        const row = el('div', 'tq-tapans')
        q.choices.forEach((c, k) => row.append(key(`${LETTERS[k]}. ${c}`, 'gm-ghost tq-tapkey', () => { q.answer = k; mark(); paintList() })))
        card.append(row)
      } else {
        const ul = el('ul', 'tq-ch')
        q.choices.forEach((c, k) => ul.append(el('li', k === q.answer ? 'ok' : '', `${LETTERS[k]}. ${c}${k === q.answer ? '  ✓' : ''}`)))
        card.append(ul)
      }
      if (q.why) card.append(el('p', 'gm-meta', `Why: ${q.why}`))
      if (q.from) card.append(el('p', 'gm-meta', `From the lesson “${lessonTitle(q.from)}”`))
      const move = (d: number) => { const j = i + d; if (j < 0 || j >= draft.qs.length) return; [draft.qs[i], draft.qs[j]] = [draft.qs[j]!, draft.qs[i]!]; mark(); paintList() }
      card.append(keys(
        key('↑', 'gm-ghost tq-sq', () => move(-1)), key('↓', 'gm-ghost tq-sq', () => move(1)),
        key('Edit', 'gm-ghost', () => writeForm(i)),
        key('Remove', 'gm-ghost', () => { draft.qs.splice(i, 1); mark(); paintList() }),
      ))
      list.append(card)
    })
  }

  // Add from a lesson: pick the lesson, tick the questions, add them.
  const fromBox = el('div', 'gm-row tq-from')
  const lessonSel = el('select', 'tq-input'); lessonSel.setAttribute('aria-label', 'Lesson')
  for (const c of COURSES) { const o = el('option', '', `${lessonTitle(c.id) || c.id} · ${c.questions.length} questions`); o.value = c.id; lessonSel.append(o) }
  const picks = el('div', 'tq-picks')
  const showLesson = () => {
    const c = COURSES.find((x) => x.id === lessonSel.value)
    picks.replaceChildren()
    if (!c) return
    const qs = fromLesson(c)
    const boxes: HTMLInputElement[] = []
    for (const q of qs) {
      const l = el('label', 'tq-check tq-pickq'); const b = el('input'); b.type = 'checkbox'; b.checked = !draft.qs.some((x) => x.prompt === q.prompt)
      boxes.push(b); l.append(b, document.createTextNode(` ${q.prompt}`)); picks.append(l)
    }
    picks.append(keys(key('Add the ticked questions', 'gm-go', () => {
      const add = qs.filter((_, i) => boxes[i]!.checked)
      const room = LIMITS.qs - draft.qs.length
      if (!add.length) { toastMsg(sh.body, 'Tick at least one question.'); return }
      draft.qs.push(...add.slice(0, room)); mark(); paintList()
      if (!draft.title.trim()) { draft.title = lessonTitle(c.id); title.value = draft.title }
      toastMsg(sh.body, add.length > room ? `Added ${room}: a quiz holds ${LIMITS.qs} questions at most.` : `Added ${add.length} question${add.length === 1 ? '' : 's'}.`)
      picks.replaceChildren()
    })))
  }
  fromBox.append(el('b', '', 'Add questions from a lesson'), lessonSel, keys(key('Show its questions', 'gm-ghost', showLesson)), picks)

  // Write your own (or edit one): question, 2 to 6 choices, which is right, and why.
  const form = el('div', 'gm-row tq-write')
  const writeForm = (at: number | null) => {
    const q: QQ = at === null ? { prompt: '', choices: ['', '', '', ''], answer: 0, why: '' } : { ...draft.qs[at]!, choices: [...draft.qs[at]!.choices] }
    const prompt = el('textarea', 'tq-input'); prompt.rows = 2; prompt.maxLength = LIMITS.prompt; prompt.placeholder = 'The question'; prompt.value = q.prompt
    const rows = el('div', 'tq-choices')
    const group = `tq-right-${Math.random().toString(36).slice(2, 8)}`
    let right = q.answer
    const inputs: HTMLInputElement[] = []
    const paintChoices = () => {
      rows.replaceChildren(); inputs.length = 0
      q.choices.forEach((c, k) => {
        const r = el('div', 'tq-crow')
        const radio = el('input'); radio.type = 'radio'; radio.name = group; radio.checked = k === right; radio.onchange = () => { right = k }; radio.setAttribute('aria-label', `Choice ${LETTERS[k]} is right`)
        const inp = el('input', 'tq-input'); inp.value = c; inp.maxLength = LIMITS.choice; inp.placeholder = `Choice ${LETTERS[k]}`; inp.oninput = () => { q.choices[k] = inp.value }
        inputs.push(inp)
        const x = key('×', 'gm-ghost tq-sq', () => { if (q.choices.length <= LIMITS.minChoices) return; q.choices.splice(k, 1); if (right >= q.choices.length || right === k) right = 0; paintChoices() }); x.setAttribute('aria-label', `Remove choice ${LETTERS[k]}`)
        r.append(radio, el('span', 'tq-letter', LETTERS[k]!), inp, x); rows.append(r)
      })
    }
    paintChoices()
    const why = el('input', 'tq-input'); why.maxLength = LIMITS.why; why.placeholder = 'Why (shown after the answer, optional)'; why.value = q.why
    const err = el('p', 'gm-warn')
    form.replaceChildren(
      el('b', '', at === null ? 'Write your own question' : `Edit question ${at + 1}`), prompt,
      el('p', 'gm-meta', 'Choices: tick the round button next to the right one.'), rows,
      keys(key('Add a choice', 'gm-ghost', () => { if (q.choices.length < LIMITS.maxChoices) { q.choices.push(''); paintChoices() } })),
      why, err,
      keys(key('Cancel', 'gm-ghost', () => form.replaceChildren(key('Write your own question', 'gm-ghost', () => writeForm(null)))), key(at === null ? 'Add this question' : 'Save this question', 'gm-go', () => {
        const made = cleanQQ({ prompt: prompt.value, choices: q.choices, answer: right, why: why.value, ...(q.from ? { from: q.from } : {}) })
        if (!cleanText(prompt.value, LIMITS.prompt)) { err.textContent = 'Write the question first.'; return }
        if (right < 0 || right >= q.choices.length) { err.textContent = 'Tick the round button next to the right choice.'; return }
        if (!made) { err.textContent = 'Fill in every choice (or remove the empty ones), with at least two.'; return }
        if (at === null && draft.qs.length >= LIMITS.qs) { err.textContent = `A quiz holds ${LIMITS.qs} questions at most.`; return }
        if (at === null) draft.qs.push(made); else draft.qs[at] = made
        mark(); paintList(); form.replaceChildren(key('Write your own question', 'gm-ghost', () => writeForm(null)))
        toastMsg(sh.body, at === null ? 'Question added.' : 'Question saved.')
      })),
    )
    form.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); prompt.focus()
  }
  form.append(key('Write your own question', 'gm-ghost', () => writeForm(null)))

  const save = (run: boolean) => {
    const open = draft.qs.findIndex((x) => x.answer < 0)
    if (open >= 0) { toastMsg(sh.body, `Question ${open + 1} still needs its right answer: tap it under the question.`); list.children[open]?.scrollIntoView({ block: 'center', behavior: 'smooth' }); return }
    const q = cleanQuiz({ ...draft, title: draft.title || 'Class quiz' })
    if (!q) { toastMsg(sh.body, 'Add at least one question first.'); return }
    saveQuiz(q); dirty = false
    if (run) { if (live) stopLive(true); startLive(q) } else openTeach()
  }

  paintList()
  sh.body.replaceChildren(
    el('label', 'tq-label', 'Quiz name'), title,
    el('label', 'tq-label', 'Time per question'), time,
    tick('Shuffle the answers (recommended)', draft.shuffleA, (v) => { draft.shuffleA = v }),
    tick('Shuffle the question order', draft.shuffleQ, (v) => { draft.shuffleQ = v }),
    fromBox, form,
    el('h4', 'od-title tq-sub', 'Questions'), count, list,
    keys(key('Back', 'gm-ghost', leave), key('Save', 'gm-ghost', () => save(false)), key('Save and run live', 'gm-go', () => save(true))),
  )
  if (opts.say) toastMsg(sh.body, opts.say)
}

// --- Mentee: joining and answering ------------------------------------------------------------------------------

type Mine = { code: string; pid: string; name: string }
let mine: Mine | null = null
let mRoom: Room | null = null
let mSt: St | null = null
let mEnds = 0, mJoinT = 0, mAnsT = 0, mStarted = 0
let mJoined = false
let mEnded: '' | 'closed' | 'removed' = ''
const mPicked = new Map<number, number>()
const mPractise = new Set<string>()
let mPaint: (() => void) | null = null

function menteeLeave(tell = true) {
  if (tell && mine && mRoom) mRoom.send('bye', { pid: mine.pid })
  window.clearInterval(mJoinT); window.clearInterval(mAnsT)
  mRoom?.leave(); mRoom = null; mine = null; mSt = null; mJoined = false; mPaint = null
  mPicked.clear(); mPractise.clear(); unpill()
}

function sendJoin() { if (mine && mRoom) mRoom.send('join', { pid: mine.pid, name: mine.name, passed: lessonsPassed() }) }
function sendAns() {
  const n = mSt?.n
  if (!mine || !mRoom || mSt?.ph !== 'q' || n === undefined) return
  const c = mPicked.get(n)
  if (c !== undefined && !mSt.got?.includes(mine.pid)) mRoom.send('ans', { pid: mine.pid, n, c })
}

function onMenteeMsg(event: string, payload: unknown) {
  if (!mine) return
  if (event === 'closed') {
    const h = (payload as { h?: string } | null)?.h
    if (!mSt || h === mSt.h) { mEnded = 'closed'; window.clearInterval(mJoinT); if (mPaint) mPaint(); else showMentee() }
    return
  }
  if (event !== 'st') return
  const st = readSt(payload)
  if (!st) return
  // The teacher's screen is the only source; a newer message from the same screen wins.
  if (mSt && st.h === mSt.h && st.seq <= mSt.seq) return
  const prev = mSt
  if (prev && st.h !== prev.h) { mPicked.clear(); mPractise.clear() }
  if (prev && prev.ph === 'end' && st.ph === 'lobby') { mPicked.clear(); mPractise.clear() } // Run it again
  mSt = st
  if (st.out?.includes(mine.pid)) { mEnded = 'removed'; window.clearInterval(mJoinT); mRoom?.leave(); mRoom = null }
  if (st.me && st.me[mine.pid]) mJoined = true
  if (st.ph === 'q' && st.left !== undefined && st.left >= 0) mEnds = Date.now() + st.left * 1000
  if (st.ph === 'q' && st.left === -1) mEnds = 0
  if (st.ph === 'reveal' && st.rv?.from && mPicked.has(st.n) && mPicked.get(st.n) !== st.rv.a) mPractise.add(st.rv.from)
  // A new question pops the quiz back up if the mentee had tucked it away.
  const fresh = !prev || prev.ph !== st.ph || prev.n !== st.n
  if (!mPaint && fresh && (st.ph === 'q' || st.ph === 'end')) showMentee()
  else mPaint?.()
}

/** Join a class quiz with a code. Also the menu's Class quiz key: teachers find the Teach desk from here. */
export function openJoin(code = '', name = ''): void {
  if (mine) { showMentee(); return }
  if (live && hostRoom && !code) { showHost(); return }
  const sh = shell('Class quiz', 'Live quizzes for a class', closeModal)
  const codeIn = el('input', 'tq-input tq-codein'); codeIn.placeholder = '• • •  • • •'; codeIn.autocomplete = 'off'; codeIn.setAttribute('autocapitalize', 'characters'); codeIn.spellcheck = false; codeIn.maxLength = 9; codeIn.value = cleanCode(code); codeIn.setAttribute('aria-label', 'Quiz code')
  const nameIn = el('input', 'tq-input'); nameIn.placeholder = 'Teacher-assigned nickname'; nameIn.maxLength = LIMITS.name; nameIn.value = name || myName(); nameIn.setAttribute('autocomplete', 'nickname'); nameIn.setAttribute('aria-label', 'Your name')
  const err = el('p', 'gm-warn')
  const go = () => {
    const c = cleanCode(codeIn.value), n = cleanText(nameIn.value, LIMITS.name)
    if (!isCode(c)) { err.textContent = 'The code is 6 letters and numbers. Your teacher sees it on their screen after they press Run live.'; codeIn.focus(); return }
    if (!n) { err.textContent = 'Use a class nickname or a code your teacher gave you.'; nameIn.focus(); return }
    store(K_NAME, n)
    let pid = ''
    try { pid = sessionStorage.getItem(`gd.quiz.pid.${c}`) ?? '' } catch { /* */ }
    if (!/^[a-z0-9]{6,16}$/.test(pid)) { pid = newId(); try { sessionStorage.setItem(`gd.quiz.pid.${c}`, pid) } catch { /* */ } }
    void menteeJoin({ code: c, pid, name: n })
  }
  codeIn.addEventListener('keydown', (e) => { if (e.key === 'Enter') nameIn.focus() })
  nameIn.addEventListener('keydown', (e) => { if (e.key === 'Enter') go() })
  // Two doors, said first: students join here; teachers run the quiz from the Teach desk (a teacher who only
  // saw the code box thought they needed a code to start one).
  const who = el('div', 'tq-who')
  const student = el('button', 'tq-who-card on'); student.type = 'button'; student.setAttribute('aria-pressed', 'true')
  student.append(el('span', 'tq-who-ic', '🎒'), el('b', '', 'I am joining'), el('small', '', 'Type the code your teacher shows'))
  student.onclick = () => codeIn.focus()
  const teacher = el('button', 'tq-who-card'); teacher.type = 'button'; teacher.setAttribute('aria-pressed', 'false')
  teacher.append(el('span', 'tq-who-ic', '🧑‍🏫'), el('b', '', 'I am the teacher'), el('small', '', 'Make a quiz and run it live'))
  teacher.onclick = openTeach
  who.append(student, teacher)
  sh.body.append(
    who,
    el('p', 'an-says', 'Your teacher presses Run live and a 6-letter code appears on their screen. Type it here with a class nickname, not your full name. No account needed.'),
    el('label', 'tq-label', 'Code from your teacher'), codeIn, el('label', 'tq-label', 'Your name'), nameIn, err,
    keys(key('Join', 'gm-go', go)),
    el('p', 'gm-meta', 'Your teacher sees your nickname, answers and lesson count, and can export results. If you are under 18, join only with appropriate parent or school permission. Do not enter a full name or other private information.'),
  )
  window.setTimeout(() => (codeIn.value ? nameIn : codeIn).focus(), 60)
}

async function menteeJoin(m: Mine) {
  menteeLeave(false)
  mine = m; mEnded = ''; mJoined = false; mStarted = Date.now()
  showMentee()
  const room = await openRoom(m.code, m.pid, { role: 'm', pid: m.pid, name: m.name }, ['st', 'closed'], {
    msg: onMenteeMsg,
    status: (ok) => { if (mine !== m) return; if (ok) sendJoin(); mPaint?.() },
  }).catch(() => null)
  if (mine !== m) { room?.leave(); return }
  mRoom = room
  if (!room) { mEnded = 'closed'; mPaint?.(); return }
  // Keep saying hello until the teacher's screen lists us, then once in a while (so a reloaded teacher sees us).
  let n = 0
  mJoinT = window.setInterval(() => { if (!mine) return; n++; if (!mJoined || n % 6 === 0) sendJoin(); if (!mSt) mPaint?.() }, 2500)
  mAnsT = window.setInterval(sendAns, 2000)
}

function showMentee() {
  if (!mine) { openJoin(); return }
  const sh = shell('Class quiz', `Code ${spaced(mine.code)}`, () => { mPaint = null; closeModal(); if (mine && !mEnded) pill('Class quiz · tap to return', showMentee) })
  let shown = ''
  let clock: HTMLElement | null = null, note: HTMLElement | null = null
  const buttons: HTMLButtonElement[] = []
  const leaveKey = () => key('Leave the quiz', 'gm-ghost', () => { if (!mSt || mSt.ph === 'end' || mEnded || confirm('Leave this quiz? You can join again with the same code.')) { menteeLeave(); closeModal() } })
  const standing = (st: St) => {
    const s = mine && st.me?.[mine.pid]
    const total = Object.keys(st.me ?? {}).length
    return s ? `${s[0]} of ${st.ph === 'end' ? st.of : st.n + 1} right · ${ordinal(s[1])} of ${total}` : ''
  }
  const gone = () => {
    if (mPaint !== paint) return
    mPaint = null
    if (mine && !mEnded) pill('Class quiz · tap to return', showMentee)
  }
  const paint = () => {
    if (!mine) return
    if (!showing(sh.card)) { gone(); return }
    const st = mSt
    const late = !st && !!mRoom && Date.now() - mStarted > 9000
    const view = mEnded ? `x:${mEnded}` : !st ? `wait:${late}` : `${st.ph}:${st.n}:${st.h}${st.ph === 'lobby' ? `:${st.np}:${mJoined}` : ''}`
    if (view === shown) { bits(); return }
    shown = view; buttons.length = 0; clock = null; note = null
    const nodes: HTMLElement[] = []
    if (mEnded) {
      nodes.push(el('h4', 'od-title', mEnded === 'removed' ? 'Your teacher removed you from this quiz.' : 'This quiz has closed.'), el('p', 'an-says', mEnded === 'removed' ? 'If that was a mistake, ask your teacher and join again.' : 'Thanks for taking part.'))
      if (mPractise.size) nodes.push(practise())
      nodes.push(keys(key('Close', 'gm-go', () => { menteeLeave(false); closeModal() })))
    } else if (!st) {
      nodes.push(el('h4', 'od-title', `Joining ${spaced(mine.code)}…`), el('p', 'an-says tq-wait', late ? 'No quiz with this code is running yet. Check the code with your teacher; this keeps trying.' : `Hello, ${mine.name}. Connecting to your teacher's screen…`), keys(leaveKey()))
    } else if (st.ph === 'lobby') {
      nodes.push(el('p', 'tq-big-line', mJoined ? 'You’re in!' : 'Almost there…'), el('h4', 'od-title', st.t), el('p', 'an-says', `${mine.name}, wait for your teacher to start. ${st.np} in the room.`), keys(leaveKey()))
    } else if (st.ph === 'q' && st.q) {
      const top = el('div', 'tq-mhead'); clock = el('b', 'tq-clock'); top.append(el('p', 'gm-kick', `Question ${st.n + 1} of ${st.of}`), clock)
      const picks = el('div', 'od-picks tq-mpicks')
      st.q.c.forEach((c, i) => {
        const b = el('button', 'od-pick tq-mpick'); b.type = 'button'
        b.append(el('span', `tq-letter c${i}`, LETTERS[i]!), el('span', '', c))
        b.onclick = () => { if (!mSt || mSt.ph !== 'q' || mPicked.has(mSt.n) || (mEnds && Date.now() > mEnds + 800)) return; mPicked.set(mSt.n, i); sendAns(); bits() }
        buttons.push(b); picks.append(b)
      })
      note = el('p', 'tq-note')
      nodes.push(top, el('h3', 'tq-prompt', st.q.p), picks, note)
    } else if (st.ph === 'reveal' && st.q && st.rv) {
      const mineC = mPicked.get(st.n)
      const verdict = mineC === undefined ? 'No answer this time' : mineC === st.rv.a ? '✓ Right!' : '✗ Not this time'
      nodes.push(el('p', `tq-verdict ${mineC === undefined ? 'none' : mineC === st.rv.a ? 'ok' : 'no'}`, verdict), el('h3', 'tq-prompt', st.q.p))
      const picks = el('div', 'od-picks tq-mpicks')
      st.q.c.forEach((c, i) => { const d = el('div', `od-pick tq-mpick${i === st.rv!.a ? ' good' : i === mineC ? ' bad' : ''}`); d.append(el('span', `tq-letter c${i}`, i === st.rv!.a ? '✓' : LETTERS[i]!), el('span', '', c)); picks.append(d) })
      nodes.push(picks)
      if (st.rv.why) nodes.push(el('p', 'tq-why', `Why: ${st.rv.why}`))
      const s = standing(st); if (s) nodes.push(el('p', 'tq-sum', s))
      nodes.push(el('p', 'gm-meta', 'Next question soon…'))
    } else if (st.ph === 'end') {
      const s = mine && st.me?.[mine.pid]
      const pct = s && st.of ? s[0] / st.of : 0
      nodes.push(el('p', 'gm-kick', 'Final result'), el('p', 'tq-big-line', s ? `${s[0]} of ${st.of} right` : 'The quiz is over'))
      if (s) nodes.push(el('p', 'tq-sum', `${ordinal(s[1])} of ${Object.keys(st.me ?? {}).length}`), el('p', 'an-says', pct >= 0.8 ? 'Excellent work.' : pct >= 0.5 ? 'Good effort: a little more practice and you have it.' : 'Keep going: every lesson makes the next quiz easier.'))
      if (mPractise.size) nodes.push(practise())
      nodes.push(keys(key('Done', 'gm-go', () => { menteeLeave(); closeModal() })))
    }
    sh.body.replaceChildren(...nodes)
    bits()
  }
  // What changes inside one question: the clock, which answer is picked, and whether the teacher has it.
  const bits = () => {
    const st = mSt
    if (!st || st.ph !== 'q' || !mine) return
    const left = mEnds ? Math.max(0, Math.ceil((mEnds - Date.now()) / 1000)) : -1
    if (clock) { clock.textContent = left < 0 ? '' : String(left); clock.classList.toggle('low', left >= 0 && left <= 5) }
    const picked = mPicked.get(st.n)
    const got = !!st.got?.includes(mine.pid)
    buttons.forEach((b, i) => { b.classList.toggle('on', i === picked); b.disabled = picked !== undefined || (left === 0 && mEnds > 0) })
    if (note) note.textContent = picked === undefined ? (left === 0 && mEnds > 0 ? 'Time is up.' : 'Tap your answer.') : got ? '✓ Your answer is in. Wait for the reveal.' : 'Sending your answer…'
    if (note) note.classList.toggle('ok', got)
  }
  const practise = () => {
    const box = el('div', 'gm-row tq-practise')
    box.append(el('b', '', 'Practise what you missed'))
    const k = el('div', 'gm-keys tq-keys')
    for (const id of mPractise) k.append(key(`Lesson: ${lessonTitle(id) || id}`, 'gm-ghost', () => {
      menteeLeave(); closeModal()
      if (inCity()) window.dispatchEvent(new CustomEvent('gd:course', { detail: id }))
      else location.href = `/?lesson=${encodeURIComponent(id)}`
    }))
    box.append(k)
    return box
  }
  mPaint = paint
  paint()
  const t = window.setInterval(() => {
    if (mPaint !== paint) { window.clearInterval(t); return }
    if (!showing(sh.card)) { window.clearInterval(t); gone(); return }
    bits(); if (!mSt) paint()
  }, 250)
}

/** On load: ?quiz=CODE joins straight away (the QR code), ?teach opens the desk, and a live run left open resumes. */
export function bootFromUrl(): void {
  const q = new URLSearchParams(location.search)
  const code = cleanCode(q.get('quiz'))
  if (isCode(code)) { window.setTimeout(() => openJoin(code, q.has('try') ? 'Test mentee' : ''), 600); return }
  if (q.has('teach')) { window.setTimeout(openTeach, 600); return }
  if (q.has('classquiz')) { window.setTimeout(() => openJoin(), 600); return }
  const r = readLive()
  if (r && r.ph !== 'end') { live = r; pill(`Class quiz live · ${spaced(r.code)} · tap to carry on`, showHost) }
}
