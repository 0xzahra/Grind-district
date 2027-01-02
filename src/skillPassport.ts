import {marketCredit,marketCreditUrl} from './marketProviderUI.ts'
import { isCoursePassLabel } from './courseTitleHistory.ts'
// Skill Passport (Career > Passport): every course the player has passed, shown as a gold stamp grouped by World,
// each with its lesson one tap away. Read only from this device's save (skills and the activity log), so the
// save format is unchanged. No wallet, no chain, nothing to sign: the old NEAR testnet passport is gone.
// The Solana page carries the live SOL price from CoinGecko (the existing /api/track?op=cg-coin route, key kept on
// the server) and the player's practice tokens from the Solana desk, which already reads Solana mainnet.
import { getSave } from './state.ts'
import { SKILL_META, SKILL_ORDER, type SkillId } from './logic.ts'
import { WORLDS, PATH_LESSONS, lockReason } from './worlds.ts'

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, text = '', cls = '') => { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n }
const btn = (text: string, on: () => void, cls = 'cr-btn') => { const b = el('button', text, cls); b.type = 'button'; b.onclick = on; return b }

/** When a course was passed, from the save's activity log ("Passed <title>"), or null for older saves. */
export function passedAt(id: SkillId, activities = getSave().activities): number | null {
  const hit = activities.find((a) => isCoursePassLabel(id, SKILL_META[id].title, a.label))
  return hit && Number.isFinite(hit.at) ? hit.at : null
}

/** The stamps, grouped by World in Campus order; courses outside the Worlds go last. Pure, for the check. */
export function passportGroups(passed: (id: SkillId) => boolean): Array<{ title: string; ids: SkillId[] }> {
  const seen = new Set<SkillId>()
  const out: Array<{ title: string; ids: SkillId[] }> = []
  for (const w of WORLDS) {
    const ids = [...w.missions, ...(w.boss ? [w.boss] : []), ...(w.extra?.missions ?? [])].filter((id) => !seen.has(id) && passed(id))
    ids.forEach((id) => seen.add(id))
    if (ids.length) out.push({ title: w.title, ids })
  }
  const rest = SKILL_ORDER.filter((id) => !seen.has(id) && passed(id))
  if (rest.length) out.push({ title: 'Other courses', ids: rest })
  return out
}

const day = (at: number) => new Date(at).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
const usd = (v: number) => `$${v >= 100 ? v.toLocaleString('en-US', { maximumFractionDigits: 2 }) : v.toFixed(v >= 1 ? 2 : 4)}`

function stamp(id: SkillId): HTMLElement {
  const card = el('div', '', 'sp-stamp')
  const at = passedAt(id)
  const words = el('div', '', 'sp-stamp-words')
  words.append(el('strong', SKILL_META[id].title), el('small', at ? `✓ ${day(at)}` : '✓'))
  card.append(el('span', '✦', 'sp-seal'), words, btn('Review lesson', () => window.dispatchEvent(new CustomEvent('gd:course', { detail: id })), 'cr-chip'))
  return card
}

function solanaPage(go: (to: string) => void): HTMLElement {
  const box = el('div', '', 'sp-sol')
  box.append(el('h3', 'Solana'))
  const priceRow = el('p', 'Live SOL price', 'sp-sol-price')
  const priceVal = el('b', '…')
  priceRow.append(' ', priceVal)
  const credit = el('p', '', 'ac-credit'); const a = el('a', marketCredit); a.href = marketCreditUrl; a.target = '_blank'; a.rel = 'noopener'; credit.append(a)
  box.append(priceRow, credit)
  void fetch('/api/track?op=cg-coin&id=solana', { signal: AbortSignal.timeout(8000) })
    .then((r) => (r.ok ? r.json() as Promise<{ usd?: number; chg?: number }> : null))
    .then((j) => {
      if (!j || !(Number(j.usd) > 0)) { priceVal.textContent = ''; priceRow.textContent = 'Price is busy, try again in a moment.'; return }
      const chg = typeof j.chg==='number'?j.chg:null
      priceVal.textContent = `${usd(Number(j.usd))} · ${chg===null?'24h change unavailable':(chg >= 0 ? '+' : '')+chg.toFixed(1)+'% 24h'}`
      priceVal.className = chg===null?'':chg >= 0 ? 'sp-up' : 'sp-down'
    })
    .catch(() => { priceVal.textContent = ''; priceRow.textContent = 'Price is busy, try again in a moment.' })

  const s = getSave()
  const checked = !!s.skills.solCheck?.passed
  const row = el('div', '', 'sp-stamp' + (checked ? '' : ' sp-open'))
  const words = el('div', '', 'sp-stamp-words')
  words.append(el('strong', SKILL_META.solCheck.title), el('small', checked ? 'Stamped' : 'Not stamped yet'))
  row.append(el('span', checked ? '✦' : '○', 'sp-seal'), words)
  if (!checked && !lockReason('solCheck')) row.append(btn('Learn it', () => window.dispatchEvent(new CustomEvent('gd:course', { detail: 'solCheck' })), 'cr-chip'))
  box.append(row)

  const held = el('p', 'Practice tokens on the Solana desk', 'cc-muted')
  const n = el('b', '…'); held.append(' ', n)
  box.append(held)
  void import('./solDesk.ts').then((m) => { n.textContent = String(Object.values(m.holdings('sol')).filter((h) => h.qty > 0).length) }).catch(() => { n.textContent = '0' })
  box.append(btn('Open the Rug Radar', () => go('radar'), 'cr-btn wide'))
  return box
}

/** Career > Passport. */
export function renderPassport(body: HTMLElement, go: (to: string) => void): void {
  const s = getSave()
  const passed = (id: SkillId) => !!s.skills[id]?.passed
  const head = el('div', '', 'sp-head')
  const who = el('div', '', 'sp-who')
  who.append(el('small', 'Skill Passport'), el('strong', s.name || 'Player'))
  if (s.username) who.append(el('span', `@${s.username}`, 'sp-handle'))
  const got = PATH_LESSONS.filter(passed).length
  const count = el('div', '', 'sp-count'); count.append(el('b', String(got)), el('small', `/${PATH_LESSONS.length}`))
  head.append(who, count)
  body.append(head, el('p', 'Every course you pass is stamped here, read from your save on this device. No wallet, no chain, nothing to sign.', 'cc-muted'))
  const timeSlot = el('div')
  body.append(timeSlot)
  void import('./screenTimeView.ts').then(({ screenTimeBox }) => {
    if (timeSlot.isConnected) timeSlot.replaceChildren(screenTimeBox())
  }).catch(() => {
    if (timeSlot.isConnected) timeSlot.textContent = 'Screen time unavailable. Reopen Passport to try again.'
  })
  const groups = passportGroups(passed)
  if (!groups.length) body.append(el('p', 'No stamps yet. Pass a course on Campus to earn your first.', 'cc-muted'), btn('Walk to Campus to study in person', () => go('place:Campus')))
  for (const g of groups) {
    body.append(el('h3', g.title, 'sp-world'))
    const grid = el('div', '', 'sp-grid')
    for (const id of g.ids) grid.append(stamp(id))
    body.append(grid)
  }
  // Solana page hidden: Base only. solanaPage stays in the code for later.
  void solanaPage
}
