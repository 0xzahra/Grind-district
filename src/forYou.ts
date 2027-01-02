// For You: a small engine, on this device only, that learns what a player is doing in the city and suggests next
// moves they may not have thought of (owner, 3 Dec: "a good understanding of what players are trying to do, what
// they're trying to build... suggest things that they didn't even think of").
//
// How it works, in plain words:
//  1. It watches what you do: the panels you open, the places you go, lessons, trades, Rug Radar calls, the hour
//     you play. Nothing leaves the phone, and it reads the save without ever writing to it.
//  2. It works out what you seem to be building (a trader's eye, a Web3 career, an income, a crew...) from that,
//     with old habits fading over about a week so it follows you as you change.
//  3. It picks ideas that connect what you do with something you have not tried yet ("you trade a lot: the Risk
//     lesson shows how to size a trade"), never one you have already done.
//  4. It adapts: an idea you open makes its kind more likely; "Not for me" hides it for two weeks and turns that kind
//     down. Ideas you keep skipping fade by themselves.
// Every step is wrapped so a fault here can never break the menu or the game.

import { getSave } from './state.ts'
import { lockReason, nextMission } from './worlds.ts'
import { SKILL_META, type SkillId } from './logic.ts'

export type Goal = 'trader' | 'learner' | 'builder' | 'earner' | 'social' | 'creator' | 'explorer'
const GOALS: Goal[] = ['trader', 'learner', 'builder', 'earner', 'social', 'creator', 'explorer']
/** What each kind of player seems to be building, said back to them. */
const BUILDING: Record<Goal, string> = {
  trader: "a trader's eye", learner: 'a CV that proves what you know', builder: 'a path into Web3 work',
  earner: 'an income in the city', social: 'a crew to learn with', creator: 'a look and a following', explorer: 'the whole map',
}
const NAME: Record<Goal, string> = { trader: 'Trader', learner: 'Scholar', builder: 'Builder', earner: 'Earner', social: 'Connector', creator: 'Creator', explorer: 'Explorer' }

const KEY = 'gd.fy.v1'
const DAY = 86_400_000
const HALF_LIFE = 7 * DAY
type Store = {
  /** what → [weight (fades with a week's half-life), last time] */
  e: Record<string, [number, number]>
  /** plays per hour of the day */
  h: number[]
  /** idea → [times opened, last time] */
  tap: Record<string, [number, number]>
  /** idea → when "Not for me" was tapped */
  nope: Record<string, number>
  /** idea → [times shown, last time] */
  shown: Record<string, [number, number]>
  /** learned lean per kind of player, from what was opened and turned down */
  lean: Partial<Record<Goal, number>>
}
const blank = (): Store => ({ e: {}, h: Array.from({ length: 24 }, () => 0), tap: {}, nope: {}, shown: {}, lean: {} })
let mem: Store | null = null
const load = (): Store => {
  if (mem) return mem
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Store | null
    mem = s && typeof s === 'object' && s.e && Array.isArray(s.h) && s.h.length === 24 ? { ...blank(), ...s } : blank()
  } catch { mem = blank() }
  return mem
}
let saveTimer = 0
/** Writes are batched (once a second at most), so watching costs nothing while you play. */
const persist = () => {
  if (saveTimer) return
  saveTimer = window.setTimeout(() => {
    saveTimer = 0
    try {
      const s = load()
      // Keep it small: drop faint, old entries.
      const now = Date.now()
      for (const [k, [w, at]] of Object.entries(s.e)) if (w * 0.5 ** ((now - at) / HALF_LIFE) < 0.05 && now - at > 30 * DAY) delete s.e[k]
      localStorage.setItem(KEY, JSON.stringify(s))
    } catch { /* private mode: this session only */ }
  }, 1000)
}
const faded = (k: string, now = Date.now()): number => { const r = load().e[k]; return r ? r[0] * 0.5 ** ((now - r[1]) / HALF_LIFE) : 0 }
const ever = (k: string): boolean => Boolean(load().e[k])

/** Note something the player did ("panel:trade", "place:McGrind", "go:radar", "course_start"...). */
export function observe(what: string, weight = 1): void {
  try {
    if (!what || what.length > 60) return
    const s = load(), now = Date.now()
    s.e[what] = [faded(what, now) + weight, now]
    // The hour counts once per ten minutes, so one long sitting does not drown the rest.
    const lastHour = s.e['~hour']?.[1] ?? 0
    if (now - lastHour > 10 * 60_000) { s.h[new Date(now).getHours()]! += 1; s.e['~hour'] = [1, now] }
    persist()
  } catch { /* never break the game */ }
}

// ---------------------------------------------------------------- what the save and the device already say
type Facts = {
  passed: Set<SkillId>; trades: number; gigs: number; social: number; money: number; coins: number; stakes: number
  ledger: number; radarTotal: number; radarRight: number; places: number; streak: number; lessonToday: boolean
  hour: number; night: boolean; morning: boolean; online: number; style: string; next: SkillId | undefined
}
const readJson = <T>(k: string): T | null => { try { return JSON.parse(localStorage.getItem(k) ?? 'null') as T | null } catch { return null } }
function facts(): Facts {
  const save = getSave()
  const since = Date.now() - 14 * DAY
  const act = (kind: string) => save.activities.filter((a) => a.kind === kind && a.at >= since).length
  const passed = new Set(Object.entries(save.skills).filter(([, v]) => v?.passed).map(([k]) => k as SkillId))
  const radar = readJson<{ total?: number; right?: number }>('gd.radar.stats') ?? {}
  const ls = readJson<{ n?: number; last?: string }>('gd.lessonStreak') ?? {}
  const today = new Date().toISOString().slice(0, 10)
  const s = load()
  const hours = s.h, total = hours.reduce((a, b) => a + b, 0) || 1
  const nightShare = [21, 22, 23, 0, 1, 2, 3, 4].reduce((a, h) => a + (hours[h] ?? 0), 0) / total
  const hour = new Date().getHours()
  let style = 'read'
  try { style = localStorage.getItem('gd.learnStyle') ?? 'read' } catch { /* */ }
  return {
    passed, trades: act('trade'), gigs: act('gig'), social: act('social'), money: act('money'),
    coins: Object.values(save.coins ?? {}).filter((h) => (h?.qty ?? 0) > 0).length, stakes: save.stakes?.length ?? 0,
    // Calls made today count at once (the Radar's own tally only grows when results come in).
    ledger: save.ledger, radarTotal: Math.max(radar.total ?? 0, Math.round(load().e['radar_call']?.[0] ?? 0)), radarRight: radar.right ?? 0,
    places: Object.keys(s.e).filter((k) => k.startsWith('place:')).length,
    streak: ls.n ?? 0, lessonToday: ls.last === today,
    hour, night: total > 5 && nightShare > 0.45, morning: hour >= 5 && hour < 11,
    online: Math.max(1, Number(document.documentElement.dataset.online || '1') || 1), style, next: nextMission(),
  }
}

// ---------------------------------------------------------------- what the player seems to be building
const SIGNALS: Array<[RegExp, Partial<Record<Goal, number>>]> = [
  [/^panel:(trade|trench)$|^place:Trading floor$|^go:radar$|^radar_call$/, { trader: 1 }],
  [/^panel:learn$|^course_start$|^place:Campus$/, { learner: 1 }],
  [/^course_complete$|^cert_viewed$/, { learner: 1.5 }],
  [/^go:(roles|chains)$|^panel:diploma$|^place:Chain Gallery$|^panel:bounty$/, { builder: 1 }],
  [/^place:(McGrind|Grind Market)$|^panel:(market|kiosk|dealer)$/, { earner: 1 }],
  [/^go:(players|messages|chat)$|^panel:(club|society|conference)$|^place:(Barakah Club|Grind Café|McGrind coffee bar)$/, { social: 1 }],
  [/^go:gallery$|^panel:(gadgets|boutique|salon|cards)$|^place:Meme Gallery$|^cert_shared$|^cv_shared$|^share_click$/, { creator: 1 }],
  [/^panel:city$|^place:/, { explorer: 0.5 }],
]
export function goals(f: Facts = facts()): Record<Goal, number> {
  const g = Object.fromEntries(GOALS.map((k) => [k, 0.15])) as Record<Goal, number>
  const now = Date.now()
  for (const k of Object.keys(load().e)) {
    if (k.startsWith('~')) continue
    const w = faded(k, now)
    for (const [re, add] of SIGNALS) if (re.test(k)) for (const [goal, v] of Object.entries(add)) g[goal as Goal] += w * (v ?? 0)
  }
  // The save fills in what this device did not see (another phone, before this update).
  g.trader += Math.min(6, f.trades * 0.6 + f.coins * 0.5 + f.radarTotal * 0.3)
  g.learner += Math.min(6, f.passed.size * 0.5)
  g.earner += Math.min(5, f.gigs * 0.7)
  g.social += Math.min(4, f.social * 0.6)
  g.explorer += Math.min(3, f.places * 0.3)
  // What the player taught it by opening ideas and turning them down.
  for (const k of GOALS) g[k] = Math.max(0.05, g[k] * (1 + (load().lean[k] ?? 0)))
  const sum = GOALS.reduce((a, k) => a + g[k], 0)
  for (const k of GOALS) g[k] /= sum
  return g
}
/** "You play like a Trader with a Builder streak", "you are building a trader's eye". */
export function portrait(g = goals()): { line: string; building: string; top: Goal } {
  const order = [...GOALS].sort((a, b) => g[b] - g[a])
  const top = order[0]!, second = order[1]!
  const clear = g[top] > 0.24
  const line = !clear ? 'Still getting to know you: try a few things and this card learns.' : g[second] > g[top] * 0.7 ? `You play like a ${NAME[top]} with a ${NAME[second]} streak.` : `You play like a ${NAME[top]}.`
  return { line, building: clear ? BUILDING[top] : '', top }
}

// ---------------------------------------------------------------- the ideas
export type Idea = { id: string; icon: string; title: string; why: string; go: string; key: string }
type Def = {
  id: string; icon: string; key?: string; goals: Partial<Record<Goal, number>>
  when: (f: Facts) => boolean
  title: (f: Facts) => string; why: (f: Facts) => string; go: (f: Facts) => string
  /** extra weight when the moment fits (time of day, a streak at risk) */
  moment?: (f: Facts) => number
}
const open = (id: SkillId) => { try { return !lockReason(id) } catch { return false } }
const t = (id: SkillId) => SKILL_META[id]?.title ?? 'the next lesson'
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`
const IDEAS: Def[] = [
  { id: 'risk', icon: '🛡️', goals: { trader: 1 }, when: (f) => f.trades >= 2 && !f.passed.has('risk') && open('risk'),
    title: () => 'The one rule pro traders never skip', why: (f) => `You made ${plural(f.trades, 'practice trade')} lately. The Risk lesson shows how to size a trade so one bad call cannot wipe you out.`, go: () => 'course:risk', key: 'Learn it' },
  { id: 'radar', icon: '🚨', goals: { trader: 1, learner: 0.3 }, when: (f) => f.radarTotal < 3,
    title: () => 'Call three brand-new tokens today', why: (f) => f.trades ? 'You like markets. Rug Radar trains the eye that matters most: spotting a rug before it happens. Results tomorrow.' : 'Three real Base tokens born today. Call rug, drop or holds, and see tomorrow who was right.', go: () => 'radar', key: 'Open Rug Radar' },
  { id: 'solcheck', icon: '🔎', goals: { trader: 1, builder: 0.4 }, when: (f) => f.radarTotal >= 3 && !f.passed.has('solCheck') && open('solCheck'),
    title: () => 'Check a token yourself before you call it', why: (f) => `You have made ${plural(f.radarTotal, 'Rug Radar call')}${f.radarTotal ? `, ${f.radarRight} right` : ''}. This lesson teaches the three checks that catch most rugs.`, go: () => 'course:solCheck', key: 'Learn the checks' },
  { id: 'stake', icon: '🌱', goals: { trader: 0.8, earner: 0.6 }, when: (f) => f.coins >= 1 && f.stakes === 0,
    title: () => 'Let idle coins work', why: (f) => `You hold ${plural(f.coins, 'coin')} that just sit there. Practice staking shows how yield works, and what can go wrong.`, go: () => 'panel:trade', key: 'Open Trade' },
  { id: 'cv', icon: '📄', goals: { learner: 1, creator: 0.6 }, when: (f) => f.passed.size >= 2 && !ever('cv_shared') && !ever('cert_shared'),
    title: () => 'Your CV is ready to show', why: (f) => `${plural(f.passed.size, 'lesson')} passed and each one is on your CV with a certificate. One tap shares it.`, go: () => 'panel:profile', key: 'See my CV' },
  { id: 'diploma', icon: '🎓', goals: { learner: 1, builder: 0.5 }, when: (f) => f.passed.size >= 3 && !ever('panel:diploma'),
    title: () => 'See how close you are to the diploma', why: (f) => `With ${plural(f.passed.size, 'lesson')} done you are on your way. The diploma page shows what is left.`, go: () => 'panel:diploma', key: 'Open Diploma' },
  { id: 'watch', icon: '🎬', goals: { learner: 1 }, when: (f) => f.style === 'read' && !!f.next && f.passed.size >= 1,
    title: () => 'Watch a lesson like a short film', why: (f) => `Next up: ${t(f.next!)}. In Watch, Zahra talks you through it with captions, card after card. Nothing to tap.`, go: (f) => `style:watch:${f.next}`, key: 'Watch it' },
  { id: 'listen-night', icon: '🌙', goals: { learner: 0.8 }, when: (f) => f.night && !f.lessonToday && !!f.next, moment: (f) => (f.hour >= 21 || f.hour < 4 ? 1.2 : 0),
    title: () => 'Wind down with a lesson read to you', why: (f) => `You mostly play at night. Put Listen on and let Zahra read ${t(f.next!)} to you.`, go: (f) => `style:listen:${f.next}`, key: 'Listen' },
  { id: 'streak', icon: '🔥', goals: { learner: 1 }, when: (f) => f.streak >= 2 && !f.lessonToday && !!f.next, moment: () => 1.5,
    title: (f) => `Keep your ${f.streak}-day lesson streak`, why: (f) => `One lesson today keeps it alive. ${t(f.next!)} takes a few minutes.`, go: (f) => `course:${f.next}`, key: 'Keep it going' },
  { id: 'group', icon: '👥', goals: { social: 1, learner: 0.4 }, when: (f) => f.passed.size >= 1 && !ever('group_quiz') && !!f.next,
    title: () => 'Quiz a friend on one phone', why: () => 'Group mode turns any lesson into a quiz for 2 to 4 people. Pass the phone, answer in secret, see who knows it best.', go: (f) => `style:group:${f.next}`, key: 'Try Group' },
  { id: 'roles', icon: '🧭', goals: { builder: 1, learner: 0.5 }, when: (f) => (f.passed.size >= 3 || faded('go:chains') > 0.5) && !ever('go:roles'),
    title: () => 'Find the Web3 job that fits you', why: () => 'The Builders Hub maps real Web3 roles to what you already know, with the slang each one uses.', go: () => 'roles', key: 'Open Builders Hub' },
  { id: 'chains', icon: '⛓️', goals: { builder: 1, trader: 0.4 }, when: (f) => (f.passed.has('chainTypes') || f.trades >= 3) && !ever('go:chains'),
    title: () => 'Tour every big blockchain, live', why: (f) => (f.trades >= 3 ? 'You trade coins from many chains. The Chain Atlas shows what each chain is good at, with live numbers.' : 'You learned how chains differ. The Chain Atlas puts every big one side by side, live.'), go: () => 'chains', key: 'Open Chain Atlas' },
  { id: 'mcgrind', icon: '🍔', goals: { earner: 1 }, when: (f) => f.ledger < 25 && !ever('place:McGrind'),
    title: () => 'Earn cash with a McGrind shift', why: (f) => `You have $${Math.max(0, Math.floor(f.ledger))} to play with. A shift at McGrind pays in-game cash for cooking and serving.`, go: () => 'place:McGrind', key: 'Go to McGrind' },
  { id: 'stall', icon: '🧺', goals: { earner: 1, creator: 0.4 }, when: (f) => f.gigs >= 2 && !ever('panel:market') && !ever('place:Grind Market'),
    title: () => 'Run your own market stall', why: (f) => `${plural(f.gigs, 'gig')} done: you know how to earn. A stall at Grind Market lets you set your own prices.`, go: () => 'place:Grind Market', key: 'Go to the market' },
  { id: 'bounty', icon: '🎯', goals: { builder: 0.8, earner: 0.8 }, when: (f) => (f.passed.size >= 2 || f.gigs >= 1) && !ever('tool:post-meme'),
    title: () => 'Send a meme to the group chat', why: () => 'Pick a ready-made Grind District meme. No editor or city trip needed.', go: () => 'tool:post-meme', key: 'Post a meme' },
  { id: 'players', icon: '👋', goals: { social: 1 }, when: (f) => f.online > 1, moment: (f) => Math.min(1, (f.online - 1) * 0.3),
    title: (f) => `${plural(f.online - 1, 'other player')} ${f.online - 1 === 1 ? 'is' : 'are'} in the city now`, why: () => 'Say hi, visit a home, or ask someone to quiz you. People who learn together come back more.', go: () => 'players', key: 'See who is here' },
  { id: 'gallery', icon: '🖼️', goals: { creator: 1 }, when: () => !ever('go:gallery'),
    title: () => 'Collect the city in cards', why: () => 'Every place you visit can earn a collectible card. The Collectors\' Gallery shows which you still miss.', go: () => 'gallery', key: 'Open the gallery' },
  { id: 'drone', icon: '🚁', goals: { creator: 1, explorer: 0.6 }, when: () => !ever('panel:gadgets'),
    title: () => 'Shoot the city from the sky', why: () => 'Fly a drone for aerial photos and video of your city, then share them.', go: () => 'panel:gadgets', key: 'Open gadgets' },
  { id: 'raceway', icon: '🚝', goals: { explorer: 1 }, when: (f) => f.places < 5 && !ever('place:Raceway'),
    title: () => 'Ride the monorail to the Raceway', why: (f) => `You have seen ${plural(f.places, 'place')} so far. The far side of the city has the Raceway, the yacht and more.`, go: () => 'place:Raceway', key: 'Go there' },
  { id: 'quests', icon: '✅', goals: { learner: 0.5, earner: 0.5, trader: 0.3 }, when: (f) => f.morning, moment: () => 0.6,
    title: () => "Start the day with today's quests", why: () => 'Three quick ones, fresh this morning. A good warm-up before anything bigger.', go: () => 'quests', key: 'See quests' },
  { id: 'bank', icon: '🏦', goals: { earner: 0.6, trader: 0.4 }, when: () => (ever('place:Masjid') || ever('panel:prayer') || ever('panel:prayertimes')) && !ever('place:Grind Bank'),
    title: () => "Grind Bank's interest-free account", why: () => 'A profit-sharing savings account that fits a halal way of banking, with earned in-game cash.', go: () => 'place:Grind Bank', key: 'Go to the bank' },
  { id: 'etiquette', icon: '🎩', goals: { social: 0.7, creator: 0.7 }, when: (f) => (f.social >= 2 || ever('panel:boutique')) && !ever('place:Etiquette House'),
    title: () => 'Carry yourself like a pro', why: () => 'Etiquette House teaches posture and manners for meetings and events, the part of networking nobody teaches.', go: () => 'place:Etiquette House', key: 'Go there' },
  { id: 'defi', icon: '💧', goals: { trader: 1, builder: 0.4 }, when: (f) => (f.passed.has('defi') || f.passed.has('liquidity')) && f.trades < 3,
    title: () => 'Try what you learned at the DeFi desk', why: () => 'You passed the DeFi lessons. The DeFi desk lets you add liquidity and swap with real prices and earned cash.', go: () => 'panel:trade', key: 'Open Trade' },
  { id: 'first', icon: '🎓', goals: { learner: 1 }, when: (f) => f.passed.size === 0 && !!f.next,
    title: (f) => t(f.next!), why: () => 'Pass this lesson to add it to your in-game CV.', go: (f) => `course:${f.next}`, key: 'Start' },
]

/** The best ideas for right now, best first. */
export function ideas(n = 3): Idea[] {
  try {
    const f = facts(), g = goals(f), s = load(), now = Date.now()
    const scored: Array<[number, Idea]> = []
    for (const d of IDEAS.filter((x) => x.id !== 'solcheck')) { // token-check lesson hidden
      let ok = false
      try { ok = d.when(f) } catch { ok = false }
      if (!ok) continue
      if (now - (s.nope[d.id] ?? 0) < 14 * DAY) continue
      let score = GOALS.reduce((a, k) => a + g[k] * (d.goals[k] ?? 0), 0) * 3
      score += d.moment?.(f) ?? 0
      // Shown often and never opened: let it rest. Opened before: a little less, it is not new any more.
      const [shownN, shownAt] = s.shown[d.id] ?? [0, 0]
      const tapped = s.tap[d.id]?.[0] ?? 0
      if (!tapped && now - shownAt < 7 * DAY) score -= Math.min(1.5, shownN * 0.12)
      if (tapped) score -= 0.4
      // A pinch of variety from the day, so the card is not frozen on one idea.
      score += ((hash(d.id + new Date().toDateString()) % 100) / 100) * 0.25
      scored.push([score, { id: d.id, icon: d.icon, title: d.title(f), why: d.why(f), go: d.go(f), key: d.key ?? 'Open' }])
    }
    return scored.sort((a, b) => b[0] - a[0]).slice(0, n).map(([, i]) => i)
  } catch { return [] }
}
const hash = (x: string) => { let h = 2166136261; for (let i = 0; i < x.length; i++) { h ^= x.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0 } return h }

const goalsOf = (id: string) => IDEAS.find((d) => d.id === id)?.goals ?? {}
const nudgeLean = (id: string, by: number) => {
  const s = load()
  for (const [k, v] of Object.entries(goalsOf(id))) s.lean[k as Goal] = Math.max(-0.6, Math.min(1.5, (s.lean[k as Goal] ?? 0) + by * (v ?? 0)))
}
export function markShown(id: string): void { try { const s = load(), r = s.shown[id] ?? [0, 0]; s.shown[id] = [r[0] + 1, Date.now()]; persist() } catch { /* */ } }
/** The player opened an idea: more of that kind. */
export function markTapped(id: string): void { try { const s = load(), r = s.tap[id] ?? [0, 0]; s.tap[id] = [r[0] + 1, Date.now()]; nudgeLean(id, 0.25); persist() } catch { /* */ } }
/** "Not for me": hide it for two weeks and turn that kind down a little. */
export function markNope(id: string): void { try { load().nope[id] = Date.now(); nudgeLean(id, -0.2); persist() } catch { /* */ } }

/** Carry out an idea: open the lesson (in the chosen way to learn), a panel, a place or a page. */
export function act(go: string): void {
  try {
    if (go.startsWith('style:')) {
      const [, style, id] = go.split(':')
      try { if (style) localStorage.setItem('gd.learnStyle', style) } catch { /* */ }
      if (style === 'group') observe('group_quiz')
      window.dispatchEvent(new CustomEvent('gd:course', { detail: id }))
      return
    }
    if (go.startsWith('course:')) { window.dispatchEvent(new CustomEvent('gd:course', { detail: go.slice(7) })); return }
    window.dispatchEvent(new CustomEvent('gd:follow', { detail: go }))
  } catch { /* never break the menu */ }
}

// ---------------------------------------------------------------- the card in the menu
const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = ''): HTMLElementTagNameMap[K] => {
  const n = document.createElement(tag)
  if (cls) n.className = cls
  if (text) n.textContent = text
  return n
}
// Keep the next unlocked lesson within reach, without duplicating the
// activity that rotates below it. New players can still choose another idea.
function menuIdeas(featured?: string): Idea[] {
  const options = ideas(IDEAS.length)
  const next = nextMission()
  const list: Idea[] = []
  if (next) {
    const retry = (getSave().skills[next]?.tries ?? 0) > 0
    const first = options.find(i => i.id === 'first')
    const lesson = first ?? {
      id: 'next', icon: '🎓', title: t(next), why: 'Next up at Campus', go: 'course:' + next, key: 'Continue',
    }
    list.push(retry ? { ...lesson, key: 'Retry', why: 'Try the lesson again to add it to your CV.' } : lesson)
  }
  for (const idea of options) {
    if (list.length === 4) break
    if (idea.go !== featured && !list.some(item => item.go === idea.go)) list.push(idea)
  }
  return list
}

export const forYouPreview = (destination?: string) => menuIdeas(destination)[0]?.title

export function paintForYou(card: HTMLElement, featuredDestination?: string): void {
  try {
    const featured = card.parentElement?.querySelector<HTMLElement>('#cc-featured')
    const list = menuIdeas(document.body.classList.contains('first-entry') ? undefined : featuredDestination ?? featured?.dataset.destination)
    if (!list.length) { card.hidden = true; return }
    card.hidden = false
    const p = portrait()
    const head = el('div', 'fy-head')
    if (p.building) {
      const info = el('details', 'fy-context')
      info.append(el('summary', '', NAME[p.top]), el('p', '', p.line + ' You’re building ' + p.building + '.'))
      head.append(info)
    }
    const another = el('button', 'fy-alt', 'Another idea')
    another.type = 'button'
    another.hidden = list.length < 2
    head.append(another)
    const go = el('button', 'fy-go')
    go.type = 'button'
    const ico = el('span', 'fy-ico'); ico.setAttribute('aria-hidden', 'true')
    const words = el('span', 'fy-words')
    const title = el('b', 'fy-title')
    const why = el('span', 'fy-why')
    words.setAttribute('aria-live', 'polite')
    words.append(title, why)
    const key = el('span', 'fy-action')
    go.append(ico, words, key)
    let index = 0
    const draw = () => {
      const idea = list[index]!
      markShown(idea.id)
      ico.textContent = idea.icon
      title.textContent = idea.title
      why.textContent = idea.why
      key.textContent = idea.key
      go.classList.toggle('long-label', idea.key.length > 9)
      go.onclick = (e) => { e.stopPropagation(); markTapped(idea.id); observe(`idea:${idea.id}`); act(idea.go) }
    }
    another.onclick = (e) => { e.stopPropagation(); index = (index + 1) % list.length; draw() }
    draw()
    card.replaceChildren(head, go)
  } catch { card.hidden = true }
}

/** Start watching: panel opens, lessons, shares and Rug Radar calls arrive as one window event (links, places and
 *  menu keys are noted by main.ts as they happen). */
export function startForYou(): void {
  try {
    window.addEventListener('gd:did', (e) => observe(String((e as CustomEvent).detail ?? '')))
    observe('session')
  } catch { /* */ }
}
