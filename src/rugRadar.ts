import {marketCredit} from './marketProviderUI.ts'
import { createZahraGuide } from './zahraGuide.ts'
// The Rug Radar: the reason to come back tomorrow. Every day, three brand-new Base tokens (CoinGecko on-chain
// data, minted in the last hours). The player reads each one's safety check and calls it: "Rug coming", "Will drop"
// or "Holds up". The results unlock only the next day: what actually happened to each price and pool, whether the
// call was right, and a Radar streak. No money and no stakes: it trains the eye for red flags on real tokens.
// Kept on this device (localStorage), outside the save.

type Call = 'rug' | 'drop' | 'hold'
type Pick = { mint: string; sym: string; name: string; image: string; price: number; liq: number; created: string; call?: Call }
type Day = { date: string; picks: Pick[]; revealed?: Array<{ mint: string; result: Call | 'unknown'; chg: number; liqChg: number; gone: boolean }> }
type Stats = { days: number; right: number; total: number; streak: number; last: string }
type Pool = { mint: string; sym: string; token: string; image: string; price: number; liq: number; vol24: number; created: string }

const KEY = 'gd.radar.base', STATS = 'gd.radar.stats' // moved to Base tokens; old Solana picks are left under gd.radar
const today = () => new Date().toISOString().slice(0, 10)
const read = <T>(k: string): T | null => { try { return JSON.parse(localStorage.getItem(k) ?? 'null') as T | null } catch { return null } }
const write = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* private mode */ } }
const stats = (): Stats => read<Stats>(STATS) ?? { days: 0, right: 0, total: 0, streak: 0, last: '' }
const el = <K extends keyof HTMLElementTagNameMap>(tag: K, text = '', cls = ''): HTMLElementTagNameMap[K] => { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n }
const usd = (v: number) => (v >= 1e6 ? `$${(v / 1e6).toFixed(1)}M` : v >= 1000 ? `$${Math.round(v / 1000)}k` : v > 0 ? `$${Math.round(v)}` : '$0')
const age = (iso: string) => { const h = (Date.now() - Date.parse(iso)) / 3_600_000; return !Number.isFinite(h) ? '' : h < 1 ? `${Math.max(1, Math.round(h * 60))} min old` : h < 48 ? `${Math.round(h)} h old` : `${Math.round(h / 24)} days old` }
const LABEL: Record<Call, string> = { rug: '🚨 Rug coming', drop: '📉 Will drop', hold: '🟢 Holds up' }
const safePic = (u: string) => (/^https:\/\/(coin-images\.coingecko\.com|assets\.coingecko\.com|assets\.geckoterminal\.com)\//.test(u) ? u : '')

async function api<T>(q: string): Promise<T | null> { try { const r = await fetch(`/api/track?${q}`, { signal: AbortSignal.timeout(12000) }); return r.ok ? await r.json() as T : null } catch { return null } }

/** What the player should see first: results waiting from an earlier day, today's tokens to call, or done for today. */
export function radarState(): 'results' | 'call' | 'done' {
  const d = read<Day>(KEY)
  if (d && d.date < today() && d.picks.some((p) => p.call) && !d.revealed) return 'results'
  if (d && d.date === today() && d.picks.length && d.picks.every((p) => p.call)) return 'done'
  return 'call'
}
/** Hours and minutes until tomorrow's results unlock (00:00 UTC). */
export const untilReveal = () => { const n = new Date(), t = Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate() + 1); const m = Math.max(0, Math.round((t - n.getTime()) / 60000)); return `${Math.floor(m / 60)} h ${m % 60} min` }

function shell(): { body: HTMLElement } {
  document.getElementById('gd-modal')?.remove()
  const shade = el('div', '', 'gm-shade'); shade.id = 'gd-modal'
  shade.setAttribute('role', 'dialog'); shade.setAttribute('aria-modal', 'true'); shade.setAttribute('aria-label', 'Rug Radar')
  const card = el('div', '', 'gm-card an-card rr-card')
  const close = () => shade.remove()
  shade.onclick = (e) => { if (e.target === shade) close() }
  const head = el('div', '', 'gm-head'), words = el('div'); words.append(el('p', 'New every day · results tomorrow', 'gm-kick'), el('h3', '📡 Rug Radar', 'gm-title'))
  const x = el('button', 'Close', 'gm-key gm-ghost'); x.type = 'button'; x.onclick = close
  head.append(words, x)
  const body = el('div', '', 'an-body')
  const guide = createZahraGuide('radar', body, __STUDIO_TITLE__).el
  if (__STUDIO_TITLE__) head.insertBefore(guide, x)
  card.append(head, ...(__STUDIO_TITLE__ ? [] : [guide]), body); shade.append(card); document.body.append(shade)
  return { body }
}

/** Open the Radar: yesterday's results first when they are waiting, then today's three tokens. */
export function openRugRadar(finish: (m: string) => void = () => undefined): void {
  const { body } = shell()
  const st = radarState()
  if (st === 'results') void showResults(body, finish)
  else void showToday(body, finish)
}

async function showResults(body: HTMLElement, finish: (m: string) => void): Promise<void> {
  const d = read<Day>(KEY)!
  body.replaceChildren(el('p', 'Checking what happened to your tokens…', 'gm-sub'))
  // A brand-new token's check can come back empty while the market data catches up or is busy: try again a
  // couple of times, and never count an unreadable token as a rug.
  type Tok = { sym?: string; price?: number; liq?: number }
  const look = async (mint: string): Promise<Tok | null> => {
    for (let i = 0; i < 3; i++) {
      const t = await api<Tok>(`op=cg-base-token&mint=${mint}`)
      if (t && (t.sym || Number(t.price) > 0)) return t
      if (i < 2) await new Promise((r) => window.setTimeout(r, 2500))
    }
    return null
  }
  const out: NonNullable<Day['revealed']> = []
  for (const p of d.picks.filter((x) => x.call)) {
    const t = await look(p.mint)
    if (!t) { out.push({ mint: p.mint, result: 'unknown', chg: 0, liqChg: 0, gone: false }); continue }
    const gone = !(Number(t.price) > 0)
    const chg = gone ? -100 : ((Number(t.price) / p.price) - 1) * 100
    const liqChg = gone ? -100 : p.liq > 0 ? ((Number(t.liq ?? 0) / p.liq) - 1) * 100 : 0
    const result: Call = gone || chg <= -80 || liqChg <= -80 ? 'rug' : chg <= -30 ? 'drop' : 'hold'
    out.push({ mint: p.mint, result, chg, liqChg, gone })
  }
  const known = out.filter((r) => r.result !== 'unknown')
  if (!known.length) {
    const again = el('button', 'Try again', 'gm-key gm-go'); again.type = 'button'; again.onclick = () => void showResults(body, finish)
    body.replaceChildren(el('p', 'The market data is busy, so your results can\'t be read yet. Nothing is lost: try again in a minute.', 'an-says'), again)
    return
  }
  d.revealed = out; write(KEY, d)
  const right = known.filter((r) => d.picks.find((p) => p.mint === r.mint)?.call === r.result).length
  const s = stats()
  const yesterday = new Date(Date.now() - 86_400_000).toISOString().slice(0, 10)
  s.days++; s.right += right; s.total += known.length; s.streak = s.last === yesterday || s.last === d.date ? s.streak + 1 : 1; s.last = today()
  write(STATS, s)
  const nodes: HTMLElement[] = [el('h4', `You called ${right} of ${known.length} right`, 'od-title')]
  for (const r of out) {
    const p = d.picks.find((x) => x.mint === r.mint)!
    const ok = p.call === r.result, unread = r.result === 'unknown'
    const row = el('div', '', `rr-row ${unread ? '' : ok ? 'good' : 'bad'}`)
    const top = el('div', '', 'rr-top'); const pic = safePic(p.image)
    if (pic) { const i = el('img', '', 'rr-pic'); i.src = pic; i.alt = ''; i.referrerPolicy = 'no-referrer'; top.append(i) } else top.append(el('span', p.sym[0] ?? '?', 'rr-pic rr-letter'))
    top.append(el('b', p.sym), el('em', unread ? 'not counted' : ok ? '✓ right' : '✕ missed', `an-chip ${unread ? '' : ok ? 'up' : 'down'}`))
    const says = r.result === 'unknown'
      ? `You said ${LABEL[p.call!]}. Its market data couldn't be read today, so this one isn't counted.`
      : `You said ${LABEL[p.call!]}. It ${r.gone ? 'has no price left: the pool is gone' : `went ${r.chg >= 0 ? '+' : ''}${r.chg.toFixed(0)}%, pool ${r.liqChg >= 0 ? '+' : ''}${r.liqChg.toFixed(0)}%`}: ${LABEL[r.result]}.`
    row.append(top, el('p', says, 'an-says'))
    nodes.push(row)
  }
  nodes.push(statsBox(), el('p', 'Most brand-new tokens fall or vanish within days. The red flags in the check (mint authority, thin pool, young age, a few big holders) are how you spot them early.', 'an-says'))
  const next = el('button', 'Today\'s three tokens ›', 'gm-key gm-go'); next.type = 'button'; next.onclick = () => void showToday(body, finish)
  nodes.push(next)
  body.replaceChildren(...nodes)
  finish(`Rug Radar: ${right} of ${known.length} right.`)
}

function statsBox(): HTMLElement {
  const s = stats()
  const g = el('div', '', 'an-grid rr-stats')
  for (const [k, v] of [['Radar streak', `${s.streak} day${s.streak === 1 ? '' : 's'}`], ['Calls right', s.total ? `${Math.round((s.right / s.total) * 100)}%` : '—'], ['Days played', String(s.days)]] as const) { const c = el('div'); c.append(el('small', k), el('b', v)); g.append(c) }
  return g
}

async function showToday(body: HTMLElement, finish: (m: string) => void): Promise<void> {
  let d = read<Day>(KEY)
  if (!d || d.date !== today() || !d.picks.length) {
    body.replaceChildren(el('p', 'Finding today\'s brand-new tokens…', 'gm-sub'))
    const j = await api<{ pools?: Pool[] }>('op=cg-base-pools&kind=new')
    const all = (j?.pools ?? []).filter((p) => p.mint && p.price > 0 && p.liq > 0)
    // Prefer tokens that already have a name and are at least 15 minutes old: their checks have something to read.
    const named = all.filter((p) => p.sym), aged = named.filter((p) => Date.now() - Date.parse(p.created) > 15 * 60_000)
    const pools = aged.length >= 3 ? aged : named.length >= 3 ? named : all
    if (pools.length < 3) { body.replaceChildren(el('p', 'The Base desk is busy right now. Try again in a minute.', 'gm-sub')); return }
    // Three different tokens, spread across the list so they are not all the same kind.
    const step = Math.max(1, Math.floor(pools.length / 3))
    const picks = [pools[0]!, pools[Math.min(pools.length - 1, step)]!, pools[Math.min(pools.length - 1, step * 2)]!]
    d = { date: today(), picks: picks.map((p) => ({ mint: p.mint, sym: p.sym, name: p.token, image: p.image, price: p.price, liq: p.liq, created: p.created })) }
    write(KEY, d)
  }
  const day = d
  const paint = () => {
    const done = day.picks.every((p) => p.call)
    const nodes: HTMLElement[] = [el('p', done ? 'Locked in. Your results unlock tomorrow.' : 'Three tokens minted in the last hours. Read each one\'s check, then make your call. Tomorrow you see what really happened.', 'an-says')]
    for (const p of day.picks) {
      const row = el('div', '', 'rr-row')
      const top = el('div', '', 'rr-top'); const pic = safePic(p.image)
      if (pic) { const i = el('img', '', 'rr-pic'); i.src = pic; i.alt = ''; i.referrerPolicy = 'no-referrer'; top.append(i) } else top.append(el('span', p.sym[0] ?? '?', 'rr-pic rr-letter'))
      const words = el('div', '', 'rr-words'); words.append(el('b', p.sym), el('small', `${age(p.created)} · pool ${usd(p.liq)}`))
      const read = el('button', 'Read the check', 'an-learn rr-read'); read.type = 'button'; read.onclick = () => void import('./solDesk.ts').then((m) => { m.openToken(p.mint, finish, 'base'); watchBack() })
      top.append(words, read); row.append(top)
      const calls = el('div', '', 'rr-calls')
      for (const c of ['rug', 'drop', 'hold'] as const) { const b = el('button', LABEL[c], `od-pick rr-call${p.call === c ? ' on' : ''}`); b.type = 'button'; b.disabled = done && p.call !== c; b.onclick = () => { if (done) return; p.call = c; write(KEY, day); window.dispatchEvent(new CustomEvent('gd:did', { detail: 'radar_call' })); paint() }; calls.append(b) }
      row.append(calls); nodes.push(row)
    }
    if (done) nodes.push(el('p', `⏳ Results in ${untilReveal()} (after midnight UTC). Come back tomorrow to see if you were right.`, 'rr-wait'))
    nodes.push(statsBox(), el('p', 'Practice only: no money, no stakes. '+marketCredit+' · read from Base mainnet; market checks may be unavailable.', 'an-foot'))
    body.replaceChildren(...nodes)
  }
  // After reading a token's check (its own window), come back to the Radar.
  const watchBack = () => { const t = window.setInterval(() => { if (!document.getElementById('gd-modal')) { window.clearInterval(t); openRugRadar(finish) } }, 500) }
  paint()
}
