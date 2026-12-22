import { BOARD_LABELS } from './cafeFlag.ts'
// Needs and mood, in the spirit of The Sims and Lagos Life: energy, hunger, hygiene and social fall slowly while
// you play and come back through what the city already has: the bed, the cooker and fridge, the shower, the
// Grind Ring stand, greeting residents, chatting, events. It never blocks play. When every need is looked after
// your mood turns Inspired and courses, jobs and events give a little extra XP; a low need only nudges, with the
// place that fixes it. Time away barely counts (no punishment for a day off). Kept per save slot beside the
// save, so the save format is unchanged.
import { slotKey, onActivity, addReputation, getSave } from './state.ts'
import { PATH_LESSONS } from './worlds.ts'

export type Need = 'energy' | 'hunger' | 'hygiene' | 'social'
export const NEEDS: ReadonlyArray<{ id: Need; label: string; low: string; fix: string; perMin: number }> = [
  { id: 'energy', label: 'Energy', low: 'Tired', fix: 'Sleep in your bed, or lie down on the lounger at home.', perMin: 0.8 },
  { id: 'hunger', label: 'Hunger', low: 'Hungry', fix: 'Cook or open the fridge at home, or order at McGrind.', perMin: 1.1 },
  { id: 'hygiene', label: 'Hygiene', low: 'Needs a wash', fix: 'Take a shower, freshen up at the basin, or do the laundry.', perMin: 0.55 },
  { id: 'social', label: 'Social', low: 'Lonely', fix: 'Greet residents, chat with players near you, or join an event.', perMin: 0.7 },
]
export type Mood = { id: 'inspired' | 'content' | 'low'; label: string; note: string; lowest: Need }

type Store = { v: Record<Need, number>; at: number; nudged: Partial<Record<Need, number>>; bonusDay: string; bonusCount: number }
const key = () => `${slotKey()}.needs`
const full = (): Record<Need, number> => ({ energy: 90, hunger: 85, hygiene: 90, social: 75 })
let s: Store = { v: full(), at: Date.now(), nudged: {}, bonusDay: '', bonusCount: 0 }
let loadedFor = ''
const listeners = new Set<() => void>()
// The account's needs arrived with its save (extras.ts): read them again.
if (typeof window !== 'undefined') window.addEventListener('gd:extras-applied', () => { loadedFor = ''; for (const f of listeners) f() })
let toast: (m: string) => void = () => {}
const clamp = (n: number) => Math.max(0, Math.min(100, n))

function load(): void {
  const k = key()
  if (loadedFor === k) return
  loadedFor = k
  try {
    const raw = JSON.parse(localStorage.getItem(k) ?? 'null') as Partial<Store> | null
    s = raw?.v ? { v: { ...full(), ...raw.v }, at: raw.at ?? Date.now(), nudged: raw.nudged ?? {}, bonusDay: raw.bonusDay ?? '', bonusCount: raw.bonusCount ?? 0 } : { v: full(), at: Date.now(), nudged: {}, bonusDay: '', bonusCount: 0 }
  } catch { s = { v: full(), at: Date.now(), nudged: {}, bonusDay: '', bonusCount: 0 } }
  // Away time: a tenth of the play rate, at most 30 points, never below 30. Coming back gives you something to
  // do, never a crisis.
  const awayMin = Math.max(0, (Date.now() - s.at) / 60000)
  for (const n of NEEDS) {
    const drop = Math.min(30, awayMin * n.perMin * 0.1)
    if (drop > 0) s.v[n.id] = Math.max(Math.min(s.v[n.id], 30), s.v[n.id] - drop)
  }
  s.at = Date.now()
}
function store(): void {
  s.at = Date.now()
  try { localStorage.setItem(key(), JSON.stringify(s)) } catch { /* private mode: needs live for this visit */ }
  for (const f of listeners) f()
}

export const onNeeds = (f: () => void): (() => void) => { listeners.add(f); return () => listeners.delete(f) }
export function needs(): Record<Need, number> { load(); return { ...s.v } }
export function mood(): Mood {
  load()
  const vals = NEEDS.map((n) => s.v[n.id])
  const lowest = NEEDS.reduce((a, n) => (s.v[n.id] < s.v[a.id] ? n : a), NEEDS[0]!)
  const avg = vals.reduce((a, b) => a + b, 0) / vals.length
  if (s.v[lowest.id] >= 55 && avg >= 72) return { id: 'inspired', label: 'Inspired', note: 'Every need looked after: courses, jobs and events give +3 reputation.', lowest: lowest.id }
  if (s.v[lowest.id] >= 30) return { id: 'content', label: 'Content', note: `Top up ${lowest.label.toLowerCase()} to feel Inspired and earn bonus reputation.`, lowest: lowest.id }
  return { id: 'low', label: lowest.low, note: lowest.fix, lowest: lowest.id }
}

/** Change needs (positive restores). Returns a short summary such as "Hunger +60". */
export function adjust(d: Partial<Record<Need, number>>, say: 'now' | 'later' | 'quiet' = 'now'): string {
  load()
  const before = mood().id
  const parts: string[] = []
  for (const n of NEEDS) {
    const v = d[n.id]
    if (!v) continue
    const was = s.v[n.id]
    s.v[n.id] = clamp(was + v)
    const moved = Math.round(s.v[n.id] - was)
    if (moved > 0) { parts.push(`${n.label} +${moved}`); delete s.nudged[n.id] }
  }
  store()
  const after = mood().id
  const line = after === 'inspired' && before !== 'inspired' ? 'Mood: Inspired. Courses, jobs and events now give +3 reputation.' : parts.join(' · ')
  // 'later': after the action's own message (dinner is ready, you feel fresh) has had its moment.
  if (line && say === 'now') toast(line)
  else if (line && say === 'later') window.setTimeout(() => toast(line), 4400)
  return parts.join(' · ')
}

let acc = 0
/** Advance needs by real play time (seconds). Call only while the city is open and the tab is visible. */
export function tickNeeds(dt: number): void {
  load()
  if (!(dt > 0) || dt > 5) return
  for (const n of NEEDS) s.v[n.id] = clamp(s.v[n.id] - (n.perMin * dt) / 60)
  acc += dt
  if (acc < 12) return
  acc = 0
  // One nudge per low need every 20 minutes, with the place that fixes it.
  const now = Date.now()
  for (const n of NEEDS) {
    if (s.v[n.id] < 25 && now - (s.nudged[n.id] ?? 0) > 20 * 60_000) {
      s.nudged[n.id] = now
      toast(`${n.low}. ${n.fix}`)
      break
    }
  }
  store()
}

// What restores what. Home interactions by their id; city moments by the activity they log.
const USE: Record<string, Partial<Record<Need, number>>> = {
  bed: { energy: 100 },
  lounger: { energy: 25, social: -2 },
  kitchen: { hunger: 60, energy: -4 },
  fridge: { hunger: 25 },
  sink: { hygiene: 6 },
  shower: { hygiene: 75, energy: 6 },
  basin: { hygiene: 25 },
  toilet: { hygiene: 6 },
  laundry: { hygiene: 18 },
  garden: { energy: -5, social: 4 },
  remote: { energy: -10, hunger: -6 },
}
/** A home interaction ran (bed, cooker, shower...). */
export function usedAtHome(id: string): void { const d = USE[id]; if (d) adjust(d, 'later') }
/** You greeted a resident or said something in the street. */
export function socialised(amount = 10): void { adjust({ social: amount }) }

export function startNeeds(say: (m: string) => void): void {
  toast = say
  load()
  onActivity((kind, label) => {
    if (label === 'Inspired bonus') return
    let d: Partial<Record<Need, number>> | null = null
    let counts = false
    if (label.startsWith('Gym ')) d = { energy: -12, hygiene: -22, hunger: -6 }
    else if (label === 'Ordered water') d = { hunger: 20 }
    else if (BOARD_LABELS.includes(label)) d = { hunger: 15, social: 10 }
    else if (label === 'Sat in the church' || label === 'Sat in the masjid') d = { social: 18, energy: 6 }
    else if (label.startsWith('Joined ')) { d = { social: 30, energy: -6 }; counts = true }
    else if (label === 'Sat through the campus talk') { d = { social: 15 }; counts = true }
    else if (kind === 'skill' && label.startsWith('Passed ')) { d = { energy: -8 }; counts = true }
    else if (kind === 'gig' && label.startsWith('Job duty')) { d = { energy: -10, hunger: -5 }; counts = true }
    if (d) adjust(d, 'quiet')
    // Inspired: a little extra XP for the things that matter, up to ten times a day.
    if (counts && mood().id === 'inspired') {
      const today = new Date().toISOString().slice(0, 10)
      if (s.bonusDay !== today) { s.bonusDay = today; s.bonusCount = 0 }
      if (s.bonusCount < 10) {
        s.bonusCount++
        store()
        window.setTimeout(() => addReputation(3, 'Inspired bonus', 'Every need looked after: +3 reputation.'), 0)
      }
    }
  })
  document.addEventListener('visibilitychange', () => { if (document.hidden) store() })
}

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, text = '', cls = '') => { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n }
function bar(n: (typeof NEEDS)[number], v: number, big: boolean): HTMLElement {
  const row = el('div', '', `nd-row${v < 25 ? ' low' : v < 50 ? ' mid' : ''}`)
  const track = el('span', '', 'nd-track'); const fill = el('i'); fill.style.width = `${Math.round(v)}%`; track.append(fill)
  row.append(el('span', n.label, 'nd-name'), track)
  if (big) row.append(el('b', `${Math.round(v)}`, 'nd-val'))
  return row
}
/** The control-centre card: mood and four slim bars. */
export function paintNeedsCard(card: HTMLElement, compact = false): void {
  const m = mood(), v = needs()
  if (compact) {
    card.dataset.mood = m.id
    card.replaceChildren(el('strong', 'Needs'), el('small', m.label))
    return
  }
  const head = el('span', '', 'nd-head')
  head.append(el('strong', m.label), el('small', m.id === 'inspired' ? '+3 reputation on courses, jobs and events' : 'Needs · tap for what helps'))
  const bars = el('span', '', 'nd-bars')
  for (const n of NEEDS) bars.append(bar(n, v[n.id], true))
  card.dataset.mood = m.id
  card.replaceChildren(head, bars)
}
/**
 * Maslow's hierarchy as it plays out in the city, from the base up: body (food, water, rest), safety (a home,
 * savings), belonging (friends), esteem (what you have achieved), self-actualisation (becoming all you can) and
 * self-transcendence (meaning beyond yourself). Each level shows how full it is now and what fills it, and the
 * lowest level that is not yet full is marked "Grow next" (the base comes first).
 */
export function maslowPyramid(): HTMLElement {
  const s = getSave(), v = needs()
  const pct = (x: number) => Math.max(0, Math.min(100, Math.round(x)))
  const passed = PATH_LESSONS.filter((id) => s.skills[id]?.passed).length
  const helped = !!(s.dailies as unknown as Record<string, unknown>)?.bounty
  const levels: Array<{ name: string; what: string; fill: number; how: string; hue: string }> = [
    { name: 'Self-transcendence', what: 'Meaning', fill: pct((helped ? 40 : 0) + (v.social > 60 ? 30 : v.social / 2) + (mood().id === 'inspired' ? 30 : 0)), how: 'Help others, share what you learn, post a bounty.', hue: '#9b7be8' },
    { name: 'Self-actualisation', what: 'Full potential', fill: pct((passed / Math.max(1, PATH_LESSONS.length)) * 100), how: `${passed} of ${PATH_LESSONS.length} path lessons passed. Every course takes you further.`, hue: '#4f8be8' },
    { name: 'Esteem', what: 'Accomplishment', fill: pct((s.reputation ?? 0) * 4), how: 'Reputation from courses, jobs and events; certificates on your CV.', hue: '#22a99c' },
    { name: 'Love and belonging', what: 'Friends', fill: pct(v.social), how: 'Chat with players, greet residents, join an event.', hue: '#33b862' },
    { name: 'Safety', what: 'Security', fill: pct((s.houseClaimed ? 55 : 0) + Math.min(45, Math.max(0, s.ledger) / 4)), how: 'A home of your own and something put aside.', hue: '#d9a62a' },
    { name: 'Physiological', what: 'Food, rest, a wash', fill: pct((v.hunger + v.energy + v.hygiene) / 3), how: 'Eat, sleep at home, shower.', hue: '#e0793a' },
  ]
  // Grow next: from the base up, the first level under 60%.
  let next = -1
  for (let i = levels.length - 1; i >= 0; i--) if (levels[i]!.fill < 60) { next = i; break }
  const ICONS = ['✨', '🚀', '🏆', '🤝', '🛡️', '🍞']
  const W = 320, TOP = 6, BASE = 250, GAP = 3, bandH = (BASE - TOP) / levels.length
  const xl = (y: number) => W / 2 - ((y - TOP) / (BASE - TOP)) * (W - 16) / 2
  const NS = 'http://www.w3.org/2000/svg'
  const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', `0 0 ${W} ${BASE + 4}`); svg.setAttribute('class', 'mz-svg'); svg.setAttribute('role', 'img')
  svg.setAttribute('aria-label', `Maslow's hierarchy: ${levels.map((l) => `${l.name} ${l.fill}%`).join(', ')}`)
  const mk = (tag: string, attrs: Record<string, string | number>) => { const n = document.createElementNS(NS, tag); for (const [k, val] of Object.entries(attrs)) n.setAttribute(k, String(val)); return n }
  const defs = mk('defs', {}); svg.append(defs)
  levels.forEach((l, i) => {
    const y0 = TOP + i * bandH, y1 = y0 + bandH - GAP
    const pts = `${xl(y0)},${y0} ${W - xl(y0)},${y0} ${W - xl(y1)},${y1} ${xl(y1)},${y1}`
    const clip = mk('clipPath', { id: `mzc${i}` }); clip.append(mk('polygon', { points: pts })); defs.append(clip)
    svg.append(mk('polygon', { points: pts, fill: l.hue, 'fill-opacity': 0.18, stroke: l.hue, 'stroke-opacity': i === next ? 1 : 0.5, 'stroke-width': i === next ? 2.5 : 1 }))
    const x0 = xl(y1), wBase = W - 2 * x0
    svg.append(mk('rect', { x: x0, y: y0, width: Math.max(0, wBase * l.fill / 100), height: bandH, fill: l.hue, 'clip-path': `url(#mzc${i})` }))
    // The label sits on a small dark pill so it reads on any colour, full or empty.
    if (i === 0) { const t = mk('text', { x: W / 2, y: y1 - 8, 'text-anchor': 'middle', class: 'mz-ico' }); t.textContent = ICONS[0]!; svg.append(t); return }
    const cy = (y0 + y1) / 2, pw = 66
    svg.append(mk('rect', { x: W / 2 - pw / 2, y: cy - 10.5, width: pw, height: 21, rx: 10.5, class: 'mz-pill' }))
    const t = mk('text', { x: W / 2, y: cy + 4.5, 'text-anchor': 'middle', class: 'mz-t' }); t.textContent = `${ICONS[i]} ${l.fill}%`; svg.append(t)
  })
  const key = el('div', '', 'mz-key')
  levels.forEach((l, i) => {
    const row = el('div', '', `mz-krow${i === next ? ' next' : ''}`); row.style.setProperty('--c', l.hue)
    const head = el('div', '', 'mz-khead')
    head.append(el('span', ICONS[i]!, 'mz-kico'), el('b', l.name), ...(i === next ? [el('span', 'Grow next', 'mz-next')] : []), el('span', `${l.fill}%`, 'mz-kpct'))
    const bar = el('div', '', 'mz-kbar'); const f = el('i'); f.style.width = `${l.fill}%`; bar.append(f)
    row.append(head, bar, el('small', l.how, 'mz-khow'))
    key.append(row)
  })
  const box = el('div', '', 'mz-pyr')
  const head = el('div', '', 'nd-sec')
  head.append(el('h4', 'Your pyramid'), el('small', 'Maslow’s hierarchy of needs, in the city. The base comes first: fill the lower levels and the higher ones can grow.'))
  box.append(head, svg, key)
  return box
}

const ICON: Record<Need, string> = { energy: '⚡', hunger: '🍽️', hygiene: '🚿', social: '💬' }
const NEXT_ACTION: Record<Need, string> = {
  energy: 'Rest at home.',
  hunger: 'Eat at home or at McGrind.',
  hygiene: 'Freshen up at home.',
  social: 'Greet a resident or join an event.',
}
const status = (v: number) => (v >= 70 ? 'Great' : v >= 45 ? 'Okay' : v >= 25 ? 'Low' : 'Very low')

/** The full sheet: mood with the one thing to do next, the four needs, then the pyramid. `extras` (Free Will)
 *  go after the needs, and stay when the page redraws as needs change. */
export function renderNeeds(root: HTMLElement, goHome: () => void, extras: HTMLElement[] = []): void {
  const m = mood(), v = needs()
  const avg = Math.round(NEEDS.reduce((a, n) => a + v[n.id], 0) / NEEDS.length)
  // Mood: a ring with the overall level, the mood, and the one thing that helps most right now.
  const hero = el('div', '', `nd-hero ${m.id}`)
  const NS = 'http://www.w3.org/2000/svg', R = 30, C = 2 * Math.PI * R
  const ring = document.createElementNS(NS, 'svg'); ring.setAttribute('viewBox', '0 0 76 76'); ring.setAttribute('class', 'nd-ring'); ring.setAttribute('aria-hidden', 'true')
  const circle = (cls: string, dash?: number) => { const c = document.createElementNS(NS, 'circle'); c.setAttribute('cx', '38'); c.setAttribute('cy', '38'); c.setAttribute('r', String(R)); c.setAttribute('class', cls); if (dash !== undefined) { c.setAttribute('stroke-dasharray', `${(C * dash) / 100} ${C}`); c.setAttribute('transform', 'rotate(-90 38 38)') } return c }
  ring.append(circle('nd-ring-bg'), circle('nd-ring-fg', avg))
  const face = el('span', m.id === 'inspired' ? '✨' : m.id === 'content' ? '🙂' : '😮‍💨', 'nd-face')
  const dial = el('div', '', 'nd-dial'); dial.append(ring, face)
  const low = NEEDS.find((n) => n.id === m.lowest)!
  const tip = el('div', '', 'nd-tip')
  if (v[low.id] >= 70 && !__STUDIO_TITLE__) tip.append(el('p', 'Everything is topped up. Keep learning and working: while you feel Inspired, courses, jobs and events give +3 reputation.'))
  else if(v[low.id] < 70) {
    tip.append(el('p', `Next: ${low.label.toLowerCase()} (${Math.round(v[low.id])}). ${__STUDIO_TITLE__ ? NEXT_ACTION[low.id] : low.fix}`))
    if (low.id !== 'social') { const b = el('button', 'Go home', 'cc-link nd-go'); b.type = 'button'; b.onclick = goHome; tip.append(b) }
  }
  const words = el('div', '', 'nd-words')
  words.append(el('small', `Mood · ${avg}% overall`, 'nd-kick'), el('strong', m.label), el('p', __STUDIO_TITLE__ ? (m.id === 'inspired' ? '+3 reputation on courses, jobs and events.' : m.id === 'content' ? 'Top up a need to feel Inspired.' : 'Pick one need to top up first.') : m.note))
  if (__STUDIO_TITLE__ && tip.childElementCount) words.lastElementChild?.setAttribute('hidden', '')
  if (tip.childElementCount) words.append(tip)
  hero.append(dial, words)
  // The four needs, as tiles.
  const tiles = el('div', '', 'nd-tiles')
  for (const n of NEEDS) {
    const val = Math.round(v[n.id])
    const t = el('div', '', `nd-tile${val < 25 ? ' low' : val < 50 ? ' mid' : ''}`)
    const top = el('div', '', 'nd-ttop'); top.append(el('span', ICON[n.id], 'nd-ticon'), el('b', n.label), el('span', `${val}`, 'nd-tval'))
    const track = el('span', '', 'nd-track'); const fill = el('i'); fill.style.width = `${val}%`; track.append(fill)
    t.append(top, track, el('small', status(val), 'nd-tstat'))
    if (!__STUDIO_TITLE__) t.append(el('p', n.fix, 'nd-tfix'))
    tiles.append(t)
  }
  const foot = el('p', 'Needs fall slowly while you play and barely move while you are away. They never stop you doing anything.', 'cc-muted nd-foot')
  if (__STUDIO_TITLE__) {
    const details=document.createElement('details');details.className='nd-care-details';details.open=!!root.querySelector('.nd-care-details[open]')
    details.append(el('summary','Care tips & your pyramid'));for(const n of NEEDS){const row=el('p', '', 'nd-care-tip');row.append(el('b',n.label+' · '),document.createTextNode(n.fix));details.append(row)}
    details.append(maslowPyramid(),foot);root.replaceChildren(hero,tiles,...extras,details)
  }else root.replaceChildren(hero,tiles,...extras,maslowPyramid(),foot)
}
