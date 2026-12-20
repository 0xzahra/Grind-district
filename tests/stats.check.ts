// Online pill stats: public counts only, honest empty history, and the API event allowlist.
import { previewTotals } from '../api/_previewStats.ts'
import { statsCard, statsCaption, statsShareDate, statsShareMetrics, formatStatsRows, isPublicStats, type PublicStats } from '../src/statsPanel.ts'
import { STATS_EVENT_NAMES, lagosDayStart, publicEventProps } from '../api/_stats.ts'

const sample: PublicStats = {
  registered: 22,
  signups: 22,
  signIns: 0,
  activeToday: 58,
  agentsRegistered: 5,
  agentsOnline: 0,
  mintsBase: 0,
  mintsNear: 2,
  mintsNearNetwork: 'testnet',
  walletConnections: 3,
  walletsFrom: 'privy',
  cloudSaves: 21,
  cloudSavesToday: 10,
  logouts: 0,
  deletions: 0,
}

function check(cond: boolean, msg: string): void {
  if (!cond) throw new Error(msg)
}

check(isPublicStats(sample), 'valid stats pass')
check(!isPublicStats({ registered: 22, activeToday: 58, agentsOnline: 0 }), 'old three-field payload is not enough')
check(!isPublicStats({ ...sample, registered: '22' }), 'string counts are rejected')
check(!isPublicStats(null), 'null is rejected')

const rows = formatStatsRows(sample, 4)
const labels = rows.filter((r) => r.kind === 'row').map((r) => r.label)
const by = Object.fromEntries(rows.filter((r) => r.kind === 'row').map((r) => [r.label, r.value]))
check(rows[0]?.kind === 'title' && rows[0].label === 'City stats', 'title')
check(by['Online now'] === '4', 'live presence is used for online now, not the API')
check(by['Active today'] === '58', 'active today')
check(by['Registered'] === '22', 'registered')
check(by['Sign-ups'] === '22', 'sign-ups')
check(by['Sign-ins'] === '0', 'sign-ins can be zero (counted from this update)')
check(by['Agents registered'] === '5' && by['Agents online'] === '0', 'agents split')
check(by['Mints on Base'] === '0', 'base mints')
check(by['Mints on NEAR testnet'] === '2', 'NEAR is labelled testnet')
check(!labels.includes('Mints on NEAR'), 'do not hide the testnet label')
check(by['Wallet connections'] === '3', 'wallets')
check(by['Cloud saves'] === '21  ·  10 today', 'cloud saves total + today')
check(by['Logouts'] === '0' && by['Account deletions'] === '0', 'logout and deletion start at zero')
const note = rows.find((r) => r.kind === 'note')?.label ?? ''
check(/from this update/i.test(note), 'honest about new counters')
check(/not counted twice/i.test(note), 'privy wallet note mentions dedupe')
check(!/0x|@|\.near|did:privy/i.test(JSON.stringify(rows)), 'no identities in the card')

const withNear = formatStatsRows({ ...sample, nearAccounts: 6 }, 4)
check(withNear.some((r) => r.kind === 'row' && r.label === 'Signed up with a NEAR wallet' && r.value === '6'), 'NEAR wallet sign-ups get their own line')
check(!rows.some((r) => r.label === 'Signed up with a NEAR wallet'), 'no NEAR line when the count is unavailable')

const withVisits = formatStatsRows({ ...sample, visitorsAll: 640, newVisitorsToday: 12, visitsToday: 31 }, 4)
const vb = Object.fromEntries(withVisits.filter((r) => r.kind === 'row').map((r) => [r.label, r.value]))
check(vb['Visitors, all time'] === '640' && vb['New visitors today'] === '12' && vb['Visits today (game opened)'] === '31', 'visitor lines show when counted')
check(!labels.includes('Visitors, all time'), 'no visitor lines when the counts are unavailable')

const compact = statsCard({ ...sample, learners: 17, lessonsPassed: 31, certificates: 9 })
check(JSON.stringify(compact.hero.map(t => [t.label, t.value])) === JSON.stringify([
  ['Active today', '58'], ['Learners', '17'], ['Certificates issued', '9'],
]), 'City stats shows only daily activity, distinct learners and issued certificates')
check(compact.hero[0].sub === undefined && compact.note === null, 'Lagos-time sublabel and explanation are left to the dashboard')
check(!Object.hasOwn(compact, 'sections') && !Object.hasOwn(compact, 'online'), 'wallet, chain and online detail do not leak into compact card')
check(statsCard({ ...sample, learners: 0, certificates: 0 }).hero.slice(1).every(t => t.value === '0'), 'measured zero remains zero')
check(statsCard({ ...sample, learners: -1, lessonsPassed: 31 }).hero[1].label === 'Courses passed', 'fall back to courses only when learner count is unavailable')
check(statsCard({ ...sample, lessonsPassed: 31, certificates: -1 }).hero[1].value === '31', 'fallback is the measured course count')
check(statsCard({ ...sample, certificates: -1 }).hero[2].value === '—', 'an invalid issued-certificate count is not zero')
check(statsCard(null).hero.length === 0 && statsCard(null).note === null, 'loading and retry do not imply zero or duplicate the failure message')

const sharedSample = { ...sample, registered: 1, signIns: 937, visitorsAll: 999, learners: 4, lessonsPassed: 0, certificates: 5, returning7d: 40 }
const picture = statsShareMetrics(sharedSample)
check(JSON.stringify(picture.hero.map(t => [t.label, t.value])) === JSON.stringify([
  ['Players', '1'], ['Courses passed', '0'], ['Certificates issued', '5'],
]), 'share picture has three truthful all-time highlights, including a measured zero')
check(picture.context.map(t => t.label).join(',') === 'Visitors,Learners', 'only visitors and learners are optional supporting counts')
const sharedCaption = statsCaption(sharedSample)
check(!/[·📊🎓👥⛓🤖👇]/u.test(sharedCaption.full), 'share caption is plain text')
for (const output of [sharedCaption.short, sharedCaption.full]) {
  check(/1 registered player\b.*0 courses passed.*5 certificates issued/is.test(output), 'captions include the same three highlights')
  check(!/sign-ins|return|7 days|mint|\bBase\b|\bNEAR\b|AI agent|wallet|937/i.test(output), 'edited-out numbers and language stay out of the captions')
}
check(!/999 visitors|4 learners/.test(sharedCaption.short) && /999 visitors\n4 learners/.test(sharedCaption.full), 'only the long caption adds optional totals')
const missing = { ...sample, learners: -1, visitorsAll: NaN, certificates: undefined, lessonsPassed: -1 }
check(statsShareMetrics(missing).hero.slice(1).every((t) => t.value === '—' && t.count === null) && statsShareMetrics(missing).context.length === 0, 'missing or malformed values do not appear as zero')
check(/some totals were unavailable/i.test(statsCaption(missing).full) && !/0 (certificates|courses)/.test(statsCaption(missing).full), 'partial captions state the limitation without fake counters')
check(/city totals are unavailable/i.test(statsCaption(null).full), 'no-data caption is not presented as measured stats')
check(statsShareDate('2026-12-19T23:12:00Z') === '20 DEC 2026', 'snapshot label uses the source checked date in Lagos')
check(statsShareDate('bad timestamp', new Date('2026-12-20T13:00:00Z')) === '20 DEC 2026', 'malformed timestamps fall back to the current date')

const fallback = formatStatsRows(null, 1)
check(fallback.some((r) => r.kind === 'row' && r.label === 'Online now' && r.value === '1'), 'online now still shows when the API fails')
check(fallback.some((r) => r.kind === 'note' && /could not load/i.test(r.label)), 'load failure is honest')

const needed = ['sign_in', 'logout', 'account_deleted', 'wallet_connected', 'account_created', 'cert_minted']
for (const name of needed) check((STATS_EVENT_NAMES as readonly string[]).includes(name), `allowlist has ${name}`)

const start = new Date(lagosDayStart(Date.parse('2026-11-14T14:20:00Z'))).toISOString()
check(start === '2026-11-13T23:00:00.000Z', `Lagos day start, got ${start}`)

const tight = publicEventProps('sign_in', { via: 'privy', userId: 'did:privy:secret', email: 'a@b.c', username: 'reef' })
check(tight.via === 'privy' && !('userId' in tight) && !('email' in tight) && !('username' in tight), 'sign-in props keep via only')
const visit = publicEventProps('first_visit', { src: 'invite', utm_source: 'x' })
check(visit.src === 'invite' && visit.utm_source === 'x', 'existing attribution props stay')

console.log('ok - city stats panel, allowlist and Lagos day')


// Public reports may be read in a preview, never copied wholesale.
const previousEnv = process.env.VERCEL_ENV
const originalFetch = globalThis.fetch
try {
  let calls = 0
  let status = 200
  let supply = '0x' + '0'.repeat(64)
  globalThis.fetch = async (url, options) => {
    calls++
    if (url === 'https://mainnet.base.org') return Response.json({ result: supply })
    check(options?.credentials === 'omit' && !options?.headers && options.redirect === 'error', 'no caller credentials or redirects')
    check(url === 'https://www.grinddistrict.app/api/track?op=stats', 'only the fixed public-totals endpoint')
    return Response.json({ ...sample, certificates: 5, extra: 'private', learners: -3 }, { status })
  }
  process.env.VERCEL_ENV = 'production'
  check(await previewTotals() === null && calls === 0, 'production never uses preview relay')
  process.env.VERCEL_ENV = 'preview'
  const totals = await previewTotals()
  check(totals?.certificates === 5 && totals.learners === undefined && totals.source === 'live-public' && totals.baseSource === 'rpc' && totals.mintsBase === 0 && !('extra' in totals), 'only valid public counters and independently checked supply')
  supply = '0x'
  const noChain = await previewTotals()
  check(noChain?.baseSource === 'unavailable' && !/minted|chain/.test(statsCaption(noChain).short), 'no chain numbers are shared')
  check(statsCard(noChain).hero[1].value === '—', 'a missing course total is not zero')
  status = 401
  check(await previewTotals() === null, 'a restricted totals response stays unavailable')
} finally {
  globalThis.fetch = originalFetch
  if (previousEnv === undefined) delete process.env.VERCEL_ENV
  else process.env.VERCEL_ENV = previousEnv
}
console.log('ok - public preview projections, scope, source labels and missing data')
