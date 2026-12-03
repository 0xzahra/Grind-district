// Full analysis of a coin (Trade > Spot and any coin found on CoinGecko), and the Market pulse (the whole market:
// TOTAL, TOTAL2, TOTAL3, Bitcoin dominance, stablecoins, Fear & Greed, a bull and bear checklist).
// Eight readings, each from live numbers with a plain sentence and a lesson to go deeper: fundamental, technical,
// top-down timeframes, volume and liquidity, sentiment, contract security, macro, risk management, trading
// psychology. Data: CoinGecko (api/_coingecko.ts op=cg-analysis and op=cg-global) and alternative.me's Fear & Greed.
// It is a reading of today's numbers to learn from, never a signal or financial advice; practice trades use earned
// in-game cash only.
import { balanceSplit } from './state.ts'
import { money } from './logic.ts'

type Coin = {
  id: string; name: string; sym: string; image: string; rank: number | null; price: number; cap: number; fdv: number; vol24: number
  circ: number; supply: number; max: number; ath: number; athPct: number; athDate: string; atl: number
  chg: { d1: number; d7: number; d30: number; y1: number }; votesUp: number; cats: string[]; genesis: string; algo: string
  platforms: Array<{ chain: string; addr: string }>; home: string; closes: number[]; vols: number[]
}
type Global = { total: number; total2: number; total3: number; btcD: number; ethD: number; stableD: number; vol: number; chg24: number; fng: { value: number; label: string } | null }
type Tone = 'up' | 'down' | 'flat' | 'warn'

/** The game's listed coins by their CoinGecko id. */
export const CG_ID: Record<string, string> = {
  btc: 'bitcoin', eth: 'ethereum', sol: 'solana', xrp: 'ripple', link: 'chainlink', near: 'near', sui: 'sui', avax: 'avalanche-2', dot: 'polkadot',
  doge: 'dogecoin', shib: 'shiba-inu', pepe: 'pepe', wif: 'dogwifcoin', bonk: 'bonk', ada: 'cardano', ltc: 'litecoin', bch: 'bitcoin-cash', uni: 'uniswap',
  aave: 'aave', atom: 'cosmos', arb: 'arbitrum', op: 'optimism', apt: 'aptos', fil: 'filecoin', xlm: 'stellar', hbar: 'hedera-hashgraph',
  icp: 'internet-computer', etc: 'ethereum-classic', pol: 'polygon-ecosystem-token', inj: 'injective-protocol',
}

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, text = '', cls = ''): HTMLElementTagNameMap[K] => { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n }
const cache = new Map<string, { at: number; v: unknown }>()
async function api<T>(q: string, ttl: number): Promise<T | null> {
  const hit = cache.get(q); if (hit && Date.now() - hit.at < ttl) return hit.v as T
  try {
    const r = await fetch(`/api/track?${q}`, { signal: AbortSignal.timeout(12000) })
    if (!r.ok) return null
    const v = await r.json() as T; cache.set(q, { at: Date.now(), v }); return v
  } catch { return null }
}
export const loadGlobal = () => api<Global>('op=cg-global', 5 * 60_000)
const loadCoin = (id: string) => api<Coin>(`op=cg-analysis&id=${encodeURIComponent(id)}`, 10 * 60_000)

const usd = (v: number) => (v >= 1e12 ? `$${(v / 1e12).toFixed(2)}T` : v >= 1e9 ? `$${(v / 1e9).toFixed(2)}B` : v >= 1e6 ? `$${(v / 1e6).toFixed(1)}M` : v >= 1000 ? `$${Math.round(v).toLocaleString('en-US')}` : v >= 1 ? `$${v.toFixed(2)}` : v > 0 ? `$${v.toPrecision(3)}` : '—')
const pct = (v: number, d = 1) => `${v >= 0 ? '+' : ''}${v.toFixed(d)}%`
const avg = (a: number[]) => (a.length ? a.reduce((s, v) => s + v, 0) / a.length : 0)
const sma = (a: number[], n: number) => (a.length >= n ? avg(a.slice(-n)) : 0)
function rsi(c: number[], n = 14): number {
  if (c.length < n + 2) return 50
  let up = 0, dn = 0
  for (let i = 1; i <= n; i++) { const d = c[i]! - c[i - 1]!; if (d > 0) up += d; else dn -= d }
  up /= n; dn /= n
  for (let i = n + 1; i < c.length; i++) { const d = c[i]! - c[i - 1]!; up = (up * (n - 1) + Math.max(0, d)) / n; dn = (dn * (n - 1) + Math.max(0, -d)) / n }
  return dn === 0 ? 100 : 100 - 100 / (1 + up / dn)
}
const learn = (id: string) => { const b = el('button', 'Learn this ›', 'an-learn'); b.type = 'button'; b.onclick = () => { document.getElementById('gd-modal')?.remove(); window.dispatchEvent(new CustomEvent('gd:course', { detail: id })) }; return b }

function section(title: string, verdict: string, tone: Tone, rows: Array<[string, string, Tone?]>, says: string[], lesson?: string, open = false): HTMLElement {
  const d = el('details', '', 'an-sec'); d.open = open
  const s = el('summary'); s.append(el('b', title), el('em', verdict, `an-chip ${tone}`)); d.append(s)
  if (rows.length) { const g = el('div', '', 'an-grid'); for (const [k, v, t] of rows) { const c = el('div'); c.append(el('small', k), el('b', v, t ? `an-${t}` : '')); g.append(c) } d.append(g) }
  for (const line of says) d.append(el('p', line, 'an-says'))
  if (lesson) d.append(learn(lesson))
  return d
}

function chart(c: number[]): HTMLCanvasElement {
  const cv = el('canvas', '', 'an-chart'); cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', '200-day price with its 50-day average')
  requestAnimationFrame(() => {
    const w = cv.clientWidth || 300, h = cv.clientHeight || 110, r = Math.min(2, devicePixelRatio || 1)
    cv.width = Math.round(w * r); cv.height = Math.round(h * r)
    const g = cv.getContext('2d'); if (!g || c.length < 3) return
    g.scale(r, r)
    const lo = Math.min(...c), hi = Math.max(...c), span = hi - lo || 1
    const X = (i: number) => (i / (c.length - 1)) * (w - 4) + 2, Y = (v: number) => h - 6 - ((v - lo) / span) * (h - 12)
    const up = c[c.length - 1]! >= c[0]!
    g.beginPath(); c.forEach((v, i) => (i ? g.lineTo(X(i), Y(v)) : g.moveTo(X(i), Y(v))))
    g.strokeStyle = up ? '#17b866' : '#e5484d'; g.lineWidth = 2; g.stroke()
    // the 50-day average, dashed
    g.beginPath(); let started = false
    for (let i = 49; i < c.length; i++) { const m = avg(c.slice(i - 49, i + 1)); if (!started) { g.moveTo(X(i), Y(m)); started = true } else g.lineTo(X(i), Y(m)) }
    g.setLineDash([4, 4]); g.strokeStyle = '#d9a440'; g.lineWidth = 1.5; g.stroke(); g.setLineDash([])
  })
  return cv
}

function shell(kick: string, title: string, back?: () => void): { card: HTMLElement; body: HTMLElement; close: () => void } {
  document.getElementById('gd-modal')?.remove()
  const shade = el('div', '', 'gm-shade'); shade.id = 'gd-modal'
  shade.setAttribute('role', 'dialog'); shade.setAttribute('aria-modal', 'true'); shade.setAttribute('aria-label', title)
  const card = el('div', '', 'gm-card an-card')
  const close = () => shade.remove()
  shade.onclick = (e) => { if (e.target === shade) close() }
  const head = el('div', '', 'gm-head'), words = el('div')
  words.append(el('p', kick, 'gm-kick'), el('h3', title, 'gm-title'))
  const keys = el('div', '', 'an-keys')
  if (back) { const b = el('button', '‹ Back', 'gm-key gm-ghost'); b.type = 'button'; b.onclick = () => { close(); back() }; keys.append(b) }
  const x = el('button', 'Close', 'gm-key gm-ghost'); x.type = 'button'; x.onclick = close; keys.append(x)
  head.append(words, keys)
  const body = el('div', '', 'an-body'); body.append(el('p', 'Reading the market…', 'gm-sub'))
  card.append(head, body); shade.append(card); document.body.append(shade)
  return { card, body, close }
}
const foot = () => { const p = el('p', '', 'an-foot'); const a = el('a', 'Price and market data by CoinGecko'); a.href = 'https://www.coingecko.com/'; a.target = '_blank'; a.rel = 'noopener'; p.append(a, document.createTextNode(' · Fear & Greed by alternative.me · A reading of today\'s numbers to learn from: not a signal, not financial advice.')); return p }

/** Macro: the whole market today, as rows and plain sentences. */
function macroRows(g: Global): { rows: Array<[string, string, Tone?]>; says: string[]; verdict: string; tone: Tone } {
  const says: string[] = []
  if (g.btcD >= 55) says.push(`Bitcoin holds ${g.btcD.toFixed(1)}% of all crypto value: money is sitting in Bitcoin. In this phase altcoins usually lag, and they fall harder when Bitcoin falls.`)
  else if (g.btcD <= 45) says.push(`Bitcoin dominance is low (${g.btcD.toFixed(1)}%): more of the money is in altcoins. Late in a run this is when small coins move most, and when froth builds.`)
  else says.push(`Bitcoin dominance is ${g.btcD.toFixed(1)}%: no clear rotation either way. Watch which way it breaks.`)
  if (g.stableD >= 8) says.push(`Stablecoins are ${g.stableD.toFixed(1)}% of the market: a lot of money is parked on the side. That is caution today, and fuel if it comes back in.`)
  else says.push(`Stablecoins are ${g.stableD.toFixed(1)}% of the market: most money is already in coins.`)
  if (g.fng) says.push(g.fng.value <= 25 ? `Fear & Greed is ${g.fng.value} (${g.fng.label}). Extreme fear has often been a better time to buy slowly than to sell in panic, but it is no promise.` : g.fng.value >= 75 ? `Fear & Greed is ${g.fng.value} (${g.fng.label}). When everyone is greedy, late buyers often become exit liquidity. Be careful.` : `Fear & Greed is ${g.fng.value} (${g.fng.label}).`)
  says.push('Outside crypto: interest rates, the US dollar and global money supply move all risk assets. Falling rates and a weaker dollar have usually helped crypto; rising rates have hurt it.')
  const tone: Tone = g.chg24 > 1 ? 'up' : g.chg24 < -1 ? 'down' : 'flat'
  return {
    rows: [['TOTAL · all crypto', usd(g.total)], ['TOTAL2 · without BTC', usd(g.total2)], ['TOTAL3 · without BTC, ETH', usd(g.total3)], ['BTC dominance', `${g.btcD.toFixed(1)}%`], ['ETH dominance', `${g.ethD.toFixed(1)}%`], ['Stablecoins', `${g.stableD.toFixed(1)}%`], ['24 h volume', usd(g.vol)], ['Market 24 h', pct(g.chg24), tone], ['Fear & Greed', g.fng ? `${g.fng.value} · ${g.fng.label}` : '—', g.fng ? (g.fng.value >= 75 ? 'warn' : g.fng.value <= 25 ? 'down' : 'flat') : undefined]],
    says, tone, verdict: tone === 'up' ? 'Market up today' : tone === 'down' ? 'Market down today' : 'Market flat today',
  }
}

/** The full analysis window for a coin by its CoinGecko id. */
export function openAnalysis(cgId: string, back?: () => void, finish?: (m: string) => void): void {
  if (!/^[a-z0-9][a-z0-9-]{0,99}$/.test(cgId)) return
  const { body } = shell('Full analysis', 'Reading the coin…', back)
  const title = body.parentElement?.querySelector('.gm-title')
  void Promise.all([loadCoin(cgId), loadGlobal()]).then(([c, g]) => {
    if (!body.isConnected) return
    if (!c || !(c.price > 0)) { body.replaceChildren(el('p', 'The analysis is busy right now. Try again in a minute.', 'gm-sub')); return }
    if (title) title.textContent = `${c.sym} · ${c.name}`
    const cl = c.closes.length > 20 ? [...c.closes.slice(0, -1), c.price] : c.closes
    const p = c.price
    const s20 = sma(cl, 20), s50 = sma(cl, 50), s200 = sma(cl, 200), r = rsi(cl)
    const last30 = cl.slice(-30), lo30 = Math.min(...last30), hi30 = Math.max(...last30)
    const rets = cl.slice(1).map((v, i) => v / cl[i]! - 1), move = avg(rets.slice(-30).map(Math.abs)) * 100
    const trendUp = s50 > 0 && p > s50 && (s200 === 0 || s50 > s200), trendDown = s50 > 0 && p < s50 && (s200 === 0 || s50 < s200)

    // Summary: how many readings lean each way.
    const out: HTMLElement[] = []
    const head = el('div', '', 'an-hero')
    if (c.image && /^https:\/\/(coin-images|assets)\.coingecko\.com\//.test(c.image)) { const i = el('img', '', 'an-logo'); i.src = c.image; i.alt = ''; i.referrerPolicy = 'no-referrer'; head.append(i) }
    const hw = el('div'); hw.append(el('b', usd(p), 'an-price'), el('small', `${pct(c.chg.d1)} 24 h · ${pct(c.chg.d7)} 7 d · ${pct(c.chg.d30)} 30 d${c.rank ? ` · #${c.rank}` : ''}`)); head.append(hw)
    out.push(head, chart(cl))

    // 1. Fundamental
    const fdvRatio = c.cap > 0 && c.fdv > 0 ? c.fdv / c.cap : 1, turnover = c.cap > 0 ? (c.vol24 / c.cap) * 100 : 0
    const circPct = c.max > 0 ? (c.circ / c.max) * 100 : c.supply > 0 ? (c.circ / c.supply) * 100 : 0
    const fSays: string[] = []
    fSays.push(c.rank && c.rank <= 20 ? `A large, established coin (#${c.rank} by market value): it moves slower than small coins, in both directions.` : c.rank && c.rank <= 200 ? `A mid-sized coin (#${c.rank}): more room to move, and more room to fall.` : 'A small coin by market value: big swings, thin markets, and a higher chance it fades away.')
    if (fdvRatio >= 2) fSays.push(`Fully diluted value is ${fdvRatio.toFixed(1)}× today's market cap: many tokens are still locked and will be unlocked. New supply tends to press the price down.`)
    else fSays.push('Most of the supply is already in circulation, so there is little unlock pressure.')
    fSays.push(c.athPct <= -70 ? `It trades ${Math.abs(c.athPct).toFixed(0)}% below its all-time high of ${usd(c.ath)}${c.athDate ? ` (${c.athDate})` : ''}. Old buyers at higher prices often sell into any bounce.` : c.athPct >= -10 ? `It is within ${Math.abs(c.athPct).toFixed(0)}% of its all-time high: price discovery, where there are no old sellers above, but also no history to lean on.` : `It is ${Math.abs(c.athPct).toFixed(0)}% below its all-time high of ${usd(c.ath)}.`)
    if (c.cats.length) fSays.push(`What it is: ${c.cats.join(' · ')}.${c.genesis ? ` Launched ${c.genesis}.` : ''}${c.algo ? ` Secured by ${c.algo}.` : ''} Ask what it is for, who uses it, and how it earns or captures value.`)
    out.push(section('Fundamental', fdvRatio >= 2 ? 'Unlocks ahead' : c.rank && c.rank <= 20 ? 'Established' : 'Speculative', fdvRatio >= 2 ? 'warn' : c.rank && c.rank <= 20 ? 'up' : 'warn',
      [['Market cap', usd(c.cap)], ['Fully diluted', usd(c.fdv)], ['FDV ÷ cap', `${fdvRatio.toFixed(2)}×`, fdvRatio >= 2 ? 'warn' : undefined], ['In circulation', circPct ? `${circPct.toFixed(0)}%` : '—'], ['All-time high', usd(c.ath)], ['From the high', pct(c.athPct, 0), c.athPct < -50 ? 'down' : undefined]],
      fSays, 'topDown', true))

    // 2. Technical (daily)
    const tSays: string[] = []
    tSays.push(trendUp ? 'Uptrend: the price is above its 50-day average, and the 50-day is above the 200-day. Trends tend to continue until they clearly break.' : trendDown ? 'Downtrend: the price is below its 50-day average, and the 50-day is below the 200-day. Buying here is fighting the trend.' : 'No clear trend: the averages are tangled. Ranges chop both buyers and sellers; waiting is a position too.')
    tSays.push(r >= 70 ? `RSI is ${r.toFixed(0)}: overbought. Strong coins can stay overbought, but chasing here often buys the top of a move.` : r <= 30 ? `RSI is ${r.toFixed(0)}: oversold. Bounces are common, but in a downtrend oversold can get more oversold.` : `RSI is ${r.toFixed(0)}: neither stretched up nor down.`)
    tSays.push(`Support near ${usd(lo30)} (the 30-day low) and resistance near ${usd(hi30)} (the 30-day high). It moves about ${move.toFixed(1)}% a day on average.`)
    out.push(section('Technical · daily chart', trendUp ? 'Uptrend' : trendDown ? 'Downtrend' : 'Range', trendUp ? 'up' : trendDown ? 'down' : 'flat',
      [['50-day avg', usd(s50), p > s50 ? 'up' : 'down'], ['200-day avg', s200 ? usd(s200) : '—', s200 ? (p > s200 ? 'up' : 'down') : undefined], ['20-day avg', usd(s20)], ['RSI (14)', r.toFixed(0), r >= 70 ? 'warn' : r <= 30 ? 'down' : undefined], ['Support', usd(lo30)], ['Resistance', usd(hi30)]],
      tSays, 'topDown'))

    // 3. Top-down timeframes
    const wk = cl.length > 70 ? p / avg(cl.slice(-70)) - 1 : 0, dy = s20 && s50 ? s20 / s50 - 1 : 0, sh = cl.length > 4 ? p / cl[cl.length - 4]! - 1 : 0
    const dir = (v: number): [string, Tone] => (v > 0.02 ? ['Up', 'up'] : v < -0.02 ? ['Down', 'down'] : ['Sideways', 'flat'])
    const [wW, wT] = dir(wk), [dW, dT] = dir(dy), [sW, sT] = dir(sh)
    const aligned = wT === dT && dT === sT && wT !== 'flat'
    out.push(section('Top-down timeframes', aligned ? `All ${wW.toLowerCase()}` : 'Mixed', aligned ? wT : 'flat',
      [['Weekly (10-week avg)', wW, wT], ['Daily (20 vs 50-day)', dW, dT], ['Short term (3 days)', sW, sT]],
      ['Start with the big picture and zoom in: the weekly trend decides the direction you trade in, the daily finds the area, and the short timeframe only times the entry.',
        aligned ? 'All three point the same way: the cleanest setups come from this, in the direction of the trend.' : 'The timeframes disagree. When the weekly says one thing and the hourly another, the weekly usually wins; size smaller or wait.'],
      'topDown'))

    // 4. Volume and liquidity
    const v7 = avg(c.vols.slice(-7)), v30 = avg(c.vols.slice(-30)), vr = v30 ? v7 / v30 : 1
    const vSays = [vr >= 1.3 ? `Volume this week is ${((vr - 1) * 100).toFixed(0)}% above its 30-day average: real interest. A move on rising volume is more believable.` : vr <= 0.75 ? `Volume is ${((1 - vr) * 100).toFixed(0)}% below its 30-day average: a quiet market. Moves on thin volume often reverse.` : 'Volume is close to its usual level.',
      turnover < 1 ? `Only ${turnover.toFixed(2)}% of its value trades in a day: thin. Big orders move the price, and getting out can cost more than getting in.` : turnover > 25 ? `${turnover.toFixed(0)}% of its value changes hands in a day: very speculative trading.` : `${turnover.toFixed(1)}% of its value trades in a day: healthy liquidity.`,
      'Liquidation heatmaps (on derivatives sites) show prices where many leveraged traders would be forced out. Price is often pulled toward those clusters before it turns: a reason to keep your stop away from the obvious places.']
    out.push(section('Volume · liquidity', vr >= 1.3 ? 'Rising interest' : vr <= 0.75 ? 'Quiet' : 'Normal', vr >= 1.3 ? 'up' : vr <= 0.75 ? 'flat' : 'flat',
      [['24 h volume', usd(c.vol24)], ['7-day avg vs 30-day', `${vr.toFixed(2)}×`, vr >= 1.3 ? 'up' : vr <= 0.75 ? 'down' : undefined], ['Daily turnover', `${turnover.toFixed(2)}%`]], vSays, 'flowRead'))

    // 5. Sentiment
    const sSays = [c.votesUp ? `${c.votesUp.toFixed(0)}% of CoinGecko visitors voted they feel good about it today. Crowds are often right in the middle of a trend and wrong at the turns.` : 'No community vote today.',
      c.chg.d30 >= 40 ? `Up ${c.chg.d30.toFixed(0)}% in 30 days: it is the story everyone is posting. That is when late buyers pile in.` : c.chg.d30 <= -40 ? `Down ${Math.abs(c.chg.d30).toFixed(0)}% in 30 days: people have given up on it. Capitulation can mark a bottom, or a slow death.` : 'Its month has been calm by crypto standards.']
    if (g?.fng) sSays.push(`The whole market's mood: Fear & Greed ${g.fng.value}, ${g.fng.label}.`)
    out.push(section('Sentiment', c.votesUp >= 75 ? 'Crowd bullish' : c.votesUp && c.votesUp <= 40 ? 'Crowd bearish' : 'Neutral', c.votesUp >= 75 ? 'warn' : c.votesUp && c.votesUp <= 40 ? 'down' : 'flat',
      [['Votes up', c.votesUp ? `${c.votesUp.toFixed(0)}%` : '—'], ['7 days', pct(c.chg.d7), c.chg.d7 >= 0 ? 'up' : 'down'], ['1 year', c.chg.y1 ? pct(c.chg.y1, 0) : '—', c.chg.y1 >= 0 ? 'up' : 'down']], sSays, 'cycleRisk'))

    // 6. Contract security
    const sec = el('details', '', 'an-sec')
    const native = c.platforms.length === 0
    const ss = el('summary'); ss.append(el('b', 'Contract security'), el('em', native ? 'Native coin' : `${c.platforms.length} chain${c.platforms.length > 1 ? 's' : ''}`, `an-chip ${native ? 'up' : 'warn'}`)); sec.append(ss)
    if (native) sec.append(el('p', `${c.name} is the native coin of its own chain: there is no token contract to audit. Its risks are the chain's own: how decentralised its validators or miners are, its bridges, and the exchanges you keep it on.`, 'an-says'))
    else {
      sec.append(el('p', 'It is a token living on other chains. Always check the contract address against the official site, never a link from a post. A copy with the same name is the oldest trick there is.', 'an-says'))
      for (const pl of c.platforms) {
        const row = el('div', '', 'an-plat'); row.append(el('b', pl.chain), el('code', `${pl.addr.slice(0, 6)}…${pl.addr.slice(-4)}`))
        const net = pl.chain === 'solana' ? 'sol' : pl.chain === 'base' ? 'base' : ''
        if (net) { const b = el('button', 'Run the safety check ›', 'an-learn'); b.type = 'button'; b.onclick = () => { void import('./solDesk.ts').then((m) => m.openToken(pl.addr, finish ?? (() => undefined), net as 'sol' | 'base')) }; row.append(b) }
        sec.append(row)
      }
    }
    sec.append(learn('scams'))
    out.push(sec)

    // 7. Macro
    if (g) { const m = macroRows(g); out.push(section('Macro · the whole market', m.verdict, m.tone, m.rows, m.says, 'marketCaps')) }

    // 8. Risk management: a practice plan sized on earned cash
    // On the player's earned cash, or a $1,000 example until they have earned some.
    const mine = balanceSplit().earned, earned = mine >= 50 ? mine : 1000
    const stopPct = Math.min(0.35, Math.max(move * 2 / 100, (p - lo30) / p + 0.01))
    const risk = earned * 0.01, size = stopPct > 0 ? risk / stopPct : 0, stop = p * (1 - stopPct), rr = p - stop > 0 ? (hi30 - p) / (p - stop) : 0
    out.push(section('Risk management', rr >= 2 ? `Reward ${rr.toFixed(1)}× risk` : 'Poor reward for the risk', rr >= 2 ? 'up' : 'warn',
      [['Risk per trade (1%)', money(risk)], ['Stop near', usd(stop)], ['Position size', money(Math.min(size, earned))], ['Target (30-day high)', usd(hi30)], ['Reward ÷ risk', rr ? `${rr.toFixed(1)}×` : '—', rr >= 2 ? 'up' : 'warn']],
      [`A plan for a practice trade, on ${mine >= 50 ? `your earned cash (${money(earned)})` : 'an example $1,000 (earn in-game cash to size your own)'}: risk 1% if the stop is hit. The stop sits below support or two average days' moves away, whichever is further; the size is the risk divided by the distance to the stop.`,
        rr >= 2 ? 'The 30-day high is at least twice as far as the stop: a trade worth considering only if the trend agrees.' : 'The nearest target is not far enough above for the risk you take. Good traders skip most trades.',
        'Decide the exit before the entry. Never move a stop further away, never add to a loser, and never trade money you need.'],
      'cycleRisk'))

    // 9. Trading psychology
    const psy: string[] = []
    if (c.chg.d7 >= 25) psy.push('FOMO check: it already ran hard this week. Ask whether you would buy it if it had not moved. If the answer is no, the move is the reason, and that is a bad reason.')
    if (c.chg.d7 <= -25) psy.push('Falling knife: after a crash the urge is to "buy the dip" or to win the loss back fast. Revenge trading turns one bad trade into many.')
    if (r >= 70) psy.push('Euphoria makes risk feel small. That is exactly when it is biggest.')
    psy.push('Write the plan before you click: entry, stop, target and size. Then let the plan, not the feeling, decide.')
    psy.push('Keep a journal of every trade and why. Your own past mistakes are the best lessons you will ever get.')
    psy.push('Screenshots of huge wins prove nothing: people hide losses, run several accounts and post only the winner. Judge a trader by a long public record, not one PnL card.')
    out.push(section('Trading psychology', c.chg.d7 >= 25 ? 'FOMO risk' : c.chg.d7 <= -25 ? 'Panic risk' : 'Stay steady', c.chg.d7 >= 25 || c.chg.d7 <= -25 ? 'warn' : 'flat', [], psy, 'cycleRisk'))

    const pulse = el('button', 'See the Market pulse ›', 'gm-key gm-ghost an-pulse'); pulse.type = 'button'; pulse.onclick = () => openMarketPulse(() => openAnalysis(cgId, back, finish))
    out.push(pulse, foot())
    body.replaceChildren(...out)
  })
}

/** The Market pulse: the whole market, a live bull and bear checklist, and the lessons behind it. */
export function openMarketPulse(back?: () => void): void {
  const { body } = shell('Market pulse', 'The whole crypto market', back)
  void Promise.all([loadGlobal(), loadCoin('bitcoin')]).then(([g, btc]) => {
    if (!body.isConnected) return
    if (!g) { body.replaceChildren(el('p', 'Market data is busy right now. Try again in a minute.', 'gm-sub')); return }
    const out: HTMLElement[] = []
    const m = macroRows(g)
    out.push(section('Today', m.verdict, m.tone, m.rows, m.says, 'marketCaps', true))
    const ex = section('What the numbers mean', 'Read me', 'flat', [], [
      'TOTAL is the value of every coin together. It is the cleanest picture of the whole market: up means money is coming in, down means it is leaving.',
      'TOTAL2 is TOTAL without Bitcoin: all the altcoins. TOTAL3 also leaves out Ether: the smaller coins. When TOTAL3 outruns Bitcoin, people are taking more risk.',
      'Bitcoin dominance (BTC.D) is Bitcoin\'s share of TOTAL. Money usually rotates: first into Bitcoin, then Ether, then large coins, then small ones. Falling dominance while the market rises is the classic "altseason" sign.',
      'Stablecoin dominance is the share held in dollar tokens. Rising: people are hiding in cash. Falling: cash is going back into coins.',
      'Volume is how much trades. A move on high volume is believed; a move on thin volume is easy to reverse. Liquidity is how much you can trade without moving the price.',
      'A liquidation heatmap shows where leveraged traders would be forced out. Big clusters act like magnets: price often sweeps them before it turns.',
    ], 'flowRead')
    out.push(ex)
    // A live checklist: what we can read today is ticked automatically; the rest you check yourself.
    const c = btc?.closes ?? [], p = btc?.price ?? 0, s50 = sma(c, 50), s200 = sma(c, 200)
    const auto: Array<[string, boolean | null]> = [
      ['Bitcoin is above its 200-day average', s200 && p ? p > s200 : null],
      ['Bitcoin\'s 50-day average is above its 200-day (a golden cross)', s50 && s200 ? s50 > s200 : null],
      ['The market is not in extreme greed (Fear & Greed under 75)', g.fng ? g.fng.value < 75 : null],
      ['Most money is in coins, not stablecoins (under 8%)', g.stableD < 8],
      ['The whole market rose today', g.chg24 > 0],
    ]
    const box = el('details', '', 'an-sec'); box.open = true
    const yes = auto.filter(([, v]) => v === true).length
    const bs = el('summary'); bs.append(el('b', 'Bull or bear checklist'), el('em', yes >= 4 ? 'Leaning bull' : yes <= 1 ? 'Leaning bear' : 'Mixed', `an-chip ${yes >= 4 ? 'up' : yes <= 1 ? 'down' : 'flat'}`)); box.append(bs)
    const ul = el('ul', '', 'an-check')
    for (const [t, v] of auto) { const li = el('li', '', v === true ? 'ok' : v === false ? 'no' : 'na'); li.append(el('span', v === true ? '✓' : v === false ? '✕' : '?'), el('p', t)); ul.append(li) }
    for (const t of ['Interest rates are falling, or expected to', 'Money is flowing into the Bitcoin and Ether funds (ETF flows)', 'Funding rates are calm, not everyone is borrowing to go long', 'New all-time highs on Bitcoin, then on large coins', 'Newcomers are asking you about crypto (a late-cycle sign)']) { const li = el('li', '', 'you'); li.append(el('span', '○'), el('p', `${t} (check it yourself)`)); ul.append(li) }
    box.append(ul, el('p', 'Bull markets climb a wall of worry; bear markets slide on hope. No checklist calls the top or the bottom: it tells you which side has the wind, so you size accordingly.', 'an-says'), learn('cycleRisk'))
    out.push(box, foot())
    body.replaceChildren(...out)
  })
}
