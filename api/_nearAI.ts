// Ask Zahra: a signed-in player asks a question about the lesson they are on, and the answer comes from NEAR AI
// Cloud's private inference (an OpenAI-compatible API whose open models run inside hardware-sealed enclaves, so the
// question is not seen by anyone, and each answer can be checked with an attestation). Called from api/profile.ts
// (op=ask-zahra), which has already checked who is asking.
//
// Settings (Vercel > Settings > Environment Variables, server only): NEARAI_API_KEY (from cloud.near.ai) turns it
// on. NEARAI_MODEL picks a model; without it the server picks the cheapest private (enclave) text model NEAR AI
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

export async function askZahra(user: string, lessonId: string, question: string): Promise<AskResult> {
  if (!nearAiReady()) return { ok: false, status: 503, error: 'Ask Zahra is not switched on yet.' }
  const q = question.replace(/\s+/g, ' ').trim().slice(0, 400)
  if (q.length < 3) return { ok: false, status: 400, error: 'Type a question first.' }
  if (/\b(seed phrase|mnemonic|private key|secret recovery)\b/i.test(q) && /\b(my|here|is)\b/i.test(q) && q.split(' ').length > 10) return { ok: true, answer: 'Never type or share a seed phrase or private key, here or anywhere. Nobody genuine will ever ask for one. If you have shared it, move your funds to a new wallet now.', by: 'Zahra', private: true }
  if (!allow(user)) return { ok: false, status: 429, error: 'You have asked a lot today. Zahra answers again tomorrow.' }
  const m = await model()
  if (!m) return { ok: false, status: 503, error: 'Zahra is busy right now. Try again in a moment.' }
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
    if (!r.ok) { if (r.status === 401 || r.status === 402) live = { at: Date.now(), ok: false }; return { ok: false, status: 502, error: r.status === 401 || r.status === 402 ? 'Ask Zahra is resting right now. Try again later.' : 'Zahra is busy right now. Try again in a moment.' } }
    const j = await r.json() as { choices?: Array<{ message?: { content?: string } }> }
    const answer = String(j.choices?.[0]?.message?.content ?? '').replace(/<think>[\s\S]*?<\/think>/g, '').trim().slice(0, 1400)
    if (!answer) return { ok: false, status: 502, error: 'Zahra had nothing to say. Try asking another way.' }
    return { ok: true, answer, by: `Private AI by NEAR AI${m.verifiable ? ' · verifiable' : ''}`, private: m.verifiable }
  } catch { return { ok: false, status: 504, error: 'Zahra took too long. Try again.' } }
}
