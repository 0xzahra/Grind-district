// The bounty board on Influencer Row: your own posts, posts from players in the city, and a few from residents,
// so the board is never a blank wall. Players' posts travel over the city's live channel (the same one the market
// uses): a new post is sent to everyone online, and opening the board asks the players online for their latest
// few. Everything received is kept on this device for a week (localStorage, not the save). Cheer and Message are
// the two things you can do with someone else's post; your own posts can be shared or hidden.
import { getSave } from './state.ts'

export type BountyPost = { id: string; text: string; name: string; username: string; at: number; cheers?: number }
type Wire = Record<string, unknown>

const MINE = 'gd.bounties.mine'
const SEEN = 'gd.bounties.seen'
const HIDDEN = 'gd.bounties.hidden'
const CHEERED = 'gd.bounties.cheered'
const WEEK = 7 * 864e5

const read = <T>(k: string, d: T): T => { try { return (JSON.parse(localStorage.getItem(k) || 'null') as T) ?? d } catch { return d } }
const write = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* private mode */ } }
const clean = (s: unknown, max: number) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, max)
const fresh = (p: BountyPost) => Date.now() - p.at < WEEK

let net: { send: (m: Wire) => void; id: () => string } | null = null
let onChange: (() => void) | null = null
let toast: (m: string) => void = () => undefined

export function attachBountyNet(o: { send: (m: Wire) => void; id: () => string; toast: (m: string) => void }): void {
  net = { send: o.send, id: o.id }
  toast = o.toast
}

const me = () => { const s = getSave(); return { name: clean(s.name || s.username || 'Player', 40), username: clean(s.username, 16) } }

/** Your posts: the ones kept on this device plus any still in the activity log (older devices, before the board). */
export function myPosts(): BountyPost[] {
  const local = read<BountyPost[]>(MINE, [])
  const m = me()
  const logged = getSave().activities.filter((a) => a.label === 'Posted a bounty' && a.detail)
    .map((a) => ({ id: `log-${a.id}`, text: a.detail!, name: m.name, username: m.username, at: a.at }))
  const out = [...local]
  for (const l of logged) if (!out.some((p) => p.text.slice(0, 120) === l.text.slice(0, 120) && Math.abs(p.at - l.at) < 864e5)) out.push(l)
  const hidden = new Set(read<string[]>(HIDDEN, []))
  return out.filter((p) => !hidden.has(p.id)).sort((a, b) => b.at - a.at).slice(0, 30)
}

/** Call after a post is accepted (state.postBounty): keep it here and send it to everyone online. */
export function announceBounty(text: string): void {
  const m = me()
  const post: BountyPost = { id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, text: clean(text, 180), name: m.name, username: m.username, at: Date.now() }
  write(MINE, [post, ...read<BountyPost[]>(MINE, [])].slice(0, 30))
  net?.send({ k: 'bounty', p: post })
}

/** Posts from other players, newest first (this device has kept the ones it saw this week). */
export function cityPosts(): BountyPost[] {
  return read<BountyPost[]>(SEEN, []).filter(fresh).sort((a, b) => b.at - a.at).slice(0, 30)
}

const keep = (p: BountyPost) => {
  const all = read<BountyPost[]>(SEEN, []).filter((q) => q.id !== p.id && fresh(q))
  write(SEEN, [p, ...all].slice(0, 40))
}

const asPost = (v: unknown): BountyPost | null => {
  if (!v || typeof v !== 'object') return null
  const o = v as Record<string, unknown>
  const text = clean(o.text, 180), id = clean(o.id, 24), at = Number(o.at)
  if (text.length < 20 || !id || !Number.isFinite(at) || at > Date.now() + 6e4) return null
  return { id, text, name: clean(o.name, 40) || 'Player', username: clean(o.username, 16).toLowerCase().replace(/[^a-z0-9_]/g, ''), at }
}

/** Live messages from the city channel (routed here from main.ts). Returns true when it was a bounty message. */
export function receiveBounty(m: Wire): boolean {
  const k = m.k
  if (k === 'bounty') {
    const p = asPost(m.p)
    if (p && p.username !== me().username) { keep(p); onChange?.() }
    return true
  }
  if (k === 'bounty-ask') {
    // Someone opened the board: answer with your latest three posts from this week.
    const mine = myPosts().filter(fresh).slice(0, 3)
    for (const p of mine) net?.send({ k: 'bounty', p })
    return true
  }
  if (k === 'bounty-cheer') {
    const u = me().username
    if (u && clean(m.to, 16) === u) toast(`${clean(m.name, 40) || 'A player'} cheered your bounty 👏`)
    return true
  }
  return false
}

/** Opening the board asks the players online for their latest posts. */
export function askCity(changed: () => void): () => void {
  onChange = changed
  net?.send({ k: 'bounty-ask' })
  return () => { if (onChange === changed) onChange = null }
}

export function cheered(id: string): boolean { return read<string[]>(CHEERED, []).includes(id) }
export function cheer(p: BountyPost): void {
  if (cheered(p.id)) return
  write(CHEERED, [p.id, ...read<string[]>(CHEERED, [])].slice(0, 200))
  net?.send({ k: 'bounty-cheer', to: p.username, id: p.id, name: me().name })
}
export function hideMine(id: string): void { write(HIDDEN, [id, ...read<string[]>(HIDDEN, [])].slice(0, 100)) }

/** Residents' posts: three a day, the same for everyone, so the board always has something on it. */
const RESIDENT_POSTS: Array<[string, string]> = [
  ['Amara', 'Looking for someone to explain gas fees to my study group in two minutes, no jargon. Practice pay, coffee on me.'],
  ['Tunde', 'Wanted: a one-paragraph review of the Wallets course for new players. Honest is better than nice.'],
  ['Sofia', 'Need a tester for a calmer wallet sketch. Tell me which button confused you first.'],
  ['Kemi', 'Write a thread on how to spot a fake airdrop. Best one gets pinned at the plaza meetup.'],
  ['Musa', 'Find three things on a block explorer about any transaction and explain them in plain words.'],
  ['Lena', 'Run one practice trade with a stop-loss and post what you learned, win or lose.'],
  ['Kwame', 'Help me name a community meetup for builders who are just starting. Short and friendly.'],
  ['Aisha', 'Draw a simple diagram of how a stablecoin keeps its price. Phone photo is fine.'],
  ['Diego', 'Pass any Campus course today and tell the row the one line that stuck with you.'],
  ['Yara', 'Looking for a buddy to check each other’s wallet security settings, step by step.'],
]
export function residentPosts(now = Date.now()): Array<{ name: string; text: string }> {
  const day = Math.floor(now / 864e5)
  return [0, 1, 2].map((i) => { const [name, text] = RESIDENT_POSTS[(day * 3 + i) % RESIDENT_POSTS.length]!; return { name, text } })
}

export const ago = (at: number, now = Date.now()): string => {
  const m = Math.max(0, Math.round((now - at) / 6e4))
  if (m < 1) return 'just now'
  if (m < 60) return `${m} min ago`
  const h = Math.round(m / 60)
  if (h < 24) return `${h} h ago`
  const d = Math.round(h / 24)
  return `${d} day${d === 1 ? '' : 's'} ago`
}
