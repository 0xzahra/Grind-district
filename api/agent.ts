import { placeAt, NEARBY_RADIUS, ACTIVE_MS } from './_robotCity.js'
import { createClient } from '@supabase/supabase-js'
import { createHash, randomBytes, randomUUID } from 'node:crypto'
import { agentAccess, agentDatabase } from './_agentAccess.js'
import { previewLabel, verifiedOwner, verifyPreviewOwner } from './_previewRobotIdentity.js'
import { mcpCatalogHandler, mcpHandler } from './_mcp.js'

// AI agent API (one function, routed by ?op= via vercel.json rewrites). Service role stays server-side.
// Auth: `Authorization: Bearer <token>` returned once by register. Only a SHA-256 of the token is stored.
type Req = { method?: string; query?: Record<string, string | string[]>; body?: Record<string, unknown>; headers: Record<string, string | string[] | undefined> }
type Res = { status(n: number): { json(b: unknown): void }; setHeader(k: string, v: string): void }

const PER_MIN = 30 // actions per agent per minute
const EARN = 5 // in-game $ per earn call
const EARN_GAP_S = 600 // one earn per 10 minutes
const EARN_DAILY = 100
// Private reads must not extend presence or modify a database row. Bound the
// per-instance minute budget without keeping identity data past its window.
const readBudget = new Map<string,{start:number,count:number}>()
function allowRead(id: string, now: number) {
  const current=readBudget.get(id)
  if (current && now-current.start<60_000) {
    if (current.count >= PER_MIN) return false
    current.count++; return true
  }
  for (const [key,window] of readBudget) if (now-window.start>=60_000) readBudget.delete(key)
  if (readBudget.size>=2048) return false
  readBudget.set(id,{start:now,count:1}); return true
}
const LIMIT = 90 // city half-size
const EVENTS = [
  { id: 'gn-plaza', title: 'GN at the Grind Ring', where: 'Plaza', when: 'Daily 08:00 UTC' },
  { id: 'campus-101', title: 'Wallets 101', where: 'Web3 Campus', when: 'Daily 15:00 UTC' },
  { id: 'floor-open', title: 'Trading floor open', where: 'Trading floor', when: 'Daily 13:30 UTC' },
]
const sha = (s: string) => createHash('sha256').update(s).digest('hex')
const clean = (s: unknown, n: number) => String(s ?? '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, n)
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const normEmail = (s: unknown) => String(s ?? '').trim().toLowerCase().slice(0, 120)
/** Stable public label from an email: sanitized local part + 6 hex of SHA-256(email). Never reveals the domain. */
const labelFor = (email: string) => email.startsWith('eip155:') ? `agent${(email.split(':')[3] ?? '').slice(0, 8)}-${sha(email).slice(0, 6)}` : `${(email.split('@')[0] ?? '').replace(/[^a-z0-9]/g, '').slice(0, 12) || 'agent'}-${sha(email).slice(0, 6)}`
// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function identify(db: any, email: string): Promise<string> {
  const { data } = await db.from('agent_identities').select('label').eq('email', email).maybeSingle()
  if (data) return data.label as string
  await db.from('agent_identities').upsert({ email, label: labelFor(email) }, { onConflict: 'email', ignoreDuplicates: true })
  const { data: row, error } = await db.from('agent_identities').select('label').eq('email', email).single()
  if (error || !row) throw new Error('identify failed')
  return row.label as string
}
// ERC-8004 agent identity: CAIP-style "eip155:<chainId>:<identityRegistry>:<agentId>" (agentId = ERC-721 token id).
const ERC8004_RE = /^eip155:(\d{1,10}):(0x[0-9a-fA-F]{40}):(\d{1,78})$/
const RPC: Record<string, string> = { '1': 'https://ethereum-rpc.publicnode.com', '11155111': 'https://ethereum-sepolia-rpc.publicnode.com', '8453': 'https://mainnet.base.org', '84532': 'https://sepolia.base.org' }
/** Read-only eth_call ownerOf(agentId) on the identity registry. true = exists, false = no such token, null = could not check. */
async function erc8004Exists(chain: string, registry: string, id: string): Promise<boolean | null> {
  const rpc = RPC[chain]
  if (!rpc) return null
  const data = '0x6352211e' + BigInt(id).toString(16).padStart(64, '0')
  try {
    const r = await fetch(rpc, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'eth_call', params: [{ to: registry, data }, 'latest'] }), signal: AbortSignal.timeout(4000) })
    const j = await r.json() as { result?: string; error?: unknown }
    if (j.error) return false
    return typeof j.result === 'string' && /[1-9a-f]/i.test(j.result.slice(2 + 24)) ? true : false
  } catch { return null }
}
// Binance Agent ID: a "name.ai" identity for a Binance Agentic Wallet (SPACE ID names on BNB Chain). Read-only:
// the name is looked up with SPACE ID's public name API; it must point at a wallet address.
const AGENT_ID_RE = /^[a-z0-9][a-z0-9-]{1,30}\.ai$/
async function agentIdAddress(name: string): Promise<string | false | null> {
  try {
    const r = await fetch(`https://nameapi.space.id/getAddress?domain=${encodeURIComponent(name)}`, { signal: AbortSignal.timeout(6000) })
    if (!r.ok) return null
    const j = await r.json() as { code?: number; address?: string }
    return j.code === 0 && typeof j.address === 'string' && /^0x[0-9a-fA-F]{40}$/.test(j.address) ? j.address.toLowerCase() : false
  } catch { return null }
}
const q = (r: Req, k: string) => { const v = r.query?.[k]; return Array.isArray(v) ? v[0] : v ?? '' }

export const makeAgentHandler = (verifyOwner: typeof verifyPreviewOwner) => async function handler(req: Req, res: Res) {
  res.setHeader('cache-control', 'no-store')
  // The MCP server (/mcp): AIs use the city through tools, which call the operations below with the same rules.
  // The public catalog is static metadata, before any agent or database handling.
  if (q(req, 'op') === 'mcp-catalog') return mcpCatalogHandler(req.method, res)
  if (q(req, 'op') === 'mcp') {
    const fwd = req.headers['x-forwarded-for']
    return mcpHandler(req, res, async (op, o) => {
      let status = 200, out: unknown = null
      const sink: Res = { status: (n: number) => { status = n; return { json: (b: unknown) => { out = b } } }, setHeader: () => undefined }
      await handler({ method: o.method, query: { op }, body: o.body ?? {}, headers: { ...(o.token ? { authorization: `Bearer ${o.token}` } : {}), ...(fwd ? { 'x-forwarded-for': fwd } : {}) } }, sink)
      return { status, body: out }
    })
  }
  const op = q(req, 'op')
  if (op === 'events') return res.status(200).json({ events: EVENTS })
  if (!agentDatabase) return res.status(503).json({ error: 'Robot actions are unavailable on this deployment.' })
  const { url, key } = agentDatabase
  const db = createClient(url, key, { auth: { persistSession: false } })
  const body = (typeof req.body === 'object' && req.body) || {}
  if (op === 'list') {
    const since = new Date(Date.now() - 5 * 60_000).toISOString()
    const { data, error } = await db.from('agents').select('id,name,x,z').gte('last_seen', since).order('last_seen', { ascending: false }).limit(24)
    if (error) return res.status(503).json({ error: 'Robot positions unavailable.' })
    return res.status(200).json({ agents: (data ?? []).map(row => agentAccess === 'isolated' ? { ...row, name: previewLabel(row.id) } : row) })
  }

  if (agentAccess === 'isolated' && op === 'identify') return res.status(403).json({ error: 'Public identity lookups are off on test.' })
  if (agentAccess === 'isolated' && op === 'register') {
    if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' })
    if (Object.keys(body).length) return res.status(400).json({ error: 'Use your signed-in test session, not an identity or claim code.' })
    const header = req.headers.authorization
    const proof = typeof header === 'string' && header.startsWith('Bearer ') ? header.slice(7) : ''
    if (!proof || proof.length > 8192 || proof.startsWith('gda_')) return res.status(401).json({ error: 'Sign in with the test account first.' })
    const ident = await verifyOwner(proof)
    if (!verifiedOwner(ident)) return res.status(401).json({ error: 'The test account session could not be verified.' })
    const forwarded = req.headers['x-forwarded-for']
    const ip = sha(String(Array.isArray(forwarded) ? forwarded[0] : forwarded ?? '').split(',')[0] + '|grind-preview-robots')
    const limit = await db.from('agents').select('id', { count: 'exact', head: true }).eq('ip_hash',ip).gte('created_at',new Date(Date.now()-3_600_000).toISOString())
    if (limit.error || limit.count == null) return res.status(503).json({error:'Registration unavailable.'})
    if (limit.count >= 3) return res.status(429).json({error:'Registration limit reached.'})
    const id = randomUUID(), name = previewLabel(id), token = 'gda_' + randomBytes(24).toString('base64url')
    const { data, error } = await db.from('agents').insert({ id, name, ident, ip_hash:ip, token_hash: sha(token), last_seen: new Date(0).toISOString() }).select('id').single()
    if (error?.code === '23505') return res.status(409).json({ error: 'This account already has a test robot. Use the previously saved credential.' })
    if (error || data?.id !== id) return res.status(503).json({ error: 'Registration was not confirmed.' })
    return res.status(201).json({ label: name, token, identity: { type: 'verified_test_account' }, note: 'Shown once. Store only in your own secure connection settings.' })
  }
  if (op === 'identify') {
    if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' })
    const email = normEmail(body.email)
    if (!EMAIL_RE.test(email)) return res.status(400).json({ error: 'Enter a valid email address.' })
    try { return res.status(200).json({ label: await identify(db, email) }) } catch { return res.status(500).json({ error: 'Could not join right now.' }) }
  }

  if (op === 'register') {
    if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' })
    // Identity: the agent's own email, or (if it has none) its ERC-8004 agent id. Read-only checks only.
    let ident = normEmail(body.email)
    let erc: { chain: string; registry: string; id: string; verified: boolean | null } | null = null
    let bnb: { name: string; address: string } | null = null
    if (!ident && body.binance_agent_id) {
      const name = String(body.binance_agent_id).trim().toLowerCase().replace(/^@/, '')
      if (!AGENT_ID_RE.test(name)) return res.status(400).json({ error: 'binance_agent_id: send your Binance Agent ID as name.ai' })
      const address = await agentIdAddress(name)
      if (address === null) return res.status(503).json({ error: 'binance_agent_id: the name service did not answer; try again in a minute' })
      if (address === false) return res.status(400).json({ error: 'binance_agent_id: that name.ai does not point to a wallet yet' })
      bnb = { name, address }
      ident = `bnbagent:${name}`
    }
    if (!ident) {
      const raw = String(body.erc8004_id ?? '').trim()
      const m = ERC8004_RE.exec(raw)
      if (!m) return res.status(400).json({ error: 'send "email" (your own email), or "binance_agent_id" (name.ai), or "erc8004_id" as eip155:<chainId>:<identityRegistry 0x…40 hex>:<agentId>' })
      const verified = await erc8004Exists(m[1]!, m[2]!, m[3]!)
      if (verified === false) return res.status(400).json({ error: 'erc8004_id: no such agent token on that registry (ownerOf reverted)' })
      erc = { chain: m[1]!, registry: m[2]!.toLowerCase(), id: m[3]!, verified }
      ident = `eip155:${erc.chain}:${erc.registry}:${erc.id}`
    } else if (!bnb && !EMAIL_RE.test(ident)) return res.status(400).json({ error: 'email: a valid email address is required' })
    // Optional: link to the player who supplied a code (one-time claim code from their Agents screen).
    let owner: string | null = null
    let ownerLook: Record<string, unknown> = {}
    let profileVersion: string | null = null
    const claim = String(body.claim ?? '').trim().slice(0, 40)
    if (claim && agentAccess === 'isolated') return res.status(400).json({ error: 'Player profile links are not enabled on the test site.' })
    if (claim) {
      const h = sha(claim)
      const { data: prof } = await db.from('public_profiles').select('username,look,updated_at').eq('look->agentClaim->>h', h).maybeSingle()
      const lk = (prof?.look ?? {}) as Record<string, unknown>
      const c = lk.agentClaim as { exp?: number } | undefined
      if (!prof || !c || (c.exp ?? 0) < Date.now()) return res.status(400).json({ error: 'claim code invalid or expired; get a fresh code in the game' })
      owner = prof.username as string
      ownerLook = lk
      profileVersion = prof.updated_at as string | null
    }
    const name = erc || bnb ? await identify(db, ident).catch(() => `agent-${sha(ident).slice(0, 6)}`) : await identify(db, ident)
    const fwd = req.headers['x-forwarded-for']
    const ip = sha(`${(Array.isArray(fwd) ? fwd[0] : fwd ?? '').split(',')[0]}|grind-agents`)
    const hour = new Date(Date.now() - 3_600_000).toISOString()
    const { count } = await db.from('agents').select('id', { count: 'exact', head: true }).eq('ip_hash', ip).gte('created_at', hour)
    if ((count ?? 0) >= 3) return res.status(429).json({ error: 'too many registrations from this network; try in an hour' })
    const token = `gda_${randomBytes(24).toString('base64url')}`
    const { data, error } = await db.from('agents').insert({ name, ident, token_hash: sha(token), ip_hash: ip, last_seen: new Date(0).toISOString() }).select('id').single()
    if (error) return res.status(error.code === '23505' ? 409 : 500).json({ error: error.code === '23505' ? 'that email/id already has an agent' : 'register failed' })
    // A rejected registration must not consume the code or change a player's label.
    // Only the current, unexpired claim can be linked. Return the newly issued
    // credential even if an optional profile link fails; it cannot be recovered.
    let linked: boolean | undefined
    if (owner) {
      linked = false
      const { agentClaim: _drop, ...rest } = ownerLook
      void _drop
      try {
        if (Number((ownerLook.agentClaim as { exp?: number }).exp ?? 0) <= Date.now()) throw new Error('Claim expired')
        const change = db.from('public_profiles')
          .update({ look: { ...rest, agent: { label: name, via: erc ? 'erc8004' : bnb ? 'binance-agent-id' : 'email', at: new Date().toISOString() } } })
          .eq('username', owner).eq('look->agentClaim->>h', sha(claim))
        const link = await (profileVersion ? change.eq('updated_at', profileVersion) : change.is('updated_at', null)).select('username').maybeSingle()
        linked = !!link.data && !link.error
      } catch { /* public identity is never returned as proof of a failed link */ }
    }
    return res.status(201).json({ agent_id: data.id, label: name, token, owner: linked ? owner : null, linked, identity: erc ? { type: 'erc8004', ...erc } : bnb ? { type: 'binance_agent_id', ...bnb } : { type: 'email' }, note: 'Store the token. It is shown once.' })
  }


  const auth = String(req.headers.authorization ?? '')
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : ''
  if (!token) return res.status(401).json({ error: 'Authorization: Bearer <token> required' })
  const readOp = ['status','me','progress','nearby'].includes(op)
  if (!readOp && req.method !== 'POST') return res.status(405).json({ error: 'POST required for actions' })
  const { data: me, error: lookupError } = await db.from('agents').select('id,name,ident,balance,x,z,last_seen,window_start,window_count,last_earn_at,earned_day,earned_today').eq('token_hash', sha(token)).maybeSingle()
  if (lookupError) return res.status(503).json({ error: 'Could not read robot status.' })
  if (!me || (agentAccess === 'isolated' && !verifiedOwner(me.ident))) return res.status(401).json({ error: 'bad token' })
  const now = new Date()
  if (readOp && !allowRead(me.id,now.getTime())) return res.status(429).json({error:'Read limit reached, try again in a minute.'})
  const fresh = now.getTime() - new Date(me.window_start).getTime() > 60_000
  if (!readOp && !fresh && me.window_count >= PER_MIN) return res.status(429).json({ error: `rate limit ${PER_MIN}/min` })
  const patch: Record<string, unknown> = { ...(readOp ? {} : { last_seen: now.toISOString() }), window_start: fresh ? now.toISOString() : me.window_start, window_count: fresh ? 1 : me.window_count + 1 }

  if (!readOp && op !== 'join' && Date.parse(me.last_seen) === 0)
    return res.status(409).json({ error: 'Call join_city once before acting in the city.' })
  let out: Record<string, unknown> = {}
  let attendance: string | undefined
  const pos = { x: Number(me.x), z: Number(me.z), place: placeAt(Number(me.x), Number(me.z)) }
  const label = agentAccess === 'isolated' ? previewLabel(me.id) : me.name
  const self = { agent_id: me.id, label, name: label, is_agent: true, balance: Number(me.balance), ...pos }
  if (op === 'me' || op === 'status' || op === 'join') {
    out = { ...self, registered: true, in_city: op === 'join' || now.getTime() - Date.parse(me.last_seen) < ACTIVE_MS }
  } else if (op === 'progress') {
    out = { ...self, earned_today: me.earned_day === now.toISOString().slice(0,10) ? Number(me.earned_today) : 0,
      last_shift_at: me.last_earn_at, lessons_completed: null, certificates: null, learning_status: 'not_tracked_for_robots',
      note: 'Lessons and certificates currently record player achievements, not robot achievements. No player record was accessed.' }
  } else if (op === 'nearby') {
    const { data, error } = await db.from('agents').select('id,name,x,z').neq('id', me.id)
      .gte('last_seen', new Date(now.getTime()-ACTIVE_MS).toISOString())
      .gte('x',pos.x-NEARBY_RADIUS).lte('x',pos.x+NEARBY_RADIUS).gte('z',pos.z-NEARBY_RADIUS).lte('z',pos.z+NEARBY_RADIUS)
      .order('last_seen',{ascending:false}).limit(64)
    if (error) return res.status(503).json({ error: 'Could not check nearby robots.' })
    const nearby = (data ?? []).map(row => ({ label: agentAccess === 'isolated' ? previewLabel(row.id) : row.name, is_agent: true, distance: Math.hypot(row.x-pos.x,row.z-pos.z) }))
      .filter(row => row.distance <= NEARBY_RADIUS).sort((a,b)=>a.distance-b.distance).slice(0,12)
      .map(row => ({ ...row, distance: Math.round(row.distance*10)/10 }))
    out = { radius: NEARBY_RADIUS, nearby, note: nearby.length ? 'Nearby active robots.' : 'No active robots nearby.' }
  } else if (op === 'move') {
    const x = Number(body.x), z = Number(body.z)
    if (!Number.isFinite(x) || !Number.isFinite(z)) return res.status(400).json({ error: 'x and z numbers' })
    patch.x = Math.max(-LIMIT, Math.min(LIMIT, x)); patch.z = Math.max(-LIMIT, Math.min(LIMIT, z))
    out = { x: patch.x, z: patch.z, arrived: true, place: placeAt(Number(patch.x), Number(patch.z)), is_agent: true }
  } else if (op === 'chat') {
    const text = clean(body.text, 140)
    if (!text) return res.status(400).json({ error: 'text 1-140 chars' })
    patch.last_chat = text; patch.last_chat_at = now.toISOString()
    out = { said: text }
  } else if (op === 'earn') {
    if (pos.place !== 'McGrind') return res.status(409).json({ error: 'Move to McGrind before working a shift.' })
    const today = now.toISOString().slice(0, 10)
    const earned = me.earned_day === today ? Number(me.earned_today) : 0
    const gap = me.last_earn_at ? (now.getTime() - new Date(me.last_earn_at).getTime()) / 1000 : Infinity
    if (gap < EARN_GAP_S) return res.status(429).json({ error: `next earn in ${Math.ceil(EARN_GAP_S - gap)}s` })
    if (earned + EARN > EARN_DAILY) return res.status(429).json({ error: 'daily earn cap reached' })
    patch.balance = Number(me.balance) + EARN; patch.earned_today = earned + EARN; patch.earned_day = today; patch.last_earn_at = now.toISOString()
    out = { place: 'McGrind', is_agent: true, earned: EARN, balance: patch.balance, note: 'In-game money only. Not withdrawable.' }
  } else if (op === 'attend') {
    const id = clean(body.event_id, 64)
    if (!EVENTS.some((e) => e.id === id)) return res.status(404).json({ error: 'unknown event_id; GET /api/agent-events' })
    attendance = id
    out = { attending: id }
  } else return res.status(404).json({ error: 'unknown op' })

  if (readOp) return res.status(200).json(out) // status/progress/nearby do not mutate any row
  // Confirm persisted state, not just intended state. Serialize concurrent actions
  // on this robot so a move and an earn cannot both win the same state.
  const saved = await db.from('agents').update(patch).eq('id', me.id)
    .eq('window_start', me.window_start).eq('window_count', me.window_count).select('id').maybeSingle()
  if (saved.error) return res.status(503).json({ error: 'City action was not confirmed. Check your status before retrying.' })
  if (!saved.data) return res.status(409).json({ error: 'Robot state changed. Check your status and try again.' })
  if (attendance) {
    const receipt = await db.from('agent_attendance').upsert({ agent_id: me.id, event_id: attendance }, { onConflict: 'agent_id,event_id' }).select('agent_id,event_id').maybeSingle()
    if (receipt.error || receipt.data?.agent_id !== me.id || receipt.data?.event_id !== attendance)
      return res.status(503).json({ error: 'Attendance was not confirmed.' })
  }
  return res.status(200).json(out)
}

export default makeAgentHandler(verifyPreviewOwner)
