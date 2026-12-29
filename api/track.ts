import { acceptedAnalyticsReceipt } from '../src/analyticsConsentCore.js'
import { previewJourney, previewTotals } from './_previewStats.js'
import { createClient } from '@supabase/supabase-js'
import { stocksHandler } from './_stocks.js'
import { newsHandler } from './_news.js'
import { pricesHandler } from './_prices.js'
import { coingeckoHandler } from './_coingecko.js'
import { galleryHandler } from './_gallery.js'
import { STATS_EVENT_NAMES, collectPublicStats, publicEventProps } from './_stats.js'
import { collectFunnel, funnelAllowed } from './_funnel.js'

// Accepts batched client events and inserts them with the service role. 202 no-op until env vars exist.
const NAMES = new Set<string>(STATS_EVENT_NAMES)
type Req = { headers?: Record<string, string | string[] | undefined>; method?: string; query?: Record<string, string | string[] | undefined>; body?: { events?: Array<Record<string, unknown>>; consent?: unknown } }
type Res = { status(n: number): { json(b: unknown): void } }

export default async function handler(req: Req, res: Res) {
  if (req.query?.op === 'founder-access' || req.query?.op === 'founder-summary') {
    const { founderHandler } = await import('./_founder.js')
    return founderHandler(req.query.op, req, res)
  }
  // The tokenized stock list for the Stockholders' Club (/api/stocks rewrites here; see _stocks.ts).
  if (req.query?.op === 'stocks') return stocksHandler(req, res)
  // Live market and crypto news for the TVs in the game (see _news.ts).
  if (req.query?.op === 'news') return newsHandler(req, res)
  // Live coin prices and 48-hour charts for the trading centre (see _prices.ts).
  if (req.query?.op === 'prices' || req.query?.op === 'candles') return pricesHandler(req, res as never)
  // Any coin by name or symbol, its live price and chart, from CoinGecko (see _coingecko.ts).
  if (typeof req.query?.op === 'string' && req.query.op.startsWith('cg-')) return coingeckoHandler(req, res as never)
  // The Chain Atlas: each chain's newest block, live, and the value locked in its apps (see _chains.ts).
  if (req.query?.op === 'chain-live' || req.query?.op === 'chain-tvl') { const { chainsHandler } = await import('./_chains.js'); return chainsHandler(req.query.op, req.query ?? {}, res as never) }
  // The Grind Art Gallery's exhibition, read live from Ethereum (see _gallery.ts).
  if (req.query?.op === 'gallery') return galleryHandler(req, res as never)
  // Which optional features are switched on (no secrets): the game shows Ask Zahra only when NEAR AI is set up.
  if (req.query?.op === 'features') {
    const { nearAiLive } = await import('./_nearAI.js')
    const askZahra = await nearAiLive()
    ;(res as { setHeader?: (k: string, v: string) => void }).setHeader?.('cache-control', `public, max-age=60, s-maxage=${askZahra ? 300 : 120}`)
    return res.status(200).json({ askZahra })
  }
  // Explicit read-only route. A POST must not fall through to event ingestion.
  if (req.query?.op === 'leaderboard') {
    if (req.method !== 'GET') return res.status(405).json({ error: 'GET only' })
    const scores = await import('./_publicStandings.js').then(m => m.getStandings()).catch(() => null)
    if (!scores) return res.status(503).json({ error: 'standings unavailable' })
    const ttl = Math.max(0, Math.min(60, Math.floor((scores.weekEnd - Date.now()) / 1000)))
    ;(res as Res & { setHeader?: (k: string, v: string) => void }).setHeader?.('cache-control', 'public, max-age=0, s-maxage=' + ttl + ', must-revalidate')
    return res.status(200).json(scores)
  }
  if (req.method === 'GET' && req.query?.op === 'stats') {
    // Public aggregate stats only (no identities). Cached briefly; mint and Privy reads are cached longer.
    // An isolated preview database has genuine test counts, not the public city's
    // visitor total. Always use the allowlisted live aggregate on preview; never
    // fall back to test analytics or forward request credentials.
    if (process.env.VERCEL_ENV === 'preview') {
      const totals = await previewTotals().catch(() => null)
      if (!totals) return res.status(503).json({ error: 'Live public stats unavailable' })
      ;(res as Res & { setHeader?: (k: string, v: string) => void }).setHeader?.('cache-control', 'public, s-maxage=90, stale-while-revalidate=300')
      return res.status(200).json(totals)
    }
    const out = await collectPublicStats()
    if ('error' in out) return res.status(out.status).json({ error: out.error })
    ;(res as unknown as { setHeader?: (k: string, v: string) => void }).setHeader?.('cache-control', 'public, max-age=30, s-maxage=60, stale-while-revalidate=180')
    return res.status(200).json(out)
  }
  if (req.method === 'GET' && req.query?.op === 'funnel') {
    // Drop-off and retention summary for /stats.html. Counts only (see _funnel.ts).
    const q = req.query
    if (!funnelAllowed(typeof q.key === 'string' ? q.key : undefined)) return res.status(401).json({ error: 'key needed' })
    const out = await collectFunnel(Number(q.days) || 14).catch(() => ({ error: 'could not read events', status: 500 }))
    if ('error' in out && out.status === 503 && process.env.VERCEL_ENV === 'preview'
      && !process.env.STATS_KEY && q.key === undefined && typeof q.days === 'string' && /^(7|14|30)$/.test(q.days)) {
      const snapshot = await previewJourney(Number(q.days)).catch(() => null)
      if (snapshot) {
        ;(res as Res & { setHeader?: (k: string, v: string) => void }).setHeader?.('cache-control', 'private, max-age=60')
        return res.status(200).json(snapshot)
      }
    }
    if ('error' in out) return res.status(out.status).json({ error: out.error })
    ;(res as unknown as { setHeader?: (k: string, v: string) => void }).setHeader?.('cache-control', 'private, max-age=60')
    return res.status(200).json(out)
  }
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' })
  const consent = acceptedAnalyticsReceipt(req.body?.consent)
  // Stale clients and unconsented requests do not write analytics; public GETs remain unaffected.
  if (!consent) return res.status(200).json({ stored: 0, note: 'analytics opt-in required' })
  const url = process.env.SUPABASE_URL
  const service = process.env.SUPABASE_SERVICE_ROLE_KEY
  const anon = process.env.SUPABASE_ANON_KEY ?? process.env.VITE_SUPABASE_ANON_KEY
  if (!url || !(service || anon)) return res.status(202).json({ stored: 0, note: 'tracking not configured' })
  const rows = (req.body?.events ?? []).slice(0, 200).filter((e) => NAMES.has(String(e.name)) && typeof e.at === 'string' && Date.parse(e.at) >= Date.parse(consent.at)).map((e) => ({
    name: String(e.name),
    anon_id: String(e.anon_id ?? '').slice(0, 64),
    session_id: String(e.session_id ?? '').slice(0, 64),
    props: { ...publicEventProps(String(e.name), (typeof e.props === 'object' && e.props ? e.props : {}) as Record<string, unknown>), consent_version: consent.version, consent_at: consent.at },
    client_at: typeof e.at === 'string' ? e.at : null,
  }))
  if (!rows.length) return res.status(200).json({ stored: 0 })
  if (service) {
    const db = createClient(url, service, { auth: { persistSession: false } })
    const { error } = await db.from('events').insert(rows)
    if (error) return res.status(500).json({ error: 'insert failed' })
    return res.status(200).json({ stored: rows.length })
  }
  // No service key: the validated SECURITY DEFINER function track_events (events table stays RLS-closed).
  const db = createClient(url, anon!, { auth: { persistSession: false } })
  const { data, error } = await db.rpc('track_events', { p_events: rows.map((r) => ({ ...r, at: r.client_at })) })
  if (error) return res.status(500).json({ error: 'insert failed' })
  res.status(200).json({ stored: data ?? 0 })
}
