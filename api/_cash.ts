import { PrivyClient } from '@privy-io/server-auth'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { cleanUsername } from './_username.js'
import { isPrivyUser } from './_human.js'

// Player-to-player IN-GAME cash (supabase/migrations/20261212110000_cash_transfers.sql). Never on-chain; never
// touches wallets / wallet_ledger (USDC top-ups), GrindTreasury or GrindLedger. Routed from /api/wallet?op=cash-*.
// Only verified humans (a Privy account with a claimed username, see _human.ts) can send, request or answer.
// POST op=cash-fee     {} -> { bps, legacy } (read only; no sync or player mutation)
// POST op=cash-sync    {cash, applied[]}                 -> {balance, pending[], requests, history, me}
// POST op=cash-send    {to, amount, note?, cash, applied} -> {transfer, ...sync}
// POST op=cash-request {to, amount, note?}               -> {request}
// POST op=cash-answer  {id, accept, cash, applied}       -> {status, transfer?, ...sync}
type Req = { method?: string; headers: Record<string, string | undefined>; query?: Record<string, string | string[] | undefined>; body?: Record<string, unknown> }
type Res = { status(n: number): { json(b: unknown): void } }

const num = (v: unknown) => { const n = Number(v); return Number.isFinite(n) ? n : NaN }
const ids = (v: unknown) => (Array.isArray(v) ? v.map(Number).filter((n) => Number.isInteger(n) && n > 0).slice(0, 500) : [])
const note = (v: unknown) => String(v ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, 80) || null
const fail = (res: Res, e: unknown) => {
  const m = String((e as { message?: string })?.message ?? e ?? '')
  if (m.startsWith('cash: ')) return res.status(400).json({ error: m.slice(6) })
  return res.status(500).json({ error: 'Something went wrong, nothing was moved' })
}

// Only a missing quote RPC matches the reviewed legacy migration (2%).
// Network, permissions and malformed data must never be interpreted as a free transfer.
export function cashRate(r: { data: unknown; error: { code?: string } | null }) {
  if (r.error?.code === 'PGRST202') return { bps: 200, legacy: true }
  if (r.error || (r.data !== 0 && r.data !== 200)) return null
  return { bps: r.data, legacy: false }
}

async function who(db: SupabaseClient, name: unknown): Promise<{ id: string; username: string } | null> {
  const c = cleanUsername(String(name ?? '').replace(/^@/, ''))
  if (!c.ok) return null
  const r = await db.from('players').select('privy_user_id,username').ilike('username', c.name).limit(1)
  const row = r.data?.[0] as { privy_user_id: string; username: string } | undefined
  return row && isPrivyUser(row.privy_user_id) ? { id: row.privy_user_id, username: row.username } : null
}

async function state(db: SupabaseClient, me: string, cash: unknown, applied: unknown) {
  const s = await db.rpc('cash_sync', { p_user: me, p_cash: Number.isFinite(num(cash)) ? num(cash) : null, p_applied: ids(applied) })
  if (s.error) throw new Error(s.error.message)
  const [hist, reqs] = await Promise.all([
    db.from('cash_transfers').select('id,from_user,to_user,amount,fee,note,created_at').or(`from_user.eq."${me}",to_user.eq."${me}"`).order('created_at', { ascending: false }).limit(20),
    db.from('cash_requests').select('id,from_user,to_user,amount,note,status,created_at').or(`from_user.eq."${me}",to_user.eq."${me}"`).order('created_at', { ascending: false }).limit(20),
  ])
  const people = new Set<string>()
  for (const t of [...(hist.data ?? []), ...(reqs.data ?? [])] as Array<{ from_user: string; to_user: string }>) { people.add(t.from_user); people.add(t.to_user) }
  const names = new Map<string, string>()
  if (people.size) { const p = await db.from('players').select('privy_user_id,username').in('privy_user_id', [...people]); for (const r of (p.data ?? []) as Array<{ privy_user_id: string; username: string }>) names.set(r.privy_user_id, r.username) }
  const other = (a: string, b: string) => names.get(a === me ? b : a) ?? 'player'
  const history = ((hist.data ?? []) as Array<{ id: number; from_user: string; to_user: string; amount: number; fee: number; note: string | null; created_at: string }>).map((t) => ({ id: t.id, dir: t.from_user === me ? 'out' : 'in', other: other(t.from_user, t.to_user), amount: Number(t.amount), fee: Number(t.fee), net: Math.round((Number(t.amount) - Number(t.fee)) * 100) / 100, note: t.note, at: t.created_at }))
  const requests = ((reqs.data ?? []) as Array<{ id: number; from_user: string; to_user: string; amount: number; note: string | null; status: string; created_at: string }>).map((r) => ({ id: r.id, dir: r.from_user === me ? 'asked' : 'asked-you', other: other(r.from_user, r.to_user), amount: Number(r.amount), note: r.note, status: r.status, at: r.created_at }))
  const sync = s.data as { balance: number; pending: unknown[] }
  return { balance: Number(sync.balance), pending: sync.pending ?? [], history, requests }
}

export default async function cash(req: Req, res: Res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' })
  const appId = process.env.PRIVY_APP_ID ?? process.env.VITE_PRIVY_APP_ID
  const secret = process.env.PRIVY_APP_SECRET
  const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!appId || !secret || !url || !key) return res.status(503).json({ error: 'not configured' })
  let userId: string
  try { userId = (await new PrivyClient(appId, secret).verifyAuthToken((req.headers.authorization ?? '').replace(/^Bearer\s+/i, ''))).userId } catch { return res.status(401).json({ error: 'Sign in to send and receive cash' }) }
  if (!isPrivyUser(userId)) return res.status(403).json({ error: 'Only verified players can send cash' })
  const db = createClient(url, key, { auth: { persistSession: false } })
  const meRow = await db.from('players').select('username').eq('privy_user_id', userId).maybeSingle()
  const me = meRow.data?.username as string | undefined
  if (!me) return res.status(403).json({ error: 'Claim a username first' })
  const b = req.body ?? {}
  const op = String(req.query?.op ?? '')
  try {
    // Clients that predate quotes still receive the actual fee + net on their receipts.
    const quoted = b.expectedBps !== undefined && (op === 'cash-send' || op === 'cash-request' || (op === 'cash-answer' && b.accept === true))
    if (op === 'cash-fee' || quoted) {
      const rate = cashRate(await db.rpc('cash_transfer_fee_bps'))
      if (!rate) return res.status(503).json({ error: 'Could not verify the player transfer fee. Please retry.' })
      if (op === 'cash-fee') return res.status(200).json(rate)
      if (rate.bps !== b.expectedBps) return res.status(409).json({ error: 'The transfer fee changed. Review the updated amount before continuing.' })
    }
    if (op === 'cash-sync') return res.status(200).json({ me, ...(await state(db, userId, b.cash, b.applied)) })
    if (op === 'cash-send' || op === 'cash-request') {
      const to = await who(db, b.to)
      if (!to) return res.status(404).json({ error: 'No verified player has that @username' })
      if (to.id === userId) return res.status(400).json({ error: 'Pick another player' })
      const amount = num(b.amount)
      if (!(amount >= 1 && amount <= 1_000_000)) return res.status(400).json({ error: 'Amount must be between $1 and $1,000,000' })
      if (op === 'cash-request') {
        const r = await db.rpc('cash_request', { p_from: userId, p_to: to.id, p_amount: amount, p_note: note(b.note) })
        if (r.error) throw new Error(r.error.message)
        return res.status(200).json({ me, request: r.data, to: to.username })
      }
      await state(db, userId, b.cash, b.applied) // the save's latest cash first
      const r = await db.rpc('cash_send', { p_from: userId, p_to: to.id, p_amount: amount, p_note: note(b.note) })
      if (r.error) throw new Error(r.error.message)
      return res.status(200).json({ me, transfer: r.data, to: to.username, ...(await state(db, userId, null, [])) })
    }
    if (op === 'cash-answer') {
      const id = num(b.id)
      if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'Unknown request' })
      if (b.accept === true) await state(db, userId, b.cash, b.applied)
      const r = await db.rpc('cash_answer', { p_payer: userId, p_id: id, p_accept: b.accept === true })
      if (r.error) throw new Error(r.error.message)
      return res.status(200).json({ me, answer: r.data, ...(await state(db, userId, null, [])) })
    }
    return res.status(400).json({ error: 'unknown op' })
  } catch (e) { return fail(res, e) }
}
