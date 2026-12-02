// Grind Pass · Season 1: a premium track that runs beside the free season track, in the spirit of the Call of
// Duty battle pass. Same 20 steps (weekly challenges move both); holders get an extra reward on every step:
// exclusive looks and jewellery that the boutique never sells, two plate frames, a Season 1 Founder badge and
// in-game cash back that adds up to more than the pass costs. Bought once with the in-game balance (earned or
// topped up). Nothing random, nothing timed out from under you: a reward you reached is always yours. Stored
// per save slot beside the save, so the save format is unchanged.
import { slotKey, getSave, spendInGame, earnCash, addReputation } from './state.ts'
import { getCareer, onCareer, advanceSeason, equipFrame, equippedFrame, post, setSeasonExtra } from './career.ts'
import { SEASON } from './careerData.ts'
import { PIECES, own, owns } from './wardrobe.ts'

export const PASS_USD = 750
export const SKIP_USD = 90
export const SEASON_NAME = 'Season 1 · Founders'
const SEASON_END = new Date('2027-01-31T23:59:59')

type Reward =
  | { kind: 'cash'; usd: number }
  | { kind: 'piece' }
  | { kind: 'frame'; id: string; label: string }
  | { kind: 'rep'; rep: number }
const TIERS: Record<number, Reward> = {
  1: { kind: 'cash', usd: 60 }, 4: { kind: 'cash', usd: 100 }, 6: { kind: 'cash', usd: 120 }, 9: { kind: 'cash', usd: 140 },
  12: { kind: 'cash', usd: 160 }, 15: { kind: 'cash', usd: 180 }, 18: { kind: 'cash', usd: 240 },
  5: { kind: 'frame', id: 'frame-pass', label: 'Emerald pass frame' },
  17: { kind: 'rep', rep: 50 },
  20: { kind: 'frame', id: 'frame-founder', label: 'Founder gold frame + Season 1 Founder badge' },
}
for (const p of PIECES) if (p.pass && !TIERS[p.pass]) TIERS[p.pass] = { kind: 'piece' }
export const PASS_TOP = SEASON[SEASON.length - 1]?.at ?? 20
export const CASH_BACK = Object.values(TIERS).reduce((a, r) => a + (r.kind === 'cash' ? r.usd : 0), 0)

/** Free-track steps with no item give this much reputation, so no step on either track is ever empty. */
export const FREE_REP = 5
type Store = { owned: boolean; at: number; granted: number; free?: number }
const key = () => `${slotKey()}.pass`
const read = (): Store => { try { return { owned: false, at: 0, granted: 0, ...(JSON.parse(localStorage.getItem(key()) ?? '{}') as Partial<Store>) } } catch { return { owned: false, at: 0, granted: 0 } } }
/** Free XP for the steps reached since last time (first run starts from where you are; nothing back-paid twice). */
function freeCatchUp(): void {
  const s = read(), pts = Math.min(PASS_TOP, getCareer().seasonPts)
  if (s.free == null) { s.free = pts; write(s); return }
  while (s.free < pts) {
    s.free += 1; write(s)
    if (!SEASON.some((r) => r.at === s.free)) addReputation(FREE_REP, `Season step ${s.free}`, 'Free track reward.')
  }
}
const write = (s: Store) => { try { localStorage.setItem(key(), JSON.stringify(s)) } catch { /* private mode */ } }

export const passOwned = () => read().owned
export const passFounder = () => { const s = read(); return s.owned && s.granted >= PASS_TOP }
export const daysLeft = () => Math.max(0, Math.ceil((SEASON_END.getTime() - Date.now()) / 864e5))

/** What one premium step gives, as words (the piece that fits your figure first). */
export function tierLabel(n: number, lady = getSave().body === 'zuri'): string {
  const r = TIERS[n]
  if (!r) return ''
  if (r.kind === 'cash') return `$${r.usd} cash back`
  if (r.kind === 'rep') return `+${r.rep} reputation`
  if (r.kind === 'frame') return r.label
  const ps = PIECES.filter((p) => p.pass === n)
  const mine = ps.find((p) => !p.for || p.for === (lady ? 'lady' : 'gent')) ?? ps[0]
  return mine ? mine.label : ''
}

let toast: (m: string) => void = () => {}
let seen = -1
function grant(n: number): void {
  const r = TIERS[n]
  if (!r) return
  if (r.kind === 'cash') earnCash(r.usd, `Grind Pass tier ${n}`, 'Cash back on the Grind Pass premium track.')
  else if (r.kind === 'rep') addReputation(r.rep, `Grind Pass tier ${n}`, 'Reputation on the Grind Pass premium track.')
  else if (r.kind === 'frame') { if (!equippedFrame() || n === PASS_TOP) equipFrame(r.id) }
  else for (const p of PIECES) if (p.pass === n && !owns(p.id)) own(p.id)
}
/** Give every premium step reached so far that has not been given yet. */
function catchUp(): number {
  const s = read()
  if (!s.owned) return 0
  const pts = Math.min(PASS_TOP, getCareer().seasonPts)
  let n = 0
  while (s.granted < pts) { s.granted += 1; write(s); grant(s.granted); n++ }
  if (n && s.granted >= PASS_TOP) post('Season 1 Founder: every Grind Pass reward unlocked.')
  return n
}

export function startPass(say: (m: string) => void): void {
  toast = say
  seen = getCareer().seasonPts
  catchUp()
  freeCatchUp()
  setSeasonExtra(renderPass)
  onCareer(() => {
    const pts = getCareer().seasonPts
    if (pts === seen) return
    const was = seen
    seen = pts
    if (pts < was) return
    freeCatchUp()
    if (passOwned()) {
      const n = catchUp()
      if (n) toast(`Grind Pass tier ${pts}: ${tierLabel(pts)}.`)
    } else if (pts <= PASS_TOP && TIERS[pts]) {
      // What the step would have given on the premium track (a nudge, once per step).
      window.setTimeout(() => toast(`Tier ${pts} reached. Grind Pass holders also got: ${tierLabel(pts)}.`), 4600)
    }
  })
}

export function buyPass(): { ok: boolean; message: string } {
  if (passOwned()) return { ok: true, message: 'You already hold the Grind Pass.' }
  const short = PASS_USD - getSave().ledger
  if (short > 0) return { ok: false, message: `You need $${short.toFixed(2)} more. Weekly challenges pay $50 each, or add funds from your balance card.` }
  const r = spendInGame(PASS_USD, 'Grind Pass · Season 1', `Premium track: ${PASS_TOP} rewards, $${CASH_BACK.toLocaleString('en-US')} cash back.`)
  if (!r.ok) return r
  const s = read(); s.owned = true; s.at = Date.now(); write(s)
  const n = catchUp()
  post('Got the Grind Pass for Season 1.')
  return { ok: true, message: n ? `Grind Pass unlocked. ${n} reward${n > 1 ? 's' : ''} you had already reached are yours.` : 'Grind Pass unlocked. Every challenge now pays on both tracks.' }
}
export function skipTier(): { ok: boolean; message: string } {
  if (getCareer().seasonPts >= PASS_TOP) return { ok: false, message: 'You are at the top of the season.' }
  const r = spendInGame(SKIP_USD, 'Grind Pass tier skip', 'One season step.')
  if (!r.ok) return r
  advanceSeason()
  const n = getCareer().seasonPts
  return { ok: true, message: passOwned() && TIERS[n] ? `Tier ${n}: ${tierLabel(n)} is yours.` : `Tier ${n} reached.` }
}

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, text = '', cls = '') => { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n }
const btn = (text: string, fn: () => void, cls: string) => { const b = el('button', text, cls); b.type = 'button'; b.onclick = fn; return b }

// Premium icons beside each reward, picked from what the reward is: a frame, clothes, a plant, a lamp, a rug,
// reputation, cash back, jewellery or a watch. Gold for the Grind Pass track, soft cream for the free track.
const ICON: Array<[RegExp, string]> = [
  [/cash back/i, '<circle cx="12" cy="12" r="8.5"/><path d="M12 6.5v11M14.8 9.2c-.6-.8-1.6-1.2-2.8-1.2-1.6 0-2.8.8-2.8 2s1.2 1.7 2.8 2 2.8.8 2.8 2-1.2 2-2.8 2c-1.3 0-2.4-.5-3-1.4"/>'],
  [/reputation/i, '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3Z"/>'],
  [/frame|badge/i, '<rect x="3.5" y="5" width="17" height="14" rx="2.5"/><rect x="7" y="8.5" width="10" height="7" rx="1.2"/>'],
  [/watch|chronograph/i, '<circle cx="12" cy="12" r="5.5"/><path d="M9 6.8 9.6 3h4.8l.6 3.8M9 17.2l.6 3.8h4.8l.6-3.8M12 9.5V12l1.6 1.2"/>'],
  [/ring/i, '<circle cx="12" cy="15" r="5.8"/><path d="m9.2 6.2 2.8-3 2.8 3-2.8 3.2-2.8-3.2Z"/>'],
  [/stud|pendant|chain|earring|necklace|bracelet|jewel|diamond|emerald|pearl|cuff/i, '<path d="M7 4h10l4 5-9 11L3 9l4-5Z"/><path d="M3 9h18M12 20 8.5 9 12 4l3.5 5L12 20"/>'],
  [/plant|fig|palm|fern/i, '<path d="M12 21v-8M12 13c0-4 3-6.5 7-6.5 0 4-3 6.5-7 6.5ZM12 15.5c0-3-2.5-5.2-6-5.2 0 3 2.5 5.2 6 5.2Z"/><path d="M8 21h8"/>'],
  [/lamp|light/i, '<path d="M8 3.5h8l3 6.5H5l3-6.5ZM12 10v9M8.5 20.5h7"/>'],
  [/rug|carpet/i, '<rect x="4" y="6" width="16" height="12" rx="1.5"/><path d="m8 9 2.5 3L8 15M16 9l-2.5 3L16 15M4 9H2M4 12H2M4 15H2M22 9h-2M22 12h-2M22 15h-2"/>'],
  [/shirt|tee|polo|blazer|jacket|suit/i, '<path d="M8.5 4 4 7l2 3.2 2-1V20h8V9.2l2 1L20 7l-4.5-3c-.8 1.4-2 2-3.5 2s-2.7-.6-3.5-2Z"/>'],
  [/abaya|dress|gown|couture|set|look|kaftan|agbada/i, '<path d="M9.5 3h5l-1 4.2L18 20.5H6L10.5 7.2l-1-4.2Z"/><path d="M10.5 7.2h3"/>'],
]
const GIFT = '<rect x="3.5" y="9" width="17" height="11.5" rx="1.5"/><path d="M12 9v11.5M3.5 13h17M12 9c-2-4-6-4-6-1.5S9 9 12 9Zm0 0c2-4 6-4 6-1.5S15 9 12 9Z"/>'
function rewardIcon(label: string, premium: boolean): HTMLElement {
  const i = el('span', '', `gp-ico${premium ? ' prem' : ''}`)
  i.setAttribute('aria-hidden', 'true')
  i.innerHTML = `<svg viewBox="0 0 24 24">${(ICON.find(([re]) => re.test(label))?.[1]) ?? GIFT}</svg>`
  return i
}
const withIcon = (label: string, cls: string, premium: boolean) => { const sp = el('span', '', cls); sp.append(rewardIcon(label, premium), el('em', label, 'gp-lbl')); return sp }

/** The season ladder: both tracks side by side, the pass offer, tier skips. */
export function renderPass(root: HTMLElement, rerender: () => void): void {
  const owned = passOwned(), pts = getCareer().seasonPts, lady = getSave().body === 'zuri'
  const hero = el('div', '', `gp-hero${owned ? ' owned' : ''}`)
  hero.append(el('small', `${SEASON_NAME} · ${daysLeft()} days left`, 'gp-kicker'), el('strong', owned ? 'Grind Pass · active' : 'Grind Pass'))
  if (owned) hero.append(el('p', `${Math.min(pts, PASS_TOP)} of ${PASS_TOP} steps. Every weekly challenge pays on both tracks.`))
  else {
    const mine = PIECES.filter((p) => p.pass && (!p.for || p.for === (lady ? 'lady' : 'gent')))
    const looks = mine.filter((p) => p.slot === 'look').length, jewels = mine.length - looks
    hero.append(el('p', `${PASS_TOP} premium rewards: ${looks} runway looks and ${jewels} pieces of fine jewellery the boutique never sells, two plate frames, a Founder badge, and $${CASH_BACK.toLocaleString('en-US')} cash back. It pays for itself.`))
    const buy = btn(`Get the Grind Pass · $${PASS_USD}`, () => { const r = buyPass(); toast(r.message); rerender() }, 'gp-buy')
    hero.append(buy, el('small', 'Paid once with your in-game balance. Rewards you have already reached are given at once.', 'gp-fine'))
  }
  const ladder = el('ol', '', 'gp-ladder')
  const head = el('li', '', 'gp-head'); head.append(el('span', ''), el('span', 'Free'), el('span', 'Grind Pass')); ladder.append(head)
  for (let n = 1; n <= PASS_TOP; n++) {
    const reached = pts >= n
    const li = el('li', '', `${reached ? 'reached' : ''}${n === pts + 1 ? ' next' : ''}`)
    const free = SEASON.find((r) => r.at === n)
    const prem = withIcon(tierLabel(n, lady), `gp-prem${owned && reached ? ' got' : owned ? '' : ' locked'}`, true)
    const r = TIERS[n]
    if (owned && reached && r?.kind === 'frame') { const on = equippedFrame() === r.id; prem.append(btn(on ? 'Equipped' : 'Equip', () => { equipFrame(on ? '' : r.id); rerender() }, 'cr-chip')) }
    li.append(el('b', String(n)), withIcon(free ? free.label : `+${FREE_REP} reputation`, `gp-free${reached ? ' got' : ''}`, false), prem)
    ladder.append(li)
  }
  const foot = el('div', '', 'gp-foot')
  if (pts < PASS_TOP) foot.append(btn(`Skip a tier · $${SKIP_USD}`, () => { const r = skipTier(); toast(r.message); rerender() }, 'cc-link'))
  foot.append(el('small', 'Weekly challenges move both tracks one step each. Exclusives appear in the Boutique once they are yours.', 'cc-muted'))
  root.append(hero, ladder, foot)
}
