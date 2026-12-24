// Public aggregate stats for the Online pill. Counts only: no names, emails, or wallet addresses leave this file.
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { standalonePracticeProps } from '../src/standalonePracticeModel.js'

export const STATS_EVENT_NAMES = [
  'first_visit', 'session_start', 'signup', 'course_start', 'course_complete', 'cert_shared', 'cert_minted',
  'cv_shared', 'share_click', 'transfer', 'topup_attempt',
  'opened_page', 'guest_play', 'account_created', 'first_lesson',
  'sign_in', 'logout', 'account_deleted', 'wallet_connected',
  'step', 'session_length', 'return_session', 'first_course_start', 'first_course_complete', 'cv_updated', 'cert_viewed', 'practice_start', 'practice_complete',
] as const

export type PublicStats = {
  registered: number
  signups: number
  signIns: number
  activeToday: number
  agentsRegistered: number
  agentsOnline: number
  mintsBase: number
  baseSource: 'rpc' | 'events' | 'unavailable'
  mintsNear: number
  mintsNearNetwork: 'testnet' | 'mainnet'
  walletConnections: number
  walletsFrom: 'privy' | 'events' | 'none'
  /** Of walletConnections (when read from Privy): wallets the game made by itself at sign-up (one per player, so
   *  they say nothing about crypto use), and wallets players connected themselves (MetaMask, Phantom, ...). */
  gameWallets?: number
  ownWallets?: number
  cloudSaves: number
  cloudSavesToday: number
  logouts: number
  deletions: number
  /** Learning, counts only: players with at least one course passed, courses passed in all, server certificate
   *  records, and players who saved progress in the last seven days on a later day than they joined. */
  /** Visitors, counts only: browsers that ever opened the game (first_visit fires once per browser), new
   *  ones since midnight Lagos time, and page opens today (session_start, title screen included). */
  visitorsAll?: number
  newVisitorsToday?: number
  visitsToday?: number
  /** Accounts made by signing in with a NEAR wallet (players rows keyed near:<account>). */
  nearAccounts?: number
  learners?: number
  lessonsPassed?: number
  certificates?: number
  returning7d?: number
}

const STATS_TTL_MS = 45_000
const SLOW_TTL_MS = 5 * 60_000
const FETCH_MS = 2_500

type Cache<T> = { at: number; value: T }
let statsCache: Cache<PublicStats> | null = null
let mintCache: Cache<{ base: number; near: number; network: 'testnet' | 'mainnet'; baseSource: 'rpc' | 'events' | 'unavailable'; from: 'rpc' | 'events' }> | null = null
let privyCache: Cache<{ users: number; wallets: number; game: number; own: number } | null> | null = null
type Learning = Pick<PublicStats, 'learners' | 'lessonsPassed' | 'certificates' | 'returning7d'>
let learnCache: Cache<Learning | null> | null = null

/** Learning numbers from the synced saves, the certificate records and the visit events. Cached five minutes. */
async function learningStats(db: SupabaseClient): Promise<Learning | null> {
  if (learnCache && Date.now() - learnCache.at < SLOW_TTL_MS) return learnCache.value
  // Three small reads (one row per player, plus a count), so this answers well inside the stats call.
  const [saves, certs, players] = await Promise.all([
    db.from('player_progress').select('privy_user_id, updated_at, skills:save->skills', { count: 'exact' }).limit(10000),
    db.from('certificates').select('cert_id', { count: 'exact', head: true }),
    db.from('players').select('privy_user_id, created_at', { count: 'exact' }).limit(10000),
  ])
  if (saves.error && certs.error) { learnCache = { at: Date.now(), value: null }; return null }
  const joined = new Map<string, number>()
  for (const p of (players.data ?? []) as Array<{ privy_user_id?: string; created_at?: string }>) if (p.privy_user_id && p.created_at) joined.set(p.privy_user_id, Date.parse(p.created_at))
  const weekAgo = Date.now() - 7 * 86_400_000
  let learners = 0, lessonsPassed = 0, returning7d = 0
  for (const row of (saves.data ?? []) as Array<{ privy_user_id?: string; updated_at?: string; skills?: Record<string, { passed?: boolean } | null> | null }>) {
    const n = Object.values(row.skills ?? {}).filter((x) => x?.passed === true).length
    if (n > 0) { learners += 1; lessonsPassed += n }
    // Came back: progress saved in the last seven days, on a later day than the account was made.
    const seen = Date.parse(String(row.updated_at ?? '')), made = joined.get(String(row.privy_user_id ?? ''))
    if (Number.isFinite(seen) && made !== undefined && seen >= weekAgo && lagosDayStart(seen) !== lagosDayStart(made)) returning7d += 1
  }
  // A missing or server-truncated query is not a measured zero.
  const saved = !saves.error && saves.data && saves.data.length === saves.count
  const joinedAll = !players.error && players.data && players.data.length === players.count
  const value: Learning = {
    ...(saved ? { learners, lessonsPassed } : {}),
    ...(certs.error || certs.count == null ? {} : { certificates: certs.count }),
    ...(saved && joinedAll ? { returning7d } : {}),
  }
  learnCache = { at: Date.now(), value }
  return value
}

const TIGHT_EVENTS = new Set(['sign_in', 'logout', 'account_deleted', 'wallet_connected', 'account_created'])
const TIGHT_KEYS = new Set(['via', 'source'])

export function publicEventProps(name: string, props: Record<string, unknown>): Record<string, unknown> {
  if ((name === 'practice_start' || name === 'practice_complete') && Object.hasOwn(props, 'lab')) return standalonePracticeProps(props.lab) ?? {}
  const out: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(props)) {
    if ((name === 'practice_start' || name === 'practice_complete') && k !== 'course') continue
    if (/user|email|address|wallet|username|privy/i.test(k) && k !== 'via') continue
    if (TIGHT_EVENTS.has(name) && !TIGHT_KEYS.has(k)) continue
    if (typeof v === 'string') out[k] = v.slice(0, 80)
    else if (typeof v === 'number' || typeof v === 'boolean') out[k] = v
  }
  return out
}

export function lagosDayStart(nowMs = Date.now()): string {
  const now = new Date(nowMs + 3_600_000)
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()) - 3_600_000).toISOString()
}

function dbClient(url: string, key: string): SupabaseClient {
  return createClient(url, key, { auth: { persistSession: false } })
}

const count = (r: { count: number | null } | { count?: number | null }) => r.count ?? 0

export async function insertAnalyticsEvent(db: SupabaseClient, name: (typeof STATS_EVENT_NAMES)[number], props: Record<string, unknown> = {}): Promise<void> {
  // Never put identities in props. Callers must already have stripped them.
  const clean: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(props)) {
    if (/user|email|address|wallet|name|id/i.test(k)) continue
    if (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean') clean[k] = typeof v === 'string' ? v.slice(0, 40) : v
  }
  const { error } = await db.from('events').insert({ name, anon_id: '', session_id: '', props: clean, client_at: new Date().toISOString() })
  if (error) throw error
}

/** Count a view of a public certificate or CV page (bots and link previews left out). Never throws, never waits long. */
export async function countPageView(kind: 'cert' | 'cv', userAgent: string, valid: boolean): Promise<void> {
  if (!valid || /bot|crawl|spider|preview|facebookexternalhit|slack|discord|whatsapp|telegram|embed|curl|python|headless/i.test(userAgent)) return
  const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) return
  await timeout(insertAnalyticsEvent(dbClient(url, key), 'cert_viewed', { page: kind }).catch(() => undefined), 800)
}

async function eventCount(db: SupabaseClient, name: string): Promise<number> {
  const r = await db.from('events').select('id', { count: 'exact', head: true }).eq('name', name)
  return count(r)
}

async function eventCountSince(db: SupabaseClient, name: string, since: string): Promise<number | null> {
  const r = await db.from('events').select('id', { count: 'exact', head: true }).eq('name', name).gte('created_at', since)
  return r.error ? null : count(r)
}

/** Browsers, each counted once by their random visitor id, across every visit event (first visit, opened page,
 *  session start). The first-visit event went missing from 9 to 19 Nov, so it cannot be counted on alone. */
const VISIT_EVENTS = ['first_visit', 'opened_page', 'session_start']
async function visitorIds(db: SupabaseClient, since?: string): Promise<Set<string> | null> {
  const ids = new Set<string>()
  for (let page = 0; page < 60; page++) {
    let q = db.from('events').select('anon_id').in('name', VISIT_EVENTS)
    if (since) q = q.gte('created_at', since)
    const r = await q.order('id', { ascending: true }).range(page * 1000, page * 1000 + 999)
    if (r.error) return page ? ids : null
    for (const row of r.data ?? []) { const a = String((row as { anon_id?: string }).anon_id ?? ''); if (a && a !== 'unknown') ids.add(a) }
    if ((r.data ?? []).length < 1000) break
  }
  return ids
}
let visitorsCache: Cache<number | null> | null = null
async function visitorsAllTime(db: SupabaseClient): Promise<number | null> {
  if (visitorsCache && Date.now() - visitorsCache.at < SLOW_TTL_MS) return visitorsCache.value
  const value = (await visitorIds(db).catch(() => null))?.size ?? null
  visitorsCache = { at: Date.now(), value }
  return value
}
/** New visitors today: browsers seen today that were never seen before today. */
async function newVisitorsSince(db: SupabaseClient, since: string): Promise<number | null> {
  const today = await visitorIds(db, since)
  if (!today) return null
  const list = [...today], before = new Set<string>()
  for (let i = 0; i < list.length; i += 60) {
    const chunk = list.slice(i, i + 60)
    const r = await db.from('events').select('anon_id').in('anon_id', chunk).lt('created_at', since).in('name', VISIT_EVENTS).limit(20000)
    if (r.error) return null
    for (const row of r.data ?? []) before.add(String((row as { anon_id?: string }).anon_id ?? ''))
  }
  return list.filter((a) => !before.has(a)).length
}

async function uniqueActiveToday(db: SupabaseClient, since: string): Promise<number> {
  const r = await db.from('events').select('anon_id').gte('created_at', since).in('name', ['session_start', 'first_visit', 'sign_in']).limit(5000)
  return new Set((r.data ?? []).map((row) => String((row as { anon_id?: string }).anon_id ?? '')).filter(Boolean)).size
}

async function mintEventsByChain(db: SupabaseClient): Promise<{ base: number; near: number; available: boolean }> {
  const events = (chain: string) => db.from('events').select('id', { count: 'exact', head: true }).eq('name', 'cert_minted').eq('props->>chain', chain)
  const [base, near] = await Promise.all([events('base'), events('near')])
  return { base: base.count ?? 0, near: near.count ?? 0, available: !base.error && base.count != null }
}

async function timeout<T>(p: Promise<T>, ms: number): Promise<T | null> {
  return Promise.race([p, new Promise<null>((resolve) => setTimeout(() => resolve(null), ms))])
}

export async function baseTotalSupply(contract: string): Promise<number | null> {
  try {
    const r = await timeout(fetch('https://mainnet.base.org', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'eth_call', params: [{ to: contract, data: '0x18160ddd' }, 'latest'] }),
    }), FETCH_MS)
    if (!r || !r.ok) return null
    const j = await r.json() as { result?: string }
    if (typeof j.result !== 'string' || !/^0x[0-9a-f]{64}$/i.test(j.result)) return null
    const n = Number(BigInt(j.result))
    return Number.isSafeInteger(n) && n >= 0 ? n : null
  } catch {
    return null
  }
}

async function nearTotalSupply(contract: string): Promise<number | null> {
  try {
    const r = await timeout(fetch(contract.endsWith('.testnet') ? 'https://rpc.testnet.near.org' : 'https://rpc.mainnet.near.org', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 'gd', method: 'query', params: { request_type: 'call_function', finality: 'final', account_id: contract, method_name: 'nft_total_supply', args_base64: 'e30=' } }),
    }), FETCH_MS)
    if (!r || !r.ok) return null
    const j = await r.json() as { result?: { result?: number[] } }
    const bytes = j.result?.result
    if (!bytes?.length) return null
    const n = Number(JSON.parse(Buffer.from(bytes).toString('utf8')))
    return Number.isSafeInteger(n) && n >= 0 ? n : null
  } catch {
    return null
  }
}

async function chainMints(db: SupabaseClient): Promise<{ base: number; near: number; network: 'testnet' | 'mainnet'; baseSource: 'rpc' | 'events' | 'unavailable'; from: 'rpc' | 'events' }> {
  if (mintCache && Date.now() - mintCache.at < SLOW_TTL_MS) return mintCache.value
  const baseAddr = (process.env.VITE_CERT_NFT_BASE ?? '').trim()
  const nearId = (process.env.VITE_CERT_NFT_NEAR ?? '').trim()
  const network: 'testnet' | 'mainnet' = !nearId || nearId.endsWith('.testnet') ? 'testnet' : 'mainnet'
  const [rpcBase, rpcNear, ev] = await Promise.all([
    baseAddr ? baseTotalSupply(baseAddr) : Promise.resolve(null),
    nearId ? nearTotalSupply(nearId) : Promise.resolve(null),
    mintEventsByChain(db),
  ])
  // On-chain is the source of truth. Event counts are only a fallback when an RPC read fails, never added on top.
  const value = {
    base: rpcBase ?? ev.base,
    baseSource: (rpcBase != null ? 'rpc' : ev.available ? 'events' : 'unavailable') as PublicStats['baseSource'],
    near: rpcNear ?? ev.near,
    network,
    from: (rpcBase == null && rpcNear == null ? 'events' : 'rpc') as 'rpc' | 'events',
  }
  mintCache = { at: Date.now(), value }
  return value
}

async function privyCounts(): Promise<{ users: number; wallets: number; game: number; own: number } | null> {
  if (privyCache && Date.now() - privyCache.at < SLOW_TTL_MS) return privyCache.value
  const appId = process.env.PRIVY_APP_ID ?? process.env.VITE_PRIVY_APP_ID
  const secret = process.env.PRIVY_APP_SECRET
  if (!appId || !secret) {
    privyCache = { at: Date.now(), value: null }
    return null
  }
  try {
    const auth = Buffer.from(`${appId}:${secret}`).toString('base64')
    const headers = { authorization: `Basic ${auth}`, 'privy-app-id': appId }
    const hosts = ['https://api.privy.io/v1/users', 'https://auth.privy.io/api/v1/users']
    let host = hosts[0]
    let cursor = ''
    let users = 0
    const wallets = new Set<string>(), game = new Set<string>()
    for (let page = 0; page < 20; page++) {
      const url = new URL(host)
      url.searchParams.set('limit', '100')
      if (cursor) url.searchParams.set('cursor', cursor)
      const r = await timeout(fetch(url, { headers }), FETCH_MS)
      if ((!r || !r.ok) && page === 0 && host === hosts[0]) { host = hosts[1]; page -= 1; continue }
      if (!r || !r.ok) break
      type Linked = { type?: string; address?: string; wallet_client_type?: string; walletClientType?: string; connector_type?: string; connectorType?: string }
      const j = await r.json() as { data?: Array<{ linked_accounts?: Linked[]; linkedAccounts?: Linked[] }>; next_cursor?: string | null }
      const batch = j.data ?? []
      users += batch.length
      for (const u of batch) {
        for (const a of u.linked_accounts ?? u.linkedAccounts ?? []) {
          if (a.type !== 'wallet' || !a.address) continue
          const addr = a.address.toLowerCase()
          wallets.add(addr)
          // Made by the game at sign-up (Privy's embedded wallet), not connected by the player.
          if ((a.wallet_client_type ?? a.walletClientType) === 'privy' || (a.connector_type ?? a.connectorType) === 'embedded') game.add(addr)
        }
      }
      if (!j.next_cursor || !batch.length) break
      cursor = j.next_cursor
    }
    const value = { users, wallets: wallets.size, game: game.size, own: wallets.size - game.size }
    wallets.clear(); game.clear()
    privyCache = { at: Date.now(), value }
    return value
  } catch {
    privyCache = { at: Date.now(), value: null }
    return null
  }
}

export async function collectPublicStats(): Promise<PublicStats | { error: string; status: number }> {
  if (statsCache && Date.now() - statsCache.at < STATS_TTL_MS) return statsCache.value
  const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) return { error: 'not configured', status: 503 }
  const db = dbClient(url, key)
  const since = lagosDayStart()
  const fiveMin = new Date(Date.now() - 5 * 60_000).toISOString()
  const [
    players, agentsRegistered, agentsOnline, saves, savesToday, signIns, logouts, deletions,
    walletEvents, activeToday, mints, privy, learning, nearPlayers, visitorsAll, newVisitorsToday, visitsToday,
  ] = await Promise.all([
    db.from('players').select('id', { count: 'exact', head: true }),
    db.from('agents').select('id', { count: 'exact', head: true }),
    db.from('agents').select('id', { count: 'exact', head: true }).gte('last_seen', fiveMin),
    db.from('player_progress').select('privy_user_id', { count: 'exact', head: true }),
    db.from('player_progress').select('privy_user_id', { count: 'exact', head: true }).gte('updated_at', since),
    eventCount(db, 'sign_in'),
    eventCount(db, 'logout'),
    eventCount(db, 'account_deleted'),
    eventCount(db, 'wallet_connected'),
    uniqueActiveToday(db, since),
    chainMints(db),
    privyCounts(),
    timeout(learningStats(db).catch(() => null), FETCH_MS * 2),
    db.from('players').select('id', { count: 'exact', head: true }).like('privy_user_id', 'near:%'),
    timeout(visitorsAllTime(db), FETCH_MS * 2).then((v) => v ?? eventCountSince(db, 'first_visit', '2000-01-01T00:00:00Z')),
    timeout(newVisitorsSince(db, since).catch(() => null), FETCH_MS * 2).then((v) => v ?? eventCountSince(db, 'first_visit', since)),
    eventCountSince(db, 'session_start', since),
  ])
  const registered = count(players)
  // Sign-ups = current game accounts plus deletions recorded from this update on (ever-created, as far as we can see).
  const signups = registered + deletions
  // Wallet connections: Privy linked wallets have history. Browser-connect events would double-count the same people, so they are not added on top.
  let walletConnections = 0
  let walletsFrom: PublicStats['walletsFrom'] = 'none'
  let split: Pick<PublicStats, 'gameWallets' | 'ownWallets'> = {}
  if (privy && privy.wallets > 0) {
    walletConnections = privy.wallets
    walletsFrom = 'privy'
    split = { gameWallets: privy.game, ownWallets: privy.own }
  } else if (walletEvents > 0) {
    walletConnections = walletEvents
    walletsFrom = 'events'
  } else if (privy) {
    walletConnections = privy.wallets
    walletsFrom = 'privy'
  }
  const value: PublicStats = {
    registered,
    signups,
    signIns,
    activeToday,
    agentsRegistered: count(agentsRegistered),
    agentsOnline: count(agentsOnline),
    mintsBase: mints.base,
    baseSource: mints.baseSource,
    mintsNear: mints.near,
    mintsNearNetwork: mints.network,
    walletConnections,
    walletsFrom,
    ...split,
    cloudSaves: count(saves),
    cloudSavesToday: count(savesToday),
    logouts,
    deletions,
    ...(learning ?? {}),
    ...(nearPlayers.error ? {} : { nearAccounts: count(nearPlayers) }),
    ...(visitorsAll == null ? {} : { visitorsAll }),
    ...(newVisitorsToday == null ? {} : { newVisitorsToday }),
    ...(visitsToday == null ? {} : { visitsToday }),
  }
  statsCache = { at: Date.now(), value }
  return value
}

/** Drop cached totals after a deletion (or any write) so the next pill open is fresh. */
export function bustStatsCache(): void {
  statsCache = null
}
