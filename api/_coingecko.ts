// Any coin, for practice trades: search, a live price and a 48-hour chart from CoinGecko, served at
// /api/track?op=cg-search|cg-coin|cg-chart through the track function (the Hobby plan allows 12 functions).
// Keys stay on the server: COINGECKO_PRO_API_KEY (the paid or hackathon plan) or COINGECKO_DEMO_API_KEY (the free
// Demo key) when set, otherwise CoinGecko's public API with no key. Answers are cached at the edge, so however
// many players search, CoinGecko sees a handful of requests. Nothing about any player passes through here, and
// trades in the game stay practice trades with in-game money.
import { useCoinLore,LORE_CREDIT,LORE_URL } from './_marketProvider.js'
import { coinLoreHandler } from './_coinlore.js'
import { solanaDeskHandler } from './_cgSolana.js'
import { baseDeskHandler } from './_cgBase.js'
type Res = { status(n: number): { json(b: unknown): void }; setHeader?: (k: string, v: string) => void }
type Req = { method?: string; query?: Record<string, string | string[] | undefined> }

const one = (v: string | string[] | undefined) => String(Array.isArray(v) ? v[0] : v ?? '')
const ID_RE = /^[a-z0-9_-]{1,100}$/

function base(): { url: string; headers: Record<string, string> } {
  const pro = process.env.COINGECKO_PRO_API_KEY, demo = process.env.COINGECKO_DEMO_API_KEY
  if (pro) return { url: 'https://pro-api.coingecko.com/api/v3', headers: { 'x-cg-pro-api-key': pro } }
  if (demo) return { url: 'https://api.coingecko.com/api/v3', headers: { 'x-cg-demo-api-key': demo } }
  return { url: 'https://api.coingecko.com/api/v3', headers: {} }
}

// A small cache per server instance on top of the edge cache, so a burst of the same request is one call.
const memo = new Map<string, { at: number; body: unknown }>()
const pending = new Map<string, Promise<unknown>>()
async function get(path: string, ttlMs: number, ms = 6000): Promise<unknown> {
  const inFlight = pending.get(path); if(inFlight)return inFlight
  const request = getUncached(path,ttlMs,ms).finally(()=>pending.delete(path));pending.set(path,request);return request
}
async function getUncached(path: string, ttlMs: number, ms = 6000): Promise<unknown> {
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
export const CG_CREDIT = 'Data by CoinGecko API'
// The market's mood, 0 (extreme fear) to 100 (extreme greed), from alternative.me's free index; an hour's cache.
let fngMemo: { at: number; v: { value: number; label: string } | null } | null = null
async function fearGreed(): Promise<{ value: number; label: string } | null> {
  if (fngMemo && Date.now() - fngMemo.at < 3_600_000) return fngMemo.v
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 4000)
  try {
    const r = await fetch('https://api.alternative.me/fng/?limit=1', { signal: ctl.signal, headers: { accept: 'application/json' } })
    const j = r.ok ? await r.json() as { data?: Array<{ value?: string; value_classification?: string }> } : null
    const d = j?.data?.[0], v = num(d?.value)
    const out = d && v >= 0 && v <= 100 ? { value: v, label: String(d.value_classification ?? '').slice(0, 30) } : null
    fngMemo = { at: Date.now(), v: out }
    return out
  } catch { return fngMemo?.v ?? null } finally { clearTimeout(t) }
}

export async function coingeckoHandler(req: Req, res: Res) {
  if (req.method && req.method !== 'GET') return res.status(405).json({ error: 'GET only' })
  const op = one(req.query?.op)
  if (op.startsWith('cg-sol-')) return solanaDeskHandler(op, req.query ?? {}, res)
  if (op.startsWith('cg-base-')) return baseDeskHandler(op, req.query ?? {}, res)
  if(op==='cg-provider'){res.setHeader?.('cache-control','public, max-age=30, s-maxage=60');return res.status(200).json(useCoinLore()?{provider:'coinlore',credit:LORE_CREDIT,creditUrl:LORE_URL}:{provider:'coingecko',credit:CG_CREDIT,creditUrl:'https://www.coingecko.com/en/api'})}
  if (useCoinLore()) return coinLoreHandler(req,res)
  // Gallery directories are read-only, fixed upstream queries. No arbitrary URL or contract execution.
  if (op === 'cg-chain-platforms') {
    const rows = await get('/asset_platforms', 6 * 3600_000, 12000)
    if (!Array.isArray(rows)) {res.setHeader?.('cache-control','no-store');return res.status(502).json({error:'network catalog unavailable'})}
    const seen=new Set<string>()
    const networks=rows.flatMap((r:Record<string,unknown>)=>{
      const id=String(r?.id??''),name=String(r?.name??'').slice(0,100)
      const key=id?'id:'+id.toLowerCase():'name:'+name.toLowerCase()
      if((id&&!/^[a-z0-9_ -]{1,100}$/i.test(id))||!name||seen.has(key))return []
      seen.add(key)
      return [{id,name,shortname:String(r.shortname??'').slice(0,40),nativeCoinId:typeof r.native_coin_id==='string'&&ID_RE.test(r.native_coin_id)?r.native_coin_id:null,chainId:typeof r.chain_identifier==='number'&&Number.isSafeInteger(r.chain_identifier)?r.chain_identifier:null}]
    })
    res.setHeader?.('cache-control','public, max-age=3600, s-maxage=21600, stale-while-revalidate=86400')
    return res.status(200).json({networks,credit:CG_CREDIT})
  }
  if (op === 'cg-meme-catalog') {
    const page=Number(one(req.query?.page)||'1')
    if(!Number.isInteger(page)||page<1||page>100)return res.status(400).json({error:'invalid page'})
    const rows=await get(`/coins/markets?vs_currency=usd&category=meme-token&order=market_cap_desc&per_page=100&page=${page}&sparkline=false`,10*60_000,12000)
    if(!Array.isArray(rows)){res.setHeader?.('cache-control','no-store');return res.status(502).json({error:'meme catalog unavailable'})}
    const coins=rows.map((r:Record<string,unknown>)=>({id:String(r?.id??''),name:String(r?.name??'').slice(0,100),sym:String(r?.symbol??'').toUpperCase().slice(0,32),price:typeof r.current_price==='number'&&Number.isFinite(r.current_price)&&r.current_price>0?r.current_price:null,rank:typeof r.market_cap_rank==='number'&&Number.isSafeInteger(r.market_cap_rank)?r.market_cap_rank:null})).filter(c=>ID_RE.test(c.id)&&c.name&&c.sym)
    res.setHeader?.('cache-control','public, max-age=300, s-maxage=600, stale-while-revalidate=1800')
    return res.status(200).json({coins,page,more:rows.length===100&&page<100,credit:CG_CREDIT})
  }
  if (op === 'cg-nft-catalog') {
    const page=Number(one(req.query?.page)||'1')
    if(!Number.isInteger(page)||page<1||page>1000)return res.status(400).json({error:'invalid page'})
    const rows=await get(`/nfts/list?order=h24_volume_usd_desc&per_page=100&page=${page}`,15*60_000,12000)
    if(!Array.isArray(rows)){res.setHeader?.('cache-control','no-store');return res.status(502).json({error:'NFT catalog unavailable'})}
    const seen=new Set<string>()
    const collections=rows.flatMap((r:Record<string,unknown>)=>{
      const id=String(r?.id??''),name=String(r?.name??'').slice(0,100),platform=String(r?.asset_platform_id??'').slice(0,100),symbol=String(r?.symbol??'').slice(0,32)
      if(!ID_RE.test(id)||!name||!ID_RE.test(platform)||seen.has(id))return []
      seen.add(id)
      const contract=typeof r.contract_address==='string'&&/^[a-zA-Z0-9_.:-]{1,150}$/.test(r.contract_address)?r.contract_address:null
      return [{id,name,platform,symbol,contract}]
    })
    res.setHeader?.('cache-control','public, max-age=300, s-maxage=900, stale-while-revalidate=3600')
    return res.status(200).json({collections,page,more:rows.length===100&&page<1000,credit:CG_CREDIT,order:'24h volume USD descending'})
  }
  // NFT collection previews are provider metadata, not minted assets or arbitrary image fetches.
  // A visible exhibition page may request at most ten IDs. Provider metadata is cached individually.
  if(op==='cg-nft-thumbnails'){
    const ids=[...new Set(one(req.query?.ids).split(','))]
    if(!ids.length||ids.length>10||!ids.every(id=>ID_RE.test(id)))return res.status(400).json({error:'invalid collection IDs'})
    const images=await Promise.all(ids.map(async id=>{
      const j=await get('/nfts/'+id,24*3600_000,4500) as {id?:unknown;image?:{small?:unknown;small_2x?:unknown}}|null
      if(!j||j.id!==id)return null
      const src=typeof j.image?.small_2x==='string'?j.image.small_2x:j.image?.small
      if(typeof src!=='string')return null
      try{const u=new URL(src);if(u.protocol!=='https:'||u.hostname!=='coin-images.coingecko.com'||u.port||u.username||u.password||!/^\/nft_contracts\/images\/[^?#]+\.(?:png|jpe?g|webp|gif)$/i.test(u.pathname))return null;return {id,image:u.href}}catch{return null}
    }))
    const available=images.filter(Boolean)
    res.setHeader?.('cache-control',available.length===ids.length?'public, max-age=3600, s-maxage=21600, stale-while-revalidate=86400':'public, max-age=60, s-maxage=120')
    return res.status(200).json({images:available,credit:CG_CREDIT})
  }
  if (op === 'cg-catalog') {
    const rows = await get('/coins/list', 6 * 3600_000, 12000)
    if (!Array.isArray(rows) || !rows.length) { res.setHeader?.('cache-control', 'no-store'); return res.status(502).json({ error: 'market catalog unavailable' }) }
    const coins = rows.map((c: Record<string, unknown>) => ({ id: String(c?.id ?? ''), name: String(c?.name ?? '').slice(0,100), sym: String(c?.symbol ?? '').toUpperCase().slice(0,32) })).filter(c => ID_RE.test(c.id) && c.name && c.sym)
    res.setHeader?.('cache-control', 'public, max-age=3600, s-maxage=21600, stale-while-revalidate=86400')
    return res.status(200).json({ coins, credit: CG_CREDIT })
  }
  if (op === 'cg-search') {
    const q = one(req.query?.q).replace(/[^\p{L}\p{N} .$_-]/gu, '').trim().slice(0, 40)
    if (q.length < 2) return res.status(400).json({ error: 'type at least 2 letters' })
    const j = await get(`/search?query=${encodeURIComponent(q)}`, 10 * 60_000) as { coins?: Array<Record<string, unknown>> } | null
    if (!j) { res.setHeader?.('cache-control', 'no-store'); return res.status(502).json({ error: 'search is busy, try again in a moment' }) }
    const coins = (j.coins ?? []).slice(0, 12).map((c) => ({ id: String(c.id ?? ''), name: String(c.name ?? '').slice(0, 60), sym: String(c.symbol ?? '').toUpperCase().slice(0, 16), rank: c.market_cap_rank == null ? null : num(c.market_cap_rank), thumb: String(c.thumb ?? '') })).filter((c) => ID_RE.test(c.id))
    res.setHeader?.('cache-control', 'public, max-age=300, s-maxage=3600, stale-while-revalidate=86400')
    return res.status(200).json({ coins, credit: CG_CREDIT })
  }
  if (op === 'cg-global') {
    // The whole market at a glance: TOTAL (all crypto), TOTAL2 (without Bitcoin), TOTAL3 (without Bitcoin and Ether),
    // the dominances, 24 h volume, and the Fear & Greed index (alternative.me) for the mood.
    const [g, fng] = await Promise.all([
      get('/global', 5 * 60_000) as Promise<{ data?: Record<string, unknown> } | null>,
      fearGreed(),
    ])
    const d = g?.data
    const caps = (d?.total_market_cap ?? {}) as Record<string, unknown>, vols = (d?.total_volume ?? {}) as Record<string, unknown>
    const pctOf = (d?.market_cap_percentage ?? {}) as Record<string, unknown>
    const total = num(caps.usd)
    if (!(total > 0)) { res.setHeader?.('cache-control', 'no-store'); return res.status(502).json({ error: 'market data is busy, try again in a moment' }) }
    const btcD = num(pctOf.btc), ethD = num(pctOf.eth), stableD = num(pctOf.usdt) + num(pctOf.usdc)
    res.setHeader?.('cache-control', 'public, max-age=120, s-maxage=300, stale-while-revalidate=1800')
    return res.status(200).json({
      total, total2: total * (1 - btcD / 100), total3: total * (1 - (btcD + ethD) / 100), btcD, ethD, stableD,
      vol: num(vols.usd), chg24: num(d?.market_cap_change_percentage_24h_usd), coins: num(d?.active_cryptocurrencies),
      fng, at: new Date().toISOString(), credit: CG_CREDIT,
    })
  }
  if (op === 'cg-prices') {
    // Up to 30 coins' live prices and 24 h change in one call (the Chain Atlas cards).
    const ids = one(req.query?.ids).toLowerCase().split(',').filter((x) => ID_RE.test(x)).slice(0, 30)
    if (!ids.length) return res.status(400).json({ error: 'no coins' })
    const j = await get(`/simple/price?ids=${ids.join(',')}&vs_currencies=usd&include_24hr_change=true`, 30_000) as Record<string, Record<string, unknown>> | null
    if (!j) { res.setHeader?.('cache-control', 'no-store'); return res.status(502).json({ error: 'prices are busy, try again in a moment' }) }
    res.setHeader?.('cache-control', 'public, max-age=30, s-maxage=60, stale-while-revalidate=300')
    return res.status(200).json({ prices: Object.fromEntries(ids.filter((i) => j[i]).map((i) => [i, { usd: num(j[i]!.usd), chg: num(j[i]!.usd_24h_change) }])), credit: CG_CREDIT })
  }
  const id = one(req.query?.id).toLowerCase()
  if (!ID_RE.test(id)) return res.status(400).json({ error: 'unknown coin' })
  if (op === 'cg-analysis') {
    // Everything the coin's full analysis needs in one answer: supply and valuation, highs and lows, the community's
    // votes, its contracts on other chains, and 200 days of daily closes and volumes for the chart reading.
    const [c, h] = await Promise.all([
      get(`/coins/${id}?localization=false&tickers=false&market_data=true&community_data=false&developer_data=false&sparkline=false`, 10 * 60_000, 8000) as Promise<Record<string, unknown> | null>,
      get(`/coins/${id}/market_chart?vs_currency=usd&days=200&interval=daily`, 60 * 60_000, 8000) as Promise<{ prices?: unknown[][]; total_volumes?: unknown[][] } | null>,
    ])
    if (!c) { res.setHeader?.('cache-control', 'no-store'); return res.status(502).json({ error: 'analysis is busy, try again in a moment' }) }
    const md = (c.market_data ?? {}) as Record<string, Record<string, unknown> | unknown>
    const usd = (k: string) => num((md[k] as Record<string, unknown> | undefined)?.usd)
    const plat = Object.entries((c.platforms ?? {}) as Record<string, unknown>).filter(([k, v]) => k && typeof v === 'string' && v).slice(0, 8).map(([k, v]) => ({ chain: k.slice(0, 40), addr: String(v).slice(0, 80) }))
    const img = (c.image ?? {}) as Record<string, unknown>
    const links = (c.links ?? {}) as Record<string, unknown>
    const home = Array.isArray(links.homepage) ? String((links.homepage as unknown[]).find((u) => typeof u === 'string' && /^https:\/\//.test(u as string)) ?? '') : ''
    res.setHeader?.('cache-control', 'public, max-age=300, s-maxage=900, stale-while-revalidate=3600')
    return res.status(200).json({
      id, name: String(c.name ?? id).slice(0, 60), sym: String(c.symbol ?? '').toUpperCase().slice(0, 16), image: String(img.small ?? ''),
      rank: num(c.market_cap_rank) || null, price: usd('current_price'), cap: usd('market_cap'), fdv: usd('fully_diluted_valuation'), vol24: usd('total_volume'),
      circ: num(md.circulating_supply), supply: num(md.total_supply), max: num(md.max_supply),
      ath: usd('ath'), athPct: usd('ath_change_percentage'), athDate: String(((md.ath_date ?? {}) as Record<string, unknown>).usd ?? '').slice(0, 10), atl: usd('atl'),
      chg: { d1: num(md.price_change_percentage_24h), d7: num(md.price_change_percentage_7d), d30: num(md.price_change_percentage_30d), y1: num(md.price_change_percentage_1y) },
      votesUp: num(c.sentiment_votes_up_percentage), cats: (Array.isArray(c.categories) ? c.categories : []).filter((x): x is string => typeof x === 'string').slice(0, 4),
      genesis: String(c.genesis_date ?? '').slice(0, 10), algo: String(c.hashing_algorithm ?? '').slice(0, 40), platforms: plat, home: home.slice(0, 120),
      closes: (h?.prices ?? []).map((p) => num(p?.[1])).filter((v) => v > 0).slice(-200),
      vols: (h?.total_volumes ?? []).map((p) => num(p?.[1])).slice(-200),
      credit: CG_CREDIT,
    })
  }
  if (op === 'cg-coin') {
    const j = await get(`/simple/price?ids=${id}&vs_currencies=usd&include_24hr_change=true&include_market_cap=true`, 20_000) as Record<string, Record<string, unknown>> | null
    const c = j?.[id]
    const usd = num(c?.usd)
    if (!c || !(usd > 0)) { res.setHeader?.('cache-control', 'no-store'); return res.status(c ? 404 : 502).json({ error: c ? 'no price for that coin' : 'price is busy, try again in a moment' }) }
    res.setHeader?.('cache-control', 'public, max-age=15, s-maxage=30, stale-while-revalidate=120')
    return res.status(200).json({ id, usd, chg: num(c.usd_24h_change), cap: num(c.usd_market_cap), at: new Date().toISOString(), credit: CG_CREDIT })
  }
  if (op === 'cg-ohlc') {
    const days = one(req.query?.days) === '1' ? '1' : '30'
    const j = await get(`/coins/${id}/ohlc?vs_currency=usd&days=${days}`, 10 * 60_000, 10000)
    const rows = Array.isArray(j) ? j.filter((r: unknown) => Array.isArray(r) && r.length >= 5 && r.slice(0,5).every(x => typeof x === 'number' && Number.isFinite(x) && x > 0)) : []
    res.setHeader?.('cache-control', rows.length ? 'public, max-age=300, s-maxage=600, stale-while-revalidate=1800' : 'no-store')
    return res.status(rows.length ? 200 : 502).json({ id, rows, credit: CG_CREDIT })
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
