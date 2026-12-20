// Public, counts-only rows for the Online pill card. No names, emails, or wallet addresses.

export type PublicStats = {
  source?: 'live-public'
  checkedAt?: string
  registered: number
  signups: number
  signIns: number
  activeToday: number
  agentsRegistered: number
  agentsOnline: number
  mintsBase: number
  baseSource?: 'rpc' | 'events' | 'unavailable'
  mintsNear: number
  mintsNearNetwork: 'testnet' | 'mainnet'
  walletConnections: number
  walletsFrom: 'privy' | 'events' | 'none'
  /** Of walletConnections: made by the game at sign-up vs connected by the player (only when read from Privy). */
  gameWallets?: number
  ownWallets?: number
  cloudSaves: number
  cloudSavesToday: number
  logouts: number
  deletions: number
  visitorsAll?: number
  newVisitorsToday?: number
  visitsToday?: number
  nearAccounts?: number
  learners?: number
  lessonsPassed?: number
  certificates?: number
  returning7d?: number
}

export type StatRow = { kind: 'row' | 'note' | 'title'; label: string; value?: string }

export function isPublicStats(v: unknown): v is PublicStats {
  if (!v || typeof v !== 'object') return false
  const o = v as Record<string, unknown>
  const nums = [
    'registered', 'signups', 'signIns', 'activeToday', 'agentsRegistered', 'agentsOnline',
    'mintsBase', 'mintsNear', 'walletConnections', 'cloudSaves', 'cloudSavesToday', 'logouts', 'deletions',
  ]
  if (!nums.every((k) => typeof o[k] === 'number' && Number.isSafeInteger(o[k]) && Number(o[k]) >= 0)) return false
  if (o.mintsNearNetwork !== 'testnet' && o.mintsNearNetwork !== 'mainnet') return false
  if (o.walletsFrom !== 'privy' && o.walletsFrom !== 'events' && o.walletsFrom !== 'none') return false
  return true
}

const n = (v: number | undefined) => v == null ? '—' : String(Math.max(0, Math.round(Number(v) || 0)))

/** Build the card’s lines. Online now is passed from live presence, not the API. */
export function formatStatsRows(st: PublicStats | null, onlineNow: number): StatRow[] {
  // Visitors, all time leads (it is the number on the pill); Online now is who is in the city this minute.
  const rows: StatRow[] = [{ kind: 'title', label: 'City stats' }]
  if (st && typeof st.visitorsAll === 'number') rows.push({ kind: 'row', label: 'Visitors, all time', value: n(st.visitorsAll) })
  if (st) rows.push({ kind: 'row', label: 'Active today', value: n(st.source === 'live-public' ? st.activeToday : Math.max(st.activeToday, onlineNow)) })
  rows.push({ kind: 'row', label: 'Online now', value: n(onlineNow) })
  // Visitors: everyone who opens the game, signed up or not. "Today" starts at midnight Lagos time.
  if (st && typeof st.visitsToday === 'number') rows.push({ kind: 'row', label: 'Visits today (game opened)', value: n(st.visitsToday) })
  if (st && typeof st.newVisitorsToday === 'number') rows.push({ kind: 'row', label: 'New visitors today', value: n(st.newVisitorsToday) })
  if (!st) {
    rows.push({ kind: 'note', label: 'Other counts could not load just now. Online now still updates as people arrive.' })
    return rows
  }
  const nearLabel = st.mintsNearNetwork === 'mainnet' ? 'Mints on NEAR' : 'Mints on NEAR testnet'
  rows.push(
    ...(typeof st.learners === 'number' ? [
      { kind: 'row' as const, label: 'Learners (passed a course)', value: n(st.learners) },
      { kind: 'row' as const, label: 'Courses passed', value: n(st.lessonsPassed) },
      { kind: 'row' as const, label: 'Certificates issued', value: n(st.certificates) },
      { kind: 'row' as const, label: 'Came back on another day (7 days)', value: n(st.returning7d) },
    ] : []),
    { kind: 'row', label: 'Registered', value: n(st.registered) },
    { kind: 'row', label: 'Sign-ups', value: n(st.signups) },
    ...(typeof st.nearAccounts === 'number' ? [{ kind: 'row' as const, label: 'Signed up with a NEAR wallet', value: n(st.nearAccounts) }] : []),
    { kind: 'row', label: 'Sign-ins', value: n(st.signIns) },
    { kind: 'row', label: 'Agents registered', value: n(st.agentsRegistered) },
    { kind: 'row', label: 'Agents online', value: n(st.agentsOnline) },
    { kind: 'row', label: st.baseSource === 'events' ? 'Base mint events' : 'Mints on Base', value: st.baseSource === 'unavailable' ? '—' : n(st.mintsBase) },
    { kind: 'row', label: nearLabel, value: n(st.mintsNear) },
    { kind: 'row', label: 'Wallet connections', value: n(st.walletConnections) },
    ...(typeof st.gameWallets === 'number' ? [
      { kind: 'row' as const, label: 'Game wallets (made at sign-up)', value: n(st.gameWallets) },
      { kind: 'row' as const, label: 'Own wallets connected', value: n(st.ownWallets ?? 0) },
    ] : []),
    { kind: 'row', label: 'Cloud saves', value: `${n(st.cloudSaves)}  ·  ${n(st.cloudSavesToday)} today` },
    { kind: 'row', label: 'Logouts', value: n(st.logouts) },
    { kind: 'row', label: 'Account deletions', value: n(st.deletions) },
  )
  const bits = ['Today counts from midnight Lagos time (WAT), so the day\'s numbers start low each morning. Active today is people who opened the game today; Visitors count each browser once.', 'Sign-ins, logouts and deletions count from this update onward.']
  if (st.source === 'live-public') bits.unshift('Public live city totals, not test activity.' + (st.checkedAt ? ' Checked ' + new Date(st.checkedAt).toLocaleString() + '.' : ''))
  if (st.walletsFrom === 'privy') bits.push('Wallet connections use linked wallets from sign-in (historical). New browser-only connects are not added on top, so the same person is not counted twice. Most are game wallets the city makes by itself at sign-up, one per player, so they do not mean the player used crypto; own wallets are ones players connected themselves.')
  else if (st.walletsFrom === 'events') bits.push('Wallet connections count from this update (browser connects).')
  else bits.push('Wallet connections will show once a source is available.')
  rows.push({ kind: 'note', label: bits.join(' ') })
  return rows
}

export type StatTile = { label: string; value: string; sub?: string }
export type StatCard = { hero: StatTile[]; note: string | null }

const counted = (v: number | undefined): v is number => typeof v === 'number' && Number.isSafeInteger(v) && v >= 0
const kfmt = (v: number | undefined) => {
  if (!counted(v)) return '—'
  if (v < 10000) return v.toLocaleString('en-US')
  return new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: v < 100000 ? 1 : 0 }).format(v)
}

/** The at-a-glance City stats card; the Players view owns live presence and the dashboard explains the numbers. */
export function statsCard(st: PublicStats | null): StatCard {
  if (!st) return { hero: [], note: null }
  return {
    hero: [
      { label: 'Active today', value: kfmt(st.activeToday) },
      counted(st.learners)
        ? { label: 'Learners', value: kfmt(st.learners), sub: 'passed a course' }
        : { label: 'Courses passed', value: kfmt(st.lessonsPassed), sub: 'all time' },
      { label: 'Certificates issued', value: kfmt(st.certificates), sub: 'all time' },
    ],
    note: null,
  }
}

type ShareStat = StatTile & { count: number | null }
export type StatsShareSource = Partial<Pick<PublicStats, 'registered' | 'lessonsPassed' | 'certificates' | 'visitorsAll' | 'learners' | 'checkedAt'>>

const shareDate = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Africa/Lagos' })
export function statsShareDate(checkedAt: unknown, now = new Date()): string {
  const sampled = typeof checkedAt === 'string' ? new Date(checkedAt) : now
  return shareDate.format(Number.isNaN(sampled.getTime()) ? now : sampled).toUpperCase()
}

/** One public projection for the portrait and its caption. Missing data is not counted as zero. */
export function statsShareMetrics(st: StatsShareSource | null): { hero: ShareStat[]; context: ShareStat[] } {
  const stat = (label: string, count?: number): ShareStat => ({ label, value: kfmt(count), count: counted(count) ? count : null })
  return {
    hero: [stat('Players', st?.registered), stat('Courses passed', st?.lessonsPassed), stat('Certificates issued', st?.certificates)],
    context: [stat('Visitors', st?.visitorsAll), stat('Learners', st?.learners)].filter((entry) => entry.count !== null),
  }
}

/** Short copy leaves room for the link; the native share caption adds measured context if available. */
export function statsCaption(st: PublicStats | null): { short: string; full: string } {
  const { hero, context } = statsShareMetrics(st)
  const say = ({ label, value, count }: ShareStat) => {
    const one = count === 1
    if (label === 'Players') return `${value} registered ${one ? 'player' : 'players'}`
    if (label === 'Courses passed') return `${value} ${one ? 'course' : 'courses'} passed`
    if (label === 'Certificates issued') return `${value} ${one ? 'certificate' : 'certificates'} issued`
    if (label === 'Visitors') return `${value} ${one ? 'visitor' : 'visitors'}`
    return `${value} ${one ? 'learner' : 'learners'}`
  }
  const core = hero.filter((entry) => entry.count !== null).map(say)
  const more = context.map(say)
  if (!core.length && !more.length) {
    const t = 'Grind District is a free 3D city for learning Web3, practising with play money and building a CV.'
    return { short: `${t} Play free ↓`, full: `${t}\n\nCity totals are unavailable right now. Play in your browser:` }
  }
  const heading = 'Grind District in numbers'
  return {
    short: [heading, ...(core.length ? core : more), 'Play free in your browser ↓'].join('\n'),
    full: [heading, '', ...(core.length ? [core.join(' · ')] : []), ...(more.length ? [more.join(' · ')] : []),
      ...(core.length < hero.length ? ['Some totals were unavailable for this snapshot.'] : []),
      '', 'Learn Web3 with play money and build a CV. Play free in your browser:'].join('\n'),
  }
}
