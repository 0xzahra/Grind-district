import { useCoinLore,LORE_CREDIT } from './_marketProvider.js'
// The Base desk: Coinbase's tokenized stocks on Base and Base's long tail (trending and brand-new tokens), from
// Coinbase's public Tokenized Stocks API and CoinGecko's on-chain data, with a check read from CoinGecko and straight
// from Base mainnet (does an owner still control the contract? can its code be swapped?). For a stock token it also
// compares the price on the DEX with the stock's reference price (NAV), and says what the token is and is not.
// Served at /api/track?op=cg-base-* through the track function; also the MCP server's Base tools. Read-only:
// nothing is signed or sent, and trades in the game stay practice trades with in-game money.
//
// Keys stay on the server: the CoinGecko keys as in _cgSolana.ts, and BASE_RPC_URL (else CERT_BASE_RPC, else the
// public https://mainnet.base.org).
import { ago, cached, getJson, marketChecks, usdPrice, num, on, parsePools, scoreOf, str, type Check, type JsonApi, type SolPool } from './_cgSolana.js'

export const BASE_CREDIT = useCoinLore()?'Stock list by Coinbase · Base mainnet; pool data unavailable':'Data by CoinGecko API · stock list by Coinbase · read from Base mainnet'
const ADDR_RE = /^0x[0-9a-fA-F]{40}$/
const rpcUrl = () => process.env.BASE_RPC_URL || process.env.CERT_BASE_RPC || 'https://mainnet.base.org'
const pic = (u: unknown) => { const s = String(u ?? ''); return /^https:\/\/(coin-images\.coingecko\.com|assets\.coingecko\.com|assets\.geckoterminal\.com|metadata\.coinbase\.com)\//.test(s) ? s : '' }

async function rpc(method: string, params: unknown[], ttl: number): Promise<unknown | null> {
  return cached(`base:${method}:${JSON.stringify(params)}`, ttl, async () => {
    const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 7000)
    try {
      const r = await fetch(rpcUrl(), { method: 'POST', signal: ctl.signal, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }) })
      if (!r.ok) return null
      const j = await r.json() as { result?: unknown; error?: unknown }
      return j.error || j.result === undefined ? null : j.result
    } catch { return null } finally { clearTimeout(t) }
  })
}

// ---- Coinbase's tokenized stocks ----
type Raw = { contract_address?: string; symbol?: string; name?: string; decimals?: number; multiplier?: number; nav_price?: number; nav_price_updated_at?: string; isin?: string; icon_url?: string; total_supply?: number; paused_features?: unknown[] }
export type StockRow = { addr: string; sym: string; ticker: string; name: string; icon: string; isin: string; ref: number | null; refAt: string | null; mult: number; supply: number; paused: boolean; dex: number | null; premium: number | null; liq: number; vol24: number }
const STOCKS_API = 'https://api.coinbase.com/v1/tokenized-stocks'
async function stockList(): Promise<Raw[] | null> {
  return cached('base:stocklist', 10 * 60_000, async () => {
    const out: Raw[] = []; let page = ''
    for (let i = 0; i < 6; i++) {
      const j = await getJson(`${STOCKS_API}?page_size=500${page ? `&page_token=${encodeURIComponent(page)}` : ''}`, {}) as { tokens?: Raw[]; next_page_token?: string } | null
      if (!j) return out.length ? out : null
      out.push(...(j.tokens ?? [])); page = j.next_page_token ?? ''
      if (!page) break
    }
    return out
  }) as Promise<Raw[] | null>
}
// Coinbase's reference price is already per token (the DEX price tracks it as published; the share-to-token
// ratio is applied by the issuer), so it is used as it is.
const refPrice = (t: Raw) => (num(t.nav_price) > 0 ? num(t.nav_price) : null)
const toRow = (t: Raw): StockRow => {
  const sym = str(t.symbol, 16)
  return { addr: str(t.contract_address, 42), sym, ticker: sym.replace(/c$/, ''), name: str(t.name, 80).replace(/\s*\(Coinbase Tokenized Stock\)\s*$/i, ''), icon: pic(t.icon_url), isin: str(t.isin, 16),
    ref: refPrice(t), refAt: t.nav_price_updated_at ? str(t.nav_price_updated_at, 30) : null, mult: num(t.multiplier) || 1, supply: num(t.total_supply), paused: Array.isArray(t.paused_features) && t.paused_features.length > 0, dex: null, premium: null, liq: 0, vol24: 0 }
}

/** The stocks with the most held on Base, with their DEX price, pool and premium over the reference price. */
export async function baseStocks(q = ''): Promise<StockRow[] | null> {
  const list = await stockList()
  if (!list) return null
  const rows = list.filter((t) => ADDR_RE.test(t.contract_address ?? '') && t.symbol).map(toRow)
  const want = q.trim().toLowerCase()
  const picked = (want ? rows.filter((r) => r.ticker.toLowerCase().startsWith(want) || r.name.toLowerCase().includes(want)) : rows.sort((a, b) => b.supply * (b.ref ?? 0) - a.supply * (a.ref ?? 0))).slice(0, 30)
  if (picked.length) {
    const j = await on(`/networks/base/tokens/multi/${picked.map((r) => r.addr).join(',')}`, 2 * 60_000) as { data?: Array<{ attributes: Record<string, unknown> }> } | null
    const by = new Map<string, Record<string, unknown>>()
    for (const d of j?.data ?? []) by.set(String(d.attributes.address ?? '').toLowerCase(), d.attributes)
    for (const r of picked) {
      const a = by.get(r.addr.toLowerCase())
      if (!a) continue
      r.dex = num(a.price_usd) || null; r.liq = num(a.total_reserve_in_usd); r.vol24 = num((a.volume_usd as Record<string, unknown> | undefined)?.h24)
      if (r.dex && r.ref) r.premium = (r.dex / r.ref - 1) * 100
    }
  }
  return picked
}

/** Trending or brand-new Base pools, one row per token. */
export async function basePools(kind: 'trending' | 'new'): Promise<SolPool[] | null> {
  const j = await on(`/networks/base/${kind === 'new' ? 'new_pools' : 'trending_pools'}?include=base_token,dex&page=1`, kind === 'new' ? 60_000 : 120_000) as JsonApi | null
  if (!j) return null
  const seen = new Set<string>()
  return markStocks(parsePools(j, 'base').filter((p) => (seen.has(p.mint) ? false : (seen.add(p.mint), true))).slice(0, 20))
}
/** Mark the rows that are Coinbase stock tokens. */
async function markStocks(rows: SolPool[]): Promise<SolPool[]> {
  const list = await stockList()
  const set = new Set((list ?? []).map((t) => String(t.contract_address ?? '').toLowerCase()))
  return rows.map((r) => (set.has(r.mint.toLowerCase()) ? { ...r, stock: true } : r))
}
export async function baseSearch(q: string): Promise<SolPool[] | null> {
  const j = await on(`/search/pools?query=${encodeURIComponent(q)}&network=base&include=base_token,dex&page=1`, 5 * 60_000) as JsonApi | null
  if (!j) return null
  const seen = new Set<string>()
  return markStocks(parsePools(j, 'base').filter((p) => (seen.has(p.mint) ? false : (seen.add(p.mint), true))).slice(0, 12))
}

export type BaseCheck = {
  mint: string; sym: string; name: string; image: string; price: number; chg24: number; fdv: number; liq: number; vol24: number
  pool: { address: string; name: string; dex: string; created: string; feePct: number | null; lockedPct: number | null; quote: string } | null
  closes: number[]; holders: number | null; top10: number | null; gtScore: number | null
  chain: { contract: boolean; owner: string | null; upgradeable: boolean; block: number } | null
  stock: { ticker: string; name: string; isin: string; ref: number | null; refAt: string | null; premium: number | null; mult: number; paused: boolean } | null
  networkFeeUsd: number | null
  checks: Check[]; score: number|null; verdict: 'Lower risk' | 'Take care' | 'High risk'
  links: { explorer: string; solscan: string; coingecko: string }
  at: string; credit: string; net: 'base'
}

const IMPL_SLOT = '0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc' // EIP-1967 implementation
const isZero = (hex: unknown) => !hex || /^0x0*$/.test(String(hex))

/** One Base token, a stock or a meme: CoinGecko on-chain data, the contract read from Base, and plain checks. */
export async function baseTokenCheck(address: string): Promise<BaseCheck | null> {
  if (!ADDR_RE.test(address)) return null
  const addr = address.toLowerCase()
  const [tok, info, code, owner, impl, block, gas, ethPx, list] = await Promise.all([
    on(`/networks/base/tokens/${addr}?include=top_pools`, 60_000) as Promise<{ data?: { attributes: Record<string, unknown>; relationships?: { top_pools?: { data?: Array<{ id: string }> } } }; included?: Array<{ id: string; attributes: Record<string, unknown> }> } | null>,
    on(`/networks/base/tokens/${addr}/info`, 10 * 60_000) as Promise<{ data?: { attributes: Record<string, unknown> } } | null>,
    rpc('eth_getCode', [addr, 'latest'], 10 * 60_000),
    rpc('eth_call', [{ to: addr, data: '0x8da5cb5b' }, 'latest'], 5 * 60_000), // owner()
    rpc('eth_getStorageAt', [addr, IMPL_SLOT, 'latest'], 10 * 60_000),
    rpc('eth_blockNumber', [], 15_000),
    rpc('eth_gasPrice', [], 30_000),
    usdPrice('ethereum'),
    stockList(),
  ])
  const ta = tok?.data?.attributes, ia = info?.data?.attributes ?? {}
  const contract = typeof code === 'string' && code.length > 2
  if (!ta && !contract) return null
  const raw = (list ?? []).find((t) => String(t.contract_address ?? '').toLowerCase() === addr)
  const stockRow = raw ? toRow(raw) : null

  const poolId = tok?.data?.relationships?.top_pools?.data?.[0]?.id?.replace(/^base_/, '') ?? ''
  const poolInc = tok?.included?.find((i) => i.id === `base_${poolId}`)?.attributes
  const [poolDetail, ohlcv] = poolId ? await Promise.all([
    on(`/networks/base/pools/${poolId}?include=dex`, 5 * 60_000) as Promise<JsonApi & { data?: { attributes: Record<string, unknown> } } | null>,
    on(`/networks/base/pools/${poolId}/ohlcv/hour?aggregate=1&limit=48&currency=usd`, 10 * 60_000) as Promise<{ data?: { attributes?: { ohlcv_list?: number[][] } } } | null>,
  ]) : [null, null]
  const pd = (poolDetail as { data?: { attributes?: Record<string, unknown> } } | null)?.data?.attributes ?? poolInc ?? {}
  const dexName = str(((poolDetail as JsonApi | null)?.included ?? []).find((i) => i.type === 'dex')?.attributes?.name ?? '', 40)
  const closes = (ohlcv?.data?.attributes?.ohlcv_list ?? []).map((r) => num(r[4])).filter((v) => v > 0).reverse()

  const ownerAddr = typeof owner === 'string' && owner.length >= 66 && !isZero(owner) ? `0x${owner.slice(-40)}` : null
  const upgradeable = contract && !isZero(impl)
  const chain = contract ? { contract, owner: ownerAddr, upgradeable, block: parseInt(String(block ?? '0x0'), 16) || 0 } : null
  // A swap on Base: about 180,000 gas at today's gas price (the small L1 data fee comes on top).
  const networkFeeUsd = typeof gas === 'string' && typeof ethPx === 'number' ? (parseInt(gas, 16) * 180_000 / 1e18) * ethPx : null

  const price = num(ta?.price_usd ?? pd.base_token_price_usd)
  const liq = num(ta?.total_reserve_in_usd ?? pd.reserve_in_usd)
  const created = str(pd.pool_created_at, 30), hours = ago(created)
  const lockedPct = pd.locked_liquidity_percentage == null ? null : num(pd.locked_liquidity_percentage)
  const holders = (ia.holders ?? null) as { count?: number; distribution_percentage?: { top_10?: string } } | null
  const top10 = holders?.distribution_percentage?.top_10 != null ? num(holders.distribution_percentage.top_10) : null

  const checks: Check[] = []
  const add = (c: Check) => checks.push(c)
  let stock: BaseCheck['stock'] = null
  if (stockRow) {
    const premium = stockRow.ref && price ? (price / stockRow.ref - 1) * 100 : null
    stock = { ticker: stockRow.ticker, name: stockRow.name, isin: stockRow.isin, ref: stockRow.ref, refAt: stockRow.refAt, premium, mult: stockRow.mult, paused: stockRow.paused }
    add({ id: 'issuer', label: 'On Coinbase\'s official list', status: 'ok', says: `This contract is on Coinbase's Tokenized Stocks list: ${stockRow.name}${stockRow.isin ? `, ISIN ${stockRow.isin}` : ''}. A lookalike token with the same name would not be.`, source: 'coinbase', learn: 'stockTokens' })
    if (premium != null) add(Math.abs(premium) <= 1
      ? { id: 'premium', label: `DEX price ${premium >= 0 ? '+' : ''}${premium.toFixed(2)}% vs the share`, status: 'ok', says: `On the DEX it trades close to the share's reference price ($${stockRow.ref!.toFixed(2)} a token).`, source: 'coingecko', learn: 'stockTokens' }
      : { id: 'premium', label: `DEX price ${premium >= 0 ? '+' : ''}${premium.toFixed(2)}% vs the share`, status: Math.abs(premium) > 3 ? 'bad' : 'warn', says: `On the DEX you pay ${premium >= 0 ? 'more' : 'less'} than the share's reference price ($${stockRow.ref!.toFixed(2)}). Gaps open when the stock market is closed or the pool is thin.`, source: 'coingecko', learn: 'stockTokens' })
    add({ id: 'rights', label: 'Economic exposure, no vote', status: 'warn', says: 'The token tracks the share\'s price; dividends are reinvested through the share-to-token ratio. It carries no voting rights, and the issuer can pause it. Only for eligible people outside the United States.', source: 'coinbase', learn: 'stockTokens' })
    if (stockRow.paused) add({ id: 'paused', label: 'Some features paused', status: 'bad', says: 'The issuer has paused some features of this token right now.', source: 'coinbase', learn: 'stockTokens' })
    add({ id: 'hours', label: 'The stock market sleeps, the token does not', status: 'warn', says: 'The share trades in US market hours; the token trades all day, every day. Outside market hours the price can drift and jump at the open.', source: 'coinbase', learn: 'stockTokens' })
  } else if (chain) {
    add(chain.owner
      ? { id: 'owner', label: 'An owner still controls it', status: 'warn', says: 'The contract still has an owner address. Depending on the code, an owner may be able to change fees, block wallets or mint more.', source: 'base', learn: 'scams' }
      : { id: 'owner', label: 'No owner', status: 'ok', says: 'No owner is set (or ownership was given up), so no single wallet runs the contract.', source: 'base' })
    add(chain.upgradeable
      ? { id: 'proxy', label: 'Its code can be swapped', status: 'bad', says: 'This is an upgradeable proxy: whoever controls it can replace the token\'s code tomorrow, rules and all.', source: 'base', learn: 'scams' }
      : { id: 'proxy', label: 'Fixed code', status: 'ok', says: 'Not an upgradeable proxy: the code you read is the code that runs.', source: 'base' })
  } else add({ id: 'chain', label: 'Chain check unavailable', status: 'unknown', says: 'Base did not answer just now. Try again in a moment.', source: 'base' })
  checks.push(...marketChecks({ liq, lockedPct: stockRow ? null : lockedPct, hours: stockRow ? NaN : hours, top10: stockRow ? null : top10, ia, learn: stockRow ? 'stockTokens' : 'scams' }))
  if(useCoinLore())checks.push({ id:'market-unavailable',label:'Market checks unavailable',status:'warn',says:'Live pool, liquidity and holder data are unavailable. Contract-only information cannot establish lower risk.',source:'base'})
  const { score, verdict:rawVerdict } = scoreOf(checks);const verdict=useCoinLore()&&rawVerdict==='Lower risk'?'Take care':rawVerdict
  return {
    mint: addr, sym: str(ta?.symbol ?? stockRow?.sym ?? ia.symbol, 16), name: str(stockRow?.name ?? ta?.name ?? ia.name, 80), image: pic(stockRow?.icon || ta?.image_url || (ia.image as { small?: string } | undefined)?.small),
    price: useCoinLore()?price:price || stockRow?.ref || 0, chg24: num(((pd.price_change_percentage ?? {}) as Record<string, unknown>).h24), fdv: num(ta?.fdv_usd ?? pd.fdv_usd), liq, vol24: num(((ta?.volume_usd ?? pd.volume_usd ?? {}) as Record<string, unknown>).h24),
    pool: poolId ? { address: poolId, name: str(pd.name, 60), dex: dexName, created, feePct: pd.pool_fee_percentage == null ? null : num(pd.pool_fee_percentage), lockedPct, quote: str(String(pd.name ?? '').split(' / ')[1], 16) } : null,
    closes, holders: holders?.count != null ? num(holders.count) : null, top10, gtScore: ia.gt_score == null ? null : Math.round(num(ia.gt_score)),
    chain, stock, networkFeeUsd, checks, score:useCoinLore()?null:score, verdict,
    links: { explorer: `https://basescan.org/token/${addr}`, solscan: `https://base.blockscout.com/token/${addr}`, coingecko: `https://www.geckoterminal.com/base/tokens/${addr}` },
    at: new Date().toISOString(), credit: useCoinLore()?LORE_CREDIT+' · read from Base mainnet · market checks unavailable':BASE_CREDIT, net: 'base',
  }
}

type Res = { status(n: number): { json(b: unknown): void }; setHeader?: (k: string, v: string) => void }
const one = (v: string | string[] | undefined) => String(Array.isArray(v) ? v[0] : v ?? '')

/** /api/track?op=cg-base-stocks[&q=], cg-base-pools&kind=trending|new, cg-base-search&q=, cg-base-token&addr= */
export async function baseDeskHandler(op: string, query: Record<string, string | string[] | undefined>, res: Res) {
  const busy = (what: string) => { res.setHeader?.('cache-control', 'no-store'); return res.status(502).json({ error: `${what} is busy, try again in a moment` }) }
  if (op === 'cg-base-stocks') {
    const rows = await baseStocks(one(query.q).replace(/[^\p{L}\p{N} .-]/gu, '').slice(0, 40))
    if (!rows) return busy('The stock list')
    res.setHeader?.('cache-control', 'public, max-age=60, s-maxage=120, stale-while-revalidate=900')
    return res.status(200).json({ stocks: rows, credit: BASE_CREDIT })
  }
  if (op === 'cg-base-pools') {
    const kind = one(query.kind) === 'new' ? 'new' : 'trending'
    const list = await basePools(kind)
    if (!list) return busy('The Base desk')
    res.setHeader?.('cache-control', `public, max-age=30, s-maxage=${kind === 'new' ? 60 : 120}, stale-while-revalidate=600`)
    return res.status(200).json({ kind, pools: list, credit: BASE_CREDIT })
  }
  if (op === 'cg-base-search') {
    const q = one(query.q).replace(/[^\p{L}\p{N} .$_-]/gu, '').trim().slice(0, 60)
    if (q.length < 2) return res.status(400).json({ error: 'type at least 2 letters or an address' })
    const list = await baseSearch(q)
    if (!list) return busy('Search')
    res.setHeader?.('cache-control', 'public, max-age=120, s-maxage=600, stale-while-revalidate=3600')
    return res.status(200).json({ pools: list, credit: BASE_CREDIT })
  }
  if (op === 'cg-base-token') {
    const addr = one(query.addr ?? query.mint).trim()
    if (!ADDR_RE.test(addr)) return res.status(400).json({ error: 'that is not a Base token address' })
    const c = await baseTokenCheck(addr)
    if (!c) return res.status(404).json({ error: 'no Base token found at that address' })
    // CoinGecko busy (no name, no price): answer, but never let the edge cache a half-empty check.
    res.setHeader?.('cache-control', !c.sym && !c.price ? 'no-store' : 'public, max-age=30, s-maxage=60, stale-while-revalidate=600')
    return res.status(200).json(c)
  }
  return res.status(404).json({ error: 'unknown op' })
}
