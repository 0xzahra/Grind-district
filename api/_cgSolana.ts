// The Solana long-tail desk: brand-new and trending Solana tokens (the coins beyond the top 100) from CoinGecko's
// on-chain data, and a safety check for any token read two ways: from CoinGecko (pool, liquidity, holders, its
// own flags) and straight from the Solana mainnet (the token's mint account: who can still print more, who can
// freeze it, hidden Token-2022 transfer fees) plus today's network fee. Served at /api/track?op=cg-sol-* through
// the track function (the Hobby plan allows 12 functions), and to AIs through the MCP server (api/_mcp.ts).
//
// Keys stay on the server: COINGECKO_PRO_API_KEY or COINGECKO_DEMO_API_KEY for CoinGecko's on-chain API, otherwise
// CoinGecko's public GeckoTerminal API (same data, no key, 30 calls a minute). SOLANA_RPC_URL for a private
// Solana RPC, otherwise the public mainnet RPC. Every answer is cached here and at the edge, and when an upstream
// says "too many requests" the last good answer is served. Read-only: nothing is signed or sent on-chain, and
// trades in the game stay practice trades with in-game money.

import { useCoinLore, LORE_CREDIT } from './_marketProvider.js'
import { loreUsdPrice } from './_coinlore.js'
export const SOL_CREDIT = useCoinLore()?'Read from Solana mainnet; market data unavailable':'Data by CoinGecko API · read from Solana mainnet'
const MINT_RE = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/
const SOL_MINT = 'So11111111111111111111111111111111111111112'
/** Base's wrapped ETH and the main dollar tokens: the quote side of most pools, never a long-tail token. */
const BASE_SKIP = new Set(['0x4200000000000000000000000000000000000006', '0x833589fcd6edb6e08f4c7c32d4f71b54bda02913', '0xd9aaec86b65d86f6a7b5b1b0c42ffa531710b6ca', '0x50c5725949a6f0c72e6c4a641f24049a917db0cb'])

function onchain(): { url: string; headers: Record<string, string>; via: 'pro' | 'demo' | 'public' } {
  const pro = process.env.COINGECKO_PRO_API_KEY, demo = process.env.COINGECKO_DEMO_API_KEY
  if (pro) return { url: 'https://pro-api.coingecko.com/api/v3/onchain', headers: { 'x-cg-pro-api-key': pro }, via: 'pro' }
  if (demo) return { url: 'https://api.coingecko.com/api/v3/onchain', headers: { 'x-cg-demo-api-key': demo }, via: 'demo' }
  return { url: 'https://api.geckoterminal.com/api/v2', headers: {}, via: 'public' }
}
/** CoinGecko's core API on the same plan as the on-chain one: the pro key, the demo key or the public tier. */
export function coreApi(): { url: string; headers: Record<string, string> } {
  const pro = process.env.COINGECKO_PRO_API_KEY, demo = process.env.COINGECKO_DEMO_API_KEY
  if (pro) return { url: 'https://pro-api.coingecko.com/api/v3', headers: { 'x-cg-pro-api-key': pro } }
  if (demo) return { url: 'https://api.coingecko.com/api/v3', headers: { 'x-cg-demo-api-key': demo } }
  return { url: 'https://api.coingecko.com/api/v3', headers: {} }
}
/** A coin's dollar price (CoinGecko id, e.g. 'solana'), cached for a minute. */
export function usdPrice(id: string): Promise<number | null> {
  if(useCoinLore())return loreUsdPrice(id)
  return cached(`usd:${id}`, 60_000, async () => {
    const c = coreApi()
    const j = await getJson(`${c.url}/simple/price?ids=${encodeURIComponent(id)}&vs_currencies=usd`, c.headers) as Record<string, { usd?: number }> | null
    return j?.[id]?.usd ?? null
  }) as Promise<number | null>
}
const rpcUrl = () => process.env.SOLANA_RPC_URL || 'https://api.mainnet-beta.solana.com'

// A cache per server instance: fresh answers for `ttl`, and the last good answer kept for a day to serve when
// the upstream is busy (429) or down.
const memo = new Map<string, { at: number; body: unknown }>()
export async function cached(key: string, ttlMs: number, load: () => Promise<unknown | null>): Promise<unknown | null> {
  const hit = memo.get(key)
  if (hit && Date.now() - hit.at < ttlMs) return hit.body
  const body = await load().catch(() => null)
  if (body != null) {
    memo.set(key, { at: Date.now(), body })
    if (memo.size > 600) memo.delete(memo.keys().next().value as string)
    return body
  }
  return hit && Date.now() - hit.at < 86_400_000 ? hit.body : null
}
export async function getJson(url: string, headers: Record<string, string>, ms = 7000): Promise<unknown | null> {
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), ms)
  try {
    const r = await fetch(url, { signal: ctl.signal, headers: { accept: 'application/json', 'user-agent': 'GrindDistrictSolanaDesk/1.0', ...headers } })
    return r.ok ? await r.json() : null
  } catch { return null } finally { clearTimeout(t) }
}
export const on = (path: string, ttl: number) => useCoinLore()?Promise.resolve(null):cached(`on:${path}`, ttl, () => { const b = onchain(); return getJson(`${b.url}${path}`, b.headers) })
async function rpc(method: string, params: unknown[], ttl: number): Promise<unknown | null> {
  return cached(`rpc:${method}:${JSON.stringify(params)}`, ttl, async () => {
    const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 7000)
    try {
      const r = await fetch(rpcUrl(), { method: 'POST', signal: ctl.signal, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }) })
      if (!r.ok) return null
      const j = await r.json() as { result?: unknown; error?: unknown }
      return j.error || j.result === undefined ? null : j.result
    } catch { return null } finally { clearTimeout(t) }
  })
}

export const num = (v: unknown) => { const n = Number(v); return Number.isFinite(n) ? n : 0 }
export const str = (v: unknown, max = 80) => String(v ?? '').slice(0, max)
/** Token pictures from CoinGecko's own image hosts only. */
const pic = (u: unknown) => { const s = String(u ?? ''); return /^https:\/\/(coin-images\.coingecko\.com|assets\.coingecko\.com|assets\.geckoterminal\.com)\//.test(s) ? s : '' }

type Inc = Record<string, { type: string; attributes: Record<string, unknown> }>
export type JsonApi = { data?: Array<{ id: string; attributes: Record<string, unknown>; relationships?: Record<string, { data?: { id: string } }> }>; included?: Array<{ id: string; type: string; attributes: Record<string, unknown> }> }
export type SolPool = {
  pool: string; name: string; dex: string; mint: string; sym: string; token: string; image: string
  price: number; chg1h: number; chg24: number; vol24: number; liq: number; fdv: number; created: string; buys24: number; sells24: number; quote: string
  /** Base only: a Coinbase tokenized stock. */
  stock?: boolean
}
export function parsePools(j: JsonApi | null, net: 'solana' | 'base' = 'solana'): SolPool[] {
  if (!j?.data) return []
  const inc: Inc = {}
  for (const i of j.included ?? []) inc[i.id] = i
  const out: SolPool[] = []
  for (const d of j.data) {
    const a = d.attributes, base = inc[d.relationships?.base_token?.data?.id ?? '']?.attributes ?? {}, dex = inc[d.relationships?.dex?.data?.id ?? '']?.attributes ?? {}
    const mint = str(base.address ?? (d.relationships?.base_token?.data?.id ?? '').replace(/^(solana|base)_/, ''), 50)
    if (net === 'solana' ? (!MINT_RE.test(mint) || mint === SOL_MINT) : (!/^0x[0-9a-fA-F]{40}$/.test(mint) || BASE_SKIP.has(mint.toLowerCase()))) continue
    const pc = (a.price_change_percentage ?? {}) as Record<string, unknown>, vol = (a.volume_usd ?? {}) as Record<string, unknown>
    const tx = ((a.transactions ?? {}) as Record<string, Record<string, unknown>>).h24 ?? {}
    const name = str(a.name, 60)
    out.push({
      pool: str(a.address, 50), name, dex: str(dex.name ?? d.relationships?.dex?.data?.id, 40), mint,
      sym: (net === 'base' ? (x: string) => x : (x: string) => x.toUpperCase())(str(base.symbol ?? name.split(' / ')[0], 16)), token: str(base.name ?? name.split(' / ')[0], 60), image: pic(base.image_url),
      price: num(a.base_token_price_usd), chg1h: num(pc.h1), chg24: num(pc.h24), vol24: num(vol.h24), liq: num(a.reserve_in_usd), fdv: num(a.fdv_usd || a.market_cap_usd),
      created: str(a.pool_created_at, 30), buys24: num(tx.buys), sells24: num(tx.sells), quote: str(name.split(' / ')[1], 16),
    })
  }
  return out
}

/** Trending or brand-new Solana pools, one row per token. */
export async function solPools(kind: 'trending' | 'new'): Promise<SolPool[] | null> {
  const j = await on(`/networks/solana/${kind === 'new' ? 'new_pools' : 'trending_pools'}?include=base_token,dex&page=1`, kind === 'new' ? 60_000 : 120_000) as JsonApi | null
  if (!j) return null
  const seen = new Set<string>()
  return parsePools(j).filter((p) => (seen.has(p.mint) ? false : (seen.add(p.mint), true))).slice(0, 20)
}
/** Search Solana pools by name, symbol or a mint address. */
export async function solSearch(q: string): Promise<SolPool[] | null> {
  const j = await on(`/search/pools?query=${encodeURIComponent(q)}&network=solana&include=base_token,dex&page=1`, 5 * 60_000) as JsonApi | null
  if (!j) return null
  const seen = new Set<string>()
  return parsePools(j).filter((p) => (seen.has(p.mint) ? false : (seen.add(p.mint), true))).slice(0, 12)
}

export type Check = { id: string; label: string; status: 'ok' | 'warn' | 'bad' | 'unknown'; says: string; source: 'solana' | 'coingecko' | 'base' | 'coinbase'; learn?: string }
export type SolCheck = {
  mint: string; sym: string; name: string; image: string; price: number; chg24: number; fdv: number; liq: number; vol24: number
  pool: { address: string; name: string; dex: string; created: string; feePct: number | null; lockedPct: number | null; quote: string } | null
  closes: number[]; holders: number | null; top10: number | null; gtScore: number | null
  chain: { program: 'spl-token' | 'spl-token-2022' | 'unknown'; mintAuthority: string | null; freezeAuthority: string | null; supply: string; decimals: number; transferFeeBps: number; extensions: string[]; slot: number } | null
  networkFeeUsd: number | null; solUsd: number | null
  checks: Check[]; score: number|null; verdict: 'Lower risk' | 'Take care' | 'High risk'
  links: { explorer: string; solscan: string; coingecko: string }
  at: string; credit: string; via: string
}

export const ago = (iso: string) => { const t = Date.parse(iso); return Number.isFinite(t) ? (Date.now() - t) / 3_600_000 : NaN }
export const usd = (n: number) => (n >= 1e6 ? `$${(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `$${Math.round(n / 1e3)}k` : `$${Math.round(n)}`)

/** The market checks both desks share (CoinGecko on-chain data): pool size and lock, age, holders, flags. */
export function marketChecks(m: { liq: number; lockedPct: number | null; hours: number; top10: number | null; ia: Record<string, unknown>; learn: string }): Check[] {
  const { liq, lockedPct, hours, top10, ia } = m
  const checks: Check[] = []
  const add = (c: Check) => checks.push(c)
  if (liq > 0) add(liq < 50_000
    ? { id: 'liq', label: `Thin pool: ${usd(liq)}`, status: 'bad', says: `Only ${usd(liq)} in the pool: a $500 buy or sell moves the price about ${(100 * 500 / (liq / 2 + 500)).toFixed(1)}%, and the pool can be pulled out.`, source: 'coingecko', learn: 'liquidity' }
    : liq < 250_000 ? { id: 'liq', label: `Small pool: ${usd(liq)}`, status: 'warn', says: `${usd(liq)} in the pool: a $500 trade moves the price about ${(100 * 500 / (liq / 2 + 500)).toFixed(2)}%.`, source: 'coingecko', learn: 'liquidity' }
      : { id: 'liq', label: `Deep pool: ${usd(liq)}`, status: 'ok', says: `${usd(liq)} in the pool: ordinary trades barely move the price.`, source: 'coingecko' })
  if (lockedPct != null) add(lockedPct >= 90 ? { id: 'lock', label: `${Math.round(lockedPct)}% of liquidity locked`, status: 'ok', says: 'Most of the pool is locked or burned, so it cannot be pulled out in one go.', source: 'coingecko' }
    : { id: 'lock', label: `${Math.round(lockedPct)}% of liquidity locked`, status: lockedPct < 50 ? 'bad' : 'warn', says: 'Unlocked liquidity can be withdrawn by its owner at any time: the classic rug pull.', source: 'coingecko', learn: m.learn })
  if (Number.isFinite(hours)) add(hours < 24 ? { id: 'age', label: `${Math.max(1, Math.round(hours))} h old`, status: 'bad', says: 'Brand new. Most rug pulls happen in the first day, before anyone has checked the token.', source: 'coingecko', learn: m.learn }
    : hours < 24 * 7 ? { id: 'age', label: `${Math.round(hours / 24)} days old`, status: 'warn', says: 'Less than a week old: still early, with little history to judge.', source: 'coingecko' }
      : { id: 'age', label: `${Math.round(hours / 24)} days old`, status: 'ok', says: 'The pool has traded for over a week.', source: 'coingecko' })
  if (top10 != null) add(top10 > 50 ? { id: 'top10', label: `Top 10 wallets hold ${Math.round(top10)}%`, status: 'bad', says: 'A few wallets hold most of the supply: if they sell, the price can collapse.', source: 'coingecko', learn: m.learn }
    : top10 > 30 ? { id: 'top10', label: `Top 10 wallets hold ${Math.round(top10)}%`, status: 'warn', says: 'A handful of wallets hold a big share. Watch what they do.', source: 'coingecko' }
      : { id: 'top10', label: `Top 10 wallets hold ${Math.round(top10)}%`, status: 'ok', says: 'The supply is spread across many holders.', source: 'coingecko' })
  if (ia.is_honeypot === 'yes' || ia.is_honeypot === true) add({ id: 'honeypot', label: 'Flagged as a honeypot', status: 'bad', says: 'CoinGecko flags this as a honeypot: you may be able to buy but not sell.', source: 'coingecko', learn: 'scams' })
  const dev = ia.developer_holding_percentage == null ? null : num(ia.developer_holding_percentage)
  if (dev != null && dev > 5) add({ id: 'dev', label: `Creator holds ${dev.toFixed(1)}%`, status: dev > 20 ? 'bad' : 'warn', says: 'The wallet that created the token still holds a large share.', source: 'coingecko', learn: m.learn })

  return checks
}

/** Everything the desk (and an AI through MCP) needs to judge one Solana token, with plain-language checks. */
export async function solTokenCheck(mint: string): Promise<SolCheck | null> {
  if (!MINT_RE.test(mint)) return null
  const [tok, info, acct, fees, solPx] = await Promise.all([
    on(`/networks/solana/tokens/${mint}?include=top_pools`, 60_000) as Promise<{ data?: { attributes: Record<string, unknown>; relationships?: { top_pools?: { data?: Array<{ id: string }> } } }; included?: Array<{ id: string; attributes: Record<string, unknown> }> } | null>,
    on(`/networks/solana/tokens/${mint}/info`, 10 * 60_000) as Promise<{ data?: { attributes: Record<string, unknown> } } | null>,
    rpc('getAccountInfo', [mint, { encoding: 'jsonParsed', commitment: 'confirmed' }], 5 * 60_000) as Promise<{ context?: { slot?: number }; value?: { owner?: string; data?: { program?: string; parsed?: { type?: string; info?: Record<string, unknown> } } } | null } | null>,
    rpc('getRecentPrioritizationFees', [], 60_000) as Promise<Array<{ prioritizationFee: number }> | null>,
    usdPrice('solana'),
  ])
  const ta = tok?.data?.attributes, ia = info?.data?.attributes ?? {}
  const parsed = acct?.value?.data?.parsed
  if (!ta && !(parsed?.type === 'mint')) return null
  // The top pool: its address, then its details (fee, locked liquidity) and a 48-hour chart.
  const poolId = tok?.data?.relationships?.top_pools?.data?.[0]?.id?.replace(/^solana_/, '') ?? ''
  const poolInc = tok?.included?.find((i) => i.id === `solana_${poolId}`)?.attributes
  const [poolDetail, ohlcv] = poolId ? await Promise.all([
    on(`/networks/solana/pools/${poolId}?include=dex`, 5 * 60_000) as Promise<JsonApi & { data?: { attributes: Record<string, unknown>; relationships?: Record<string, { data?: { id: string } }> } } | null>,
    on(`/networks/solana/pools/${poolId}/ohlcv/hour?aggregate=1&limit=48&currency=usd`, 10 * 60_000) as Promise<{ data?: { attributes?: { ohlcv_list?: number[][] } } } | null>,
  ]) : [null, null]
  const pd = (poolDetail as { data?: { attributes?: Record<string, unknown> } } | null)?.data?.attributes ?? poolInc ?? {}
  const dexName = str(((poolDetail as JsonApi | null)?.included ?? []).find((i) => i.type === 'dex')?.attributes?.name ?? '', 40)
  const closes = (ohlcv?.data?.attributes?.ohlcv_list ?? []).map((r) => num(r[4])).filter((v) => v > 0).reverse()

  // The mint account, as the Solana chain has it right now.
  let chain: SolCheck['chain'] = null
  if (parsed?.type === 'mint' && parsed.info) {
    const i = parsed.info, exts = (Array.isArray(i.extensions) ? i.extensions : []) as Array<{ extension?: string; state?: Record<string, unknown> }>
    const fee = exts.find((e) => e.extension === 'transferFeeConfig')?.state as { newerTransferFee?: { transferFeeBasisPoints?: number } } | undefined
    chain = {
      program: acct?.value?.data?.program === 'spl-token-2022' ? 'spl-token-2022' : acct?.value?.data?.program === 'spl-token' ? 'spl-token' : 'unknown',
      mintAuthority: i.mintAuthority ? str(i.mintAuthority, 50) : null, freezeAuthority: i.freezeAuthority ? str(i.freezeAuthority, 50) : null,
      supply: str(i.supply, 40), decimals: num(i.decimals), transferFeeBps: num(fee?.newerTransferFee?.transferFeeBasisPoints),
      extensions: exts.map((e) => str(e.extension, 40)).filter(Boolean).slice(0, 16), slot: num(acct?.context?.slot),
    }
  }
  // Network fee: the 5,000-lamport base fee plus the median recent priority fee for a 200k compute-unit swap.
  const pf = Array.isArray(fees) ? fees.map((f) => num(f.prioritizationFee)).sort((a, b) => a - b) : []
  const median = pf.length ? pf[Math.floor(pf.length / 2)]! : 0
  const lamports = 5000 + (median * 200_000) / 1e6
  const solUsd = typeof solPx === 'number' && solPx > 0 ? solPx : num(pd.quote_token_price_usd) || null
  const networkFeeUsd = solUsd ? (lamports / 1e9) * solUsd : null

  const holders = (ia.holders ?? null) as { count?: number; distribution_percentage?: { top_10?: string } } | null
  const top10 = holders?.distribution_percentage?.top_10 != null ? num(holders.distribution_percentage.top_10) : null
  const liq = num(ta?.total_reserve_in_usd ?? pd.reserve_in_usd)
  const created = str(pd.pool_created_at, 30), hours = ago(created)
  const lockedPct = pd.locked_liquidity_percentage == null ? null : num(pd.locked_liquidity_percentage)
  const feePct = pd.pool_fee_percentage == null ? null : num(pd.pool_fee_percentage)

  const checks: Check[] = []
  const add = (c: Check) => checks.push(c)
  if (chain) {
    add(chain.mintAuthority
      ? { id: 'mint', label: 'More can be printed', status: 'bad', says: 'The mint authority is still on: someone can create new tokens at any time and dilute every holder.', source: 'solana', learn: 'solCheck' }
      : { id: 'mint', label: 'Supply is fixed', status: 'ok', says: 'The mint authority is off: no one can print more of this token.', source: 'solana' })
    add(chain.freezeAuthority
      ? { id: 'freeze', label: 'Wallets can be frozen', status: 'bad', says: 'The freeze authority is on: someone can freeze the tokens in your wallet so you cannot sell.', source: 'solana', learn: 'solCheck' }
      : { id: 'freeze', label: 'No freeze switch', status: 'ok', says: 'The freeze authority is off: no one can lock your tokens.', source: 'solana' })
    if (chain.transferFeeBps > 0) add({ id: 'fee', label: `Hidden ${(chain.transferFeeBps / 100).toFixed(2)}% transfer fee`, status: chain.transferFeeBps >= 100 ? 'bad' : 'warn', says: `This Token-2022 token takes ${(chain.transferFeeBps / 100).toFixed(2)}% of every transfer, on top of the pool fee. It shows on no price chart.`, source: 'solana', learn: 'swapFees' })
    const risky = chain.extensions.filter((e) => ['permanentDelegate', 'transferHook', 'nonTransferable', 'defaultAccountState', 'pausableConfig', 'pausable'].includes(e))
    if (risky.length) add({ id: 'ext', label: 'Special token rules', status: risky.includes('permanentDelegate') || risky.includes('nonTransferable') ? 'bad' : 'warn', says: `Token-2022 extras: ${risky.join(', ')}. ${risky.includes('permanentDelegate') ? 'A permanent delegate can move tokens out of any wallet.' : 'Extra code runs or limits apply when the token moves.'}`, source: 'solana', learn: 'solCheck' })
    else if (chain.program === 'spl-token-2022') add({ id: 'ext', label: 'Token-2022, no risky extras', status: 'ok', says: 'A newer Solana token standard, with no transfer fee, delegate or hook switched on.', source: 'solana' })
  } else add({ id: 'chain', label: 'Chain check unavailable', status: 'unknown', says: 'The Solana network did not answer just now, so the mint could not be read. Try again in a moment.', source: 'solana' })
  checks.push(...marketChecks({ liq, lockedPct, hours, top10, ia, learn: 'solCheck' }))
  if(useCoinLore())checks.push({id:'market-unavailable',label:'Market checks unavailable',status:'warn',says:'Live pool, liquidity and holder data are not available from the current market source. Contract-only information cannot establish lower risk.',source:'solana'})
  const { score, verdict:rawVerdict } = scoreOf(checks);const verdict=useCoinLore()&&rawVerdict==='Lower risk'?'Take care':rawVerdict
  const gt = ia.gt_score == null ? null : Math.round(num(ia.gt_score))
  return {
    mint, sym: str(ta?.symbol ?? ia.symbol, 16).toUpperCase(), name: str(ta?.name ?? ia.name, 60), image: pic(ta?.image_url ?? (ia.image as { small?: string } | undefined)?.small ?? ia.image_url),
    price: num(ta?.price_usd ?? pd.base_token_price_usd), chg24: num(((pd.price_change_percentage ?? {}) as Record<string, unknown>).h24), fdv: num(ta?.fdv_usd ?? pd.fdv_usd), liq, vol24: num(((ta?.volume_usd ?? pd.volume_usd ?? {}) as Record<string, unknown>).h24),
    pool: poolId ? { address: poolId, name: str(pd.name, 60), dex: dexName, created, feePct, lockedPct, quote: str(String(pd.name ?? '').split(' / ')[1], 16) } : null,
    closes, holders: holders?.count != null ? num(holders.count) : null, top10, gtScore: gt,
    chain, networkFeeUsd, solUsd,
    checks, score:useCoinLore()?null:score, verdict,
    links: { explorer: `https://explorer.solana.com/address/${mint}`, solscan: `https://solscan.io/token/${mint}`, coingecko: `https://www.geckoterminal.com/solana/tokens/${mint}` },
    at: new Date().toISOString(), credit: useCoinLore()?LORE_CREDIT+' · read from Solana mainnet · market checks unavailable':SOL_CREDIT, via: useCoinLore()?'public':onchain().via,
  }
}

type Res = { status(n: number): { json(b: unknown): void }; setHeader?: (k: string, v: string) => void }
const one = (v: string | string[] | undefined) => String(Array.isArray(v) ? v[0] : v ?? '')

/** /api/track?op=cg-sol-pools&kind=trending|new, cg-sol-search&q=, cg-sol-token&mint= */
export async function solanaDeskHandler(op: string, query: Record<string, string | string[] | undefined>, res: Res) {
  const busy = (what: string) => { res.setHeader?.('cache-control', 'no-store'); return res.status(502).json({ error: `${what} is busy, try again in a moment` }) }
  if (op === 'cg-sol-pools') {
    const kind = one(query.kind) === 'new' ? 'new' : 'trending'
    const list = await solPools(kind)
    if (!list) return busy('The Solana desk')
    res.setHeader?.('cache-control', `public, max-age=30, s-maxage=${kind === 'new' ? 60 : 120}, stale-while-revalidate=600`)
    return res.status(200).json({ kind, pools: list, credit: SOL_CREDIT })
  }
  if (op === 'cg-sol-search') {
    const q = one(query.q).replace(/[^\p{L}\p{N} .$_-]/gu, '').trim().slice(0, 60)
    if (q.length < 2) return res.status(400).json({ error: 'type at least 2 letters or a mint address' })
    const list = await solSearch(q)
    if (!list) return busy('Search')
    res.setHeader?.('cache-control', 'public, max-age=120, s-maxage=600, stale-while-revalidate=3600')
    return res.status(200).json({ pools: list, credit: SOL_CREDIT })
  }
  if (op === 'cg-sol-token') {
    const mint = one(query.mint).trim()
    if (!MINT_RE.test(mint)) return res.status(400).json({ error: 'that is not a Solana token address' })
    const c = await solTokenCheck(mint)
    if (!c) return res.status(404).json({ error: 'no Solana token found at that address' })
    res.setHeader?.('cache-control', !c.sym && !c.price ? 'no-store' : 'public, max-age=30, s-maxage=60, stale-while-revalidate=600')
    return res.status(200).json(c)
  }
  return res.status(404).json({ error: 'unknown op' })
}

/** A 0-100 score and a verdict from the checks. */
export function scoreOf(checks: Check[]): { score: number; verdict: 'Lower risk' | 'Take care' | 'High risk' } {
  const weight = { ok: 0, unknown: 0, warn: 8, bad: 22 } as const
  const score = Math.max(0, Math.min(100, 100 - checks.reduce((n, c) => n + weight[c.status], 0)))
  return { score, verdict: checks.some((c) => c.status === 'bad') && score < 60 ? 'High risk' : score < 80 ? 'Take care' : 'Lower risk' }
}
