// Class quizzes for teachers and mentors (teach.ts is the screen): the quiz itself, room codes, the order a run
// plays in, the scores and the results file. No DOM and no network here, so tests/class-quiz.check.ts runs it.
//
// No points anywhere (the owner's rule): a mentee's result is how many they got right, and ties go to whoever
// answered those right ones faster.

export type QQ = { prompt: string; choices: string[]; answer: number; why: string; from?: string }
export type ClassQuiz = { id: string; title: string; secs: number; shuffleQ: boolean; shuffleA: boolean; qs: QQ[]; at: number }
/** One question as this run plays it: choices maybe shuffled, `answer` the right one's place in that order. */
export type RunQ = { prompt: string; choices: string[]; answer: number; why: string; from?: string; src: number }
export type Pick = { c: number; ms: number }
export type Player = { pid: string; name: string; passed: number; picks: Array<Pick | null>; at: number }
export type Row = { pid: string; name: string; right: number; answered: number; ms: number; rank: number; passed: number }
export type QStat = { counts: number[]; answered: number; right: number; pct: number }

export const LIMITS = { qs: 50, prompt: 240, choice: 120, why: 300, title: 80, name: 24, minChoices: 2, maxChoices: 6, players: 120 }
/** Seconds per question a teacher can pick; 0 means no timer (the teacher moves on). */
export const TIMES = [0, 15, 20, 30, 45, 60, 90] as const
export const LETTERS = 'ABCDEF'

// No 0/O or 1/I, so a code read off a projector is never misread.
const CODE_ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
export const CODE_LEN = 6

export function newCode(rand: () => number = Math.random): string {
  let s = ''
  for (let i = 0; i < CODE_LEN; i++) s += CODE_ABC[Math.floor(rand() * CODE_ABC.length) % CODE_ABC.length]
  return s
}

/** What a mentee typed, as a code: upper case, spaces and anything outside the code alphabet dropped. */
export function cleanCode(s: unknown): string {
  return String(s ?? '').toUpperCase().split('').filter((c) => CODE_ABC.includes(c)).join('').slice(0, CODE_LEN)
}

export const isCode = (s: string): boolean => s.length === CODE_LEN && [...s].every((c) => CODE_ABC.includes(c))

/** Plain one-line text from anyone (a mentee's name, a teacher's question): no control characters, no runs of spaces. */
export function cleanText(s: unknown, max: number): string {
  // eslint-disable-next-line no-control-regex
  return String(s ?? '').replace(/[\u0000-\u001f\u007f-\u009f​-‏‪-‮⁦-⁩]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max)
}

export function cleanQQ(raw: unknown): QQ | null {
  if (!raw || typeof raw !== 'object') return null
  const r = raw as Record<string, unknown>
  const prompt = cleanText(r.prompt, LIMITS.prompt)
  const choices = Array.isArray(r.choices) ? r.choices.slice(0, LIMITS.maxChoices).map((c) => cleanText(c, LIMITS.choice)) : []
  const answer = Number(r.answer)
  if (!prompt || choices.length < LIMITS.minChoices || choices.some((c) => !c)) return null
  if (!Number.isInteger(answer) || answer < 0 || answer >= choices.length) return null
  const from = typeof r.from === 'string' && /^[a-zA-Z0-9]{2,30}$/.test(r.from) ? r.from : undefined
  return { prompt, choices, answer, why: cleanText(r.why, LIMITS.why), ...(from ? { from } : {}) }
}

/** A quiz read back from this device or from a file a colleague sent: every field checked, bad questions dropped. */
export function cleanQuiz(raw: unknown): ClassQuiz | null {
  if (!raw || typeof raw !== 'object') return null
  const r = raw as Record<string, unknown>
  const qs = (Array.isArray(r.qs) ? r.qs : []).slice(0, LIMITS.qs).map(cleanQQ).filter((q): q is QQ => !!q)
  if (!qs.length) return null
  const secs = Number(r.secs)
  return {
    id: typeof r.id === 'string' && /^[a-z0-9]{4,24}$/.test(r.id) ? r.id : newId(),
    title: cleanText(r.title, LIMITS.title) || 'Class quiz',
    secs: (TIMES as readonly number[]).includes(secs) ? secs : 30,
    shuffleQ: r.shuffleQ === true,
    shuffleA: r.shuffleA !== false,
    qs,
    at: Number.isFinite(Number(r.at)) ? Number(r.at) : Date.now(),
  }
}

export function newId(rand: () => number = Math.random): string {
  return Array.from({ length: 10 }, () => 'abcdefghijkmnpqrstuvwxyz23456789'[Math.floor(rand() * 32) % 32]).join('')
}

/** A lesson's questions as quiz questions (its hint is the "why" shown after each answer). */
export function fromLesson(course: { id: string; questions: Array<{ prompt: string; choices: string[]; answer: number; hint: string }> }): QQ[] {
  return course.questions.map((q) => cleanQQ({ prompt: q.prompt, choices: q.choices, answer: q.answer, why: q.hint, from: course.id })).filter((q): q is QQ => !!q)
}

export function shuffled<T>(a: readonly T[], rand: () => number = Math.random): T[] {
  const out = [...a]
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [out[i], out[j]] = [out[j]!, out[i]!] }
  return out
}

/** The order this run plays in. Everyone sees the same order, so the big screen and the phones match. */
export function prepareRun(quiz: ClassQuiz, rand: () => number = Math.random): RunQ[] {
  const order = quiz.shuffleQ ? shuffled(quiz.qs.map((_, i) => i), rand) : quiz.qs.map((_, i) => i)
  return order.map((src) => {
    const q = quiz.qs[src]!
    const idx = quiz.shuffleA ? shuffled(q.choices.map((_, i) => i), rand) : q.choices.map((_, i) => i)
    return { prompt: q.prompt, choices: idx.map((i) => q.choices[i]!), answer: idx.indexOf(q.answer), why: q.why, ...(q.from ? { from: q.from } : {}), src }
  })
}

/** Everyone's result so far, best first: most right, then the faster total time on the ones they got right. */
export function tally(run: RunQ[], players: Iterable<Player>, upTo = run.length): Row[] {
  const rows: Row[] = []
  for (const p of players) {
    let right = 0, answered = 0, ms = 0
    for (let i = 0; i < Math.min(upTo, run.length); i++) {
      const k = p.picks[i]
      if (!k) continue
      answered++
      if (k.c === run[i]!.answer) { right++; ms += k.ms }
    }
    rows.push({ pid: p.pid, name: p.name, right, answered, ms, rank: 0, passed: p.passed })
  }
  rows.sort((a, b) => b.right - a.right || a.ms - b.ms || a.name.localeCompare(b.name))
  rows.forEach((r, i) => { const prev = rows[i - 1]; r.rank = prev && prev.right === r.right && prev.ms === r.ms ? prev.rank : i + 1 })
  return rows
}

export function questionStats(q: RunQ, n: number, players: Iterable<Player>): QStat {
  const counts = q.choices.map(() => 0)
  let answered = 0
  for (const p of players) { const k = p.picks[n]; if (!k || k.c < 0 || k.c >= counts.length) continue; counts[k.c]!++; answered++ }
  const right = counts[q.answer] ?? 0
  return { counts, answered, right, pct: answered ? Math.round((100 * right) / answered) : 0 }
}

/** The wrong answer most of the room picked, when it is worth a word from the teacher (a quarter or more). */
export function commonSlip(q: RunQ, s: QStat): { c: number; n: number } | null {
  let best = -1
  s.counts.forEach((n, c) => { if (c !== q.answer && (best < 0 || n > s.counts[best]!)) best = c })
  if (best < 0 || !s.answered) return null
  const n = s.counts[best]!
  return n >= 2 && n / s.answered >= 0.25 ? { c: best, n } : null
}

export const secsText = (ms: number): string => (ms < 60000 ? `${(ms / 1000).toFixed(1)} s` : `${Math.floor(ms / 60000)} min ${Math.round((ms % 60000) / 1000)} s`)
export const ordinal = (n: number): string => { const s = ['th', 'st', 'nd', 'rd'], v = n % 100; return `${n}${s[(v - 20) % 10] ?? s[v] ?? s[0]}` }

// A field a spreadsheet would run as a formula (= + - @, tab, return) starts with an apostrophe instead.
const cell = (v: string | number): string => {
  let s = String(v)
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

/** The results file: one row per mentee, then one row per question (how the room did). Opens in any spreadsheet. */
export function resultsCsv(title: string, when: string, run: RunQ[], players: Player[]): string {
  const rows = tally(run, players)
  const byPid = new Map(players.map((p) => [p.pid, p]))
  const lines: string[] = []
  lines.push([cell('Quiz'), cell(title), cell('Date'), cell(when)].join(','))
  lines.push('')
  lines.push(['Rank', 'Name', 'Right', 'Out of', 'Percent', 'Time on right answers (s)', 'Lessons passed in Grind District', ...run.map((_, i) => `Q${i + 1}`)].map(cell).join(','))
  for (const r of rows) {
    const p = byPid.get(r.pid)!
    const per = run.map((q, i) => { const k = p.picks[i]; return k ? `${LETTERS[k.c] ?? '?'} ${k.c === q.answer ? 'right' : 'wrong'}` : 'no answer' })
    lines.push([r.rank, r.name, r.right, run.length, run.length ? Math.round((100 * r.right) / run.length) : 0, (r.ms / 1000).toFixed(1), r.passed, ...per].map(cell).join(','))
  }
  lines.push('')
  lines.push(['Question', 'Prompt', 'Right answer', 'Answered', 'Got it right', 'Percent right'].map(cell).join(','))
  run.forEach((q, i) => {
    const s = questionStats(q, i, players)
    lines.push([`Q${i + 1}`, q.prompt, `${LETTERS[q.answer]}: ${q.choices[q.answer]}`, s.answered, s.right, s.pct].map(cell).join(','))
  })
  return lines.join('\r\n') + '\r\n'
}

// --- What goes over the wire. The teacher's screen is the only source of truth: phones send a join and their
// answers, and draw whatever the latest state says. The right answer is only sent once the teacher reveals it.

export type Phase = 'lobby' | 'q' | 'reveal' | 'end'
export type St = {
  h: string
  seq: number
  ph: Phase
  t: string
  n: number
  of: number
  np: number
  q?: { p: string; c: string[] }
  left?: number
  got?: string[]
  rv?: { a: number; why: string; cnt: number[]; from?: string }
  me?: Record<string, [number, number, number]>
  out?: string[]
}

const id12 = (s: unknown): string => (typeof s === 'string' && /^[a-z0-9]{6,16}$/.test(s) ? s : '')

/** A state message as a phone reads it: anything off-shape is dropped, every string clipped. */
export function readSt(raw: unknown): St | null {
  if (!raw || typeof raw !== 'object') return null
  const r = raw as Record<string, unknown>
  const ph = r.ph
  if (ph !== 'lobby' && ph !== 'q' && ph !== 'reveal' && ph !== 'end') return null
  const h = id12(r.h)
  if (!h) return null
  const num = (v: unknown, lo: number, hi: number) => { const n = Number(v); return Number.isFinite(n) ? Math.min(hi, Math.max(lo, Math.round(n))) : lo }
  const st: St = { h, seq: num(r.seq, 0, 1e9), ph, t: cleanText(r.t, LIMITS.title), n: num(r.n, 0, LIMITS.qs), of: num(r.of, 0, LIMITS.qs), np: num(r.np, 0, 9999) }
  if (r.q && typeof r.q === 'object') {
    const q = r.q as Record<string, unknown>
    const c = Array.isArray(q.c) ? q.c.slice(0, LIMITS.maxChoices).map((x) => cleanText(x, LIMITS.choice)) : []
    if (c.length >= LIMITS.minChoices) st.q = { p: cleanText(q.p, LIMITS.prompt), c }
  }
  if (r.left !== undefined) st.left = num(r.left, -1, 600)
  if (Array.isArray(r.got)) st.got = r.got.slice(0, LIMITS.players * 2).map(id12).filter(Boolean)
  if (Array.isArray(r.out)) st.out = r.out.slice(0, LIMITS.players * 2).map(id12).filter(Boolean)
  if (r.rv && typeof r.rv === 'object') {
    const v = r.rv as Record<string, unknown>
    const cnt = Array.isArray(v.cnt) ? v.cnt.slice(0, LIMITS.maxChoices).map((x) => num(x, 0, 9999)) : []
    const from = typeof v.from === 'string' && /^[a-zA-Z0-9]{2,30}$/.test(v.from) ? v.from : undefined
    st.rv = { a: num(v.a, 0, LIMITS.maxChoices - 1), why: cleanText(v.why, LIMITS.why), cnt, ...(from ? { from } : {}) }
  }
  if (r.me && typeof r.me === 'object') {
    const me: Record<string, [number, number, number]> = {}
    let k = 0
    for (const [pid, v] of Object.entries(r.me as Record<string, unknown>)) {
      if (++k > LIMITS.players * 2) break
      if (!id12(pid) || !Array.isArray(v)) continue
      me[pid] = [num(v[0], 0, LIMITS.qs), num(v[1], 0, 9999), num(v[2], -1, 1)]
    }
    st.me = me
  }
  return st
}

/** A mentee's join or answer as the teacher's screen reads it. */
export function readJoin(raw: unknown): { pid: string; name: string; passed: number } | null {
  if (!raw || typeof raw !== 'object') return null
  const r = raw as Record<string, unknown>
  const pid = id12(r.pid), name = cleanText(r.name, LIMITS.name)
  const passed = Number(r.passed)
  return pid && name ? { pid, name, passed: Number.isFinite(passed) ? Math.min(999, Math.max(0, Math.round(passed))) : 0 } : null
}

export function readAns(raw: unknown): { pid: string; n: number; c: number } | null {
  if (!raw || typeof raw !== 'object') return null
  const r = raw as Record<string, unknown>
  const pid = id12(r.pid), n = Number(r.n), c = Number(r.c)
  return pid && Number.isInteger(n) && n >= 0 && n < LIMITS.qs && Number.isInteger(c) && c >= 0 && c < LIMITS.maxChoices ? { pid, n, c } : null
}

// --- Questions from a teacher's own file ------------------------------------------------------------------------
// Teachers already have questions in a Word file, a spreadsheet or a plain list. This reads the usual layouts:
//
//   1. What does a wallet hold?          Question lines: numbered, or ending with "?"
//   A) Your coins                        Choice lines: A) a. (A) - • [ ], or plain lines after a question
//   B) Your keys *                       The right one: a "*" or "(correct)" or "✓" on it, or [x],
//   Answer: B                            or an "Answer:" line (a letter, a number or the choice's words)
//   Why: The coins live on the chain.    Optional "Why:" / "Explanation:" line
//
// and spreadsheets saved as CSV (question, choices..., answer letter, why). Where the file does not say which
// choice is right, `answer` is -1 and the editor asks the teacher to tap it.

/** A question read from a file: `answer` is -1 when the file did not mark the right choice. */
export type DraftQ = { prompt: string; choices: string[]; answer: number; why: string }
export type ReadQuestions = { title: string; qs: DraftQ[]; skipped: number }

const MARK_RE = /\s*(?:\*+|\(\s*correct\s*\)|\[\s*correct\s*\]|✓|✔|✅|←\s*correct)\s*$/i
const LEAD_MARK_RE = /^\s*(?:\*+|✓|✔|✅)\s*/
const Q_NUM_RE = /^(?:q(?:uestion)?\s*)?\d{1,3}\s*[.):\]-]\s*(.+)$/i
const CHOICE_RE = /^\(?([a-fA-F])\s*[.):\]]\s+(.+)$/
const BULLET_RE = /^(?:[-–•●○◦▪*]|\[\s?[xX✓ ]?\s?\])\s+(.+)$/
const TICK_RE = /^\[\s?[xX✓]\s?\]/
const ANS_RE = /^(?:correct\s+answer|right\s+answer|answer|ans|key|correct)\s*[:=–-]\s*(.+)$/i
const WHY_RE = /^(?:why|explanation|because|reason|feedback|rationale)\s*[:=–-]\s*(.+)$/i

/** The choice an answer line or cell names: a letter (A to F), a number (1 to 6) or the choice's own words. */
export function answerIndex(raw: string, choices: string[]): number {
  const a = raw.trim().replace(/^[([]|[)\].]$/g, '').trim()
  if (/^[a-fA-F]$/.test(a)) { const i = a.toUpperCase().charCodeAt(0) - 65; return i < choices.length ? i : -1 }
  if (/^[1-6]$/.test(a)) { const i = Number(a) - 1; return i < choices.length ? i : -1 }
  const low = a.toLowerCase().replace(/^[a-f][.)]\s+/, '')
  const i = choices.findIndex((c) => c.toLowerCase() === low)
  return i >= 0 ? i : choices.findIndex((c) => low.length > 2 && c.toLowerCase().startsWith(low))
}

/** Split one CSV or TSV line, with "quoted, cells". */
function cells(line: string, sep: string): string[] {
  const out: string[] = []; let cur = '', q = false
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]!
    if (q) { if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++ } else if (ch === '"') q = false; else cur += ch }
    else if (ch === '"' && !cur.trim()) q = true
    else if (ch === sep) { out.push(cur.trim()); cur = '' }
    else cur += ch
  }
  out.push(cur.trim())
  return out
}

function fromTable(lines: string[], sep: string): ReadQuestions {
  let rows = lines.map((l) => cells(l, sep))
  let head: string[] | null = null
  if (rows[0] && rows[0].some((c) => /question|prompt/i.test(c))) { head = rows[0].map((c) => c.toLowerCase()); rows = rows.slice(1) }
  const qs: DraftQ[] = []; let skipped = 0
  for (const r of rows) {
    if (!r.some(Boolean)) continue
    let ansCol = -1, whyCol = -1
    if (head) { ansCol = head.findIndex((h) => /answer|correct|key|right/.test(h)); whyCol = head.findIndex((h) => /why|explan|feedback|reason|rationale/.test(h)) }
    else for (let i = 3; i < r.length; i++) if (/^\(?[a-fA-F1-6]\)?$/.test(r[i]!)) { ansCol = i; whyCol = r[i + 1] ? i + 1 : -1; break }
    const choiceCols = r.map((_, i) => i).filter((i) => i > 0 && i !== ansCol && i !== whyCol && (!head || !/time|secs|seconds|points|image/.test(head[i] ?? '')))
    const choices = choiceCols.map((i) => r[i]!).filter(Boolean)
    let answer = ansCol >= 0 && r[ansCol] ? answerIndex(r[ansCol]!, choices) : -1
    const marked = choices.map((c) => MARK_RE.test(c))
    if (answer < 0 && marked.filter(Boolean).length === 1) answer = marked.indexOf(true)
    const q = { prompt: r[0] ?? '', choices: choices.map((c) => c.replace(MARK_RE, '')), answer, why: whyCol >= 0 ? r[whyCol] ?? '' : '' }
    if (q.prompt && q.choices.length >= LIMITS.minChoices) qs.push(q); else skipped++
  }
  return { title: '', qs, skipped }
}

/** Read questions out of a teacher's text: a pasted list, a Word file's text, or a CSV/TSV spreadsheet. */
export function parseQuestions(text: string): ReadQuestions {
  const lines = String(text ?? '').replace(/\r\n?/g, '\n').split('\n').map((l) => l.replace(/ /g, ' ').trim()).filter(Boolean)
  // A table: most lines split into four or more cells by tabs or commas.
  for (const sep of ['\t', ',']) {
    const wide = lines.filter((l) => cells(l, sep).length >= 4).length
    if (lines.length >= 2 && wide >= Math.max(2, lines.length * 0.7)) return fromTable(lines, sep)
  }
  type Open = { prompt: string; choices: string[]; marks: boolean[]; ans: string; why: string; numbered?: boolean }
  const out: Open[] = []
  let cur: Open | null = null, title = ''
  const startQ = (p: string) => { cur = { prompt: p.replace(MARK_RE, '').trim(), choices: [], marks: [], ans: '', why: '' }; out.push(cur) }
  const addChoice = (c: string, tick = false) => {
    if (!cur) return
    const marked = tick || MARK_RE.test(c) || LEAD_MARK_RE.test(c)
    cur.choices.push(c.replace(MARK_RE, '').replace(LEAD_MARK_RE, '').trim()); cur.marks.push(marked)
  }
  const ended = (o: Open) => /[?:…]$/.test(o.prompt)
  for (const line of lines) {
    const c = cur as Open | null
    const ans = ANS_RE.exec(line), why = WHY_RE.exec(line)
    if (ans && c) { c.ans = ans[1]!; continue }
    if (why && c) { c.why = c.why ? `${c.why} ${why[1]}` : why[1]!; continue }
    const ch = CHOICE_RE.exec(line)
    if (ch && c) { if (c.choices.length < LIMITS.maxChoices) addChoice(ch[2]!); continue }
    const num = Q_NUM_RE.exec(line)
    if (num) {
      // "1. Yes" straight after a question that ended with "?" is a numbered choice, not a new question.
      const text = num[1]!
      if (c && ended(c) && !/\?$/.test(text) && text.length < 80 && (c.choices.length > 0 ? /^\d/.test(line) && c.numbered : true)) {
        if (c.choices.length < LIMITS.maxChoices) { addChoice(text); c.numbered = true }
        continue
      }
      startQ(text); continue
    }
    const bullet = BULLET_RE.exec(line)
    if (bullet && c) { if (c.choices.length < LIMITS.maxChoices) addChoice(bullet[1]!, TICK_RE.test(line)); continue }
    // A line ending with "?" starts a question, unless it finishes one still being written.
    if (/\?\s*\**$/.test(line) && !(c && !c.choices.length && !ended(c))) { startQ(line); continue }
    if (c) {
      // A plain line: a choice once the question has ended ("?" or ":"), otherwise more of the question.
      if (c.choices.length || ended(c)) { if (c.choices.length < LIMITS.maxChoices) addChoice(line) }
      else c.prompt = `${c.prompt} ${line}`
      continue
    }
    if (!title && line.length <= LIMITS.title) title = line.replace(/^#+\s*/, '')
  }
  const qs: DraftQ[] = []; let skipped = 0
  for (const o of out) {
    const choices = o.choices.slice(0, LIMITS.maxChoices)
    if (!o.prompt || choices.length < LIMITS.minChoices) { skipped++; continue }
    let answer = o.ans ? answerIndex(o.ans, choices) : -1
    if (answer < 0 && o.marks.filter(Boolean).length === 1) answer = o.marks.indexOf(true)
    qs.push({ prompt: o.prompt, choices, answer, why: o.why })
  }
  return { title, qs, skipped }
}

/** The read questions, clipped to the quiz limits (answer stays -1 where the teacher still has to pick it). */
export function draftQuestions(r: ReadQuestions): QQ[] {
  return r.qs.slice(0, LIMITS.qs).map((q) => {
    const choices = q.choices.slice(0, LIMITS.maxChoices).map((c) => cleanText(c, LIMITS.choice)).filter(Boolean)
    return { prompt: cleanText(q.prompt, LIMITS.prompt), choices, answer: q.answer >= 0 && q.answer < choices.length ? q.answer : -1, why: cleanText(q.why, LIMITS.why) }
  }).filter((q) => q.prompt && q.choices.length >= LIMITS.minChoices)
}
