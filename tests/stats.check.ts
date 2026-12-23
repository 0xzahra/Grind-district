// Online pill stats: public counts only, honest empty history, and the API event allowlist.
import trackHandler from '../api/track.ts'
import { previewTotals, previewJourney } from '../api/_previewStats.ts'
import { statsCard, statsCaption, formatStatsRows, isPublicStats, type PublicStats } from '../src/statsPanel.ts'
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

const caption = statsCaption({ ...sample, registered: 118, visitorsAll: 2683, learners: 56, lessonsPassed: 115, certificates: 48 })
check(caption.full.includes('118 registered players') && caption.full.includes('2,683 visitors') && caption.full.includes('56 learners'), 'full share copy uses measured reach')
check(caption.short.includes('115 courses passed') && caption.short.includes('48 certificates issued'), 'short share copy uses measured learning')
check(!/[·📊🎓👥⛓🤖👇]/u.test(caption.full) && !/wallet|minted|agents/i.test(caption.full), 'share copy uses plain text, not the dashboard inventory')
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
  let statsStatus = 200
  let range = 14
  let supply = '0x' + '0'.repeat(64)
  globalThis.fetch = async (url, options) => {
    calls++
    if (url === 'https://mainnet.base.org') return Response.json({ result: supply })
    check(options?.credentials === 'omit' && !options?.headers && options.redirect === 'error', 'no caller credentials or redirects')
    if (url === 'https://www.grinddistrict.app/api/track?op=stats') return Response.json({ ...sample, visitorsAll: 2903, certificates: 5, extra: 'private', learners: -3 },{status:statsStatus})
    check(url === 'https://www.grinddistrict.app/api/track?op=funnel&days=14', 'only fixed aggregate endpoint')
    return Response.json({
      windowDays: range, generatedAt: '2026-12-01T02:00:00Z', firstSessions: 12, topups: { payments: 17 },
      steps: ['enter_city', 'lesson_start', 'lesson_complete', 'cv_seen'].map((id, i) => ({ id, label: 'private', reached: [10, 5, 2, 0][i] })),
    }, { status })
  }
  process.env.VERCEL_ENV = 'production'
  check(await previewJourney(14) === null && await previewTotals() === null && calls === 0, 'production never uses preview relay')
  process.env.VERCEL_ENV = 'preview'
  check(await previewJourney(21) === null && calls === 0, 'no arbitrary range requests')
  const snapshot = await previewJourney(14)
  check(snapshot?.windowDays === 14 && snapshot.firstSessions === 12 && snapshot.reached.lesson_complete === '<5' && snapshot.reached.cv_seen === 0, 'aggregate, suppressed small counts and real zero')
  check(!/private|topups/.test(JSON.stringify(snapshot)), 'private fields cannot escape')
  const totals = await previewTotals()
  check(totals?.certificates === 5 && totals.learners === undefined && totals.source === 'live-public' && totals.baseSource === 'rpc' && totals.mintsBase === 0 && !('extra' in totals), 'only valid public counters and independently checked supply')
  // Even when preview has its own database credentials, public visitors must use
  // the live-public relay. An unavailable live count must not look like test zero.
  const oldUrl=process.env.SUPABASE_URL, oldKey=process.env.SUPABASE_SERVICE_ROLE_KEY
  process.env.SUPABASE_URL='https://isolated-preview.invalid'
  process.env.SUPABASE_SERVICE_ROLE_KEY='test-only-placeholder'
  try {
    let statusCode=0, payload:unknown
    const res={status(n:number){statusCode=n;return {json(b:unknown){payload=b}}}}
    await trackHandler({method:'GET',query:{op:'stats'}},res)
    check(statusCode===200&&isPublicStats(payload)&&payload.visitorsAll===2903&&payload.source==='live-public','preview always shows public visitor counts, never isolated test DB')
    statsStatus=503
    await trackHandler({method:'GET',query:{op:'stats'}},res)
    check(statusCode===503,'unavailable public totals fail closed')
    statsStatus=200
  } finally {
    if(oldUrl===undefined)delete process.env.SUPABASE_URL;else process.env.SUPABASE_URL=oldUrl
    if(oldKey===undefined)delete process.env.SUPABASE_SERVICE_ROLE_KEY;else process.env.SUPABASE_SERVICE_ROLE_KEY=oldKey
  }
  supply = '0x'
  const noChain = await previewTotals()
  check(noChain?.baseSource === 'unavailable' && !statsCaption(noChain).short.includes('0 certificates minted'), 'an unavailable chain is not zero')
  check(statsCard(noChain, 0).hero[1].value === '—', 'a missing course total is not zero')
  range = 7
  check(await previewJourney(14) === null, 'reject a mismatched upstream range')
  status = 401
  check(await previewJourney(14) === null, 'a restricted report stays unavailable')
} finally {
  globalThis.fetch = originalFetch
  if (previousEnv === undefined) delete process.env.VERCEL_ENV
  else process.env.VERCEL_ENV = previousEnv
}
console.log('ok - public preview projections, scope, source labels and missing data')
