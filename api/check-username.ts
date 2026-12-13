import { createClient } from '@supabase/supabase-js'
import { PrivyClient } from '@privy-io/server-auth'
import { cleanUsername } from './_username.js'
import { humanLookupAllowed, isPrivyUser, verifiedHuman } from './_human.js'

// GET ?u=name                 is the username free?
// GET ?op=human&u=name        { human } : is @name a verified human (Privy account with a claimed username)?
// GET ?op=human (Bearer)      { human, username } for the caller, from their Privy token checked on the server
type Req = { query: Record<string, string>; headers?: Record<string, string | undefined> }
export default async function handler(req: Req, res: { status(n: number): { json(b: unknown): void }; setHeader?(k: string, v: string): void }) {
  const url = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (req.query.op === 'human') {
    const caller = String(req.headers?.['x-forwarded-for'] ?? '').split(',')[0]!.trim() || 'anon'
    if (!humanLookupAllowed(caller)) return res.status(429).json({ error: 'Too many lookups, try again in a minute' })
    if (!url || !key) return res.status(503).json({ error: 'not configured' })
    const db = createClient(url, key, { auth: { persistSession: false } })
    const token = String(req.headers?.authorization ?? '').replace(/^Bearer\s+/i, '')
    if (!req.query.u) {
      const appId = process.env.PRIVY_APP_ID ?? process.env.VITE_PRIVY_APP_ID
      const secret = process.env.PRIVY_APP_SECRET
      if (!appId || !secret || !token) return res.status(200).json({ human: false })
      try {
        const { userId } = await new PrivyClient(appId, secret).verifyAuthToken(token)
        const p = await db.from('players').select('username').eq('privy_user_id', userId).maybeSingle()
        const username = (p.data?.username as string | undefined) ?? null
        return res.status(200).json({ human: isPrivyUser(userId) && !!username, username })
      } catch { return res.status(200).json({ human: false }) }
    }
    const c = cleanUsername(req.query.u)
    if (!c.ok) return res.status(200).json({ human: false })
    res.setHeader?.('cache-control', 'public, max-age=60')
    return res.status(200).json({ human: await verifiedHuman(db, c.name) })
  }
  const c = cleanUsername(req.query.u)
  if (!c.ok) return res.status(200).json({ available: false, reason: c.reason })
  if (!url || !key) return res.status(503).json({ error: 'not configured' })
  const db = createClient(url, key, { auth: { persistSession: false } })
  const { data, error } = await db.from('players').select('id').ilike('username', c.name).limit(1)
  if (error) return res.status(500).json({ error: 'lookup failed' })
  res.status(200).json({ available: data.length === 0, reason: data.length ? 'Taken' : '' })
}
