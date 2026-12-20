// Preview has no analytics credentials. Only read the public, aggregate endpoints
// on the fixed live origin. Never proxy the incoming URL, headers or owner key.
import { BASE_CERT_CHAIN } from '../src/chains/router.js'
import { isPublicStats, type PublicStats } from '../src/statsPanel.js'
import { baseTotalSupply } from './_stats.js'

const aggregate = async (query: string) => {
  const r = await fetch('https://www.grinddistrict.app/api/track?op=' + query, {
    redirect: 'error', credentials: 'omit', signal: AbortSignal.timeout(17_500),
  })
  return r.ok ? r.json() : null
}
const count = (x: unknown): x is number => Number.isSafeInteger(x) && Number(x) >= 0

/** Copy known counts only. Older live builds do not say where the Base figure
 * came from. Check the public certificate contract separately in that case. */
export async function previewTotals(): Promise<PublicStats | null> {
  if (process.env.VERCEL_ENV !== 'preview') return null
  const live: unknown = await aggregate('stats')
  if (!isPublicStats(live)) return null
  const keys = [
    'registered', 'signups', 'signIns', 'activeToday', 'agentsRegistered', 'agentsOnline',
    'mintsBase', 'mintsNear', 'walletConnections', 'cloudSaves', 'cloudSavesToday', 'logouts', 'deletions',
    'gameWallets', 'ownWallets', 'visitorsAll', 'newVisitorsToday', 'visitsToday',
    'nearAccounts', 'learners', 'lessonsPassed', 'certificates', 'returning7d',
  ] as const
  const out: Record<string, unknown> = { mintsNearNetwork: live.mintsNearNetwork, walletsFrom: live.walletsFrom }
  for (const key of keys) if (count(live[key])) out[key] = live[key]
  if (!isPublicStats(out)) return null
  if (live.baseSource === 'rpc' || live.baseSource === 'events') out.baseSource = live.baseSource
  else {
    const supply = await baseTotalSupply(BASE_CERT_CHAIN.deployed)
    out.baseSource = supply === null ? 'unavailable' : 'rpc'
    if (supply !== null) out.mintsBase = supply
  }
  out.source = 'live-public'
  out.checkedAt = new Date().toISOString()
  return out
}

// No event rows, campaign labels, source breakdowns, payment details or
// demographic slices. Suppress tiny non-zero groups, not a genuine zero.
const displayCount = (n: number) => n > 0 && n < 5 ? '<5' : n
export async function previewJourney(days: number) {
  if (process.env.VERCEL_ENV !== 'preview' || ![7, 14, 30].includes(days)) return null
  const live = await aggregate('funnel&days=' + days)
  if (live?.windowDays !== days || !count(live.firstSessions) || !Array.isArray(live.steps)) return null
  if (typeof live.generatedAt !== 'string' || !Number.isFinite(Date.parse(live.generatedAt))) return null
  const milestones = ['enter_city', 'lesson_start', 'lesson_complete', 'cv_seen'] as const
  const reached: Record<string, number | string> = {}
  let previous = live.firstSessions
  for (const id of milestones) {
    const row = live.steps.find((item: { id?: unknown } | null) => item?.id === id)
    if (!count(row?.reached) || row.reached > previous) return null
    reached[id] = displayCount(row.reached)
    previous = row.reached
  }
  return {
    source: 'live-public', generatedAt: new Date(live.generatedAt).toISOString(),
    windowDays: days, firstSessions: displayCount(live.firstSessions), reached,
  }
}
