// Ask Zahra: a signed-in player asks a question about the lesson they are on, and the answer comes from NEAR AI
// Cloud's private inference (an OpenAI-compatible API whose open models run inside hardware-sealed enclaves, so the
// question is not seen by anyone, and each answer can be checked with an attestation). Called from api/profile.ts
// (op=ask-zahra), which has already checked who is asking.
//
// Settings (Vercel > Settings > Environment Variables, server only): NEARAI_API_KEY (from cloud.near.ai) turns the
// AI on; without it (or while NEAR AI refuses, e.g. no credit) Zahra answers from the lesson text instead
// (lessonAnswer below), so the key in the game always works. NEARAI_MODEL picks a model; without it the server picks the cheapest private (enclave) text model NEAR AI
// lists as ready, so no model is named in this code. The lesson text comes from the server's own copy of the
// lessons (no answers in it), never from the browser.
import { MCP_LESSONS } from './_mcpLessons.js'

const BASE = 'https://cloud-api.near.ai/v1'
export const nearAiReady = (): boolean => !!process.env.NEARAI_API_KEY

// Whether Ask Zahra can answer right now: a key is set AND NEAR AI accepts a one-token request (an account with no
// credit gets 402). Checked at most every 15 minutes per server instance, so the key in the game only shows when
// it works, and comes back by itself once credit is added.
let live: { at: number; ok: boolean } | null = null
export async function nearAiLive(): Promise<boolean> {
  if (!nearAiReady()) return false
  if (live && Date.now() - live.at < (live.ok ? 15 : 5) * 60_000) return live.ok
  const m = await model()
  let ok = false
  if (m) {
    try {
      const r = await fetch(`${BASE}/chat/completions`, { method: 'POST', signal: AbortSignal.timeout(12000), headers: { 'content-type': 'application/json', authorization: `Bearer ${process.env.NEARAI_API_KEY}` }, body: JSON.stringify({ model: m.id, max_tokens: 1, messages: [{ role: 'user', content: 'hi' }] }) })
      ok = r.ok
    } catch { ok = false }
  }
  live = { at: Date.now(), ok }
  return ok
}

type ModelRow = { modelId: string; inputCostPerToken?: { amount: number; scale: number }; outputCostPerToken?: { amount: number; scale: number }; metadata?: { verifiable?: boolean; isReady?: boolean; contextLength?: number; modelDisplayName?: string; architecture?: { inputModalities?: string[]; outputModalities?: string[] } } }
let picked: { at: number; id: string; name: string; verifiable: boolean } | null = null
async function model(): Promise<{ id: string; name: string; verifiable: boolean } | null> {
  const want = process.env.NEARAI_MODEL
  if (want) return { id: want, name: want, verifiable: true }
  if (picked && Date.now() - picked.at < 3_600_000) return picked
  try {
    const r = await fetch(`${BASE}/model/list`, { signal: AbortSignal.timeout(6000) })
    if (!r.ok) return picked
    const rows = ((await r.json()) as { models?: ModelRow[] }).models ?? []
    const usd = (c?: { amount: number; scale: number }) => (c ? c.amount / 10 ** c.scale : 1)
    const ok = rows.filter((m) => {
      const md = m.metadata ?? {}, a = md.architecture ?? {}
      return md.verifiable === true && md.isReady !== false && (md.contextLength ?? 0) >= 32_000
        && (a.inputModalities ?? []).includes('text') && JSON.stringify(a.outputModalities ?? []) === '["text"]'
        && !/abliterated|uncensored/i.test(m.modelId)
    }).sort((x, y) => (usd(x.inputCostPerToken) + 2 * usd(x.outputCostPerToken)) - (usd(y.inputCostPerToken) + 2 * usd(y.outputCostPerToken)))
    const m = ok[0]
    if (m) picked = { at: Date.now(), id: m.modelId, name: m.metadata?.modelDisplayName ?? m.modelId, verifiable: true }
  } catch { /* keep the last pick */ }
  return picked
}

// Limits per server instance: 20 questions a day per player, 600 a day in all, so a key cannot run away.
const perUser = new Map<string, { day: string; n: number }>()
let total = { day: '', n: 0 }
const today = () => new Date().toISOString().slice(0, 10)
function allow(user: string): boolean {
  const d = today()
  if (total.day !== d) total = { day: d, n: 0 }
  const u = perUser.get(user)
  const n = u && u.day === d ? u.n : 0
  if (n >= 20 || total.n >= 600) return false
  perUser.set(user, { day: d, n: n + 1 }); total.n++
  if (perUser.size > 5000) perUser.clear()
  return true
}

export type AskResult = { ok: true; answer: string; by: string; private: boolean } | { ok: false; status: number; error: string }

// ---- Zahra from the lessons: when NEAR AI is not answering (no key, no credit, busy), she still answers, from the
// game's own lesson text. A small keyword search over every lesson (the one the player is on counts most), and a
// few kinds of question she recognises (simpler, an example, careers, what to check). No AI, no cost, never made up:
// every sentence comes from a lesson, and she says which one.
const STOP = new Set('the and for are but not you your with that this what why how when where who which whom does did can could should would will have has had was were been being from into about than then them they their there these those its it\'s just also more most some any all very much many like make made get got tell explain give show please really thing things way ways mean means meaning know need want use used using one two lot okay ok hey hello example examples real simple simply difference between work works'.split(' '))
const stem = (w: string) => w.replace(/ies$/, 'y').replace(/(?<=[a-z]{3})(es|s)$/, '')
const terms = (s: string) => [...new Set(s.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').split(' ').filter((w) => w.length > 2 && !STOP.has(w)).map(stem))]
const sentences = (p: string) => (p.replace(/(\w)\.(?=\w)/g, '$1\u0007').match(/[^.!?]+[.!?]+["”’)]*\s*|[^.!?]+$/g) ?? [p]).map((x) => x.split('\u0007').join('.').trim()).filter(Boolean)
type Para = { lesson: (typeof MCP_LESSONS)[number]; text: string; words: Set<string> }
let corpus: { paras: Para[]; idf: Map<string, number> } | null = null
function lessonCorpus() {
  if (corpus) return corpus
  const paras: Para[] = []
  for (const l of MCP_LESSONS) for (const p of l.paragraphs) if (!/^Sources?:/i.test(p.trim())) paras.push({ lesson: l, text: p, words: new Set(terms(`${p} ${l.title}`)) })
  const df = new Map<string, number>()
  for (const p of paras) for (const w of p.words) df.set(w, (df.get(w) ?? 0) + 1)
  const idf = new Map<string, number>()
  for (const [w, n] of df) idf.set(w, Math.log((paras.length + 1) / (n + 0.5)))
  return (corpus = { paras, idf })
}
const clip = (list: string[], max = 440) => { let out = ''; for (const s of list) { if (out && (out + ' ' + s).length > max) break; out = out ? `${out} ${s}` : s } return out }
export function lessonAnswer(q: string, lessonId: string): { answer: string; by: string } {
  const here = MCP_LESSONS.find((l) => l.id === lessonId)
  const own = here ? here.paragraphs.filter((p) => !/^Sources?:/i.test(p.trim())) : []
  const ownSentences = own.flatMap(sentences)
  const from = (l: { title: string }) => `Zahra · from the lesson "${l.title}"`
  const low = q.toLowerCase()
  // Never financial advice, the same rule as the AI.
  if (/\bshould i (buy|sell|invest|ape)|\b(good|best) (time|coin|investment) to\b|\bwill (it|\w+) (go up|pump|moon|crash)|price prediction|\bwhat (coin|token) (should|to) buy/.test(low)) return { answer: 'I never tell anyone to buy or sell: nobody knows where a price goes next. What I can do is explain how it works and what to check first. Try practising on the Trade desk with in-game money, and take the trading lessons at Campus.', by: 'Zahra' }
  if (/^\s*(hi|hello|hey|salam|assalam|good (morning|afternoon|evening))\b/.test(low) && q.split(' ').length < 5) return { answer: `Hi! Ask me anything about Web3${here ? ` or "${here.title}"` : ''}. For example: what is a wallet, or how do I spot a scam?`, by: 'Zahra' }
  if (here) {
    if (/simpl|plain|easy|eli5|understand|confus|what does (this|it) mean/.test(low)) return { answer: `In short: ${clip(sentences(own[0] ?? '').slice(0, 2), 300)}${own[1] ? ` ${clip(sentences(own[1]).slice(0, 1), 200)}` : ''}`, by: from(here) }
    if (/example|real life|real world|instance/.test(low)) {
      const ex = ownSentences.filter((s) => /for example|e\.g\.|imagine|say you|such as|like a|when you|\$\d|\d%/i.test(s))
      return { answer: clip(ex.length ? ex.slice(0, 2) : sentences(own[1] ?? own[0] ?? '').slice(0, 2)), by: from(here) }
    }
    if (/career|job|\bcv\b|hire|hired|employ|work|money|earn/.test(low)) {
      const job = ownSentences.filter((s) => /job|career|role|team|hire|employ|work|build|company/i.test(s))
      return { answer: `Pass this lesson and "${here.cv}" goes on your CV, with a certificate you can share. ${job.length ? clip(job.slice(0, 1), 240) : 'Teams hiring in Web3 look for people who understand exactly this, and can explain it simply.'}`, by: from(here) }
    }
    if (/check|before|safe|risk|careful|scam|avoid|mistake/.test(low)) {
      const tips = ownSentences.filter((s) => /check|verify|never|always|before|scam|risk|careful|test|only|avoid/i.test(s))
      if (tips.length) return { answer: clip(tips.slice(0, 3)), by: from(here) }
    }
  }
  const want = terms(q)
  if (!want.length) return { answer: here ? `Ask me about "${here.title}", or anything in Web3: wallets, scams, trading, DAOs, careers.` : 'Ask me anything in Web3: wallets, scams, trading, DAOs, careers.', by: 'Zahra' }
  const { paras, idf } = lessonCorpus()
  // Words the lessons never use weigh the most: a question that is mostly about something else is not answered
  // from a lucky one-word match ("who won the match" must not quote "match the address").
  const rare = Math.log((paras.length + 1) / 0.5)
  const total = want.reduce((t, w) => t + (idf.get(w) ?? rare), 0)
  const defining = /^(what|whats|what's|define|meaning)\b/.test(low.trim())
  let best: { p: Para; s: string; next: string } | null = null, top = 0
  for (const p of paras) {
    const ss = sentences(p.text)
    ss.forEach((s, i) => {
      const sw = new Set(terms(s))
      let hit = 0
      for (const w of want) if (sw.has(w) || p.words.has(w)) hit += (sw.has(w) ? 1 : 0.45) * (idf.get(w) ?? 0)
      // "What is X": a sentence that says what X is ("X is…", "X means…", "called X") wins.
      if (defining && want.some((w) => new RegExp(`^(an? |the |your )?([a-z-]+ ){0,2}${w}[a-z]*( \\([^)]*\\))? (is|are|means|refers)\\b|called (an? )?${w}`, 'i').test(s))) hit *= 1.8
      if (here && p.lesson.id === here.id) hit *= 1.4
      if (hit > top) { top = hit; best = { p, s, next: ss[i + 1] ?? '' } }
    })
  }
  const found = best as { p: Para; s: string; next: string } | null
  if (!found || top < 1.2 || top / Math.max(1, total) < 0.55) return { answer: `That one is not in my lessons yet, so I will not guess. ${here ? `Try asking about "${here.title}", or ` : 'Try asking '}about wallets, scams, trading, DAOs or Web3 careers.`, by: 'Zahra' }
  return { answer: clip(found.next && found.s.length < 220 ? [found.s, found.next] : [found.s]), by: from(found.p.lesson) }
}

export async function askZahra(user: string, lessonId: string, question: string): Promise<AskResult> {
  const q = question.replace(/\s+/g, ' ').trim().slice(0, 400)
  if (q.length < 3) return { ok: false, status: 400, error: 'Type a question first.' }
  if (/\b(seed phrase|mnemonic|private key|secret recovery)\b/i.test(q) && /\b(my|here|is)\b/i.test(q) && q.split(' ').length > 10) return { ok: true, answer: 'Never type or share a seed phrase or private key, here or anywhere. Nobody genuine will ever ask for one. If you have shared it, move your funds to a new wallet now.', by: 'Zahra', private: true }
  const fromLessons = (): AskResult => { const a = lessonAnswer(q, lessonId); return { ok: true, answer: a.answer, by: a.by, private: true } }
  // No key, or NEAR AI refused lately (no credit): answer from the lessons straight away.
  if (!nearAiReady() || (live && !live.ok && Date.now() - live.at < 5 * 60_000)) return fromLessons()
  if (!allow(user)) return fromLessons()
  const m = await model()
  if (!m) return fromLessons()
  const lesson = MCP_LESSONS.find((l) => l.id === lessonId)
  const context = lesson ? `The player is on the lesson "${lesson.title}" (World ${lesson.world}). Lesson text:\n${lesson.paragraphs.join('\n')}` : 'The player is somewhere in the city, not in a lesson.'
  const system = [
    'You are Zahra, the friendly guide of Grind District, a free 3D city game where people learn Web3 in short lessons and earn certificates.',
    'Answer the player\'s question in plain, warm English for a beginner: 2 to 5 short sentences, no markdown headings, no lists longer than 3 items.',
    'Stay on Web3, crypto safety, careers and the lesson. If the question is off topic, answer briefly and steer back to learning.',
    'Never give financial advice or tell anyone to buy or sell anything; you may explain how things work and what to check.',
    'Never ask for, accept or repeat a seed phrase or private key. Never claim to be human. If a check question in the lesson is asked directly, explain the idea and let them pick the answer themselves.',
    'All trading in the game uses in-game money only.',
  ].join(' ')
  try {
    const r = await fetch(`${BASE}/chat/completions`, {
      method: 'POST', signal: AbortSignal.timeout(20000),
      headers: { 'content-type': 'application/json', authorization: `Bearer ${process.env.NEARAI_API_KEY}` },
      body: JSON.stringify({ model: m.id, max_tokens: 320, temperature: 0.4, messages: [{ role: 'system', content: `${system}\n\n${context}` }, { role: 'user', content: q }] }),
    })
    if (!r.ok) { if (r.status === 401 || r.status === 402) live = { at: Date.now(), ok: false }; return fromLessons() }
    const j = await r.json() as { choices?: Array<{ message?: { content?: string } }> }
    const answer = String(j.choices?.[0]?.message?.content ?? '').replace(/<think>[\s\S]*?<\/think>/g, '').trim().slice(0, 1400)
    if (!answer) return fromLessons()
    return { ok: true, answer, by: `Private AI by NEAR AI${m.verifiable ? ' · verifiable' : ''}`, private: m.verifiable }
  } catch { return fromLessons() }
}
