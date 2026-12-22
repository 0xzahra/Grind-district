// A shift at McGrind: customers walk up to the counter with an order from the whole menu and a patience bar, and you
// cook to their order on five stations, each a timing skill: lift the fries when they are golden (and load them), flip
// the patty in its window and take it off when done, shave the shawarma when the knife is across the crisp band and
// wrap it, fill drinks to the line (boba needs its pearls first), and brew the coffee, steep the tea and bake the pie. Serve a full order for its price plus a tip for speed and quality.
// Lunch and dinner are rushes; late night is quieter with better tips. Pay is earned in-game cash at the end of the
// shift (full pay for three shifts a day, half after), and a well-rated shift adds a little reputation. Kept on this
// device; nothing in the save changes.
// Everything is drawn (kitchenArt.ts): the cook's gloved hands do each job you tap, and the customer takes the tray.
// The equipment is the control; a native tap lets players scroll without accidentally cooking.
import { addReputation, earnCash } from './state.ts'
import { drawMcGrindMark } from './brandFronts.ts'
import { liteOn } from './deviceTier.ts'
import { kitchenCue, kitchenSound } from './sfx.ts'
import './mcgrindTap.css'
import { BarArt, CounterArt, DrinksArt, FryerArt, GOOD, GrillArt, OKAY, BAD, SpitArt, kitchenDpr, type Item } from './kitchenArt.ts'

type Grade = 'perfect' | 'ok'
type StationId = 'fryer' | 'grill' | 'spit' | 'drinks' | 'cafe'
const STATION_LABEL: Record<StationId, string> = { fryer: 'Fryer', grill: 'Grill', spit: 'Shawarma', drinks: 'Drinks', cafe: 'Coffee & oven' }
const MENU: Record<Item, { icon: string; title: string; price: number }> = {
  fries: { icon: '🍟', title: 'Fries', price: 2.0 },
  burger: { icon: '🍔', title: 'Burger', price: 4.0 },
  shawarma: { icon: '🥙', title: 'Shawarma', price: 4.5 },
  cold: { icon: '🥤', title: 'Cold drink', price: 1.5 },
  smoothie: { icon: '🍹', title: 'Smoothie', price: 3.5 },
  boba: { icon: '🧋', title: 'Boba tea', price: 3.5 },
  coffee: { icon: '☕', title: 'Coffee', price: 3.0 },
  tea: { icon: '🍵', title: 'Tea and chin chin', price: 2.0 },
  loaded: { icon: '🍟', title: 'Loaded fries', price: 4.5 },
  pie: { icon: '🥧', title: 'Meat pie', price: 4.0 },
}
/** The menu as the kitchen sees it: what each dish is made of. The meal deal is a burger, fries and a cold drink for $5. */
type Dish = { id: string; title: string; items: Item[]; price?: number; tier: 0 | 1 | 2 }
const DISHES: Dish[] = [
  { id: 'cold', title: 'Cold drink', items: ['cold'], tier: 0 },
  { id: 'coffee', title: 'Coffee', items: ['coffee'], tier: 0 },
  { id: 'burger', title: 'Hamburger', items: ['burger'], tier: 0 },
  { id: 'smoothie', title: 'Smoothie', items: ['smoothie'], tier: 0 },
  { id: 'tea', title: 'Tea and chin chin', items: ['tea'], tier: 0 },
  { id: 'pie', title: 'Meat pie', items: ['pie'], tier: 0 },
  { id: 'shawarma', title: 'Shawarma', items: ['shawarma'], tier: 1 },
  { id: 'boba', title: 'Boba tea', items: ['boba'], tier: 1 },
  { id: 'loaded', title: 'Loaded fries', items: ['loaded'], tier: 1 },
  { id: 'meal', title: 'Meal deal', items: ['burger', 'fries', 'cold'], price: 5, tier: 2 },
]
/** Rough cooking time for each item, in seconds: it sets how long a customer waits. */
/** Which station makes each item. */
const STATION_OF: Record<Item, StationId> = { fries: 'fryer', loaded: 'fryer', burger: 'grill', shawarma: 'spit', cold: 'drinks', smoothie: 'drinks', boba: 'drinks', coffee: 'cafe', tea: 'cafe', pie: 'cafe' }
const SECS: Record<Item, number> = { cold: 4, coffee: 9, tea: 11, smoothie: 8, boba: 11, burger: 15, shawarma: 14, pie: 14, fries: 9, loaded: 20 }
const NAMES = ['Ada', 'Tunde', 'Zainab', 'Chidi', 'Amaka', 'Musa', 'Kemi', 'Ifeanyi', 'Halima', 'Seyi', 'Bola', 'Emeka', 'Fatima', 'Uche', 'Yusuf', 'Ngozi', 'Dayo', 'Aisha']
const SHIFT_SECS = 150
const DAY_KEY = 'gd.mcgrind.day'
/** Shift pay is scaled so a great day shift lands around $24 to $34, close to but short of the $40 smartphone. */
const PAY_SCALE = 0.23
const FRY_BAND: [number, number] = [0.7, 0.88]
const FLIP_BAND: [number, number] = [0.4, 0.6]
const DONE_BAND: [number, number] = [0.85, 1]
const SPIT_BAND: [number, number] = [0.4, 0.6]
const FILL_BAND: [number, number] = [0.85, 0.96]
const BREW_BAND: [number, number] = [0.68, 0.86]
const STEEP_BAND: [number, number] = [0.55, 0.8]
const BAKE_BAND: [number, number] = [0.72, 0.92]

/** `got` holds what has already been handed over, item by item, so part of an order can go out as it is cooked. */
type Order = { id: number; name: string; items: Item[]; titles: string[]; base: number; got: Array<Grade | null>; patience: number; max: number; warned?: boolean }
type Period = { title: string; every: number; size: [number, number]; tip: number }

/** Which part of the day it is in Lagos: lunch and dinner are rushes, late night is calm with better tips. */
function period(): Period {
  const h = new Date(Date.now() + 3_600_000).getUTCHours()
  if (h >= 11 && h < 15) return { title: 'Lunch rush', every: 5.5, size: [1, 3], tip: 1 }
  if (h >= 17 && h < 21) return { title: 'Dinner rush', every: 5.5, size: [2, 3], tip: 1.05 }
  if (h >= 21 || h < 6) return { title: 'Late night', every: 9, size: [1, 2], tip: 1.35 }
  return { title: 'Day shift', every: 7.5, size: [1, 2], tip: 1 }
}

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = ''): HTMLElementTagNameMap[K] => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e }
const money = (n: number) => `$${n.toFixed(2)}`
/** Set text only when it changed (no layout work for the same words). */
const say0 = (e: HTMLElement, t: string) => { if (e.textContent !== t) e.textContent = t }
/** Native activation handles mouse, touch, keyboard and assistive clicks exactly once. */
function pressBtn(label: string, run: () => void, primary = false): HTMLButtonElement {
  const b = el('button', primary ? 'primary' : 'ghost', label); b.type = 'button'; b.onclick = run
  return b
}
function hitPad(b: HTMLButtonElement, kind: string): HTMLButtonElement {
  b.classList.remove('primary', 'ghost')
  b.classList.add('mg-hit')
  b.dataset.hit = kind
  const activate = b.onclick
  b.onclick = e => {
    // A new step has a new timing window. The old green cue must not outlive a tap,
    // including the moment a good flip changes this same target to Take off & build.
    b.classList.remove('mg-tap-now')
    activate?.call(b, e)
  }
  return b
}

/** Open a shift. `onEnd` runs when the panel closes. */
export function openShift(o: { toast: (m: string) => void; onEnd?: () => void }): void {
  if (document.getElementById('mg-shift')) return
  const per = period()
  const dpr = kitchenDpr(liteOn())
  const previousFocus = document.activeElement
  const root = el('div', __STUDIO_TITLE__ ? 'mg-shift mg-studio-shift' : 'mg-shift'); root.id = 'mg-shift'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'McGrind shift'); root.setAttribute('aria-modal', 'true'); root.tabIndex = -1
  document.body.append(root)
  document.body.classList.add('sheet-open')
  // --- Header: mark, period, clock, takings ---
  const head = el('div', 'mg-head')
  const markC = el('canvas'); markC.width = markC.height = 96; drawMcGrindMark(markC.getContext('2d')!, 0, 0, 96); markC.className = 'mg-mark'
  const title = el('div', 'mg-title'); title.append(el('b', '', 'McGrind shift'), el('small', '', per.title))
  const clock = el('div', 'mg-clock'), till = el('div', 'mg-till')
  const quit = el('button', 'ghost mg-quit', 'End shift'); quit.type = 'button'
  head.append(markC, title, clock, till, quit)
  // --- The counter: customers, their orders, the pass, and a Serve button under each place in line ---
  const counter = new CounterArt()
  const front = el('div', 'mg-front')
  counter.view.c.className = 'mg-counter'
  counter.view.c.setAttribute('role', 'img')
  const serveRow = el('div', 'mg-serves')
  const serveBtns = [0, 1, 2, 3].map((i) => { const b = pressBtn('Serve', () => serveSlot(i)); b.classList.add('mg-sv'); serveRow.append(b); return b })
  // What just happened, said in the panel itself (the city's toasts sit under the shift panel).
  const sayLine = el('p', 'mg-say'); sayLine.setAttribute('aria-live', 'polite')
  // A plain-words ticket for each customer in line (what they asked for, ticked off when it is on the pass).
  const tickets = el('div', 'mg-tickets'); tickets.setAttribute('aria-hidden', 'true')
  front.append(counter.view.c, serveRow, tickets, sayLine)
  counter.view.c.addEventListener('click', (e) => { const i = counter.slotAt(e); if (i >= 0) serveSlot(i) })
  // --- Stations ---
  const guide = el('div', 'mg-guide')
  const guideText = el('p', 'mg-next', 'First customer is on the way. Tap the equipment to cook.')
  const guideGo = el('button', 'ghost mg-next-go'); guideGo.type = 'button'; guideGo.hidden = true
  const stationKeys = el('div', 'mg-station-keys'); stationKeys.setAttribute('role', 'group'); stationKeys.setAttribute('aria-label', 'Cooking stations')
  guide.append(guideText, guideGo, stationKeys)
  const stations = el('div', 'mg-stations')
  root.append(head, front, guide, stations)
  root.focus({ preventScroll: true })

  let t = 0, nextIn = 2, nextId = 1, served = 0, lost = 0, earned = 0, tips = 0, stars = 0, streak = 0, ended = false
  let frameId = 0
  const timers = new Set<number>()
  const later = (fn: () => void, ms: number) => {
    const h = window.setTimeout(() => { timers.delete(h); if (!ended && root.isConnected) fn() }, ms)
    timers.add(h)
  }
  const orders: Order[] = []
  const ready = new Map<Item, Grade[]>()
  let sayFor = 0
  const say = (m: string) => { sayLine.textContent = m; sayLine.classList.add('on'); sayFor = 4 }
  const passList = () => [...ready].filter(([, l]) => l.length).map(([it, l]) => [it, l.length] as [Item, number])
  const addReady = (it: Item, g: Grade, n = 1) => { const l = ready.get(it) ?? []; for (let i = 0; i < n; i++) l.push(g); ready.set(it, l); counter.setPass(passList()) }
  // --- Orders ---
  const newOrder = () => {
    // The first customers ask for one easy thing; later ones add the dishes that take two steps, then the meal deal.
    const tier = orders.length === 0 && nextId === 1 ? 0 : t < 35 ? 0 : t < 75 ? 1 : 2
    const target = nextId === 1 ? 1 : per.size[0] + Math.floor(Math.random() * (per.size[1] - per.size[0] + 1))
    const pool = DISHES.filter((d) => d.tier <= tier)
    const dishes: Dish[] = []
    for (let tries = 0; tries < 8 && dishes.length < target; tries++) {
      const d = pool[Math.floor(Math.random() * pool.length)]!
      if (dishes.reduce((n, x) => n + x.items.length, 0) + d.items.length > 4) continue // four things fit on a ticket
      dishes.push(d)
    }
    if (!dishes.length) dishes.push(pool[0]!)
    const items = dishes.flatMap((d) => d.items)
    const base = dishes.reduce((n, d) => n + (d.price ?? d.items.reduce((m, it) => m + MENU[it].price, 0)), 0)
    const max = Math.round(22 + items.reduce((n, it) => n + SECS[it], 0) * 0.9)
    // a name nobody in the line has, so two Serve buttons never read the same
    const free = NAMES.filter((nm) => !orders.some((q) => q.name === nm))
    const name = free[Math.floor(Math.random() * free.length)] ?? NAMES[nextId % NAMES.length]!
    const titles = dishes.map((d) => d.title)
    orders.push({ id: nextId++, name, items, titles, base, got: items.map(() => null), patience: max, max })
    kitchenCue('new')
    if (sayFor <= 0) say(`${name} is at the counter: ${titles.join(', ').toLowerCase()}.`)
  }
  /** What an order still needs (items not handed over yet). */
  const left = (ord: Order) => ord.items.filter((_, i) => !ord.got[i])
  /** Whether everything an order still needs is on the pass now. */
  const has = (ord: Order) => {
    const need = new Map<Item, number>(); for (const it of left(ord)) need.set(it, (need.get(it) ?? 0) + 1)
    for (const [it, n] of need) if ((ready.get(it)?.length ?? 0) < n) return false
    return true
  }
  const names = (l: Item[]) => l.map((it) => MENU[it].title.toLowerCase()).join(' and ')
  // Serving hands over whatever of the order is on the pass; when the last item goes, they pay and leave.
  const serve = (ord: Order) => {
    let moved = 0
    ord.items.forEach((it, i) => { if (ord.got[i]) return; const l = ready.get(it); if (l?.length) { ord.got[i] = l.shift()!; moved++ } })
    if (moved) counter.setPass(passList())
    const still = left(ord)
    if (still.length) {
      if (moved) { counter.note(ord.id, 'Thanks!'); kitchenSound('chop'); say(`Handed ${ord.name} what was ready. Still to cook: ${names(still)}.`) }
      else say(`Nothing for ${ord.name} on the pass yet. Cook ${names(still)}, then tap Serve.`)
      syncLine()
      return
    }
    let perfect = 0
    const base = ord.base
    ord.items.forEach((_, i) => { if (ord.got[i] === 'perfect') perfect++ })
    const q = perfect / ord.items.length, speed = ord.patience / ord.max
    // Three perfect orders in a row start a streak: a few percent more tip for each, up to a quarter.
    streak = q === 1 ? streak + 1 : 0
    const bonus = 1 + Math.min(5, Math.max(0, streak - 2)) * 0.05
    const tip = base * (0.05 + 0.3 * speed) * (0.5 + 0.5 * q) * per.tip * bonus
    earned += base; tips += tip; served++
    stars += 3 + Math.round(q * 1 + speed * 1)
    orders.splice(orders.indexOf(ord), 1)
    counter.served(ord.id, `+${money((base + tip) * PAY_SCALE)}`)
    counter.setPass(passList())
    kitchenSound('bell')
    say(q === 1 ? `${ord.name}: "Perfect, thank you!" +${money((base + tip) * PAY_SCALE)}${streak >= 3 ? ` · streak ×${streak}` : ''}` : `Served ${ord.name}. +${money((base + tip) * PAY_SCALE)}`)
    syncLine()
  }
  let ticketKey = ''
  const cardOf = {} as Record<StationId, HTMLElement>
  const keyOf = {} as Record<StationId, HTMLButtonElement>
  let activeStation: StationId = 'grill', chosen = false, firstStation = false
  const openStation = (id: StationId, manual = false, reveal = false) => {
    if (manual) chosen = true
    activeStation = id
    for (const k of Object.keys(cardOf) as StationId[]) {
      cardOf[k].classList.toggle('mg-active', k === id)
      keyOf[k].setAttribute('aria-pressed', String(k === id))
    }
    if (reveal) {
      const card = cardOf[id]
      card.scrollIntoView({ block: 'nearest' })
      card.querySelector<HTMLButtonElement>('.mg-hit:not([hidden])')?.focus({ preventScroll: true })
    }
  }
  const serveSlot = (i: number) => { const ord = orders[i]; if (ord && !ended) serve(ord) }
  // The line: four fixed buttons under the four places at the counter (never rebuilt, so no tap is lost).
  const syncLine = () => {
    counter.sync(orders.map((q) => ({ id: q.id, name: q.name, items: q.items, got: q.got.map(Boolean), k: q.patience / q.max, ready: has(q) })), Math.max(0, orders.length - 4))
    serveBtns.forEach((b, i) => {
      const ord = orders[i]
      b.style.visibility = ord ? 'visible' : 'hidden'
      if (!ord) return
      // gold when something of theirs is on the pass (all of it, or a part to hand over now)
      const ok = has(ord) || left(ord).some((it) => (ready.get(it)?.length ?? 0) > 0)
      say0(b, `Serve ${ord.name}`)
      b.classList.toggle('primary', ok); b.classList.toggle('ghost', !ok)
    })
    // The tickets, and a glow on the stations that still have something to make for the line.
    const key = orders.slice(0, 4).map((q) => `${q.name}|${q.titles.join(',')}|${has(q) ? 1 : 0}`).join(';')
    if (key !== ticketKey) {
      ticketKey = key
      tickets.replaceChildren(...orders.slice(0, 4).map((q) => { const c = el('span', `mg-tk${has(q) ? ' ok' : ''}`); c.textContent = `${q.name}: ${q.titles.join(', ').toLowerCase()}${has(q) ? ' ✓' : ''}`; return c }))
    }
    const need = new Map<Item, number>()
    for (const q of orders) for (const it of left(q)) need.set(it, (need.get(it) ?? 0) + 1)
    const lit = new Set<StationId>()
    for (const [it, n] of need) if ((ready.get(it)?.length ?? 0) < n) lit.add(STATION_OF[it])
    for (const k of Object.keys(cardOf) as StationId[]) {
      cardOf[k].classList.toggle('mg-need', lit.has(k)); keyOf[k].classList.toggle('mg-need', lit.has(k))
    }
    const first = orders[0]
    const items = first ? left(first) : []
    const item = items.find((it, i) => items.slice(0,i+1).filter(x => x === it).length > (ready.get(it)?.length ?? 0))
    const next = item ? STATION_OF[item] : undefined
    if (next && !firstStation) {
      firstStation = true
      if (!chosen && !stations.contains(document.activeElement)) openStation(next)
    }
    const suggest = next !== undefined && next !== activeStation
    guideGo.hidden = !suggest
    if (next && suggest) {
      say0(guideGo, `Open ${STATION_LABEL[next]}`)
      guideGo.onclick = () => { openStation(next, true, true); syncLine() }
    }
    say0(guideText, first && item ? `${first.name} needs ${MENU[item].title.toLowerCase()} · ${STATION_LABEL[next!]}`
      : first ? `Ready for ${first.name}. Tap their Serve button.` : 'Waiting for a customer. Tap the equipment to practise.')
  }

  // --- A native button sits over the equipment it controls. The canvas remains visual only. ---
  const station = (id: StationId, view: HTMLCanvasElement, layout = '') => {
    const name = STATION_LABEL[id]
    const card = el('section', 'mg-st'); card.dataset.station = id; cardOf[id] = card
    const stage = el('div', 'mg-stage'), pad = el('div', 'mg-pad' + (layout ? ' ' + layout : ''))
    view.className = 'mg-cv'; view.setAttribute('aria-hidden', 'true')
    view.width = 320; view.height = 230
    stage.append(view, pad)
    const info = el('div', 'mg-st-l'), note = el('small', 'mg-note')
    const title = el('b', '', name); title.id = 'mg-st-title-' + id
    card.setAttribute('aria-labelledby', title.id)
    info.append(title, note)
    const row = el('div', 'mg-row')
    card.append(info, stage, row)
    stations.append(card)
    const key = pressBtn(name, () => { openStation(id, true, true); syncLine() }); key.className = 'mg-station-key'
    stationKeys.append(key); keyOf[id] = key
    card.addEventListener('focusin', () => { if (activeStation !== id) { openStation(id, true); syncLine() } })
    return { card, note, pad, row }
  }

  // Every result a station shows (the little pop-up over its picture) is also heard and flashed on its card: a chime
  // and a green glow for perfect, a tick and gold for okay, a thud and red for a miss or a burn.
  const feedback = (card: HTMLElement, art: { pop: (text: string, col: string, x?: number, y?: number) => void }, name: string) => {
    const orig = art.pop.bind(art)
    art.pop = (text, col, x, y) => {
      orig(text, col, x, y)
      const k = col === GOOD ? 'good' : col === BAD ? 'miss' : 'ok'
      kitchenCue(k)
      card.classList.remove('mg-f-good', 'mg-f-ok', 'mg-f-miss'); void card.offsetWidth; card.classList.add(`mg-f-${k}`)
      later(() => card.classList.remove(`mg-f-${k}`), 650)
      if (col === BAD && sayFor <= 0) say(`${name}: ${text.toLowerCase()}. Start it again.`)
    }
  }
  // Fryer: drop a basket (two portions), lift between 70% and 88% for golden; past 100% they burn.
  const fryArt = new FryerArt()
  const fryer = station('fryer', fryArt.view.c)
  let fry = -1
  const fryBtn = pressBtn('Drop fries', () => {
    if (fry < 0) { fry = 0; fryArt.drop(); kitchenSound('fry'); fryBtn.textContent = 'Lift basket'; return }
    const p = fry; fry = -1; fryBtn.textContent = 'Drop fries'
    if (p < 0.6) { fryArt.lift(p, false); fryArt.pop('Pale: binned', OKAY); say('Pale fries: lift them when golden.') }
    else if (p > 1) { fryArt.lift(p, false); fryArt.pop('Burnt', BAD) }
    else { const g: Grade = p >= FRY_BAND[0] && p <= FRY_BAND[1] ? 'perfect' : 'ok'; fryArt.lift(p, true); fryArt.pop(g === 'perfect' ? 'Golden! ×2' : 'Fries ×2', g === 'perfect' ? GOOD : OKAY); later(() => addReady('fries', g, 2), 700) }
  }, true)
  // Loaded fries: take one portion of fries off the pass, then add cheese, chicken and sauce, quick (six seconds is perfect).
  let loadStep = 0, loadT0 = 0
  const LOAD_LABEL = ['Make loaded', 'Add cheese', 'Add chicken', 'Add sauce']
  const loadBtn = pressBtn(LOAD_LABEL[0]!, () => {
    if (loadStep === 0) {
      const l = ready.get('fries')
      if (!l?.length) { fryArt.pop('Cook fries first', OKAY); say('Loaded fries start from a portion of fries. Cook some first.'); return }
      l.shift(); counter.setPass(passList()); syncLine()
      loadStep = 1; loadT0 = t; kitchenSound('chop'); fryArt.pop('Into the box', OKAY, 160, 120); say0(loadBtn, LOAD_LABEL[1]!); return
    }
    kitchenSound('chop')
    if (loadStep < 3) { fryArt.pop(loadStep === 1 ? 'Cheese!' : 'Chicken!', OKAY, 160, 120); loadStep++; say0(loadBtn, LOAD_LABEL[loadStep]!); return }
    const g: Grade = t - loadT0 <= 6 ? 'perfect' : 'ok'
    loadStep = 0; say0(loadBtn, LOAD_LABEL[0]!)
    fryArt.pop(g === 'perfect' ? 'Perfect loaded fries!' : 'Loaded fries', g === 'perfect' ? GOOD : OKAY, 160, 120)
    later(() => addReady('loaded', g), 500)
  })
  fryer.pad.append(hitPad(fryBtn, 'basket'))
  loadBtn.classList.add('mg-secondary'); fryer.row.append(loadBtn)
  feedback(fryer.card, fryArt, 'Fryer')
  // Grill: put a patty on, flip it between 40% and 60%, take it off between 85% and 100%; it becomes a burger.
  const grillArt = new GrillArt()
  const grill = station('grill', grillArt.view.c)
  let patty = -1, flipped: Grade | null = null
  const grillBtn = pressBtn('Patty on', () => {
    if (patty < 0) { patty = 0; flipped = null; grillArt.flipAt = -1; grillArt.put(); later(() => kitchenSound('sizzle'), 300); grillBtn.textContent = 'Flip'; return }
    if (!flipped) {
      flipped = patty >= FLIP_BAND[0] && patty <= FLIP_BAND[1] ? 'perfect' : 'ok'
      grillArt.flipAt = patty; grillArt.flip(); later(() => kitchenSound('sizzle'), 380)
      grillArt.pop(flipped === 'perfect' ? 'Nice flip!' : patty < FLIP_BAND[0] ? 'Early flip' : 'Late flip', flipped === 'perfect' ? GOOD : OKAY)
      grillBtn.textContent = 'Take off & build'; say0(grill.note, 'Cooking the other side…'); return
    }
    const p = patty; patty = -1; grillBtn.textContent = 'Patty on'
    if (p < 0.75) { grillArt.off(false); grillArt.pop('Still pink: binned', OKAY); say('Still pink inside. Leave it longer next time.') }
    else if (p > 1.08) { grillArt.off(false); grillArt.pop('Burnt', BAD) }
    else { const g: Grade = flipped === 'perfect' && p >= DONE_BAND[0] && p <= DONE_BAND[1] ? 'perfect' : 'ok'; grillArt.off(true); grillArt.pop(g === 'perfect' ? 'Perfect burger!' : 'Burger', g === 'perfect' ? GOOD : OKAY, 250, 90); later(() => addReady('burger', g), 1100) }
    grillArt.flipAt = -1
  }, true)
  grill.pad.append(hitPad(grillBtn, 'grill'))
  feedback(grill.card, grillArt, 'Grill')
  // Shawarma: the knife sweeps the spit; shave three times while it is across the crisp band, then wrap.
  const spitArt = new SpitArt()
  const spit = station('spit', spitArt.view.c)
  let shaves: number[] = []
  const marker = () => (Math.sin(t * 2.6) + 1) / 2
  const shaveBtn = pressBtn('Shave (0/3)', () => {
    if (shaves.length >= 3) { spitArt.pop('Wrap it now', OKAY); return }
    const m = marker(), good = m >= SPIT_BAND[0] && m <= SPIT_BAND[1]
    shaves.push(good ? 1 : 0); spitArt.shaves = shaves; spitArt.shave(m, good); kitchenSound('chop')
    spitArt.pop(good ? 'Crisp!' : 'Off the band', good ? GOOD : OKAY, 128, 24)
    say0(shaveBtn, `Shave (${shaves.length}/3)`)
    if (shaves.length === 3) {
      const focused = document.activeElement === shaveBtn
      shaveBtn.hidden = true; wrapBtn.hidden = false
      if (focused) wrapBtn.focus({ preventScroll: true })
    }
  }, true)
  const wrapBtn = pressBtn('Wrap', () => {
    if (shaves.length < 3) { spitArt.pop('Shave 3 first', OKAY); return }
    const g: Grade = shaves.filter(Boolean).length >= 2 ? 'perfect' : 'ok'
    spitArt.wrap(); spitArt.pop(g === 'perfect' ? 'Perfect wrap!' : 'Wrapped', g === 'perfect' ? GOOD : OKAY, 250, 120)
    shaves = []; later(() => { spitArt.shaves = shaves; addReady('shawarma', g) }, 1150)
    say0(shaveBtn, 'Shave (0/3)')
    const focused = document.activeElement === wrapBtn
    wrapBtn.hidden = true; shaveBtn.hidden = false
    if (focused) shaveBtn.focus({ preventScroll: true })
  })
  wrapBtn.hidden = true; spit.pad.append(hitPad(shaveBtn, 'shave'), hitPad(wrapBtn, 'wrap'))
  feedback(spit.card, spitArt, 'Shawarma')
  // Drinks: pick one (boba: add pearls first), then tap to start and stop at the line (85% to 96%).
  const drinkArt = new DrinksArt()
  const bar = station('drinks', drinkArt.view.c)
  bar.card.classList.add('mg-half')
  feedback(bar.card, drinkArt, 'Drinks')
  let pick: 'cold' | 'smoothie' | 'boba' | null = null, pearls = false, level = 0, holding = false
  const pearlBtn = hitPad(pressBtn('Add pearls', () => { pearls = true; drinkArt.pearls = true; drinkArt.addPearls(); barRow() }, true), 'pearls')
  const pickBtns = (['cold', 'smoothie', 'boba'] as const).map((d) => hitPad(pressBtn(d === 'cold' ? 'Cold drink' : d === 'smoothie' ? 'Smoothie' : 'Boba', () => {
    if (pick) return
    pick = d; pearls = false; level = 0; drinkArt.pick = d; drinkArt.pearls = false; drinkArt.level = 0; drinkArt.place(d); barRow()
  }), d))
  const fillBtn = hitPad(pressBtn('Start pouring', () => { if (holding) pourStop(); else pourStart() }, true), 'pour')
  const pourStart = () => {
    if (!pick || holding || (pick === 'boba' && !pearls)) return
    holding = true; level = 0; drinkArt.pouring = true; fillBtn.classList.add('on')
    say0(fillBtn, 'Stop pouring')
  }
  const pourStop = () => {
    if (!holding || !pick) return
    holding = false; drinkArt.pouring = false; fillBtn.classList.remove('on')
    const d = pick, lv = level; pick = null; drinkArt.pick = null
    if (lv < 0.7) { drinkArt.done(d, lv, false, false); drinkArt.pop('Half a cup', OKAY); say('Half a cup. Poured away.') }
    else if (lv > 1) { drinkArt.done(d, lv, false, true); drinkArt.pop('Spilled', BAD) }
    else { const g: Grade = lv >= FILL_BAND[0] && lv <= FILL_BAND[1] ? 'perfect' : 'ok'; drinkArt.done(d, lv, true, false); drinkArt.pop(g === 'perfect' ? 'Right on the line!' : MENU[d].title, g === 'perfect' ? GOOD : OKAY); later(() => addReady(d, g), 650) }
    level = 0; drinkArt.level = 0; barRow(d)
  }
  const cancelBtn = pressBtn('Cancel drink', () => {
    const d = pick; pick = null; holding = false; level = 0
    drinkArt.pick = null; drinkArt.pouring = false; drinkArt.level = 0; drinkArt.cancel(); fillBtn.classList.remove('on')
    barRow(d ?? undefined)
  })
  cancelBtn.classList.add('mg-secondary'); bar.row.append(cancelBtn)
  let barState = ''
  const barRow = (lastPick?: NonNullable<typeof pick>) => {
    const st = !pick ? 'pick' : pick === 'boba' && !pearls ? 'pearls' : 'fill'
    if (st === barState) return
    barState = st; bar.pad.dataset.drink = pick ?? ''; bar.pad.classList.toggle('mg-pick', st === 'pick')
    const focused = bar.card.contains(document.activeElement)
    cancelBtn.hidden = st === 'pick'
    if (st === 'pick') bar.pad.replaceChildren(...pickBtns)
    else if (st === 'pearls') bar.pad.replaceChildren(pearlBtn)
    else { say0(fillBtn, 'Start pouring'); bar.pad.replaceChildren(fillBtn) }
    if (focused) (st === 'pick' && lastPick ? pickBtns.find(b => b.dataset.hit === lastPick) : bar.pad.querySelector<HTMLButtonElement>('button'))?.focus({ preventScroll: true })
  }
  barRow()
  // Coffee, tea and the oven: three timing jobs on one card. Brew and pour in the band, steep and pour (then the chin chin),
  // bake the pie and take it out when golden.
  const barArt = new BarArt()
  const cafe = station('cafe', barArt.view.c, 'mg-triple')
  cafe.card.classList.add('mg-wide')
  feedback(cafe.card, barArt, 'Coffee bar')
  let brew = -1, steep = -1, bake = -1, poured: Grade | null = null
  const hit = (p: number, b: [number, number]): Grade => (p >= b[0] && p <= b[1] ? 'perfect' : 'ok')
  const coffeeBtn = pressBtn('Brew coffee', () => {
    if (brew < 0) { brew = 0; kitchenSound('sizzle'); say0(coffeeBtn, 'Pour coffee'); return }
    const p = brew; brew = -1; say0(coffeeBtn, 'Brew coffee')
    if (p < 0.5) { barArt.out('coffee', false); barArt.pop('Weak: binned', OKAY, 59, 70); say('Weak coffee. Let it brew to the green band.') }
    else if (p > 1) { barArt.out('coffee', false); barArt.pop('Bitter', BAD, 59, 70) }
    else { const g = hit(p, BREW_BAND); barArt.out('coffee', true); barArt.pop(g === 'perfect' ? 'Rich coffee!' : 'Coffee', g === 'perfect' ? GOOD : OKAY, 59, 70); later(() => addReady('coffee', g), 700) }
  }, true)
  const teaBtn = pressBtn('Steep tea', () => {
    if (poured) {
      const g = poured; poured = null; barArt.poured = false; say0(teaBtn, 'Steep tea')
      barArt.out('tea', true); barArt.pop(g === 'perfect' ? 'Tea and chin chin!' : 'Tea and chin chin', g === 'perfect' ? GOOD : OKAY, 160, 70); later(() => addReady('tea', g), 700); return
    }
    if (steep < 0) { steep = 0; kitchenSound('sizzle'); say0(teaBtn, 'Pour tea'); return }
    const p = steep; steep = -1
    if (p < 0.4) { barArt.pop('Too weak', OKAY, 160, 70); say('The tea is too pale. Steep it to the green band.'); say0(teaBtn, 'Steep tea') }
    else if (p > 1.1) { barArt.pop('Stewed', BAD, 160, 70); say0(teaBtn, 'Steep tea') }
    else { poured = hit(p, STEEP_BAND); barArt.poured = true; barArt.pop(poured === 'perfect' ? 'Nice cup!' : 'Poured', poured === 'perfect' ? GOOD : OKAY, 160, 70); say0(teaBtn, 'Add chin chin') }
  })
  const pieBtn = pressBtn('Pie in', () => {
    if (bake < 0) { bake = 0; kitchenSound('sizzle'); say0(pieBtn, 'Take out'); return }
    const p = bake; bake = -1; say0(pieBtn, 'Pie in')
    if (p < 0.6) { barArt.out('pie', false); barArt.pop('Raw: binned', OKAY, 261, 70); say('The pie was still pale. Bake it to the green band.') }
    else if (p > 1.12) { barArt.out('pie', false); barArt.pop('Burnt', BAD, 261, 70) }
    else { const g = hit(p, BAKE_BAND); barArt.out('pie', true); barArt.pop(g === 'perfect' ? 'Golden pie!' : 'Meat pie', g === 'perfect' ? GOOD : OKAY, 261, 70); later(() => addReady('pie', g), 700) }
  }, true)
  cafe.pad.append(hitPad(coffeeBtn, 'coffee'), hitPad(teaBtn, 'tea'), hitPad(pieBtn, 'pie'))
  openStation(activeStation)
  counter.setPass([])
  syncLine()

  // --- The clock: customers arrive, patience runs, food cooks; the kitchen is drawn. ---
  let fryWas = false, grillWas = false, lastCued = false, coffeeWas = false, teaWas = false, pieWas = false, fillWas = false
  let last = performance.now(), textAcc = 0, lastDraw = 0, drawEvery = 0, costEma = 0
  const stopArt = () => {
    cancelAnimationFrame(frameId)
    timers.forEach(h => clearTimeout(h)); timers.clear()
    for (const v of [counter.view, fryArt.view, grillArt.view, spitArt.view, drinkArt.view, barArt.view]) v.stop()
  }
  const close = () => {
    root.remove(); document.body.classList.remove('sheet-open'); o.onEnd?.()
    if (previousFocus instanceof HTMLElement && previousFocus.isConnected) previousFocus.focus({ preventScroll: true })
  }
  const finish = (early: boolean) => {
    if (ended) return
    ended = true
    stopArt()
    const day = (() => { try { const v = JSON.parse(localStorage.getItem(DAY_KEY) ?? 'null') as { d?: string; n?: number } | null; const today = new Date(Date.now() + 3_600_000).toISOString().slice(0, 10); return v?.d === today ? { d: today, n: v.n ?? 0 } : { d: today, n: 0 } } catch { return { d: '', n: 0 } } })()
    const full = day.n < 3
    const gross = earned + tips
    const pay = Math.round((full ? gross : gross / 2) * PAY_SCALE * 100) / 100
    try { localStorage.setItem(DAY_KEY, JSON.stringify({ d: day.d, n: day.n + 1 })) } catch { /* private mode */ }
    const rating = served ? Math.min(5, stars / served) : 0
    if (pay > 0) earnCash(pay, 'McGrind shift', `${served} customer${served === 1 ? '' : 's'} served${full ? '' : ' (half pay after three shifts today)'}.`)
    if (served >= 5 && rating >= 4) addReputation(1, 'McGrind shift', 'A well-rated shift at McGrind.')
    const sum = el('div', 'mg-sum')
    sum.append(el('h3', '', early ? 'Shift ended early' : 'Shift over'),
      el('p', '', `Served ${served} · walked out ${lost} · rating ${rating ? rating.toFixed(1) : '–'} / 5`),
      el('p', '', `Food ${money(earned * PAY_SCALE)} + tips ${money(tips * PAY_SCALE)}${full ? '' : ' · half pay after three shifts today'} = paid ${money(pay)}`),
      el('p', 'mg-save', 'Bills first, then put a little aside: the next bull run rewards the ones who saved through the bear.'))
    const again = el('button', 'primary', 'Work another shift'); again.type = 'button'
    const done = el('button', 'ghost', 'Done'); done.type = 'button'
    again.onclick = () => { close(); openShift(o) }
    done.onclick = close
    sum.append(again, done)
    root.replaceChildren(head, sum); quit.hidden = true; done.focus({ preventScroll: true })
  }
  quit.onclick = () => finish(true)
  root.addEventListener('keydown', e => {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (ended) close(); else finish(true) }
    if (e.key !== 'Tab') return
    const keys = [...root.querySelectorAll<HTMLButtonElement>('button:not([disabled]):not([hidden])')]
      .filter(b => b.getClientRects().length && getComputedStyle(b).visibility === 'visible')
    const first = keys[0], last = keys.at(-1)
    if (e.shiftKey && (document.activeElement === first || document.activeElement === root)) { e.preventDefault(); last?.focus() }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus() }
  })
  const frame = (now: number) => {
    if (ended || !root.isConnected) { if (!ended) stopArt(); return }
    const dt = Math.min(0.1, (now - last) / 1000); last = now
    t += dt
    nextIn -= dt
    let lineChanged = false
    if (nextIn <= 0 && t < SHIFT_SECS - 8) { newOrder(); nextIn = per.every * (0.7 + Math.random() * 0.6); lineChanged = true }
    for (const ord of orders) if (!ord.warned && ord.patience > 0 && ord.patience / ord.max < 0.25) { ord.warned = true; kitchenCue('warn'); say(`${ord.name} is running out of patience!`) }
    for (const ord of [...orders]) { ord.patience -= dt; if (ord.patience <= 0) { orders.splice(orders.indexOf(ord), 1); lost++; streak = 0; counter.left(ord.id); say(`${ord.name} gave up waiting and left.`); lineChanged = true } }
    if (fry >= 0) { fry += dt / 6; if (fry > 1.18) { fry = -1; fryBtn.textContent = 'Drop fries'; fryArt.lift(1.2, false); fryArt.pop('Burnt', BAD); say('The fries burnt. Lift them sooner.') } }
    if (patty >= 0) { patty += dt / 8; if (patty > 1.2) { patty = -1; flipped = null; grillBtn.textContent = 'Patty on'; grillArt.off(false); grillArt.flipAt = -1; grillArt.pop('Burnt', BAD); say('A patty burnt on the grill.') } }
    if (brew >= 0) { brew += dt / 4.5; if (brew > 1.15) { brew = -1; say0(coffeeBtn, 'Brew coffee'); barArt.out('coffee', false); barArt.pop('Bitter', BAD, 59, 70); say('The coffee over-brewed. Pour it sooner.') } }
    if (steep >= 0) { steep += dt / 6; if (steep > 1.3) { steep = -1; say0(teaBtn, 'Steep tea'); barArt.pop('Stewed', BAD, 160, 70); say('The tea stewed. Pour it sooner.') } }
    if (bake >= 0) { bake += dt / 9; if (bake > 1.25) { bake = -1; say0(pieBtn, 'Pie in'); barArt.out('pie', false); barArt.pop('Burnt', BAD, 261, 70); say('The pie burnt in the oven.') } }
    if (holding) { level += dt / 2.2; if (level > 1.06) { level = 1.07; pourStop() } }
    // Heard as well as seen: a blip the moment the fries are golden, and when the patty is due its flip or its end.
    const fryIn = fry >= FRY_BAND[0] && fry <= FRY_BAND[1]
    if (fryIn && !fryWas) kitchenCue('ready')
    fryWas = fryIn
    const band = flipped ? DONE_BAND : FLIP_BAND
    const grillIn = patty >= band[0] && patty <= band[1]
    if (grillIn && !grillWas) kitchenCue('ready')
    grillWas = grillIn
    if (!lastCued && t >= SHIFT_SECS - 10) { lastCued = true; kitchenCue('last'); say('Ten seconds left: serve the line.'); clock.classList.add('mg-low') }
    const inB = (v: number, b: [number, number]) => v >= b[0] && v <= b[1]
    const cIn = inB(brew, BREW_BAND), tIn = inB(steep, STEEP_BAND), pIn = inB(bake, BAKE_BAND)
    if ((cIn && !coffeeWas) || (tIn && !teaWas) || (pIn && !pieWas)) kitchenCue('ready')
    coffeeWas = cIn; teaWas = tIn; pieWas = pIn
    fryBtn.classList.toggle('mg-tap-now', fryIn)
    grillBtn.classList.toggle('mg-tap-now', grillIn)
    coffeeBtn.classList.toggle('mg-tap-now', cIn)
    teaBtn.classList.toggle('mg-tap-now', tIn || !!poured)
    pieBtn.classList.toggle('mg-tap-now', pIn)
    const fillIn = holding && inB(level, FILL_BAND)
    if (fillIn && !fillWas) kitchenCue('ready')
    fillWas = fillIn
    fillBtn.classList.toggle('mg-tap-now', fillIn)
    shaveBtn.classList.toggle('mg-tap-now', !shaveBtn.hidden && inB(marker(), SPIT_BAND))
    fryArt.cook = fry; grillArt.cook = patty; drinkArt.level = level; barArt.coffee = brew; barArt.tea = steep; barArt.pie = bake
    textAcc += dt
    if (sayFor > 0) { sayFor -= dt; if (sayFor <= 0) sayLine.classList.remove('on') }
    if (lineChanged || textAcc > 0.1) syncLine()
    if (textAcc > 0.1) {
      textAcc = 0
      say0(grill.note, patty < 0 ? 'Flip in the first window, take off in the second.' : !flipped ? (patty >= FLIP_BAND[0] && patty <= FLIP_BAND[1] ? 'Flip now!' : 'Sizzling…') : patty >= DONE_BAND[0] && patty <= DONE_BAND[1] ? 'Done: take it off!' : 'Cooking the other side…')
      say0(spit.note, shaves.length >= 3 ? 'Three shaves in: wrap it.' : 'Tap Shave when the knife is on the gold band.')
      say0(fryer.note, loadStep ? 'Loading the fries: cheese, chicken, sauce. Quick!' : fry < 0 ? 'Two portions a basket. Lift when golden.' : fry < 0.6 ? 'Pale…' : fry < FRY_BAND[0] ? 'Nearly…' : fry <= FRY_BAND[1] ? 'Golden: lift now!' : 'Darkening!')
      say0(cafe.note, poured ? 'Tea poured: add the chin chin.' : brew >= 0 && inB(brew, BREW_BAND) ? 'Coffee: pour now!' : steep >= 0 && inB(steep, STEEP_BAND) ? 'Tea: pour now!' : bake >= 0 && inB(bake, BAKE_BAND) ? 'Pie: take it out!' : brew >= 0 || steep >= 0 || bake >= 0 ? 'Watch the green bands.' : 'Brew, steep or bake, then pour or take out in the band.')
      say0(bar.note, !pick ? 'Pick a drink.' : pick === 'boba' && !pearls ? 'Pearls in first.' : holding ? (inB(level, FILL_BAND) ? 'At the line: tap the cup again.' : 'Tap again at the green line.') : 'Tap the cup to start, then tap again at the line.')
      say0(clock, `${Math.max(0, Math.ceil(SHIFT_SECS - t))}s`)
      say0(till, `${money((earned + tips) * PAY_SCALE)} · ${served} served`)
      const ids = orders.slice(0, 4).map((q) => `${q.name}: ${q.items.map((i) => MENU[i].title).join(', ')}`).join('; ')
      counter.view.c.setAttribute('aria-label', ids ? `At the counter: ${ids}` : 'No one at the counter')
    }
    // Draw at the screen's pace; if the kitchen takes too long to draw on this phone, every other frame instead.
    if (!document.hidden && now - lastDraw >= drawEvery - 3) {
      lastDraw = now
      const c0 = performance.now(), s = c0 / 1000
      counter.draw(s, dpr)
      fryArt.draw(s, FRY_BAND, dpr)
      grillArt.draw(s, flipped ? DONE_BAND : FLIP_BAND, dpr)
      spitArt.draw(s, marker(), SPIT_BAND, dpr)
      drinkArt.draw(s, FILL_BAND, dpr)
      barArt.draw(s, { coffee: BREW_BAND, tea: STEEP_BAND, pie: BAKE_BAND }, dpr)
      costEma += (performance.now() - c0 - costEma) * 0.1
      if (!drawEvery && costEma > 7) drawEvery = 1000 / 30
    }
    if (t >= SHIFT_SECS && !orders.length) return finish(false)
    if (t >= SHIFT_SECS + 20) return finish(false)
    frameId = requestAnimationFrame(frame)
  }
  frameId = requestAnimationFrame(frame)
}
