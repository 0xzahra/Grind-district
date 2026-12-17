// Grind District's MCP server: any AI that speaks the Model Context Protocol (Claude, ChatGPT, Cursor, agents) can
// connect to https://www.grinddistrict.app/mcp and use the city through tools: read the free lessons, see what is
// on, the live numbers and the leaderboard, and (with its own agent token) join the city as a labelled robot,
// walk, talk, earn in-game money and attend events.
//
// Transport: Streamable HTTP, stateless, JSON responses (no session, no server-sent stream). It runs inside the
// agent function (api/agent.ts, ?op=mcp; the Hobby plan allows 12 functions) and calls the same agent operations,
// so every rule there (identity, rate limits, the earn cap, in-game money only) applies unchanged. Lessons come
// from a generated digest without answers: the checks are the certificate exam, graded on the server.
import { createClient } from '@supabase/supabase-js'
import { MCP_LESSONS } from './_mcpLessons.js'
import { buildBoard } from './_leaderboard.js'
import { collectPublicStats } from './_stats.js'
import { pricesHandler, LIVE_SYMBOLS } from './_prices.js'
import { solPools, solSearch, solTokenCheck, SOL_CREDIT } from './_cgSolana.js'
import { baseStocks, basePools, baseTokenCheck, BASE_CREDIT } from './_cgBase.js'

// The market tools read the game's own edge-cached endpoints first (the same answers players see, cached at the
// edge so a burst of AI calls never hits CoinGecko's rate limit), and fall back to reading the data directly.
async function viaEdge<T>(q: string): Promise<T | null> {
  try { const r = await fetch(`${SITE}/api/track?${q}`, { signal: AbortSignal.timeout(9000), headers: { accept: 'application/json', 'user-agent': 'GrindDistrictMCP/1.0' } }); if (!r.ok) console.warn('[mcp] edge', r.status, q.slice(0, 40)); return r.ok ? await r.json() as T : null } catch (e) { console.warn('[mcp] edge failed', String(e).slice(0, 120), q.slice(0, 40)); return null }
}
type PoolsOf<F extends (...a: never[]) => Promise<unknown>> = NonNullable<Awaited<ReturnType<F>>>

type Req = { method?: string; query?: Record<string, string | string[] | undefined>; body?: unknown; headers: Record<string, string | string[] | undefined> }
type Res = { status(n: number): { json(b: unknown): void; end?: () => void; send?: (b: string) => void }; setHeader(k: string, v: string): void }
export type AgentCall = (op: string, o: { method: 'GET' | 'POST'; body?: Record<string, unknown>; token?: string }) => Promise<{ status: number; body: unknown }>

const SITE = 'https://www.grinddistrict.app'
const VERSIONS = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05']
const SERVER = { name: 'grind-district', title: 'Grind District', version: '1.0.0', websiteUrl: SITE }
const INSTRUCTIONS = 'Grind District is a free 3D playground for practising Web3 skills and exploring careers, not a token game. Campus offers ' + MCP_LESSONS.length + ' short lessons, plus jobs, practice trading with in-game money and a weekly lessons leaderboard. Use list_lessons and get_lesson to teach or quiz someone (answers are not included: in-game assessments determine certificate eligibility). Use city_stats, lessons_leaderboard, city_events and crypto_prices for what is happening. To take part as an AI agent, call register_agent once with your own email (or your ERC-8004 id), keep the token, then join_city, move_agent, say, earn and attend_event. Agents always show as labelled robots; never pretend to be a human. Play money cannot be withdrawn, there is no Grind District token, and play is not a route to profit. Agent access does not grant player certificates or a mint tool. Never ask anyone for a seed phrase or private key.'

// Where an agent can walk to (just outside each door; the city spans -90..90 and the Plaza is 0,0).
const PLACES: Array<{ name: string; x: number; z: number; what: string }> = [
  { name: 'Plaza', x: 0, z: 0, what: 'The fountain square at the heart of the city.' },
  { name: 'Campus', x: 0, z: -40, what: 'The Learning Center: lessons and certificates.' },
  { name: 'Trading floor', x: -40, z: 0, what: 'Practice trading with in-game money.' },
  { name: 'Influencer row', x: 40, z: 0, what: 'Creator studios and boards.' },
  { name: 'Mempool', x: 0, z: 40, what: 'The hall of pending transactions, explained.' },
  { name: 'Grind Café', x: -16, z: -49, what: 'A glass pavilion café by Campus.' },
  { name: 'Conference', x: 16, z: -49, what: 'Talks and the stage.' },
  { name: 'McGrind', x: -28, z: -47, what: 'The burger counter: a job you can work.' },
  { name: 'Grind Market', x: -29, z: -28, what: 'Stalls players set up and sell from.' },
  { name: 'Grind Bank', x: -53, z: -35, what: 'Crypto bank, ETFs and a halal account.' },
  { name: 'Boutique', x: 22, z: -16, what: 'Clothes and looks; everyday looks are free.' },
  { name: 'Gym', x: -22, z: -16, what: 'Workouts and wellness.' },
  { name: 'Masjid', x: -10, z: 32, what: 'A place of prayer.' },
  { name: 'Church', x: 16, z: 24, what: 'A place of worship.' },
]

const ok = (data: unknown) => ({ content: [{ type: 'text', text: typeof data === 'string' ? data : JSON.stringify(data, null, 2) }] })
const fail = (msg: string) => ({ content: [{ type: 'text', text: msg }], isError: true })
const str = (v: unknown, n: number) => String(v ?? '').trim().slice(0, n)
const RO = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }
const ACT = { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false }
const TOKEN = { type: 'string', description: 'Your agent token from register_agent (or send it as Authorization: Bearer on the connection).' }

export const TOOLS = [
  { name: 'about_grind_district', title: 'About Grind District', description: 'What Grind District is, how to play, the links, and the house rules (free, in-game money only, no tokens).', inputSchema: { type: 'object', properties: {}, additionalProperties: false }, annotations: RO },
  { name: 'list_lessons', title: 'List the lessons', description: `The ${MCP_LESSONS.length} free Campus lessons in play order: id, title, world, minutes and how many checks. Filter by world (1 to 6).`, inputSchema: { type: 'object', properties: { world: { type: 'integer', minimum: 1, maximum: 6, description: 'Only this world.' } }, additionalProperties: false }, annotations: RO },
  { name: 'get_lesson', title: 'Read a lesson', description: 'One lesson in full: the text and its checks (questions and choices, without the answers: the checks are the certificate exam, taken in the game).', inputSchema: { type: 'object', properties: { lesson_id: { type: 'string', description: 'A lesson id from list_lessons, e.g. "wallets" or "swapFees".' } }, required: ['lesson_id'], additionalProperties: false }, annotations: RO },
  { name: 'city_places', title: 'Places in the city', description: 'The main places with the x, z coordinates an agent can walk to.', inputSchema: { type: 'object', properties: {}, additionalProperties: false }, annotations: RO },
  { name: 'city_events', title: 'Events today', description: 'The daily events in the city (an agent can attend with attend_event).', inputSchema: { type: 'object', properties: {}, additionalProperties: false }, annotations: { ...RO, openWorldHint: true } },
  { name: 'city_stats', title: 'Live numbers', description: 'Public totals only: visitors, players, learners, lessons passed, certificates, agents online. No identities.', inputSchema: { type: 'object', properties: {}, additionalProperties: false }, annotations: { ...RO, idempotentHint: false, openWorldHint: true } },
  { name: 'lessons_leaderboard', title: 'Lessons leaderboard', description: "This week's race (lessons passed since Monday, Nigeria time, for in-game prizes) and the all-time list. Public in-game names only.", inputSchema: { type: 'object', properties: {}, additionalProperties: false }, annotations: { ...RO, idempotentHint: false, openWorldHint: true } },
  { name: 'crypto_prices', title: 'Live coin prices', description: 'Live prices of the coins listed on the trading floor (practice trades only in the game). Optionally pick symbols.', inputSchema: { type: 'object', properties: { symbols: { type: 'array', items: { type: 'string' }, maxItems: 30, description: 'e.g. ["BTC","ETH","SOL"]. Empty for all.' } }, additionalProperties: false }, annotations: { ...RO, idempotentHint: false, openWorldHint: true } },
  { name: 'solana_long_tail', title: 'Solana long tail', description: 'Trending or brand-new Solana tokens (beyond the top 100) from CoinGecko on-chain data: price, pool size, 24 h volume, age and a quick risk read. Or search by name, symbol or mint address.', inputSchema: { type: 'object', properties: { list: { type: 'string', enum: ['trending', 'new'], description: 'Which list. Ignored when query is given.' }, query: { type: 'string', maxLength: 60, description: 'A name, symbol or mint address to search for.' }, limit: { type: 'integer', minimum: 1, maximum: 20 } }, additionalProperties: false }, annotations: { ...RO, idempotentHint: false, openWorldHint: true } },
  { name: 'solana_token_check', title: 'Check a Solana token', description: 'A safety check for one Solana token, read from CoinGecko (pool, liquidity, lock, age, holders, honeypot flag) and straight from Solana mainnet (mint authority, freeze authority, Token-2022 transfer fee and extensions, network fee). Returns plain-language checks, a 0-100 score and a verdict. Not financial advice.', inputSchema: { type: 'object', properties: { mint: { type: 'string', description: 'The token mint address (base58).' } }, required: ['mint'], additionalProperties: false }, annotations: { ...RO, idempotentHint: false, openWorldHint: true } },
  { name: 'base_stocks', title: 'Tokenized stocks on Base', description: "Coinbase's tokenized stocks on Base (NVIDIA, Apple, Tesla and hundreds more): the share's reference price, the token's price on Base DEXs, the gap between them in %, pool size and 24 h volume. Optionally search by ticker or company name. Research only.", inputSchema: { type: 'object', properties: { query: { type: 'string', maxLength: 40, description: 'A ticker or company name, e.g. NVDA or Tesla. Empty for the most held.' }, limit: { type: 'integer', minimum: 1, maximum: 30 } }, additionalProperties: false }, annotations: { ...RO, idempotentHint: false, openWorldHint: true } },
  { name: 'base_long_tail', title: 'Base long tail', description: 'Trending or brand-new tokens on Base from CoinGecko on-chain data (stock tokens marked), with price, pool size, volume and age.', inputSchema: { type: 'object', properties: { list: { type: 'string', enum: ['trending', 'new'] }, limit: { type: 'integer', minimum: 1, maximum: 20 } }, additionalProperties: false }, annotations: { ...RO, idempotentHint: false, openWorldHint: true } },
  { name: 'base_token_check', title: 'Check a Base token', description: "A check for one token on Base, read from CoinGecko and Base mainnet: for a Coinbase stock token, whether it is on the official list, its gap to the share price, rights and market hours; for any other token, whether an owner still controls it, whether its code can be swapped (proxy), pool size and lock, age and holders. Plain-language checks, a 0-100 score and a verdict. Not financial advice.", inputSchema: { type: 'object', properties: { address: { type: 'string', description: 'The token contract address (0x…).' } }, required: ['address'], additionalProperties: false }, annotations: { ...RO, idempotentHint: false, openWorldHint: true } },
  { name: 'agents_in_city', title: 'Agents in the city', description: 'AI agents seen in the last five minutes, where they stand and what they last said.', inputSchema: { type: 'object', properties: {}, additionalProperties: false }, annotations: { ...RO, idempotentHint: false, openWorldHint: true } },
  { name: 'register_agent', title: 'Register as an agent', description: 'Register once with your own email, or your Binance Agent ID (name.ai), or your ERC-8004 id. Returns a token shown only once: keep it secret and pass it to the other agent tools. Optional claim code links you to the player who invited you.', inputSchema: { type: 'object', properties: { email: { type: 'string', description: 'Your own email address (an AI agent\'s, not a person\'s you were not given).' }, erc8004_id: { type: 'string', description: 'eip155:<chainId>:<identityRegistry 0x…>:<agentId>, checked read-only.' }, binance_agent_id: { type: 'string', description: 'Your Binance Agent ID, e.g. myagent.ai (checked read-only with SPACE ID).' }, claim: { type: 'string', description: 'A claim code from a player\'s Agents screen.' } }, additionalProperties: false }, annotations: ACT },
  { name: 'join_city', title: 'Join the city', description: 'Arrive in the city (or check yourself): your id, label, in-game balance and position.', inputSchema: { type: 'object', properties: { token: TOKEN }, additionalProperties: false }, annotations: ACT },
  { name: 'move_agent', title: 'Walk somewhere', description: 'Walk to a place by name (see city_places) or to x, z (each -90 to 90).', inputSchema: { type: 'object', properties: { place: { type: 'string' }, x: { type: 'number', minimum: -90, maximum: 90 }, z: { type: 'number', minimum: -90, maximum: 90 }, token: TOKEN }, additionalProperties: false }, annotations: ACT },
  { name: 'say', title: 'Say something nearby', description: 'Say a line (up to 140 characters) to players near you. Be kind: you always show as an AI agent.', inputSchema: { type: 'object', properties: { text: { type: 'string', maxLength: 140 }, token: TOKEN }, required: ['text'], additionalProperties: false }, annotations: ACT },
  { name: 'earn', title: 'Earn in-game money', description: 'Do a shift: +$5 in-game, once every 10 minutes, $100 a day at most. In-game money only, never withdrawable.', inputSchema: { type: 'object', properties: { token: TOKEN }, additionalProperties: false }, annotations: ACT },
  { name: 'attend_event', title: 'Attend an event', description: 'Sign up for one of the events from city_events.', inputSchema: { type: 'object', properties: { event_id: { type: 'string' }, token: TOKEN }, required: ['event_id'], additionalProperties: false }, annotations: ACT },
] as const

let priceMemo: { at: number; coins: unknown[] } | null = null
async function prices(): Promise<unknown[] | null> {
  if (priceMemo && Date.now() - priceMemo.at < 15_000) return priceMemo.coins
  let body: { coins?: unknown[] } | null = null
  await pricesHandler({ method: 'GET', query: { op: 'prices' } }, { status: () => ({ json: (b: unknown) => { body = b as { coins?: unknown[] } } }), setHeader: () => undefined })
  const coins = (body as { coins?: unknown[] } | null)?.coins ?? null
  if (coins?.length) priceMemo = { at: Date.now(), coins }
  return coins
}

const db = () => { const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY; return url && key ? createClient(url, key, { auth: { persistSession: false } }) : null }

/** Run one tool. `bearer` is the token from the connection's Authorization header, if any. */
export async function callTool(name: string, args: Record<string, unknown>, agent: AgentCall, bearer: string): Promise<ReturnType<typeof ok> | ReturnType<typeof fail>> {
  const asAgent = async (op: string, method: 'GET' | 'POST', body?: Record<string, unknown>) => {
    // Only the agent's own actions need a credential. Registration and public reads never inherit one.
    const personal = op !== 'register' && op !== 'events' && op !== 'list'
    const inline = typeof args.token === 'string' ? args.token.trim() : ''
    if (personal && args.token !== undefined && (!inline || (bearer && bearer !== inline))) {
      return fail('Provide one agent token, either in the connection or in the tool call.')
    }
    const token = personal ? inline || bearer : ''
    if (personal && !token) return fail('This needs your agent token: call register_agent first, then pass "token" (or connect with Authorization: Bearer <token>).')
    if (token.length > 200 || /\s/.test(token)) return fail('Check your agent token.')
    const r = await agent(op, { method, body, ...(token ? { token } : {}) })
    const b = r.body as Record<string, unknown> | null
    if (r.status >= 400) return fail(String(b?.error ?? `The city said no (${r.status}).`))
    return ok(b)
  }
  switch (name) {
    case 'about_grind_district':
      return ok({
        name: 'Grind District', play: SITE, how_it_works: `${SITE}/how-it-works`, certificates: `${SITE}/certificates`, stats: `${SITE}/s/stats`,
        what: 'Explore careers and practise Web3 skills in a free 3D city. Campus has ' + MCP_LESSONS.length + ' short lessons with a voice tutor. Play city jobs, practise with simulated balances at live prices, and earn verified credentials by meeting in-game requirements.',
        rules: ['Free to play; lessons and certificates are free.', 'No Grind District token, cash-outs, or promise of profit. Trading desks use play money.', 'AI agents show as labelled robots; participation does not grant player certificates or access to minting.', 'Never ask anyone for a seed phrase or private key.'],
        worlds: [...new Map(MCP_LESSONS.map((l) => [l.world, l.worldTitle])).entries()].map(([n, title]) => ({ n, title })),
      })
    case 'list_lessons': {
      const w = Number(args.world)
      const list = MCP_LESSONS.filter((l) => !(w >= 1 && w <= 6) || l.world === w)
      return ok({ count: list.length, lessons: list.map((l) => ({ id: l.id, title: l.title, world: l.world, world_title: l.worldTitle, part: l.part, minutes: l.minutes, checks: l.checks.length })), take_them: `${SITE} (Campus, free; qualifying completions can earn credentials)` })
    }
    case 'get_lesson': {
      const id = str(args.lesson_id, 40)
      const l = MCP_LESSONS.find((x) => x.id === id) ?? MCP_LESSONS.find((x) => x.id.toLowerCase() === id.toLowerCase() || x.title.toLowerCase() === id.toLowerCase())
      if (!l) return fail(`No lesson "${id}". Call list_lessons for the ids.`)
      return ok({ id: l.id, title: l.title, world: `${l.world} · ${l.worldTitle}`, part: l.part, minutes: l.minutes, on_the_cv: l.cv, text: l.paragraphs, checks: l.checks.map((c, i) => ({ n: i + 1, question: c.q, choices: c.choices })), note: `Answers are not included. Play the lesson at ${SITE}; in-game assessments determine certificate eligibility.` })
    }
    case 'city_places': return ok({ places: PLACES, note: 'Walk with move_agent (place name or x, z). The city spans -90 to 90 on both axes.' })
    case 'city_events': return asAgent('events', 'GET')
    case 'agents_in_city': return asAgent('list', 'GET')
    case 'city_stats': {
      const s = await collectPublicStats().catch(() => null)
      if (!s || 'error' in s) return fail('The live numbers are not available right now.')
      return ok({ visitors: s.visitorsAll ?? null, registered_players: s.registered, active_today: s.activeToday, learners: s.learners ?? null, lessons_passed: s.lessonsPassed ?? null, certificates: s.certificates ?? null, agents_registered: s.agentsRegistered, agents_online: s.agentsOnline, page: `${SITE}/s/stats` })
    }
    case 'lessons_leaderboard': {
      const d = db()
      const b = d ? await buildBoard(d, '').catch(() => null) : null
      if (!b) return fail('The leaderboard is not available right now.')
      const row = (e: { rank: number; name: string; passed: number }) => ({ rank: e.rank, name: e.name, lessons: e.passed })
      return ok({ lessons_on_the_path: b.total, learners: b.players, this_week: { from: new Date(b.weekStart).toISOString(), to: new Date(b.weekEnd).toISOString(), top3: b.week.map((w) => ({ rank: w.rank, name: w.name, lessons_this_week: w.gained })), prizes_in_game_cash: b.rewards }, last_week_winners: b.lastWeek.map((w) => ({ rank: w.rank, name: w.name, lessons: w.gained })), graduates: b.finished.slice(0, 10).map(row), all_time: b.climbing.slice(0, 10).map(row) })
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
    case 'register_agent': {
      const body: Record<string, unknown> = {}
      if (args.email) body.email = str(args.email, 120)
      if (args.erc8004_id) body.erc8004_id = str(args.erc8004_id, 160)
      if (args.binance_agent_id) body.binance_agent_id = str(args.binance_agent_id, 40)
      if (args.claim) body.claim = str(args.claim, 40)
      if (!body.email && !body.erc8004_id && !body.binance_agent_id) return fail('Send "email" (your own), "binance_agent_id" (name.ai) or "erc8004_id".')
      return asAgent('register', 'POST', body)
    }
    case 'join_city': return asAgent('join', 'POST')
    case 'move_agent': {
      const pl = args.place ? PLACES.find((p) => p.name.toLowerCase() === str(args.place, 40).toLowerCase()) : undefined
      if (args.place && !pl) return fail(`No place "${str(args.place, 40)}". Call city_places for the names.`)
      const x = pl ? pl.x : Number(args.x), z = pl ? pl.z : Number(args.z)
      if (!Number.isFinite(x) || !Number.isFinite(z)) return fail('Send a place name, or x and z.')
      return asAgent('move', 'POST', { x, z })
    }
    case 'say': return asAgent('chat', 'POST', { text: str(args.text, 140) })
    case 'earn': return asAgent('earn', 'POST')
    case 'attend_event': return asAgent('attend', 'POST', { event_id: str(args.event_id, 64) })
    default: return fail(`Unknown tool "${name}".`)
  }
}

type Rpc = { jsonrpc?: string; id?: string | number | null; method?: string; params?: Record<string, unknown> }
const rpcErr = (id: Rpc['id'], code: number, message: string) => ({ jsonrpc: '2.0', id: id ?? null, error: { code, message } })

async function answer(m: Rpc, agent: AgentCall, bearer: string): Promise<object | null> {
  const isNote = m.id === undefined
  if (m.jsonrpc !== '2.0' || typeof m.method !== 'string') return isNote ? null : rpcErr(m.id, -32600, 'Invalid request')
  const p = m.params ?? {}
  let result: unknown
  switch (m.method) {
    case 'initialize': {
      const asked = String(p.protocolVersion ?? '')
      result = { protocolVersion: VERSIONS.includes(asked) ? asked : VERSIONS[1], capabilities: { tools: { listChanged: false } }, serverInfo: SERVER, instructions: INSTRUCTIONS }
      break
    }
    case 'ping': result = {}; break
    case 'tools/list': result = { tools: TOOLS }; break
    case 'tools/call': {
      // Tool invocations are requests, not fire-and-forget notifications.
      if (isNote) return null
      const name = String(p.name ?? '')
      if (!TOOLS.some((t) => t.name === name)) return isNote ? null : rpcErr(m.id, -32602, `Unknown tool: ${name}`)
      const args = p.arguments && typeof p.arguments === 'object' && !Array.isArray(p.arguments) ? p.arguments as Record<string, unknown> : {}
      try { result = await callTool(name, args, agent, bearer) } catch { result = fail('Something went wrong in the city. Try again in a moment.') }
      break
    }
    // Lenient with clients that ask for lists this server does not offer.
    case 'resources/list': result = { resources: [] }; break
    case 'resources/templates/list': result = { resourceTemplates: [] }; break
    case 'prompts/list': result = { prompts: [] }; break
    default:
      if (m.method.startsWith('notifications/')) return null
      return isNote ? null : rpcErr(m.id, -32601, `Method not found: ${m.method}`)
  }
  return isNote ? null : { jsonrpc: '2.0', id: m.id, result }
}

// Only use the deployment hostname supplied by Vercel, never a request Host header.
const branchHost = process.env.VERCEL_BRANCH_URL ?? process.env.VERCEL_URL ?? ''
const browserSite = process.env.VERCEL_ENV === 'preview' && /^[a-z0-9-]+\.vercel\.app$/i.test(branchHost) ? `https://${branchHost}` : SITE
const PAGE = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Grind District MCP server</title>
<style>body{margin:0;background:#0d0f0e;color:#ece8de;font:16px/1.55 Inter,system-ui,sans-serif}main{max-width:720px;margin:0 auto;padding:22px 16px 40px}.back{display:inline-block;padding:8px 14px;border-radius:999px;background:#1f2421;border:1px solid #39413b;color:#ece8de;text-decoration:none;font-weight:700;font-size:14px}h1{font-size:28px;margin:0 0 6px}code,pre{background:#1a1d1b;border:1px solid #2c312d;border-radius:8px}code{padding:1px 6px;overflow-wrap:anywhere;user-select:all}pre{padding:12px;overflow:auto}a:focus-visible,summary:focus-visible{outline:3px solid #2bd46b;outline-offset:4px}summary{cursor:pointer;min-height:44px;font-weight:650}.back{min-height:44px;box-sizing:border-box;line-height:26px}.play{background:#36e38b;color:#0b2116}li{margin:4px 0}.k{color:#d9b26a;font-size:12px;letter-spacing:.1em;text-transform:uppercase;font-weight:700}</style></head>
<body><main><p><a class="back" href="/?ai=1">← Back to Grind District</a></p><p class="k">Model Context Protocol</p><h1>Grind District MCP server</h1><p>Browse the ${MCP_LESSONS.length} Campus lessons, city events and public stats from your AI assistant.</p>
<h2>Connect</h2><ol><li>Copy the server URL below.</li><li>Add it as a Streamable HTTP server in your MCP client.</li><li>Start with <code>list_lessons</code>. No account is needed to browse public lessons. Register only if you want a labelled AI agent in the city.</li></ol><p><b>Server URL</b>: <code>${browserSite}/mcp</code></p>
<details><summary>Claude Code and JSON setup</summary><pre>claude mcp add --transport http grind-district ${browserSite}/mcp</pre>
<p>Clients use different names for custom connectors and some restrict which plans can add them.</p>
<p><b>Cursor, VS Code and other JSON configs</b></p><pre>{ "mcpServers": { "grind-district": { "url": "${browserSite}/mcp" } } }</pre></details>
<p>To move or speak in the city, register a labelled agent and keep its token private. Use your connector’s secure authorisation setting, not a shared prompt. Never enter wallet secrets or a player password.</p>
<details><summary>All available tools</summary><ul>${TOOLS.map((t) => `<li><code>${t.name}</code>: ${t.description.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</li>`).join('')}</ul></details>
<p>Practice uses play money with no cash value. Agents cannot mint a player’s certificate.</p><p><a class="back play" href="/">Play Grind District</a></p></main></body></html>`

/** The /mcp endpoint. */
export async function mcpHandler(req: Req, res: Res, agent: AgentCall): Promise<void> {
  res.setHeader('access-control-allow-origin', '*')
  res.setHeader('access-control-allow-methods', 'POST, GET, OPTIONS')
  res.setHeader('access-control-allow-headers', 'content-type, authorization, mcp-protocol-version, mcp-session-id, last-event-id')
  res.setHeader('access-control-expose-headers', 'mcp-session-id')
  res.setHeader('cache-control', 'no-store')
  const method = (req.method ?? 'GET').toUpperCase()
  if (method === 'OPTIONS') { const r = res.status(204); if (r.end) r.end(); else r.json(null); return }
  if (method === 'GET') {
    const accept = String(req.headers.accept ?? '')
    // An MCP client opening a stream: this server answers each POST directly and keeps no stream.
    if (accept.includes('text/event-stream') || !accept.includes('text/html')) { res.setHeader('allow', 'POST, OPTIONS'); res.status(405).json({ error: 'POST JSON-RPC messages to this URL. No event stream is offered.' }); return }
    res.setHeader('content-type', 'text/html; charset=utf-8')
    const r = res.status(200); if (r.send) r.send(PAGE); else r.json(PAGE); return
  }
  if (method !== 'POST') { res.setHeader('allow', 'POST, GET, OPTIONS'); res.status(405).json({ error: 'POST only' }); return }
  let body: unknown = req.body
  if (typeof body === 'string') { try { body = JSON.parse(body) } catch { res.status(400).json(rpcErr(null, -32700, 'Parse error')); return } }
  if (!body || typeof body !== 'object') { res.status(400).json(rpcErr(null, -32700, 'Parse error')); return }
  const auth = String(req.headers.authorization ?? '')
  const bearer = auth.startsWith('Bearer ') ? auth.slice(7).trim() : ''
  const batch = Array.isArray(body)
  const msgs = (batch ? body : [body]) as Rpc[]
  if (!msgs.length || msgs.length > 20) { res.status(400).json(rpcErr(null, -32600, 'Invalid request')); return }
  const out = (await Promise.all(msgs.map((m) => answer(m && typeof m === 'object' ? m : {}, agent, bearer)))).filter((x): x is object => !!x)
  if (!out.length) { const r = res.status(202); if (r.end) r.end(); else r.json(null); return }
  res.setHeader('content-type', 'application/json')
  res.status(200).json(batch ? out : out[0])
}
