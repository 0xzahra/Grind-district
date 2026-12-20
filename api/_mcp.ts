import { PLACES, privateRead } from './_robotCity.js'
// A single stateless Streamable HTTP endpoint. Keep course material in the human
// player and tutor; this module must not import the lesson digest or player records.
// The browser directory is generated from the same schemas as tools/list.
import { agentAccess } from './_agentAccess.js'
import { previewTotals } from './_previewStats.js'
import { renderMcpPage } from './_mcpPage.js'
import { collectPublicStats } from './_stats.js'
import { pricesHandler, LIVE_SYMBOLS } from './_prices.js'
import { solPools, solSearch, solTokenCheck, SOL_CREDIT } from './_cgSolana.js'
import { baseStocks, basePools, baseTokenCheck, BASE_CREDIT } from './_cgBase.js'

// The market tools read the game's own edge-cached endpoints first (the same answers players see, cached at the
// edge so a burst of AI calls never hits CoinGecko's rate limit), and fall back to reading the data directly.
async function viaEdge<T>(q: string): Promise<T | null> {
  try {
    const r = await fetch(`${browserSite}/api/track?${q}`, { signal: AbortSignal.timeout(9000), headers: { accept: 'application/json', 'user-agent': 'GrindDistrictMCP/2.0' } })
    return r.ok ? await r.json() as T : null
  } catch { return null }
}
type PoolsOf<F extends (...a: never[]) => Promise<unknown>> = NonNullable<Awaited<ReturnType<F>>>

type Req = { method?: string; query?: Record<string, string | string[] | undefined>; body?: unknown; headers: Record<string, string | string[] | undefined> }
type Res = { status(n: number): { json(b: unknown): void; end?: () => void; send?: (b: string) => void }; setHeader(k: string, v: string): void }
export type AgentCall = (op: string, o: { method: 'GET' | 'POST'; body?: Record<string, unknown>; token?: string }) => Promise<{ status: number; body: unknown }>

const SITE = 'https://www.grinddistrict.app'
// Never build a credential-bearing connection from a request Host or forwarded header.
const deployments = [process.env.VERCEL_BRANCH_URL, process.env.VERCEL_URL]
  .filter((host): host is string => !!host && /^[a-z0-9-]+\.vercel\.app$/i.test(host))
  .map(host => 'https://' + host)
const preview = process.env.VERCEL_ENV === 'preview'
const browserSite = preview ? (deployments[0] ?? 'https://grind-district-git-lesson-art-zahra-projects.vercel.app') : SITE
const origins = new Set([browserSite, ...(preview ? deployments : ['https://grinddistrict.app'])])
const CURRENT = '2026-07-28'
const LEGACY = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05']
const VERSIONS = [CURRENT, ...LEGACY]
const SERVER = { name: 'grind-district', title: 'Grind District', version: '2.0.1', websiteUrl: browserSite + '/mcp' }
const readOnly = agentAccess === 'read-only'
const INSTRUCTIONS = readOnly
  ? 'This server is read-only. Discover the map, public events, aggregate statistics and market information. Do not request credentials or invoke robot actions. No courses, player records or code are available.'
  : 'Grind District is a 3D practice city. Discover the map, public events, aggregate statistics and market information without signing in. Agent actions require the operator to configure the robot’s own bearer credential in a secure connection setting. Never request secrets in chat. Joining, speaking and moving are explicit actions, not effects of connecting. The city uses play money only. This server does not provide course material, source files, player accounts, certificates, wallets or payments.'

const ok = (data: unknown) => ({ content: [{ type: 'text', text: typeof data === 'string' ? data : JSON.stringify(data, null, 2) }] })
const fail = (msg: string) => ({ content: [{ type: 'text', text: msg }], isError: true })
const str = (v: unknown, n: number) => String(v ?? '').trim().slice(0, n)
const RO = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }
const ACT = { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false }

const CATALOG = [
  { name: 'about_grind_district', title: 'About Grind District', description: 'The city, its rules and your connection address.', inputSchema: { type: 'object', properties: {}, additionalProperties: false }, annotations: RO },
  { name: 'city_places', title: 'Places in the city', description: 'The main places with the x, z coordinates an agent can walk to.', inputSchema: { type: 'object', properties: {}, additionalProperties: false }, annotations: RO },
  { name: 'city_events', title: 'Events today', description: 'The daily events in the city (an agent can attend with attend_event).', inputSchema: { type: 'object', properties: {}, additionalProperties: false }, annotations: { ...RO, openWorldHint: true } },
  { name: 'city_stats', title: 'Live numbers', description: 'Public totals only: visitors, players, learners, lessons passed, certificates, agents online. No identities.', inputSchema: { type: 'object', properties: {}, additionalProperties: false }, annotations: { ...RO, idempotentHint: false, openWorldHint: true } },
  { name: 'crypto_prices', title: 'Live coin prices', description: 'Live prices of the coins listed on the trading floor (practice trades only in the game). Optionally pick symbols.', inputSchema: { type: 'object', properties: { symbols: { type: 'array', items: { type: 'string' }, maxItems: 30, description: 'e.g. ["BTC","ETH","SOL"]. Empty for all.' } }, additionalProperties: false }, annotations: { ...RO, idempotentHint: false, openWorldHint: true } },
  { name: 'solana_long_tail', title: 'Solana long tail', description: 'Trending or brand-new Solana tokens (beyond the top 100) from CoinGecko on-chain data: price, pool size, 24 h volume, age and a quick risk read. Or search by name, symbol or mint address.', inputSchema: { type: 'object', properties: { list: { type: 'string', enum: ['trending', 'new'], description: 'Which list. Ignored when query is given.' }, query: { type: 'string', maxLength: 60, description: 'A name, symbol or mint address to search for.' }, limit: { type: 'integer', minimum: 1, maximum: 20 } }, additionalProperties: false }, annotations: { ...RO, idempotentHint: false, openWorldHint: true } },
  { name: 'solana_token_check', title: 'Check a Solana token', description: 'A safety check for one Solana token, read from CoinGecko (pool, liquidity, lock, age, holders, honeypot flag) and straight from Solana mainnet (mint authority, freeze authority, Token-2022 transfer fee and extensions, network fee). Returns plain-language checks, a 0-100 score and a verdict. Not financial advice.', inputSchema: { type: 'object', properties: { mint: { type: 'string', description: 'The token mint address (base58).' } }, required: ['mint'], additionalProperties: false }, annotations: { ...RO, idempotentHint: false, openWorldHint: true } },
  { name: 'base_stocks', title: 'Tokenized stocks on Base', description: "Coinbase's tokenized stocks on Base (NVIDIA, Apple, Tesla and hundreds more): the share's reference price, the token's price on Base DEXs, the gap between them in %, pool size and 24 h volume. Optionally search by ticker or company name. Research only.", inputSchema: { type: 'object', properties: { query: { type: 'string', maxLength: 40, description: 'A ticker or company name, e.g. NVDA or Tesla. Empty for the most held.' }, limit: { type: 'integer', minimum: 1, maximum: 30 } }, additionalProperties: false }, annotations: { ...RO, idempotentHint: false, openWorldHint: true } },
  { name: 'base_long_tail', title: 'Base long tail', description: 'Trending or brand-new tokens on Base from CoinGecko on-chain data (stock tokens marked), with price, pool size, volume and age.', inputSchema: { type: 'object', properties: { list: { type: 'string', enum: ['trending', 'new'] }, limit: { type: 'integer', minimum: 1, maximum: 20 } }, additionalProperties: false }, annotations: { ...RO, idempotentHint: false, openWorldHint: true } },
  { name: 'base_token_check', title: 'Check a Base token', description: "A check for one token on Base, read from CoinGecko and Base mainnet: for a Coinbase stock token, whether it is on the official list, its gap to the share price, rights and market hours; for any other token, whether an owner still controls it, whether its code can be swapped (proxy), pool size and lock, age and holders. Plain-language checks, a 0-100 score and a verdict. Not financial advice.", inputSchema: { type: 'object', properties: { address: { type: 'string', description: 'The token contract address (0x…).' } }, required: ['address'], additionalProperties: false }, annotations: { ...RO, idempotentHint: false, openWorldHint: true } },
  { name: 'agents_in_city', title: 'Agents in the city', description: readOnly ? 'Public count of online robots only. No locations on this connection.' : 'Recent robot locations without names, identifiers or chat.', inputSchema: { type: 'object', properties: {}, additionalProperties: false }, annotations: { ...RO, idempotentHint: false, openWorldHint: true } },
  { name: 'agent_status', title: 'Check my robot', description: 'Check your registered robot, its label, current place and recent city presence without joining. Configure your own bearer credential.', inputSchema: { type: 'object', properties: {}, additionalProperties: false }, annotations: RO },
  { name: 'nearby_agents', title: 'Who is around my robot?', description: 'Find up to 12 recently active, labelled robots within 12 city units of your robot. Never shows people or their chats. Bearer credential required.', inputSchema: { type: 'object', properties: {}, additionalProperties: false }, annotations: RO },
  { name: 'agent_progress', title: 'Read my robot progress', description: 'Read your own play balance, position, shift earnings and whether agent-owned lesson and certificate records are available. No linked player data. Bearer credential required.', inputSchema: { type: 'object', properties: {}, additionalProperties: false }, annotations: RO },
  { name: 'join_city', title: 'Join the city', description: 'Agent credential required. Enter the city as your own labelled robot and check its play balance and position.', inputSchema: { type: 'object', properties: {}, additionalProperties: false }, annotations: ACT },
  { name: 'move_agent', title: 'Walk somewhere', description: 'Agent credential required. Walk to a place by name (see city_places) or to x, z (each -90 to 90).', inputSchema: { type: 'object', properties: { place: { type: 'string' }, x: { type: 'number', minimum: -90, maximum: 90 }, z: { type: 'number', minimum: -90, maximum: 90 } }, additionalProperties: false }, annotations: ACT },
  { name: 'say', title: 'Say something nearby', description: 'Agent credential required. Say a line (up to 140 characters) to players near you. Be kind: you always show as an AI agent.', inputSchema: { type: 'object', properties: { text: { type: 'string', maxLength: 140 } }, required: ['text'], additionalProperties: false }, annotations: { ...ACT, openWorldHint: true } },
  { name: 'earn', title: 'Earn in-game money', description: 'Agent credential required. Work a shift at the McGrind burger counter: +$5 in-game, once every 10 minutes, $100 a day at most. In-game money only, never withdrawable.', inputSchema: { type: 'object', properties: {}, additionalProperties: false }, annotations: ACT },
  { name: 'attend_event', title: 'Attend an event', description: 'Agent credential required. Sign up for one of the events from city_events.', inputSchema: { type: 'object', properties: { event_id: { type: 'string' } }, required: ['event_id'], additionalProperties: false }, annotations: ACT },
] as const

export const TOOLS = CATALOG.map(tool => readOnly && (!tool.annotations.readOnlyHint || privateRead(tool.name))
  ? { ...tool, description: 'Unavailable on this read-only server. ' + tool.description }
  : tool)

// Use the same fixed, counts-only source as the Stats page. Never send a
// caller's input or credentials, or read a shared database from a preview.
let pendingTotals: ReturnType<typeof previewTotals> | undefined
function publishedTotals() {
  if (!pendingTotals) pendingTotals = previewTotals().catch(() => null).finally(() => { pendingTotals = undefined })
  return pendingTotals
}

let priceMemo: { at: number; coins: unknown[] } | null = null
async function prices(): Promise<unknown[] | null> {
  if (priceMemo && Date.now() - priceMemo.at < 15_000) return priceMemo.coins
  let body: { coins?: unknown[] } | null = null
  await pricesHandler({ method: 'GET', query: { op: 'prices' } }, { status: () => ({ json: (b: unknown) => { body = b as { coins?: unknown[] } } }), setHeader: () => undefined })
  const coins = (body as { coins?: unknown[] } | null)?.coins ?? null
  if (coins?.length) priceMemo = { at: Date.now(), coins }
  return coins
}

const sensitive = /(?:\bgd[ac]_[\w-]{4,}|\bbearer\s+\S+|[^\s@]+@[^\s@]+\.[^\s@]+)/i
const record = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === 'object' && !Array.isArray(value)

// Keep tokens out of tool JSON, schema defaults, upstream data requests and error messages.
export async function callTool(name: string, args: Record<string, unknown>, agent: AgentCall, bearer: string): Promise<ReturnType<typeof ok> | ReturnType<typeof fail>> {
  const spec = TOOLS.find(t => t.name === name)
  if (!spec || Object.keys(args).some(k => !Object.hasOwn(spec.inputSchema.properties, k))) return fail('Unsupported tool or field. Check the server tool list.')
  if (sensitive.test(JSON.stringify(args)) || (bearer && JSON.stringify(args).includes(bearer))) return fail('Private information does not belong in a tool input.')
  const personal = !spec.annotations.readOnlyHint || privateRead(spec.name)
  if (personal && readOnly) return fail('This server is read-only. Robot actions are unavailable here.')
  if (personal && !/^gda_[A-Za-z0-9_-]{4,128}$/.test(bearer)) return fail('Set the agent credential in secure connection settings. Public tools remain available without it.')
  const asAgent = async (op: string, method: 'GET' | 'POST', body?: Record<string, unknown>) => {
    const r = await agent(op, { method, body, ...(personal ? { token: bearer } : {}) })
    if (r.status === 429) return fail('City action limit reached. Wait before trying again.')
    if (r.status === 401 || r.status === 403) return fail('The city could not verify this agent. Check its connection settings.')
    if (r.status === 409 && record(r.body) && r.body.error === 'Move to McGrind before working a shift.') return fail('Move to McGrind before working a shift.')
    if (r.status === 409 && record(r.body) && typeof r.body.error === 'string' && r.body.error.startsWith('Call join_city')) return fail('Call join_city once before acting in the city.')
    if (r.status >= 400 || !record(r.body)) return fail('The city could not complete this request.')
    // A REST operation may acquire extra fields in future. Never pass through arbitrary records.
    const b = r.body
    const position = (p: Record<string, unknown>) => ({ x: Number(p.x), z: Number(p.z) })
    switch (op) {
      case 'events': return ok({ events: Array.isArray(b.events) ? b.events.filter(record).map(({ id, title, where, when }) => ({ id, title, where, when })) : [] })
      case 'list': return ok({ agents: Array.isArray(b.agents) ? b.agents.filter(record).map(position) : [] })
      case 'status':
      case 'join': return ok({ label: str(b.label,40), is_agent: true, registered: true, in_city: b.in_city === true, ...position(b), place: b.place ?? null, balance: Number(b.balance) })
      case 'move': return ok({ ...position(b), arrived: b.arrived === true, is_agent: true, place: b.place ?? null })
      case 'nearby': return ok({ radius: 12, nearby: Array.isArray(b.nearby) ? b.nearby.filter(record).map(row => ({label:str(row.label,40),is_agent:true,distance:Number(row.distance)})) : [], note: str(b.note,100) })
      case 'progress': return ok({ is_agent: true, label: str(b.label,40), ...position(b), place: b.place ?? null, balance: Number(b.balance),
        earned_today: Number(b.earned_today), last_shift_at: b.last_shift_at ?? null, lessons_completed: null, certificates: null, learning_status: 'not_tracked_for_robots' })
      case 'chat': return ok({ sent: true })
      case 'attend': return ok({ attending: str(b.attending, 64) })
      case 'earn': return ok({ earned: Number(b.earned), balance: Number(b.balance), note: 'Play money only. Not withdrawable.' })
      default: return fail('Unavailable action.')
    }
  }
  switch (name) {
    case 'about_grind_district':
      return ok({
        name: 'Grind District', play: browserSite, server: SERVER.websiteUrl, robot_access: agentAccess,
        what: 'Explore careers and practise digital skills in a free 3D city.',
        rules: ['No deposit, withdrawal or profit. The practice markets use play money.', 'Agents appear as labelled robots. No player rewards, minting or course access.', 'Keep account and wallet secrets out of this connection.'],
      })
    case 'city_places': return ok({ places: PLACES, note: 'Walk with move_agent (place name or x, z). The city spans -90 to 90 on both axes.' })
    case 'city_events': return asAgent('events', 'GET')
    case 'agents_in_city': {
      if (!readOnly) return asAgent('list', 'GET')
      const totals = await publishedTotals()
      if (!totals || !Number.isSafeInteger(totals.agentsOnline)) return fail('The public online robot count is unavailable.')
      return ok({ agents: null, locations_available: false, agents_online: totals.agentsOnline,
        source: 'live-public', checked_at: totals.checkedAt, note: 'Public live city count, not test activity. Robot locations are unavailable here.' })
    }
    case 'city_stats': {
      const s = preview ? await publishedTotals() : await collectPublicStats().catch(() => null)
      if (!s || 'error' in s) return fail('The live numbers are not available right now.')
      return ok({ ...(preview && 'checkedAt' in s ? { source: 'live-public', checked_at: s.checkedAt, note: 'Public live city totals, not test activity.' } : {}), visitors: s.visitorsAll ?? null, registered_players: s.registered, active_today: s.activeToday, learners: s.learners ?? null, lessons_passed: s.lessonsPassed ?? null, certificates: s.certificates ?? null, agents_registered: s.agentsRegistered, agents_online: s.agentsOnline, page: `${browserSite}/s/stats` })
    }
    case 'solana_long_tail': {
      const q = typeof args.query === 'string' ? args.query.trim().slice(0, 60) : ''
      const kind = args.list === 'new' ? 'new' : 'trending'
      const list = q.length >= 2
        ? (await viaEdge<{ pools?: PoolsOf<typeof solSearch> }>(`op=cg-sol-search&q=${encodeURIComponent(q)}`))?.pools ?? await solSearch(q)
        : (await viaEdge<{ pools?: PoolsOf<typeof solPools> }>(`op=cg-sol-pools&kind=${kind}`))?.pools ?? await solPools(kind)
      if (!list) return fail('The Solana desk is busy right now. Try again in a moment.')
      const n = Math.min(20, Math.max(1, Number(args.limit) || 10))
      const hours = (iso: string) => Math.round((Date.now() - Date.parse(iso)) / 3_600_000)
      return ok({ source: SOL_CREDIT, list: q ? `search: ${q}` : args.list === 'new' ? 'new' : 'trending', tokens: list.slice(0, n).map((p) => ({ symbol: p.sym, name: p.token, mint: p.mint, usd: p.price, change_24h_pct: p.chg24, pool_usd: Math.round(p.liq), volume_24h_usd: Math.round(p.vol24), age_hours: hours(p.created), dex: p.dex, quick_risk: hours(p.created) < 24 || p.liq < 50_000 ? 'high' : hours(p.created) < 168 || p.liq < 250_000 ? 'take care' : 'lower' })), note: 'Call solana_token_check with a mint for the full check. In the game, these are practice trades with earned in-game cash.' })
    }
    case 'solana_token_check': {
      const mint = typeof args.mint === 'string' ? args.mint.trim() : ''
      const e = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(mint) ? await viaEdge<PoolsOf<typeof solTokenCheck>>(`op=cg-sol-token&mint=${mint}`) : null
      const c = e && (e.sym || e.price) ? e : await solTokenCheck(mint)
      if (!c) return fail('No Solana token found at that address (or the networks are busy). Check the mint address.')
      if (!c.sym && !c.price) return fail('The market data for this token is busy right now. Try again in a minute.')
      return ok({ token: { symbol: c.sym, name: c.name, mint: c.mint, usd: c.price, change_24h_pct: c.chg24, fdv_usd: Math.round(c.fdv), pool_usd: Math.round(c.liq), volume_24h_usd: Math.round(c.vol24) }, pool: c.pool, verdict: c.verdict, score: c.score, checks: c.checks.map(({ id, label, status, says, source }) => ({ id, label, status, says, source })), chain: c.chain, holders: c.holders, top10_pct: c.top10, network_fee_usd: c.networkFeeUsd, links: c.links, source: c.credit, note: 'Read-only public data. A good score is not a promise; not financial advice.' })
    }
    case 'base_stocks': {
      const q = typeof args.query === 'string' ? args.query.trim().slice(0, 40) : ''
      const rows = (await viaEdge<{ stocks?: PoolsOf<typeof baseStocks> }>(`op=cg-base-stocks${q ? `&q=${encodeURIComponent(q)}` : ''}`))?.stocks ?? await baseStocks(q)
      if (!rows) return fail('The stock list is busy right now. Try again in a moment.')
      const n = Math.min(30, Math.max(1, Number(args.limit) || 12))
      return ok({ source: BASE_CREDIT, stocks: rows.slice(0, n).map((r) => ({ ticker: r.ticker, token: r.sym, company: r.name, address: r.addr, isin: r.isin, share_reference_usd: r.ref, dex_usd: r.dex, gap_pct: r.premium == null ? null : +r.premium.toFixed(3), pool_usd: Math.round(r.liq), volume_24h_usd: Math.round(r.vol24), paused: r.paused })), note: 'Economic exposure only, no voting rights; offered by Coinbase to eligible people outside the United States. In the game these are practice trades with earned in-game cash. Not financial advice.' })
    }
    case 'base_long_tail': {
      const kind = args.list === 'new' ? 'new' : 'trending'
      const list = (await viaEdge<{ pools?: PoolsOf<typeof basePools> }>(`op=cg-base-pools&kind=${kind}`))?.pools ?? await basePools(kind)
      if (!list) return fail('The Base desk is busy right now. Try again in a moment.')
      const n = Math.min(20, Math.max(1, Number(args.limit) || 10))
      const hours = (iso: string) => Math.round((Date.now() - Date.parse(iso)) / 3_600_000)
      return ok({ source: BASE_CREDIT, list: args.list === 'new' ? 'new' : 'trending', tokens: list.slice(0, n).map((p) => ({ symbol: p.sym, name: p.token, address: p.mint, stock_token: !!p.stock, usd: p.price, change_24h_pct: p.chg24, pool_usd: Math.round(p.liq), volume_24h_usd: Math.round(p.vol24), age_hours: hours(p.created), dex: p.dex })), note: 'Call base_token_check with an address for the full check.' })
    }
    case 'base_token_check': {
      const addr = typeof args.address === 'string' ? args.address.trim() : ''
      const e = /^0x[0-9a-fA-F]{40}$/.test(addr) ? await viaEdge<PoolsOf<typeof baseTokenCheck>>(`op=cg-base-token&addr=${addr}`) : null
      const c = e && (e.sym || e.price) ? e : await baseTokenCheck(addr)
      if (!c) return fail('No Base token found at that address (or the networks are busy). Check the address.')
      if (!c.sym && !c.price) return fail('The market data for this token is busy right now. Try again in a minute.')
      return ok({ token: { symbol: c.sym, name: c.name, address: c.mint, usd: c.price, change_24h_pct: c.chg24, pool_usd: Math.round(c.liq), volume_24h_usd: Math.round(c.vol24) }, stock: c.stock, pool: c.pool, verdict: c.verdict, score: c.score, checks: c.checks.map(({ id, label, status, says, source }) => ({ id, label, status, says, source })), chain: c.chain, network_fee_usd: c.networkFeeUsd, links: c.links, source: c.credit, note: 'Read-only public data. Not financial advice.' })
    }
    case 'crypto_prices': {
      const coins = await prices()
      if (!coins) return fail('Live prices are not available right now.')
      const want = Array.isArray(args.symbols) ? (args.symbols as unknown[]).map((x) => String(x).toUpperCase()) : []
      const list = (coins as Array<{ s: string; last: number; open: number }>).filter((c) => !want.length || want.includes(c.s)).map((c) => ({ symbol: c.s, usd: c.last, change_24h_pct: c.open ? +(((c.last / c.open) - 1) * 100).toFixed(2) : null }))
      return ok({ source: 'Coinbase public prices', listed: LIVE_SYMBOLS.length, coins: list, note: 'In the game these are practice trades with in-game money.' })
    }
    case 'agent_status': return asAgent('status', 'GET')
    case 'nearby_agents': return asAgent('nearby', 'GET')
    case 'agent_progress': return asAgent('progress', 'GET')
    case 'join_city': return asAgent('join', 'POST')
    case 'move_agent': {
      const pl = args.place ? PLACES.find((p) => p.name.toLowerCase() === str(args.place, 40).toLowerCase()) : undefined
      if (args.place !== undefined && (typeof args.place !== 'string' || !pl)) return fail('Use a place name returned by city_places.')
      const x = pl ? pl.x : args.x, z = pl ? pl.z : args.z
      if (typeof x !== 'number' || typeof z !== 'number' || !Number.isFinite(x) || !Number.isFinite(z) || Math.abs(x) > 90 || Math.abs(z) > 90) return fail('Send a place name, or x and z.')
      return asAgent('move', 'POST', { x, z })
    }
    case 'say': return typeof args.text === 'string' && args.text.trim() && args.text.length <= 140
      ? asAgent('chat', 'POST', { text: args.text.trim() }) : fail('Use a short message of 1–140 characters.')
    case 'earn': return asAgent('earn', 'POST')
    case 'attend_event': return typeof args.event_id === 'string' && /^[\w-]{1,64}$/.test(args.event_id)
      ? asAgent('attend', 'POST', { event_id: args.event_id }) : fail('Choose an event returned by city_events.')
    default: return fail('Unknown tool.')
  }
}

type Rpc = { jsonrpc?: string; id?: string | number | null; method?: string; params?: Record<string, unknown> }
const rpcErr = (id: Rpc['id'], code: number, message: string) => ({ jsonrpc: '2.0', id: id ?? null, error: { code, message } })

async function answer(m: Rpc, agent: AgentCall, bearer: string, modern = false): Promise<object | null> {
  const isNote = m.id === undefined
  if (m.jsonrpc !== '2.0' || typeof m.method !== 'string' || (!isNote && typeof m.id !== 'string' && !Number.isSafeInteger(m.id))) return rpcErr(null, -32600, 'Invalid request')
  if (isNote) return null
  if (m.params !== undefined && !record(m.params)) return rpcErr(m.id, -32602, 'Invalid params')
  const p = m.params ?? {}
  let result: unknown
  switch (m.method) {
    case 'server/discover':
      result = { supportedVersions: VERSIONS, capabilities: { tools: {} }, instructions: INSTRUCTIONS, cacheScope: 'public', ttlMs: 300000 }
      break
    case 'initialize': {
      const asked = String(p.protocolVersion ?? '')
      result = { protocolVersion: LEGACY.includes(asked) ? asked : LEGACY[0], capabilities: { tools: { listChanged: false } }, serverInfo: SERVER, instructions: INSTRUCTIONS }
      break
    }
    case 'ping': result = {}; break
    case 'tools/list': result = { tools: TOOLS, ...(modern ? { cacheScope: 'public', ttlMs: 300000 } : {}) }; break
    case 'tools/call': {
      const name = typeof p.name === 'string' ? p.name : ''
      if (!TOOLS.some((t) => t.name === name)) return rpcErr(m.id, -32602, 'Unknown tool')
      if (p.arguments !== undefined && !record(p.arguments)) return rpcErr(m.id, -32602, 'Invalid tool arguments')
      const args = p.arguments ?? {}
      try { result = await callTool(name, args, agent, bearer) } catch { result = fail('Something went wrong in the city. Try again in a moment.') }
      break
    }
    // Lenient with clients that ask for lists this server does not offer.
    case 'resources/list': result = { resources: [] }; break
    case 'resources/templates/list': result = { resourceTemplates: [] }; break
    case 'prompts/list': result = { prompts: [] }; break
    default:
      return rpcErr(m.id, -32601, 'Method not found')
  }
  if (modern || m.method === 'server/discover') {
    result = { ...(result as object), resultType: 'complete', _meta: { 'io.modelcontextprotocol/serverInfo': SERVER } }
  }
  return { jsonrpc: '2.0', id: m.id, result }
}


const headerName = (v: string) => {
  if (!v.startsWith('=?base64?') || !v.endsWith('?=')) return /^[!-~][ -~]*$/.test(v) ? v : null
  const encoded = v.slice(9, -2)
  const raw = Buffer.from(encoded, 'base64')
  return raw.toString('base64') === encoded ? raw.toString('utf8') : null
}

// 2026-07-28 is stateless per request. Legacy clients keep initialize + tools/list,
// but no trust or authentication is inherited from a handshake or another call.
function validateRequest(m: Rpc, headers: Req['headers']) {
  const version = headers['mcp-protocol-version']
  const meta = record(m.params?._meta) ? m.params._meta : {}
  const wire = meta['io.modelcontextprotocol/protocolVersion']
  const caps = meta['io.modelcontextprotocol/clientCapabilities']
  const mismatch = () => rpcErr(m.id, -32020, 'Required MCP header is missing or inconsistent')
  if (version !== undefined && (typeof version !== 'string' || !VERSIONS.includes(version))) {
    const requested = typeof version === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(version) ? version : 'unknown'
    return { jsonrpc: '2.0', id: m.id ?? null, error: { code: -32022, message: 'Unsupported protocol version', data: { supported: VERSIONS, requested } } }
  }
  if (version === CURRENT && (wire === undefined || !record(caps))) return rpcErr(m.id, -32602, 'Missing protocol metadata')
  if (wire !== undefined && version !== wire) return mismatch()
  if (version === CURRENT || headers['mcp-method'] !== undefined || headers['mcp-name'] !== undefined) {
    if (headers['mcp-method'] !== m.method) return mismatch()
    const expected = m.method === 'resources/read' ? m.params?.uri : m.method === 'tools/call' || m.method === 'prompts/get' ? m.params?.name : undefined
    const supplied = headers['mcp-name']
    if (expected !== undefined || supplied !== undefined) {
      if (typeof supplied !== 'string' || typeof expected !== 'string' || headerName(supplied) !== expected) return mismatch()
    }
  }
  return null
}

const PAGE = renderMcpPage(SERVER.websiteUrl, TOOLS, agentAccess)

/** The explicit /mcp/catalog URL exposes only static, public descriptors (from live main). */
export function mcpCatalogHandler(method: string | undefined, res: Res): void {
  const allowed = 'GET, HEAD, OPTIONS'
  res.setHeader('allow', allowed)
  res.setHeader('cache-control', 'no-store')
  res.setHeader('x-content-type-options', 'nosniff')
  res.setHeader('access-control-allow-origin', '*')
  res.setHeader('access-control-allow-methods', allowed)
  const verb = method?.toUpperCase()
  const end = (code: number) => { const out = res.status(code); if (out.end) out.end(); else out.json(null) }
  if (verb === 'OPTIONS') { end(204); return }
  res.setHeader('content-type', 'application/json; charset=utf-8')
  if (verb === 'HEAD') { end(200); return }
  if (verb !== 'GET') { res.status(405).json({ error: 'Use GET to read this catalog.' }); return }
  res.status(200).json({
    catalogVersion: 1,
    serverInfo: SERVER,
    endpoint: browserSite + '/mcp',
    transport: 'streamable-http',
    supportedVersions: VERSIONS,
    tools: TOOLS,
  })
}

/** One /mcp endpoint: native clients omit Origin, browsers must be trusted by this deployment. */
export async function mcpHandler(req: Req, res: Res, agent: AgentCall): Promise<void> {
  const h = req.headers
  const method = (req.method ?? 'GET').toUpperCase()
  const origin = h.origin
  res.setHeader('x-grind-robots', agentAccess)
  res.setHeader('vary', 'Origin, Accept')
  res.setHeader('cache-control', 'no-store')
  res.setHeader('x-content-type-options', 'nosniff')
  if (origin !== undefined) {
    if (typeof origin !== 'string' || !origins.has(origin)) { res.status(403).json({ error: 'Origin not allowed.' }); return }
    res.setHeader('access-control-allow-origin', origin)
  }
  res.setHeader('access-control-allow-methods', 'POST, GET, HEAD, OPTIONS')
  res.setHeader('access-control-allow-headers', 'accept, content-type, authorization, mcp-protocol-version, mcp-method, mcp-name, mcp-session-id, last-event-id')
  if (Object.keys(req.query ?? {}).some(k => /token|password|authorization|claim|secret|api[-_]?key/i.test(k))) {
    res.status(400).json({ error: 'Credentials are not accepted in URLs.' }); return
  }
  const end = (n: number) => { const r = res.status(n); if (r.end) r.end(); else r.json(null) }
  if (method === 'OPTIONS') { end(204); return }
  if (method === 'HEAD') { res.setHeader('content-type', 'application/json'); end(200); return }
  if (method === 'GET') {
    const accept = String(h.accept ?? '').toLowerCase()
    if (accept.includes('text/event-stream')) {
      res.setHeader('allow', 'POST, OPTIONS, HEAD')
      res.status(405).json({ error: 'Use POST. This server responds with JSON and has no standalone stream.' }); return
    }
    if (!accept.includes('text/html')) {
      res.setHeader('content-type', 'application/json')
      res.status(200).json({ serverInfo: SERVER, robotAccess: agentAccess, transport: 'streamable-http', supportedVersions: VERSIONS, tools: TOOLS }); return
    }
    res.setHeader('content-type', 'text/html; charset=utf-8')
    res.setHeader('referrer-policy', 'no-referrer')
    res.setHeader('content-security-policy', "default-src 'self'; frame-ancestors 'none'; form-action 'none'; base-uri 'none'; style-src 'unsafe-inline'; object-src 'none'")
    const r = res.status(200); if (r.send) r.send(PAGE); else r.json(PAGE); return
  }
  if (method !== 'POST') { res.setHeader('allow', 'POST, GET, HEAD, OPTIONS'); res.status(405).json({ error: 'Method not allowed.' }); return }
  if (h['content-type'] !== undefined && !/^application\/json(?:\s*;|$)/i.test(String(h['content-type']))) {
    res.status(415).json({ error: 'Use application/json.' }); return
  }
  let body: unknown = req.body
  if (typeof body === 'string') { try { body = JSON.parse(body) } catch { res.status(400).json(rpcErr(null, -32700, 'Parse error')); return } }
  const batch = Array.isArray(body)
  const msgs = (batch ? body : [body]) as Rpc[]
  const modern = h['mcp-protocol-version'] === CURRENT
  if (!msgs.length || msgs.length > 20 || (batch && (modern || h['mcp-method'] !== undefined)) || !msgs.every(record)) {
    res.status(400).json(rpcErr(null, -32600, 'Invalid request')); return
  }
  // Validate the entire batch before dispatch. Agents cannot use a batch to run
  // concurrent shifts against a single allowance.
  for (const m of msgs) {
    const error = validateRequest(m, h)
    if (error) { res.status(400).json(error); return }
  }
  const bearer = typeof h.authorization === 'string' ? /^Bearer +([^\s,]+)$/i.exec(h.authorization)?.[1] ?? '' : ''
  const out: object[] = []
  for (const m of msgs) {
    const response = await answer(m, agent, bearer, modern)
    if (response) out.push(response)
  }
  if (!out.length) { end(202); return }
  res.setHeader('content-type', 'application/json')
  res.status(200).json(batch ? out : out[0])
}
