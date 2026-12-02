// Any coin, for practice trades: search, a live price and a 48-hour chart from CoinGecko, served at
// /api/track?op=cg-search|cg-coin|cg-chart through the track function (the Hobby plan allows 12 functions).
// Keys stay on the server: COINGECKO_PRO_API_KEY (the paid or hackathon plan) or COINGECKO_DEMO_API_KEY (the free
// Demo key) when set, otherwise CoinGecko's public API with no key. Answers are cached at the edge, so however
// many players search, CoinGecko sees a handful of requests. Nothing about any player passes through here, and
// trades in the game stay practice trades with in-game money.
import { solanaDeskHandler } from './_cgSolana.js'
import { baseDeskHandler } from './_cgBase.js'
type Res = { status(n: number): { json(b: unknown): void }; setHeader?: (k: string, v: string) => void }
type Req = { method?: string; query?: Record<string, string | string[] | undefined> }

const one = (v: string | string[] | undefined) => String(Array.isArray(v) ? v[0] : v ?? '')
const ID_RE = /^[a-z0-9][a-z0-9-]{0,99}$/

function base(): { url: string; headers: Record<string, string> } {
  const pro = process.env.COINGECKO_PRO_API_KEY, demo = process.env.COINGECKO_DEMO_API_KEY
  if (pro) return { url: 'https://pro-api.coingecko.com/api/v3', headers: { 'x-cg-pro-api-key': pro } }
  if (demo) return { url: 'https://api.coingecko.com/api/v3', headers: { 'x-cg-demo-api-key': demo } }
  return { url: 'https://api.coingecko.com/api/v3', headers: {} }
}

// A small cache per server instance on top of the edge cache, so a burst of the same request is one call.
const memo = new Map<string, { at: number; body: unknown }>()
async function get(path: string, ttlMs: number, ms = 6000): Promise<unknown> {
  const hit = memo.get(path)
  if (hit && Date.now() - hit.at < ttlMs) return hit.body
  const b = base()
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), ms)
  try {
    const r = await fetch(`${b.url}${path}`, { signal: ctl.signal, headers: { accept: 'application/json', 'user-agent': 'GrindDistrictPrices/1.0', ...b.headers } })
    if (!r.ok) return null
    const body = await r.json()
    memo.set(path, { at: Date.now(), body })
    if (memo.size > 400) memo.delete(memo.keys().next().value as string)
    return body
  } catch { return null } finally { clearTimeout(t) }
}
const num = (v: unknown) => { const n = Number(v); return Number.isFinite(n) ? n : 0 }
/** The credit CoinGecko asks for wherever its data shows. */
export const CG_CREDIT = 'Price data by CoinGecko'

export async function coingeckoHandler(req: Req, res: Res) {
  if (req.method && req.method !== 'GET') return res.status(405).json({ error: 'GET only' })
  const op = one(req.query?.op)
  if (op.startsWith('cg-sol-')) return solanaDeskHandler(op, req.query ?? {}, res)
  if (op.startsWith('cg-base-')) return baseDeskHandler(op, req.query ?? {}, res)
  if (op === 'cg-search') {
    const q = one(req.query?.q).replace(/[^\p{L}\p{N} .$_-]/gu, '').trim().slice(0, 40)
    if (q.length < 2) return res.status(400).json({ error: 'type at least 2 letters' })
    const j = await get(`/search?query=${encodeURIComponent(q)}`, 10 * 60_000) as { coins?: Array<Record<string, unknown>> } | null
    if (!j) { res.setHeader?.('cache-control', 'no-store'); return res.status(502).json({ error: 'search is busy, try again in a moment' }) }
    const coins = (j.coins ?? []).slice(0, 12).map((c) => ({ id: String(c.id ?? ''), name: String(c.name ?? '').slice(0, 60), sym: String(c.symbol ?? '').toUpperCase().slice(0, 16), rank: c.market_cap_rank == null ? null : num(c.market_cap_rank), thumb: String(c.thumb ?? '') })).filter((c) => ID_RE.test(c.id))
    res.setHeader?.('cache-control', 'public, max-age=300, s-maxage=3600, stale-while-revalidate=86400')
    return res.status(200).json({ coins, credit: CG_CREDIT })
  }
  const id = one(req.query?.id).toLowerCase()
  if (!ID_RE.test(id)) return res.status(400).json({ error: 'unknown coin' })
  if (op === 'cg-coin') {
    const j = await get(`/simple/price?ids=${id}&vs_currencies=usd&include_24hr_change=true&include_market_cap=true`, 20_000) as Record<string, Record<string, unknown>> | null
    const c = j?.[id]
    const usd = num(c?.usd)
    if (!c || !(usd > 0)) { res.setHeader?.('cache-control', 'no-store'); return res.status(c ? 404 : 502).json({ error: c ? 'no price for that coin' : 'price is busy, try again in a moment' }) }
    res.setHeader?.('cache-control', 'public, max-age=15, s-maxage=30, stale-while-revalidate=120')
    return res.status(200).json({ id, usd, chg: num(c.usd_24h_change), cap: num(c.usd_market_cap), at: new Date().toISOString(), credit: CG_CREDIT })
  }
  if (op === 'cg-chart') {
    const j = await get(`/coins/${id}/market_chart?vs_currency=usd&days=2`, 10 * 60_000) as { prices?: unknown[] } | null
    const closes = Array.isArray(j?.prices) ? (j!.prices as unknown[][]).map((p) => num(p?.[1])).filter((v) => v > 0) : []
    // Hourly points at most (CoinGecko gives about one an hour for two days).
    const step = Math.max(1, Math.floor(closes.length / 48))
    const out = closes.filter((_, i) => i % step === 0).slice(-48)
    res.setHeader?.('cache-control', out.length ? 'public, max-age=120, s-maxage=600, stale-while-revalidate=1800' : 'no-store')
    return res.status(out.length ? 200 : 502).json({ id, closes: out, credit: CG_CREDIT })
  }
  return res.status(404).json({ error: 'unknown op' })
}
