// The Chain Atlas's live data (src/chains.ts), served at /api/track?op=chain-live|chain-tvl through the track
// function (the Hobby plan allows 12 functions). Read-only public endpoints, no keys, nothing about any player:
//   chain-live&c=<id>: the chain's newest block (or slot, checkpoint, round) number and when it was read, so the
//     game can show blocks arriving in real time: ten minutes on Bitcoin, under a second on Solana.
//   chain-tvl: the value locked in each chain's apps (DefiLlama), for the atlas cards.
type Res = { status(n: number): { json(b: unknown): void }; setHeader?: (k: string, v: string) => void }

const evm = (url: string) => ({ kind: 'evm' as const, url })
const LIVE: Record<string, { kind: 'evm' | 'btc' | 'sol' | 'hedera' | 'near' | 'sui' | 'ton' | 'ada'; url: string }> = {
  ethereum: evm('https://ethereum-rpc.publicnode.com'),
  base: evm('https://mainnet.base.org'),
  arbitrum: evm('https://arb1.arbitrum.io/rpc'),
  optimism: evm('https://mainnet.optimism.io'),
  bnb: evm('https://bsc-dataseed.binance.org'),
  polygon: evm('https://polygon-bor-rpc.publicnode.com'),
  avalanche: evm('https://api.avax.network/ext/bc/C/rpc'),
  hyperliquid: evm('https://rpc.hyperliquid.xyz/evm'),
  bitcoin: { kind: 'btc', url: 'https://mempool.space/api/blocks/tip/height' },
  solana: { kind: 'sol', url: process.env.SOLANA_RPC_URL || 'https://api.mainnet-beta.solana.com' },
  hedera: { kind: 'hedera', url: 'https://mainnet-public.mirrornode.hedera.com/api/v1/blocks?limit=1&order=desc' },
  near: { kind: 'near', url: 'https://rpc.mainnet.near.org' },
  sui: { kind: 'sui', url: 'https://graphql.mainnet.sui.io/graphql' },
  ton: { kind: 'ton', url: 'https://toncenter.com/api/v2/getMasterchainInfo' },
  cardano: { kind: 'ada', url: 'https://api.koios.rest/api/v1/tip' },
}
/** What each chain calls its unit of progress, for the game's words. */
export const LIVE_IDS = Object.keys(LIVE)

async function call(url: string, body?: unknown, ms = 5000): Promise<unknown> {
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), ms)
  try {
    const r = await fetch(url, body ? { method: 'POST', signal: ctl.signal, headers: { 'content-type': 'application/json', accept: 'application/json' }, body: JSON.stringify(body) } : { signal: ctl.signal, headers: { accept: 'application/json' } })
    if (!r.ok) return null
    const text = await r.text()
    try { return JSON.parse(text) } catch { return text }
  } catch { return null } finally { clearTimeout(t) }
}
const num = (v: unknown) => { const n = typeof v === 'string' && /^0x/i.test(v) ? parseInt(v, 16) : Number(v); return Number.isFinite(n) ? n : 0 }

async function height(id: string): Promise<number> {
  const c = LIVE[id]; if (!c) return 0
  if (c.kind === 'evm') return num(((await call(c.url, { jsonrpc: '2.0', id: 1, method: 'eth_blockNumber', params: [] })) as { result?: string } | null)?.result)
  if (c.kind === 'btc') return num(await call(c.url))
  if (c.kind === 'sol') return num(((await call(c.url, { jsonrpc: '2.0', id: 1, method: 'getSlot', params: [{ commitment: 'confirmed' }] })) as { result?: number } | null)?.result)
  if (c.kind === 'hedera') return num(((await call(c.url)) as { blocks?: Array<{ number?: number }> } | null)?.blocks?.[0]?.number)
  if (c.kind === 'near') return num(((await call(c.url, { jsonrpc: '2.0', id: '1', method: 'block', params: { finality: 'final' } })) as { result?: { header?: { height?: number } } } | null)?.result?.header?.height)
  if (c.kind === 'sui') return num(((await call(c.url, { query: '{ checkpoint { sequenceNumber } }' })) as { data?: { checkpoint?: { sequenceNumber?: number } } } | null)?.data?.checkpoint?.sequenceNumber)
  if (c.kind === 'ton') return num(((await call(c.url)) as { result?: { last?: { seqno?: number } } } | null)?.result?.last?.seqno)
  if (c.kind === 'ada') return num((((await call(c.url)) as Array<{ block_no?: number }> | null) ?? [])[0]?.block_no)
  return 0
}

const memo = new Map<string, { at: number; v: number }>()
let tvlMemo: { at: number; v: Record<string, number> } | null = null

export async function chainsHandler(op: string, query: Record<string, string | string[] | undefined>, res: Res) {
  if (op === 'chain-live') {
    const id = String(Array.isArray(query.c) ? query.c[0] : query.c ?? '').toLowerCase()
    if (!LIVE[id]) return res.status(404).json({ error: 'no live view for that chain' })
    const hit = memo.get(id)
    let h = hit && Date.now() - hit.at < 1500 ? hit.v : 0
    if (!h) { h = await height(id); if (h) memo.set(id, { at: Date.now(), v: h }) }
    if (!h) { res.setHeader?.('cache-control', 'no-store'); return res.status(502).json({ error: 'the chain did not answer, try again in a moment' }) }
    res.setHeader?.('cache-control', 'public, max-age=1, s-maxage=1')
    return res.status(200).json({ id, height: h, at: Date.now() })
  }
  if (op === 'chain-tvl') {
    if (!tvlMemo || Date.now() - tvlMemo.at > 10 * 60_000) {
      const j = await call('https://api.llama.fi/v2/chains', undefined, 8000) as Array<{ name?: string; tvl?: number }> | null
      if (Array.isArray(j)) tvlMemo = { at: Date.now(), v: Object.fromEntries(j.filter((c) => c.name && Number(c.tvl) > 0).map((c) => [String(c.name).toLowerCase(), Number(c.tvl)])) }
    }
    if (!tvlMemo) { res.setHeader?.('cache-control', 'no-store'); return res.status(502).json({ error: 'busy' }) }
    res.setHeader?.('cache-control', 'public, max-age=300, s-maxage=600, stale-while-revalidate=3600')
    return res.status(200).json({ tvl: tvlMemo.v, credit: 'TVL by DefiLlama' })
  }
  return res.status(404).json({ error: 'unknown op' })
}
