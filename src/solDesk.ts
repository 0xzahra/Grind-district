import {marketCredit,marketCreditUrl} from './marketProviderUI.ts'
// The Solana long-tail desk (Trade > Solana): brand-new and trending Solana tokens, the ones beyond the top 100,
// with live CoinGecko on-chain data, and a safety check for each token read from CoinGecko and straight from the
// Solana mainnet (api/_cgSolana.ts). The point is to learn to spot a rug pull on real tokens without losing real
// money: practice buys use EARNED in-game cash only (never a top-up), and every buy shows its full receipt first
// (pool fee, price impact, any hidden Token-2022 transfer fee and the Solana network fee), the same costs the
// Hidden swap fees lesson teaches. Holdings live beside the save (`<slot>.soldesk`), never in it.
import { balanceSplit, earnCash, slotKey, spendInGame } from './state.ts'
import { formatQty, money, type SkillId } from './logic.ts'
import { sharePnl } from './pnlCard.ts'
import { spark } from './anyCoin.ts'

type Pool = { stock?: boolean; pool: string; name: string; dex: string; mint: string; sym: string; token: string; image: string; price: number; chg1h: number; chg24: number; vol24: number; liq: number; fdv: number; created: string; buys24: number; sells24: number; quote: string }
type Check = { id: string; label: string; status: 'ok' | 'warn' | 'bad' | 'unknown'; says: string; source: string; learn?: string }
type Token = {
  mint: string; sym: string; name: string; image: string; price: number; chg24: number; fdv: number; liq: number; vol24: number
  pool: { address: string; name: string; dex: string; created: string; feePct: number | null; lockedPct: number | null; quote: string } | null
  closes: number[]; holders: number | null; top10: number | null; gtScore: number | null
  chain: { program?: string; mintAuthority?: string | null; freezeAuthority?: string | null; supply?: string; decimals?: number; transferFeeBps?: number; extensions?: string[]; slot?: number; block?: number; owner?: string | null; upgradeable?: boolean } | null
  stock?: { ticker: string; name: string; isin: string; ref: number | null; refAt: string | null; premium: number | null; mult: number; paused: boolean } | null
  networkFeeUsd: number | null; solUsd: number | null; checks: Check[]; score: number|null; verdict: string
  links: { explorer: string; solscan: string; coingecko: string }; credit: string
}
type Hold = { sym: string; name: string; image: string; qty: number; avg: number }

const MINT_RE = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/
const EVM_RE = /^0x[0-9a-fA-F]{40}$/
/** The two long-tail desks share this code: Trade > Solana and Trade > Base (with Coinbase's tokenized stocks). */
export type Net = 'sol' | 'base'
const NET = {
  sol: { name: 'Solana', op: 'cg-sol', param: 'mint', re: MINT_RE, key: 'soldesk', tint: '#9945ff', chain: 'Solana mainnet', lesson: 'solCheck' as SkillId, fee: 'Solana network fee',
    explorers: (t: { links: { explorer: string; solscan: string; coingecko: string } }) => [['Solana Explorer', t.links.explorer], ['Solscan', t.links.solscan], ['GeckoTerminal', t.links.coingecko]] as const },
  base: { name: 'Base', op: 'cg-base', param: 'addr', re: EVM_RE, key: 'basedesk', tint: '#0052ff', chain: 'Base mainnet', lesson: 'stockTokens' as SkillId, fee: 'Base network fee',
    explorers: (t: { links: { explorer: string; solscan: string; coingecko: string } }) => [['BaseScan', t.links.explorer], ['Blockscout', t.links.solscan], ['GeckoTerminal', t.links.coingecko]] as const },
} as const
const SRC: Record<string, string> = { solana: 'Solana mainnet', base: 'Base mainnet', coingecko: 'CoinGecko', coinbase: 'Coinbase' }
type Stock = { addr: string; sym: string; ticker: string; name: string; icon: string; isin: string; ref: number | null; refAt: string | null; dex: number | null; premium: number | null; liq: number; vol24: number; paused: boolean }
const el = <K extends keyof HTMLElementTagNameMap>(tag: K, text = '', cls = ''): HTMLElementTagNameMap[K] => { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n }
const KEY = (net: Net) => `${slotKey()}.${NET[net].key}`
const price = (v: number) => (v >= 1000 ? `$${v.toLocaleString('en-US', { maximumFractionDigits: 2 })}` : v >= 1 ? `$${v.toFixed(2)}` : v >= 0.01 ? `$${v.toFixed(4)}` : v > 0 ? `$${v.toPrecision(3)}` : '—')
const big = (v: number) => (v >= 1e9 ? `$${(v / 1e9).toFixed(2)}B` : v >= 1e6 ? `$${(v / 1e6).toFixed(1)}M` : v >= 1e3 ? `$${Math.round(v / 1e3)}k` : v > 0 ? `$${Math.round(v)}` : '—')
const pct = (v: number) => `${v >= 0 ? '+' : ''}${v.toFixed(Math.abs(v) >= 100 ? 0 : 1)}%`
const age = (iso: string) => { const h = (Date.now() - Date.parse(iso)) / 3_600_000; return !Number.isFinite(h) ? '' : h < 1 ? `${Math.max(1, Math.round(h * 60))} min old` : h < 48 ? `${Math.round(h)} h old` : `${Math.round(h / 24)} days old` }
/** Token pictures from CoinGecko's own image hosts only. */
const safePic = (u: string) => (/^https:\/\/(coin-images\.coingecko\.com|assets\.coingecko\.com|assets\.geckoterminal\.com|financialmodelingprep\.com\/image-stock)\//.test(u) ? u : '')
/** A company's real logo for a tokenized stock (by its share ticker); the letter shows if there is none. */
const stockLogo = (ticker: string) => (/^[A-Z]{1,6}([.-][A-Z])?$/.test(ticker) ? `https://financialmodelingprep.com/image-stock/${ticker.replace('.', '-')}.png` : '')
const pic = (src: string, sym: string, cls = 'sd-pic') => {
  const s = safePic(src)
  const letter = () => el('span', sym.slice(0, 1) || '?', `${cls} sd-pic-letter`)
  if (s) { const i = el('img', '', `${cls} sd-pic-real`); i.src = s; i.alt = ''; i.loading = 'lazy'; i.decoding = 'async'; i.referrerPolicy = 'no-referrer'; i.onerror = () => i.replaceWith(letter()); return i }
  return letter()
}
/** A quick risk read from the list data alone (the full check opens with the token). */
const quickRisk = (p: Pool): 'high' | 'mid' | 'low' => { const h = (Date.now() - Date.parse(p.created)) / 3_600_000; return h < 24 || p.liq < 50_000 ? 'high' : h < 168 || p.liq < 250_000 ? 'mid' : 'low' }
const RISK_WORD = { high: 'High risk', mid: 'Take care', low: 'Lower risk' } as const

export function holdings(net: Net = 'sol'): Record<string, Hold> {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY(net)) ?? '{}') as Record<string, Partial<Hold>>
    const out: Record<string, Hold> = {}
    for (const [mint, h] of Object.entries(raw ?? {})) {
      const qty = Number(h?.qty), avg = Number(h?.avg)
      if (!NET[net].re.test(mint) || !(qty > 0) || !(avg > 0) || !Number.isFinite(qty) || !Number.isFinite(avg)) continue
      out[mint] = { sym: String(h?.sym ?? '').toUpperCase().slice(0, 16), name: String(h?.name ?? '').slice(0, 60), image: safePic(String(h?.image ?? '')), qty, avg }
    }
    return out
  } catch { return {} }
}
const write = (net: Net, all: Record<string, Hold>) => { try { localStorage.setItem(KEY(net), JSON.stringify(all)) } catch { /* private mode */ } }

const cache = new Map<string, { at: number; v: unknown }>()
async function api<T>(q: string, ttl: number): Promise<T | null> {
  const hit = cache.get(q); if (hit && Date.now() - hit.at < ttl) return hit.v as T
  try {
    const r = await fetch(`/api/track?${q}`, { signal: AbortSignal.timeout(12000) })
    if (!r.ok) return null
    const v = await r.json() as T; cache.set(q, { at: Date.now(), v }); return v
  } catch { return null }
}
const listPools = async (net: Net, kind: 'trending' | 'new') => (await api<{ pools?: Pool[] }>(`op=${NET[net].op}-pools&kind=${kind}`, 60_000))?.pools ?? null
const listStocks = async (q = '') => (await api<{ stocks?: Stock[] }>(`op=cg-base-stocks${q ? `&q=${encodeURIComponent(q)}` : ''}`, 60_000))?.stocks ?? null
const searchPools = async (net: Net, q: string) => (await api<{ pools?: Pool[] }>(`op=${NET[net].op}-search&q=${encodeURIComponent(q)}`, 5 * 60_000))?.pools ?? null
const checkToken = (net: Net, mint: string, fresh = false) => api<Token>(`op=${NET[net].op}-token&${NET[net].param}=${mint}`, fresh ? 0 : 45_000)

const credit = (net: Net = 'sol') => {
  const p = el('p', '', 'ac-credit sd-credit')
  const a = el('a', marketCredit); a.href = marketCreditUrl; a.target = '_blank'; a.rel = 'noopener'
  p.append(a, net === 'base' ? ' · stock list by Coinbase · read from Base mainnet' : ' · read from Solana mainnet')
  return p
}

/** What a practice swap costs, step by step: the receipt the Hidden swap fees lesson teaches to read. */
function receipt(t: Token, side: 'buy' | 'sell', usdIn: number, net: Net = 'sol'): { lines: Array<[string, string]>; outUsd: number; qty: number } {
  const half = Math.max(1, t.liq / 2)
  // The pool's own fee when CoinGecko has it, else from the pool name ("NVDAc / USDC 0.404%"), else the usual fee.
  const named = Number((t.pool?.name ?? '').match(/([\d.]+)%\s*$/)?.[1])
  const feePct = t.pool?.feePct ?? (named > 0 && named < 5 ? named : net === 'base' ? 0.3 : /pump/i.test(t.pool?.dex ?? '') ? 0.25 : /orca|whirl/i.test(t.pool?.dex ?? '') ? 0.3 : 0.25)
  const tfee = (t.chain?.transferFeeBps ?? 0) / 10_000
  const netFee = t.networkFeeUsd ?? 0.0005
  const afterPool = usdIn * (1 - feePct / 100)
  const impact = afterPool / (half + afterPool)
  const afterImpact = afterPool * (1 - impact)
  const outUsd = afterImpact * (1 - tfee)
  const qty = side === 'buy' ? outUsd / Math.max(1e-18, t.price) : 0
  const lines: Array<[string, string]> = [
    [side === 'buy' ? 'You pay' : 'You sell', money(usdIn)],
    [`Pool fee (${feePct.toFixed(2)}%${t.pool?.feePct == null ? ', typical' : ''})`, `−${money(usdIn - afterPool)}`],
    [`Price impact (${(impact * 100).toFixed(impact < 0.01 ? 2 : 1)}%)`, `−${money(afterPool - afterImpact)}`],
  ]
  if (tfee > 0) lines.push([`Hidden transfer fee (${(tfee * 100).toFixed(2)}%)`, `−${money(afterImpact - outUsd)}`])
  lines.push([NET[net].fee, netFee < 0.01 ? `about $${netFee.toFixed(4)}` : money(netFee)])
  lines.push([side === 'buy' ? 'You get' : 'You receive', side === 'buy' ? `${formatQty(qty)} ${t.sym} (${money(outUsd)})` : money(outUsd)])
  return { lines, outUsd, qty }
}

/** The Trade > Solana and Trade > Base tabs. Base adds a Stocks list: Coinbase's tokenized stocks on Base. */
export function renderSolDesk(finish: (m: string) => void, courses: (ids: SkillId[]) => HTMLElement, net: Net = 'sol'): HTMLElement {
  const N = NET[net], base = net === 'base'
  const pane = el('div', '', `xch-pane sd${base ? ' sd-base' : ''}`)
  const hero = el('div', '', 'sd-hero')
  hero.append(el('p', `${N.name} · live on mainnet`, 'sd-kick'), el('h3', base ? 'Stocks & tokens' : 'Solana token market', 'sd-title'),
    el('p', base
      ? 'Tokenized stocks from Coinbase, NVIDIA to Tesla, trading on Base around the clock, plus Base\'s brand-new tokens. See how far a stock token trades from the real share, check any token against CoinGecko and the Base chain, and practise with earned in-game cash.'
      : 'Brand-new and trending tokens, far beyond the top 100. Every one gets a safety check read from CoinGecko and straight from the Solana chain. Practise spotting a rug pull here, with earned in-game cash, before it costs real money.', 'sd-sub'))
  // The card is dark in both themes, so its words keep their own colours (the light theme darkens panel text).
  for (const [sel, col] of [['.sd-kick', base ? '#7fb2ff' : '#14f195'], ['.sd-title', '#ffffff'], ['.sd-sub', 'rgba(245, 242, 234, 0.86)']] as const) hero.querySelector<HTMLElement>(sel)?.style.setProperty('color', col, 'important')
  const ttl = hero.querySelector<HTMLElement>('.sd-title')
  if (ttl) for (const [k, v] of [['text-transform', 'none'], ['font-size', '21px'], ['letter-spacing', '-0.01em'], ['margin', '2px 0 4px'], ['opacity', '1']] as const) ttl.style.setProperty(k, v, 'important')
  const find = el('input', '', 'xch-search') as HTMLInputElement
  find.type = 'search'; find.placeholder = base ? 'Search a stock, a token or paste its address' : 'Search a token or paste its address'
  find.setAttribute('aria-label', `Search ${N.name} tokens by name, symbol or address`)
  const tabs = el('div', '', 'sd-tabs')
  type Kind = 'stocks' | 'trending' | 'new' | 'search' | 'mine'
  let kind: Kind = base ? 'stocks' : 'trending'
  const tab = (k: Kind, label: string) => { const b = el('button', label, 'sd-tab'); b.type = 'button'; b.onclick = () => { kind = k; paint() }; tabs.append(b); return [b, k] as const }
  const keys = [...(base ? [tab('stocks', '📈 Stocks')] : []), tab('trending', '🔥 Trending'), tab('new', '🆕 New'), tab('mine', 'Mine')]
  const list = el('div', '', 'sd-list')
  pane.append(hero, find, tabs, list, credit(net), courses(base ? ['stockTokens', 'liquidity', 'swapFees', 'scams'] : ['solCheck', 'liquidity', 'swapFees', 'scams']))

  let asked = '', timer = 0
  find.oninput = () => {
    window.clearTimeout(timer)
    const q = find.value.trim()
    if (N.re.test(q)) { openToken(q, finish, net); return }
    if (q.length < 2) { if (kind === 'search') { kind = base ? 'stocks' : 'trending'; paint() } return }
    timer = window.setTimeout(() => { kind = 'search'; asked = q; paint() }, 400)
  }
  const row = (p: Pool) => {
    const b = el('button', '', 'sd-row'); b.type = 'button'
    const r = p.stock ? 'low' : quickRisk(p)
    const words = el('span', '', 'sd-words')
    const top = el('span', '', 'sd-top'); top.append(el('b', p.sym), p.stock ? el('em', 'Stock', 'sd-risk stock') : el('em', RISK_WORD[r], `sd-risk ${r}`))
    words.append(top, el('small', `${p.stock ? p.token : age(p.created)} · pool ${big(p.liq)} · vol ${big(p.vol24)}${p.dex && !p.stock ? ` · ${p.dex}` : ''}`))
    const right = el('span', '', 'sd-right'); right.append(el('b', price(p.price)), el('small', pct(p.chg24), p.chg24 < 0 ? 'down' : 'up'))
    b.append(pic(p.image, p.sym), words, right)
    b.onclick = () => openToken(p.mint, finish, net)
    return b
  }
  const stockRow = (x: Stock) => {
    const b = el('button', '', 'sd-row'); b.type = 'button'
    const words = el('span', '', 'sd-words')
    const top = el('span', '', 'sd-top'); top.append(el('b', x.ticker), x.premium == null ? el('em', 'No pool yet', 'sd-risk mid') : el('em', `${x.premium >= 0 ? '+' : ''}${x.premium.toFixed(2)}% vs share`, `sd-risk ${Math.abs(x.premium) <= 1 ? 'low' : Math.abs(x.premium) <= 3 ? 'mid' : 'high'}`))
    words.append(top, el('small', `${x.name}${x.liq ? ` · pool ${big(x.liq)}` : ''}`))
    const right = el('span', '', 'sd-right'); right.append(el('b', price(x.dex ?? x.ref ?? 0)), el('small', x.ref ? `share ${price(x.ref)}` : '', 'flat'))
    b.append(pic(x.icon || stockLogo(x.ticker), x.ticker), words, right)
    b.onclick = () => openToken(x.addr, finish, net)
    return b
  }
  const paint = () => {
    for (const [b, k] of keys) b.setAttribute('aria-selected', String(kind === k))
    if (kind === 'mine') {
      const hs = holdings(net), ids = Object.keys(hs)
      list.replaceChildren(ids.length ? el('p', `Your ${N.name} tokens · tap one for its live price and check`, 'ac-head') : el('p', `No ${N.name} tokens yet. Pick one, read its check, then practise.`, 'ac-head'))
      for (const m of ids) {
        const h = hs[m]!, b = el('button', '', 'sd-row'); b.type = 'button'
        const words = el('span', '', 'sd-words'); words.append(el('b', h.sym), el('small', `${formatQty(h.qty)} · avg ${price(h.avg)}`))
        b.append(pic(h.image, h.sym), words, el('span', '›', 'sd-right'))
        b.onclick = () => openToken(m, finish, net)
        list.append(b)
      }
      return
    }
    const want = kind, q = asked
    if (want === 'stocks' || (base && want === 'search')) {
      list.replaceChildren(el('p', want === 'search' ? `Searching stocks and Base for “${q}”…` : 'Loading Coinbase\'s stock tokens on Base…', 'ac-head'))
      void Promise.all([listStocks(want === 'search' ? q : ''), want === 'search' ? searchPools(net, q) : Promise.resolve(null)]).then(([st, ps]) => {
        if (kind !== want || (want === 'search' && asked !== q)) return
        if (!st && !ps) { list.replaceChildren(el('p', 'The Base desk is busy right now. Try again in a moment.', 'ac-head')); return }
        list.replaceChildren(el('p', want === 'search' ? `Stocks matching “${q}”` : 'Tokenized stocks on Base · the most held first · price on the DEX vs the share', 'ac-head'))
        if (!st?.length) list.append(el('p', want === 'search' ? 'No stock by that name or ticker.' : 'No stocks found.', 'gm-sub'))
        for (const x of st ?? []) list.append(stockRow(x))
        if (want === 'search' && ps?.length) { list.append(el('p', `${ps.length} Base token${ps.length === 1 ? '' : 's'}`, 'ac-head')); for (const p of ps) list.append(row(p)) }
      })
      return
    }
    list.replaceChildren(el('p', want === 'search' ? `Searching ${N.name} for “${q}”…` : want === 'new' ? `Loading the newest ${N.name} pools…` : `Loading what is trending on ${N.name}…`, 'ac-head'))
    void (want === 'search' ? searchPools(net, q) : listPools(net, want)).then((ps) => {
      if (kind !== want || (want === 'search' && asked !== q)) return
      if (!ps) { list.replaceChildren(el('p', `The ${N.name} desk is busy right now. Try again in a moment.`, 'ac-head')); return }
      list.replaceChildren(el('p', want === 'new' ? 'Minted in the last hours · most of these will not last' : want === 'search' ? `${ps.length} ${N.name} match${ps.length === 1 ? '' : 'es'}` : `Trending on ${N.name} right now`, 'ac-head'))
      if (!ps.length) list.append(el('p', 'Nothing found. Try a symbol, a name or the token address.', 'gm-sub'))
      for (const p of ps) list.append(row(p))
    })
  }
  paint()
  return pane
}

/** One token: live price, the safety check, the swap receipt and a practice ticket. */
export function openToken(mint: string, finish: (m: string) => void, net: Net = 'sol'): void {
  const N = NET[net]
  if (!N.re.test(mint)) return
  document.getElementById('gd-modal')?.remove()
  const shade = el('div', '', 'gm-shade'); shade.id = 'gd-modal'
  shade.setAttribute('role', 'dialog'); shade.setAttribute('aria-modal', 'true'); shade.setAttribute('aria-label', `${N.name} token`)
  const card = el('div', '', 'gm-card ac-card sd-card')
  const close = () => shade.remove()
  shade.onclick = (e) => { if (e.target === shade) close() }
  const head = el('div', '', 'gm-head'), title = el('div', '', 'ac-title'), words = el('div')
  const kick = el('p', `${N.name} token`, 'gm-kick'), name = el('h3', 'Reading the chain…', 'gm-title')
  words.append(kick, name); title.append(el('span', net === 'base' ? '◉' : '◎', 'ac-pic big sd-pic-letter'), words)
  const x = el('button', 'Close', 'gm-key gm-ghost'); x.type = 'button'; x.onclick = close
  head.append(title, x)
  const body = el('div', '', 'sd-body')
  body.append(el('p', `Reading available token data and the ${N.chain}…`, 'gm-sub'))
  card.append(head, body); shade.append(card); document.body.append(shade)

  let side: 'buy' | 'sell' = 'buy', amount = 25, frac = 0.5
  const paint = (t: Token) => {
    title.replaceChildren(pic(t.image || (t.stock ? stockLogo(t.stock.ticker) : ''), t.sym, 'ac-pic big'), words)
    kick.textContent = t.stock ? `${t.stock.name.slice(0, 26)} · tokenized stock` : `${t.name.slice(0, 28)} · ${N.name}`; name.textContent = t.stock ? `${t.stock.ticker} · ${t.sym}` : t.sym || 'Token'
    const hold = holdings(net)[t.mint]
    const top = el('div', '', 'sd-pricebar')
    top.append(el('p', price(t.price), 'ac-price'), el('span', `${t.chg24 >= 0 ? '▲' : '▼'} ${Math.abs(t.chg24).toFixed(1)}% 24h`, `ac-chg${t.chg24 < 0 ? ' down' : ''}`))
    const sub = el('p', `${t.pool ? `${t.pool.name}${t.pool.dex ? ` on ${t.pool.dex}` : ''} · ${age(t.pool.created)}` : 'No verified live pool data'} · FDV ${big(t.fdv)}`, 'gm-sub sd-meta')
    // A stock token: the share it tracks, its reference price and how far the DEX price sits from it.
    let stockBox: HTMLElement | null = null
    if (t.stock) {
      stockBox = el('div', '', 'sd-stock')
      const prem = t.stock.premium
      stockBox.append(
        el('p', `Tracks ${t.stock.name} (${t.stock.ticker})${t.stock.isin ? ` · ISIN ${t.stock.isin}` : ''}`, 'sd-stock-h'),
        (() => { const g = el('div', '', 'sd-stock-g'); for (const [k, v] of [['Share price (reference)', t.stock.ref ? price(t.stock.ref) : '—'], ['On the DEX now', price(t.price)], ['Gap', prem == null ? '—' : `${prem >= 0 ? '+' : ''}${prem.toFixed(2)}%`]] as const) { const c = el('div'); c.append(el('small', k), el('b', v)); g.append(c) } return g })(),
        el('p', t.stock.refAt ? `Reference price updated ${new Date(t.stock.refAt).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}. Issued by Coinbase on Base; economic exposure only, no vote.` : 'Issued by Coinbase on Base; economic exposure only, no vote.', 'sd-stock-f'),
      )
      // Think about the company behind the token like an owner, not a trader: the Owner's Desk.
      const owner = el('button', `Think like an owner of ${t.stock.ticker} ›`, 'gm-key gm-ghost an-open'); owner.type = 'button'
      const who = `${t.stock.name} (${t.stock.ticker})`
      owner.onclick = () => { void import('./ownerDesk.ts').then((m) => m.openOwnerDesk(who)) }
      stockBox.append(owner)
    }
    let cv: HTMLElement
    if (t.closes.length > 1) { const c = el('canvas', '', 'ac-chart'); spark(c, [...t.closes, t.price], t.chg24 >= 0); cv = c }
    else cv = el('p', 'Hourly pool chart unavailable. No implied age or invented chart.', 'sd-nochart')
    // The safety check: a score, a verdict, and each check with where it was read.
    const sc = el('div', '', `sd-check ${t.verdict === 'High risk' ? 'high' : t.verdict === 'Take care' ? 'mid' : 'low'}`)
    const ring = el('div', '', 'sd-ring'); ring.style.setProperty('--p', String(t.score??0)); ring.append(el('b', t.score===null?'—':String(t.score)), el('small', t.score===null?'partial':'safety'))
    const verdict = el('div', '', 'sd-verdict'); verdict.append(el('b', t.verdict), el('small', `${t.checks.filter((c) => c.status === 'bad').length} red flags · ${t.checks.filter((c) => c.status === 'warn').length} to watch${t.chain?.slot ? ` · Solana slot ${t.chain.slot.toLocaleString('en-US')}` : t.chain?.block ? ` · Base block ${t.chain.block.toLocaleString('en-US')}` : ''}`))
    const scTop = el('div', '', 'sd-check-top'); scTop.append(ring, verdict)
    const ul = el('ul', '', 'sd-checks')
    for (const c of t.checks) {
      const li = el('li', '', c.status)
      const mark = el('span', c.status === 'ok' ? '✓' : c.status === 'warn' ? '!' : c.status === 'bad' ? '✕' : '?', 'sd-mark')
      const w = el('div'); const lab = el('b', c.label); lab.append(el('em', SRC[c.source] ?? c.source, `sd-src ${c.source}`))
      w.append(lab, el('small', c.says))
      if (c.learn) { const l = el('button', 'Learn why ›', 'sd-learn'); l.type = 'button'; l.onclick = () => { close(); window.dispatchEvent(new CustomEvent('gd:course', { detail: c.learn })) }; w.append(l) }
      li.append(mark, w); ul.append(li)
    }
    sc.append(scTop, ul)
    // The practice ticket, with the receipt before you confirm.
    const seg = el('div', '', 'ac-seg')
    const sideKey = (label: string, s: 'buy' | 'sell') => { const b = el('button', label, 'ac-segkey'); b.type = 'button'; b.setAttribute('aria-selected', String(side === s)); b.onclick = () => { side = s; paint(t) }; seg.append(b) }
    sideKey('Buy', 'buy'); sideKey('Sell', 'sell')
    const amts = el('div', '', 'ac-amts')
    const earned = balanceSplit().earned
    if (side === 'buy') for (const v of [10, 25, 100, 500]) { const b = el('button', `$${v}`, 'ac-amt'); b.type = 'button'; b.setAttribute('aria-selected', String(amount === v)); b.onclick = () => { amount = v; paint(t) }; amts.append(b) }
    else for (const [l, f] of [['25%', 0.25], ['50%', 0.5], ['All', 1]] as const) { const b = el('button', l, 'ac-amt'); b.type = 'button'; b.setAttribute('aria-selected', String(frac === f)); b.onclick = () => { frac = f; paint(t) }; amts.append(b) }
    const usdIn = side === 'buy' ? amount : (hold ? hold.qty * frac * t.price : 0)
    const rc = receipt(t, side, usdIn, net)
    const dl = el('dl', '', 'sd-receipt')
    for (const [k, v] of rc.lines) dl.append(el('dt', k), el('dd', v))
    const go = el('button', '', 'gm-key gm-go ac-go'); go.type = 'button'
    if (side === 'buy') { go.textContent = !(t.price > 0) ? 'No live price' : amount > earned ? `Earned cash: ${money(earned)}` : `Practice buy · ${money(amount)}`; go.disabled = !(t.price > 0) || !t.pool || !(t.liq>0) || amount > earned }
    else { go.textContent = !hold ? `You hold no ${t.sym}` : `Practice sell · ${formatQty(hold.qty * frac)} ${t.sym}`; go.disabled = !hold || !(t.price > 0) || !t.pool || !(t.liq>0) }
    go.onclick = async () => {
      go.disabled = true; go.textContent = 'Getting the live price…'
      const fresh = await checkToken(net, t.mint, true); if(!fresh||!(fresh.price>0)||!fresh.pool||!(fresh.liq>0)){finish('Live pool and price required; practice order paused.');paint(t);return}t=fresh
      const all = holdings(net), h = all[t.mint]
      if (side === 'buy') {
        if (amount > balanceSplit().earned) { finish('This desk uses earned in-game cash only, never a top-up.'); paint(t); return }
        const r2 = receipt(t, 'buy', amount, net)
        const paid = spendInGame(amount, `Bought ${t.sym}`, `${formatQty(r2.qty)} ${t.sym} at ${price(t.price)} on ${N.name} (practice, live on-chain reference price). Fees and impact ${money(amount - r2.outUsd)}.`)
        if (!paid.ok) { finish(paid.message); paint(t); return }
        const q0 = h?.qty ?? 0, a0 = h?.avg ?? 0
        all[t.mint] = { sym: t.sym, name: t.name, image: t.image, qty: q0 + r2.qty, avg: (q0 * a0 + amount) / (q0 + r2.qty) }
        write(net, all)
        finish(`Bought ${formatQty(r2.qty)} ${t.sym} for ${money(amount)} · ${money(amount - r2.outUsd)} went on fees and impact.`)
      } else if (h) {
        const qty = h.qty * frac, r2 = receipt(t, 'sell', qty * t.price, net), got = Math.floor(r2.outUsd * 100) / 100, pl = got - h.avg * qty
        earnCash(got, `Sold ${t.sym}`, `${formatQty(qty)} ${t.sym} on ${N.name} at ${price(t.price)} (practice). P&L ${pl >= 0 ? '+' : '-'}${money(Math.abs(pl))}.`)
        const left = h.qty - qty
        if (left * t.price < 0.01) delete all[t.mint]; else all[t.mint] = { ...h, qty: left }
        write(net, all)
        finish(`Sold ${formatQty(qty)} ${t.sym} for ${money(got)} · P&L ${pl >= 0 ? '+' : '-'}${money(Math.abs(pl))}.`)
      }
      paint(t)
    }
    const mine = el('p', hold ? `You hold ${formatQty(hold.qty)} ${t.sym} · worth ${money(hold.qty * t.price)} · avg ${price(hold.avg)}` : 'Practice with earned in-game cash only. Never a top-up, never real crypto.', 'gm-sub')
    const share = el('button', `Share my ${t.sym} P&L`, 'gm-key gm-ghost ac-share'); share.type = 'button'; share.hidden = !hold
    share.onclick = () => { const h2 = holdings(net)[t.mint]; if (h2) sharePnl({ title: t.stock ? t.stock.ticker : t.sym, sub: `${t.name} · ${N.name}, practice`, tint: N.tint, pct: (t.price / h2.avg - 1) * 100, entry: h2.avg, mark: t.price, usd: (t.price - h2.avg) * h2.qty, series: t.closes.length > 4 ? [...t.closes, t.price] : undefined }, finish) }
    const links = el('p', '', 'sd-links')
    for (const [label, href] of N.explorers(t)) { const a = el('a', `${label} ↗`); a.href = href; a.target = '_blank'; a.rel = 'noopener'; links.append(a) }
    const fine = el('p', t.stock ? 'Not financial advice. Practice only: the game never buys or sells real shares or tokens. Coinbase offers its stock tokens only to eligible people outside the United States.' : 'Not financial advice. A good score is not a promise: new tokens can still fail. This check reads public data only; nothing is signed or sent.', 'gm-sub ac-fine')
    body.replaceChildren(...[top, sub, stockBox, cv, sc, el('p', 'Practice trade', 'sd-h'), seg, amts, dl, go, mine, share, links, fine, credit(net)].filter((n): n is HTMLElement => !!n))
  }
  void checkToken(net, mint).then((t) => {
    if (!shade.isConnected) return
    if (!t) { body.replaceChildren(el('p', `No ${N.name} token was found at that address, or the network is busy. Try again in a moment.`, 'gm-sub')); return }
    paint(t)
  })
}
