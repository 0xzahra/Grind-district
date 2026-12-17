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
export type StatCard = { online: string; hero: StatTile[]; sections: Array<{ title: string; kind?: 'chain'; tiles: StatTile[] }>; note: string | null }

const kfmt = (v: number | undefined) => { if (v == null) return '—'; const x = Math.max(0, Math.round(Number(v) || 0)); return x >= 10000 ? `${(x / 1000).toFixed(x >= 100000 ? 0 : 1)}k` : x.toLocaleString('en-US') }

/** The on-chain numbers said plainly: real-network mints apart from NEAR testnet practice mints, and the wallets the
 *  game makes at sign-up apart from wallets players connected themselves. Shared by the card, picture and caption. */
export function chainHonest(st: PublicStats): { minted: number; testMints: number; nearMain: boolean; gameWallets: number | null; ownWallets: number | null } {
  const nearMain = st.mintsNearNetwork === 'mainnet'
  return {
    minted: st.mintsBase + (nearMain ? st.mintsNear : 0),
    testMints: nearMain ? 0 : st.mintsNear,
    nearMain,
    gameWallets: typeof st.gameWallets === 'number' ? st.gameWallets : null,
    ownWallets: typeof st.ownWallets === 'number' ? st.ownWallets : null,
  }
}

/** The city's numbers as a card: the totals so far on top (players, courses passed, certificates), then the city,
 *  learning, on-chain (Base and NEAR together) and players. Who is online now stays in the header pill only. */
export function statsCard(st: PublicStats | null, onlineNow: number): StatCard {
  const k = kfmt
  if (!st) return { online: k(onlineNow), hero: [], sections: [], note: 'The city\'s numbers could not load just now. They come back in a moment.' }
  const hero: StatTile[] = [{ label: 'Registered players', value: k(st.registered) }, { label: 'Courses passed', value: k(st.lessonsPassed) }, { label: 'Certificates issued', value: k(st.certificates) }]
  const sections: StatCard['sections'] = []
  const city: StatTile[] = []
  if (typeof st.visitorsAll === 'number') city.push({ label: 'Visitors', value: k(st.visitorsAll), sub: 'all time' })
  city.push({ label: 'Active today', value: k(st.source === 'live-public' ? st.activeToday : Math.max(st.activeToday, onlineNow)) })
  if (typeof st.visitsToday === 'number') city.push({ label: 'Visits today', value: k(st.visitsToday) })
  if (typeof st.newVisitorsToday === 'number') city.push({ label: 'New today', value: k(st.newVisitorsToday) })
  sections.push({ title: 'City', tiles: city })
  if (typeof st.learners === 'number') sections.push({ title: 'Learning', tiles: [{ label: 'Learners', value: k(st.learners), sub: 'passed a course' }, { label: 'Came back', value: k(st.returning7d), sub: 'within 7 days' }] })
  const h = chainHonest(st)
  const chain: StatTile[] = [
    { label: st.baseSource === 'events' ? 'Recorded mint events' : 'Certificates minted', value: st.baseSource === 'unavailable' ? '—' : k(h.minted), sub: h.nearMain ? `Base ${k(st.mintsBase)} · NEAR ${k(st.mintsNear)}` : `on Base${h.testMints ? ` · +${k(h.testMints)} NEAR testnet` : ''}` },
    ...(h.gameWallets !== null
      ? [{ label: 'Game wallets', value: k(h.gameWallets), sub: 'made at sign-up' }, { label: 'Own wallets', value: k(h.ownWallets ?? 0), sub: 'connected by players' }]
      : [{ label: 'Wallets', value: k(st.walletConnections), sub: 'made at sign-up or connected' }]),
  ]
  if (typeof st.nearAccounts === 'number') chain.push({ label: 'NEAR accounts', value: k(st.nearAccounts), sub: 'signed up with NEAR' })
  chain.push({ label: 'AI agents', value: k(st.agentsRegistered), sub: `${k(st.agentsOnline)} online now` })
  sections.push({ title: h.nearMain ? 'On-chain · Base + NEAR' : 'On-chain · Base + NEAR testnet', kind: 'chain', tiles: chain })
  sections.push({ title: 'Players', tiles: [{ label: 'Sign-ups', value: k(st.signups) }, { label: 'Sign-ins', value: k(st.signIns) }, { label: 'Cloud saves', value: k(st.cloudSaves), sub: `${k(st.cloudSavesToday)} today` }, { label: 'Logouts · deletions', value: `${k(st.logouts)} · ${k(st.deletions)}` }] })
  const notes = formatStatsRows(st, onlineNow).filter((r) => r.kind === 'note').map((r) => r.label)
  return { online: k(onlineNow), hero, sections, note: [...notes, h.nearMain ? 'Certificates minted counts Base and NEAR together.' : 'Certificates minted counts Base only; NEAR testnet practice mints are shown apart.', 'Minting is optional and the player pays the network fee, so you can keep your certificate off-chain.', 'AI agents: registered, with how many are online now.'].join(' ') }
}

/** The words that go with a shared stats picture: the totals so far, with the on-chain numbers of Base and NEAR
 *  together. `short` fits a post on X or Farcaster (the link is added after it); `full` is for the phone's share
 *  sheet and Copy caption. Counts only, never who. */
export function statsCaption(st: PublicStats | null): { short: string; full: string } {
  if (!st) {
    const t = 'Grind District: a free 3D city where you learn Web3, try simulated jobs and earn a CV with certificates.'
    return { short: `${t} Play free 👇`, full: `${t}\n\nPlay in your browser, no download:` }
  }
  const k = kfmt, h = chainHonest(st)
  const players = `👥 ${k(st.registered)} registered players${typeof st.visitorsAll === 'number' ? ` · ${k(st.visitorsAll)} visitors` : ''}`
  const learn = `🎓 ${k(st.lessonsPassed)} courses passed · ${k(st.certificates)} certificates`
  const mint = st.baseSource === 'unavailable' ? 'Base supply unavailable' : st.baseSource === 'events'
    ? `${k(st.mintsBase)} recorded Base mint events` : `${k(h.minted)} certificates minted on ${h.nearMain ? 'Base + NEAR' : 'Base'}`
  const chain = `⛓️ ${mint}${h.testMints ? ` (+${k(h.testMints)} on NEAR testnet)` : ''}${h.ownWallets ? ` · ${k(h.ownWallets)} players connected their own wallet` : ''}`
  const short = ['Grind District in numbers 📊', players, learn, chain, 'Learn Web3 free in a 3D city 👇'].join('\n')
  const full = [
    'Grind District in numbers 📊', '',
    players,
    `${learn}${typeof st.learners === 'number' ? ` · ${k(st.learners)} learners` : ''}`,
    `${chain}${typeof st.nearAccounts === 'number' ? ` · ${k(st.nearAccounts)} NEAR accounts` : ''}`,
    `🤖 ${k(st.agentsRegistered)} AI agents in the city`, '',
    'A free 3D city where you learn Web3, try simulated jobs and earn a CV with certificates you can mint on-chain.', '',
    'Play in your browser, no download:',
  ].join('\n')
  return { short, full }
}
