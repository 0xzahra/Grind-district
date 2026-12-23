// Live prices for the trading centre (src/livePrices.ts) and Chart Lab (src/chartLabMarket.ts),
// served at /api/track?op=prices and ?op=candles through the track function (the Hobby plan allows 12 functions).
// Source: Coinbase public exchange API with Binance public market-data fallback (no key). Cached at the edge.
// Nothing about any player passes through this function. Trades in the game stay practice trades with play money.
type Res = { status(n: number): { json(b: unknown): void }; setHeader?: (k: string, v: string) => void }
type Req = { method?: string; query?: Record<string, string | string[] | undefined> }

/** The coins the game lists (ids in src/logic.ts COINS) plus BNB for Chart Lab. */
export const LIVE_SYMBOLS = ['BTC', 'ETH', 'SOL', 'BNB', 'XRP', 'LINK', 'AVAX', 'DOT', 'NEAR', 'SUI', 'DOGE', 'SHIB', 'PEPE', 'WIF', 'BONK', 'ADA', 'LTC', 'BCH', 'UNI', 'AAVE', 'ATOM', 'ARB', 'OP', 'APT', 'FIL', 'XLM', 'HBAR', 'ICP', 'ETC', 'POL', 'INJ'] as const

const get = async (url: string, ms = 5000): Promise<unknown> => {
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), ms)
  try { const r = await fetch(url, { signal: ctl.signal, headers: { accept: 'application/json', 'user-agent': 'GrindDistrictPrices/1.0' } }); return r.ok ? await r.json() : null } catch { return null } finally { clearTimeout(t) }
}
const num = (v: unknown) => { const n = Number(v); return Number.isFinite(n) && n > 0 ? n : 0 }

// Zero is an observation. Missing, empty or invalid volume must remain unavailable.
export const observedVolume = (value: unknown): number | null => {
  if ((typeof value !== 'number' && typeof value !== 'string') || (typeof value === 'string' && !value.trim())) return null
  const n = Number(value)
  return Number.isFinite(n) && n >= 0 ? n : null
}

const BINANCE_INTERVAL: Record<number, string> = {
  60: '1m', 300: '5m', 900: '15m', 3600: '1h', 14400: '4h', 21600: '6h', 86400: '1d',
}

export async function pricesHandler(req: Req, res: Res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'GET only' })
  if (req.query?.op === 'candles') {
    const s = String(req.query?.s ?? '').toUpperCase()
    if (!(LIVE_SYMBOLS as readonly string[]).includes(s)) return res.status(400).json({ error: 'unknown coin' })
    const rawG = Number(req.query?.g)
    const g = rawG in BINANCE_INTERVAL ? rawG : 3600
    let ohlc: (number | null)[][] = []
    let venue: 'Coinbase' | 'Binance' | null = null
    let quote: 'USD' | 'USDT' | null = null
    // Coinbase natively supports 60, 300, 900, 3600, 21600, 86400 (not 14400 / BNB).
    if (g !== 14400 && s !== 'BNB') {
      const raw = await get(`https://api.exchange.coinbase.com/products/${s}-USD/candles?granularity=${g}`)
      if (Array.isArray(raw)) {
        ohlc = (raw as unknown[][]).slice(0, 200).reverse()
          .map((c) => [Math.floor(Number(c[0])), num(c[3]), num(c[2]), num(c[1]), num(c[4]), observedVolume(c[5])])
          .filter((k) => k[0]! > 0 && k[1]! > 0 && k[2]! > 0 && k[3]! > 0 && k[4]! > 0)
      }
    }
    if (ohlc.length) { venue = 'Coinbase'; quote = 'USD' }
    if (!ohlc.length) {
      const iv = BINANCE_INTERVAL[g] ?? '1h'
      const raw = await get(`https://data-api.binance.vision/api/v3/klines?symbol=${s}USDT&interval=${iv}&limit=200`)
      if (Array.isArray(raw)) {
        ohlc = (raw as unknown[][])
          .map((k) => [Math.floor(Number(k[0]) / 1000), num(k[1]), num(k[2]), num(k[3]), num(k[4]), observedVolume(k[5])])
          .filter((k) => k[0]! > 0 && k[1]! > 0 && k[2]! > 0 && k[3]! > 0 && k[4]! > 0)
      }
    }
    if (ohlc.length && !venue) { venue = 'Binance'; quote = 'USDT' }
    const closes = ohlc.slice(-48).map((k) => k[4]!).filter((v) => v > 0)
    res.setHeader?.('cache-control', ohlc.length ? `public, max-age=30, s-maxage=${g >= 21600 ? 900 : g <= 300 ? 60 : 180}, stale-while-revalidate=600` : 'no-store')
    return res.status(ohlc.length ? 200 : 502).json({ s, closes, ohlc, venue, quote, pair: quote ? s + '/' + quote : null, at: new Date().toISOString() })
  }
  const rows = await Promise.all(LIVE_SYMBOLS.map(async (s) => {
    const j = (await get(`https://api.exchange.coinbase.com/products/${s}-USD/stats`)) as { open?: string; high?: string; low?: string; last?: string } | null
    const last = num(j?.last)
    return last ? { s, last, open: num(j?.open) || last, high: num(j?.high) || last, low: num(j?.low) || last } : null
  }))
  const coins = rows.filter(Boolean)
  res.setHeader?.('cache-control', coins.length ? 'public, max-age=5, s-maxage=10, stale-while-revalidate=60' : 'no-store')
  return res.status(coins.length ? 200 : 502).json({ at: new Date().toISOString(), src: 'Coinbase', coins })
}
