// Any coin: when the Spot search finds nothing on the listed desk (or always, under the list), it also asks
// CoinGecko, so a player can find any coin by name or symbol (ETHFI, a new Solana token, anything CoinGecko lists)
// and practise trading it at its live price with in-game cash. Never real crypto, never a top-up: the money is the
// in-game balance, through the same spend and earn calls the rest of the game uses.
// Holdings of these coins live beside the save (`<slot>.anycoin`), not in it, so the save format is unchanged.
import { earnCash, getSave, slotKey, spendInGame } from './state.ts'
import { formatQty, money } from './logic.ts'
import { sharePnl } from './pnlCard.ts'

export type Found = { id: string; name: string; sym: string; rank: number | null; thumb: string }
type Hold = { name: string; sym: string; thumb: string; qty: number; avg: number }
type Quote = { usd: number; chg: number; cap: number }

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, text = '', cls = ''): HTMLElementTagNameMap[K] => { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n }
const KEY = () => `${slotKey()}.anycoin`
const ID_RE = /^[a-z0-9][a-z0-9-]{0,99}$/
const price = (v: number) => (v >= 1000 ? `$${v.toLocaleString('en-US', { maximumFractionDigits: 2 })}` : v >= 1 ? `$${v.toFixed(2)}` : v >= 0.01 ? `$${v.toFixed(4)}` : `$${v.toPrecision(3)}`)
const bigUsd = (v: number) => (v >= 1e9 ? `$${(v / 1e9).toFixed(2)}B` : v >= 1e6 ? `$${(v / 1e6).toFixed(1)}M` : v > 0 ? `$${Math.round(v).toLocaleString('en-US')}` : '—')
/** Coin pictures come from CoinGecko's image host only. */
const safeThumb = (u: string) => (/^https:\/\/(coin-images|assets)\.coingecko\.com\//.test(u) ? u : '')

export function holdings(): Record<string, Hold> {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY()) ?? '{}') as Record<string, Partial<Hold>>
    const out: Record<string, Hold> = {}
    for (const [id, h] of Object.entries(raw ?? {})) {
      const qty = Number(h?.qty), avg = Number(h?.avg)
      if (!ID_RE.test(id) || !(qty > 0) || !(avg > 0) || !Number.isFinite(qty) || !Number.isFinite(avg)) continue
      out[id] = { name: String(h?.name ?? id).slice(0, 60), sym: String(h?.sym ?? '').toUpperCase().slice(0, 16), thumb: safeThumb(String(h?.thumb ?? '')), qty, avg }
    }
    return out
  } catch { return {} }
}
const write = (all: Record<string, Hold>) => { try { localStorage.setItem(KEY(), JSON.stringify(all)) } catch { /* private mode */ } }

const cache = new Map<string, { at: number; v: unknown }>()
async function api<T>(q: string, ttl: number): Promise<T | null> {
  const hit = cache.get(q); if (hit && Date.now() - hit.at < ttl) return hit.v as T
  try {
    const r = await fetch(`/api/track?${q}`, { signal: AbortSignal.timeout(8000) })
    if (!r.ok) return null
    const v = await r.json() as T; cache.set(q, { at: Date.now(), v }); return v
  } catch { return null }
}
export const search = async (q: string) => (await api<{ coins?: Found[] }>(`op=cg-search&q=${encodeURIComponent(q)}`, 5 * 60_000))?.coins ?? null
const quote = (id: string, fresh = false) => api<Quote>(`op=cg-coin&id=${id}`, fresh ? 0 : 20_000)
const chart = async (id: string) => (await api<{ closes?: number[] }>(`op=cg-chart&id=${id}`, 10 * 60_000))?.closes ?? []

const credit = () => { const p = el('p', '', 'ac-credit'); const a = el('a', 'Price data by CoinGecko'); a.href = 'https://www.coingecko.com/'; a.target = '_blank'; a.rel = 'noopener'; p.append(a); return p }
const coinPic = (thumb: string, sym: string, cls = 'ac-pic') => {
  const t = safeThumb(thumb)
  if (t) { const i = el('img', '', cls); i.src = t; i.alt = ''; i.loading = 'lazy'; i.decoding = 'async'; i.referrerPolicy = 'no-referrer'; return i }
  return el('span', sym.slice(0, 1) || '?', `${cls} ac-pic-letter`)
}

/** The "More coins" block under the Spot search: CoinGecko results for the typed name or symbol. */
export function moreCoins(finish: (m: string) => void): { box: HTMLElement; set: (q: string) => void } {
  const box = el('div', '', 'ac-more'); box.hidden = true
  let timer = 0, asked = ''
  const mine = () => {
    const hs = holdings(), ids = Object.keys(hs)
    if (!ids.length) return null
    const wrap = el('div', '', 'ac-mine')
    wrap.append(el('p', 'Your other coins', 'ac-head'))
    for (const id of ids) wrap.append(rowFor({ id, name: hs[id]!.name, sym: hs[id]!.sym, rank: null, thumb: hs[id]!.thumb }, `${formatQty(hs[id]!.qty)} ${hs[id]!.sym}`))
    return wrap
  }
  const rowFor = (c: Found, right: string) => {
    const b = el('button', '', 'ac-row'); b.type = 'button'
    const words = el('span', '', 'ac-words'); words.append(el('b', c.sym || c.name), el('small', c.name))
    b.append(coinPic(c.thumb, c.sym), words, el('span', right, 'ac-right'))
    b.onclick = () => openCoin(c, finish)
    return b
  }
  const paintIdle = () => { const m = mine(); box.replaceChildren(...(m ? [m] : [])); box.hidden = !m }
  const set = (raw: string) => {
    const q = raw.trim()
    window.clearTimeout(timer)
    if (q.length < 2) { asked = ''; paintIdle(); return }
    box.hidden = false
    box.replaceChildren(el('p', `Searching every coin for “${q}”…`, 'ac-head'))
    timer = window.setTimeout(async () => {
      asked = q
      const found = await search(q)
      if (asked !== q) return
      if (!found) { box.replaceChildren(el('p', 'The coin search is busy. Try again in a moment.', 'ac-head')); return }
      box.replaceChildren(el('p', found.length ? `Every coin · ${found.length} match${found.length === 1 ? '' : 'es'} for “${q}”` : `No coin called “${q}” on CoinGecko either.`, 'ac-head'))
      for (const c of found) box.append(rowFor(c, c.rank ? `#${c.rank}` : 'Trade'))
      box.append(credit())
    }, 350)
  }
  paintIdle()
  return { box, set }
}

function spark(c: HTMLCanvasElement, closes: number[], up: boolean): void {
  const W = c.width = 640, H = c.height = 200, g = c.getContext('2d')!
  g.clearRect(0, 0, W, H)
  if (closes.length < 2) { g.fillStyle = 'rgba(128,128,128,0.5)'; g.font = '600 22px system-ui, sans-serif'; g.fillText('Chart loading…', 16, H / 2); return }
  const lo = Math.min(...closes), hi = Math.max(...closes), span = hi - lo || 1
  const pts = closes.map((v, i) => [8 + (i / (closes.length - 1)) * (W - 16), H - 14 - ((v - lo) / span) * (H - 28)] as const)
  const col = up ? '#18b26b' : '#e5484d'
  const fill = g.createLinearGradient(0, 0, 0, H); fill.addColorStop(0, up ? 'rgba(24,178,107,0.28)' : 'rgba(229,72,77,0.28)'); fill.addColorStop(1, 'rgba(0,0,0,0)')
  g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.lineTo(pts[pts.length - 1]![0], H); g.lineTo(pts[0]![0], H); g.closePath(); g.fillStyle = fill; g.fill()
  g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.strokeStyle = col; g.lineWidth = 4; g.lineJoin = 'round'; g.stroke()
}

/** The trade window for one coin found on CoinGecko: live price, a 48-hour chart, and a practice order ticket. */
export function openCoin(c: Found, finish: (m: string) => void): void {
  if (!ID_RE.test(c.id)) return
  document.getElementById('gd-modal')?.remove()
  const shade = el('div', '', 'gm-shade'); shade.id = 'gd-modal'
  shade.setAttribute('role', 'dialog'); shade.setAttribute('aria-modal', 'true'); shade.setAttribute('aria-label', `Trade ${c.sym}`)
  const card = el('div', '', 'gm-card ac-card')
  let timer = 0
  const close = () => { window.clearInterval(timer); shade.remove() }
  shade.onclick = (e) => { if (e.target === shade) close() }
  const head = el('div', '', 'gm-head'), t = el('div', '', 'ac-title')
  const words = el('div'); words.append(el('p', `${c.name.slice(0, 28)}${c.rank ? ` · #${c.rank}` : ''}`, 'gm-kick'), el('h3', c.sym || c.name, 'gm-title'))
  t.append(coinPic(c.thumb, c.sym, 'ac-pic big'), words)
  const x = el('button', 'Close', 'gm-key gm-ghost'); x.type = 'button'; x.onclick = close
  head.append(t, x)
  const big = el('p', '…', 'ac-price'), chg = el('span', '', 'ac-chg'), cap = el('span', '', 'ac-cap')
  const meta = el('p', '', 'ac-meta'); meta.append(chg, cap)
  const cv = el('canvas', '', 'ac-chart')
  const tiles = el('div', '', 'ac-tiles')
  const tile = (label: string) => { const d = el('div', '', 'ac-tile'), v = el('b', '—'), s = el('small', ''); d.append(el('span', label), v, s); tiles.append(d); return { v, s } }
  const cash = tile('Cash'), held = tile(`${c.sym} held`), pnl = tile('Open P&L')
  let side: 'buy' | 'sell' = 'buy', amount = 25, frac = 0.5
  const seg = el('div', '', 'ac-seg')
  const sideKey = (label: string, s: 'buy' | 'sell') => { const b = el('button', label, 'ac-segkey'); b.type = 'button'; b.onclick = () => { side = s; paint() }; seg.append(b); return b }
  const kBuy = sideKey('Buy', 'buy'), kSell = sideKey('Sell', 'sell')
  const amts = el('div', '', 'ac-amts')
  const input = el('input', '', 'ac-input'); input.type = 'number'; input.inputMode = 'decimal'; input.min = '0'; input.step = 'any'
  const go = el('button', '', 'gm-key gm-go ac-go'); go.type = 'button'
  const shareKey = el('button', '', 'gm-key gm-ghost ac-share'); shareKey.type = 'button'
  const fine = el('p', 'Practice trade with in-game cash at the live price. Not real crypto, never a top-up. Not financial advice.', 'gm-sub ac-fine')
  card.append(head, big, meta, cv, tiles, seg, amts, input, go, shareKey, fine, credit())
  shade.append(card); document.body.append(shade)

  let q: Quote | null = null, closes: number[] = []
  const hold = () => holdings()[c.id]
  const paint = () => {
    const s = getSave(), h = hold(), p = q?.usd ?? 0
    big.textContent = p ? price(p) : 'Price loading…'
    chg.textContent = q ? `${q.chg >= 0 ? '▲' : '▼'} ${Math.abs(q.chg).toFixed(2)}% 24h` : ''; chg.dataset.dir = q && q.chg < 0 ? 'down' : 'up'
    cap.textContent = q?.cap ? ` · market cap ${bigUsd(q.cap)}` : ''
    cash.v.textContent = money(s.ledger)
    held.v.textContent = h ? formatQty(h.qty) : '0'; held.s.textContent = h && p ? money(h.qty * p) : ''
    const open = h && p ? (p - h.avg) * h.qty : 0
    pnl.v.textContent = h ? `${open >= 0 ? '+' : '-'}${money(Math.abs(open))}` : '$0.00'; pnl.v.dataset.dir = open < 0 ? 'down' : 'up'
    pnl.s.textContent = h ? `avg ${price(h.avg)}` : ''
    kBuy.setAttribute('aria-selected', String(side === 'buy')); kSell.setAttribute('aria-selected', String(side === 'sell'))
    amts.replaceChildren()
    if (side === 'buy') {
      for (const v of [10, 25, 100, 500]) { const b = el('button', `$${v}`, 'ac-amt'); b.type = 'button'; b.setAttribute('aria-selected', String(amount === v && !input.value)); b.onclick = () => { amount = v; input.value = ''; paint() }; amts.append(b) }
      input.placeholder = 'Or type dollars, e.g. 40'
      const pay = input.value ? Number(input.value) : amount
      go.textContent = !p ? 'Waiting for the price…' : pay > s.ledger ? `You have ${money(s.ledger)}` : `Buy ${p ? formatQty(pay / p) : ''} ${c.sym} for ${money(pay)}`
      go.disabled = !p || !(pay > 0) || pay > s.ledger
    } else {
      for (const [label, f] of [['25%', 0.25], ['50%', 0.5], ['All', 1]] as const) { const b = el('button', label, 'ac-amt'); b.type = 'button'; b.setAttribute('aria-selected', String(frac === f && !input.value)); b.onclick = () => { frac = f; input.value = ''; paint() }; amts.append(b) }
      input.placeholder = `Or type ${c.sym}, e.g. 10`
      const qty = h ? Math.min(h.qty, input.value ? Number(input.value) : h.qty * frac) : 0
      go.textContent = !h ? `You hold no ${c.sym}` : !p ? 'Waiting for the price…' : `Sell ${formatQty(qty)} ${c.sym} for ${money(qty * p)}`
      go.disabled = !h || !p || !(qty > 0)
    }
    shareKey.hidden = !(h && p); shareKey.textContent = `Share my ${c.sym} P&L`
    spark(cv, closes.length ? [...closes, ...(p ? [p] : [])] : [], (q?.chg ?? 0) >= 0)
  }
  input.oninput = () => paint()
  go.onclick = async () => {
    go.disabled = true; go.textContent = 'Getting the live price…'
    const fresh = await quote(c.id, true)
    if (fresh) q = fresh
    const p = q?.usd ?? 0
    if (!p) { finish('No live price right now. Try again in a moment.'); paint(); return }
    const all = holdings(), h = all[c.id]
    if (side === 'buy') {
      const pay = Math.round((input.value ? Number(input.value) : amount) * 100) / 100
      const qty = pay / p
      const r = spendInGame(pay, `Bought ${c.sym}`, `${formatQty(qty)} ${c.sym} at ${price(p)} (live CoinGecko price). Practice trade.`)
      if (!r.ok) { finish(r.message); paint(); return }
      const q0 = h?.qty ?? 0, a0 = h?.avg ?? 0
      all[c.id] = { name: c.name, sym: c.sym, thumb: c.thumb, qty: q0 + qty, avg: (q0 * a0 + pay) / (q0 + qty) }
      write(all); input.value = ''
      finish(`Bought ${formatQty(qty)} ${c.sym} for ${money(pay)}.`)
    } else if (h) {
      const qty = Math.min(h.qty, input.value ? Number(input.value) : h.qty * frac)
      if (!(qty > 0)) { paint(); return }
      const got = Math.round(qty * p * 100) / 100, pl = (p - h.avg) * qty
      earnCash(got, `Sold ${c.sym}`, `${formatQty(qty)} ${c.sym} at ${price(p)} (live CoinGecko price). P&L ${pl >= 0 ? '+' : '-'}${money(Math.abs(pl))}. Practice trade.`)
      const left = h.qty - qty
      if (left * p < 0.01) delete all[c.id]; else all[c.id] = { ...h, qty: left }
      write(all); input.value = ''
      finish(`Sold ${formatQty(qty)} ${c.sym} for ${money(got)} · P&L ${pl >= 0 ? '+' : '-'}${money(Math.abs(pl))}.`)
    }
    paint()
  }
  shareKey.onclick = () => {
    const h = hold(), p = q?.usd ?? 0
    if (!h || !p) return
    sharePnl({ title: c.sym, sub: `${c.name} · Spot, bought and held`, tint: '#17a862', pct: (p / h.avg - 1) * 100, entry: h.avg, mark: p, usd: (p - h.avg) * h.qty, series: closes.length > 4 ? [...closes, p] : undefined }, finish)
  }
  paint()
  const load = async () => { const v = await quote(c.id); if (v) q = v; if (shade.isConnected) paint() }
  void load()
  void chart(c.id).then((v) => { closes = v; if (shade.isConnected) paint() })
  timer = window.setInterval(() => { if (!shade.isConnected) { window.clearInterval(timer); return } void load() }, 30_000)
}
