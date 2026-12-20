import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto'
import { PrivyClient } from '@privy-io/server-auth'
import { createClient } from '@supabase/supabase-js'
import { WEEKLY_EMAIL_CONSENT } from '../src/weeklyEmailCopy.js'

const TABLE = 'weekly_email_preferences'
const SELECT = 'contact_binding,unsubscribe_id,consent_version,revoked_at'
const ID = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/
const PLAYER = /^did:privy:[a-zA-Z0-9_-]{1,150}$/
const TOKEN = /^([a-f0-9-]{36})\.([a-zA-Z0-9_-]{43})$/
type Contact = { subject: string; address: string }
type Link = { type?: unknown; subject?: unknown; email?: unknown; verifiedAt?: unknown; firstVerifiedAt?: unknown }
export type WeeklyPreference = {
  contact_binding: string; unsubscribe_id: string; consent_version: string; revoked_at: string | null
}
type Req = { method?: string; query?: Record<string, unknown>; headers: Record<string, string | undefined>; body?: unknown }
type Res = { setHeader(name: string, value: string): void; status(n: number): { json(b: unknown): void } }
export type WeeklyDeps = {
  secret: Buffer
  verify: (token: string) => Promise<string | null>
  claimed: (userId: string) => Promise<boolean>
  contact: (userId: string) => Promise<Contact | null>
  preference: (userId: string) => Promise<WeeklyPreference | null>
  optIn: (userId: string, next: WeeklyPreference & { consented_at: string }, prior: WeeklyPreference | null) => Promise<boolean>
  optOut: (selector: { userId: string } | { unsubscribeId: string }, at: string) => Promise<void>
  now: () => Date
}

function nonEmptyDate(value: unknown): boolean {
  return value instanceof Date ? Number.isFinite(value.getTime()) && value.getTime() > 0 : false
}

/** The initial pilot is Gmail-only: a third-party address on a Google OAuth account is not proof of its current mailbox ownership. */
export function weeklyGoogleContact(accounts: readonly Link[]): Contact | null {
  const matches = accounts.filter(a => a.type === 'google_oauth')
  if (matches.length !== 1) return null
  const a = matches[0]!
  if (!nonEmptyDate(a.firstVerifiedAt ?? a.verifiedAt) || typeof a.subject !== 'string' || !/^[A-Za-z0-9_-]{1,128}$/.test(a.subject) || typeof a.email !== 'string') return null
  const address = a.email.toLowerCase()
  if (!/^[a-z0-9]+(?:\.[a-z0-9]+)*@gmail\.com$/.test(address) || address.length > 254) return null
  return { subject: a.subject, address }
}

const mac = (secret: Buffer, scope: string, parts: string[]) => createHmac('sha256', secret).update(JSON.stringify([scope, ...parts])).digest()
const contactBinding = (secret: Buffer, contact: Contact) => mac(secret, 'weekly-contact-v1', [contact.subject, contact.address]).toString('hex')
const unsubscribeSignature = (secret: Buffer, id: string) => mac(secret, 'weekly-opt-out-v1', [id]).toString('base64url')
export function weeklyUnsubscribeCapability(secret: Buffer, id: string): string {
  if (!ID.test(id)) throw new Error('Invalid subscription key')
  return `${id}.${unsubscribeSignature(secret, id)}`
}
function unsubscribeId(secret: Buffer, raw: unknown): string | null {
  if (typeof raw !== 'string') return null
  const parsed = TOKEN.exec(raw)
  if (!parsed || !ID.test(parsed[1]!)) return null
  const id = parsed[1]!
  const expected = Buffer.from(unsubscribeSignature(secret, id), 'ascii')
  return timingSafeEqual(expected, Buffer.from(parsed[2]!, 'ascii')) ? id : null
}

function subscribed(secret: Buffer, pref: WeeklyPreference | null, contact: Contact | null) {
  return !!(pref && contact && !pref.revoked_at && pref.consent_version === WEEKLY_EMAIL_CONSENT && pref.contact_binding === contactBinding(secret, contact))
}

/** A future approved sender must freshly resolve the consenting identity and re-check this just before a send. No lookup, roster or sender is exposed here. */
export function weeklyRecipient(secret: Buffer, pref: WeeklyPreference | null, contact: Contact | null) {
  return pref && contact && subscribed(secret, pref, contact)
    ? { address: contact.address, unsubscribe: weeklyUnsubscribeCapability(secret, pref.unsubscribe_id) }
    : null
}

const bodyFields = (raw: unknown): Record<string, unknown> => raw && typeof raw === 'object' && !Array.isArray(raw) ? raw as Record<string, unknown> : {}
function oneClickBody(raw: unknown) {
  if (typeof raw === 'string') return raw === 'List-Unsubscribe=One-Click'
  return bodyFields(raw)['List-Unsubscribe'] === 'One-Click'
}
const authToken = (req: Req) => /^Bearer ([^\s]{1,8192})$/.exec(req.headers.authorization ?? '')?.[1]

export async function weeklyEmailRoute(req: Req, res: Res, deps?: WeeklyDeps) {
  res.setHeader('Cache-Control', 'private, no-store')
  res.setHeader('Referrer-Policy', 'no-referrer')
  const finish = (status: number, data: unknown) => res.status(status).json(data)
  const off = req.query?.op === 'weekly-email-off'
  if (off ? req.method !== 'POST' : req.method !== 'GET' && req.method !== 'POST') {
    res.setHeader('Allow', off ? 'POST' : 'GET, POST')
    return finish(405, { error: 'Method not allowed' })
  }
  let d: WeeklyDeps | undefined
  try { d = deps ?? weeklyEmailDeps(off) } catch { /* invalid server configuration */ }
  if (!d) return finish(503, { error: 'Weekly email is not available yet.' })
  const body = bodyFields(req.body)
  if (off) {
    // Email security scanners follow links with GET; only an explicit form or standard one-click POST can unsubscribe.
    const proof = req.query?.token !== undefined && oneClickBody(req.body) ? req.query.token
      : body.action === 'unsubscribe' ? body.token : undefined
    const id = unsubscribeId(d.secret, proof)
    if (!id) return finish(400, { error: 'This unsubscribe link is not valid.' })
    try {
      await d.optOut({ unsubscribeId: id }, d.now().toISOString())
      return finish(200, { subscribed: false })
    } catch { return finish(503, { error: 'Could not unsubscribe. Try again.' }) }
  }
  const token = authToken(req)
  if (!token) return finish(401, { error: 'Sign in to manage weekly email.' })
  const owner = await d.verify(token).catch(() => null)
  if (!owner || !PLAYER.test(owner)) return finish(401, { error: 'Sign in to manage weekly email.' })
  // The bearer still authenticates the owner. This additional binding prevents a stale Settings
  // panel from using a newly signed-in account's token to apply the old player's choice.
  if (req.headers['x-weekly-email-owner'] !== owner) return finish(409, { error: 'Your account changed. Reopen Settings.' })
  try {
    if (!await d.claimed(owner)) return finish(403, { error: 'A Grind District Game ID is required.' })
    if (req.method === 'POST' && body.action === 'unsubscribe' && Object.keys(body).length === 1) {
      // A linked email can be removed or changed; the player must still be able to opt out.
      await d.optOut({ userId: owner }, d.now().toISOString())
      return finish(200, { subscribed: false, hasConsent: false })
    }
    if (req.method === 'POST' && (body.action !== 'subscribe' || body.consentVersion !== WEEKLY_EMAIL_CONSENT ||
      body.adultAttestation !== true || body.weeklyOptIn !== true || Object.keys(body).length !== 4)) {
      return finish(400, { error: 'Confirm both weekly email and that you are 18 or older.' })
    }
    const [contact, prior] = await Promise.all([d.contact(owner), d.preference(owner)])
    const active = subscribed(d.secret, prior, contact)
    if (req.method === 'GET') return finish(200, { eligible: !!contact, subscribed: active, hasConsent: !!prior && !prior.revoked_at })
    if (!contact) return finish(403, { error: 'A linked Gmail address verified through Google sign-in is required.' })
    if (active) return finish(200, { eligible: true, subscribed: true, hasConsent: true })
    const binding = contactBinding(d.secret, contact)
    const next = {
      contact_binding: binding, consent_version: WEEKLY_EMAIL_CONSENT, consented_at: d.now().toISOString(), revoked_at: null,
      // Keep unsubscribe links valid for this address if the same player opts back in.
      unsubscribe_id: prior?.contact_binding === binding ? prior.unsubscribe_id : randomUUID(),
    }
    if (!await d.optIn(owner, next, prior)) return finish(409, { error: 'Your preference changed elsewhere. Close Settings and try again.' })
    return finish(200, { eligible: true, subscribed: true, hasConsent: true })
  } catch { return finish(503, { error: 'Could not load or save weekly email settings. Try again.' }) }
}

function weeklyEmailDeps(onlyUnsubscribe: boolean): WeeklyDeps | undefined {
  // Keep old unsubscribe links usable if signup is paused or Privy is unavailable.
  if (!onlyUnsubscribe && process.env.WEEKLY_EMAIL_CONSENT_ENABLED !== '1') return
  const keyHex = process.env.WEEKLY_EMAIL_SECRET ?? ''
  const url = process.env.SUPABASE_URL, service = process.env.SUPABASE_SERVICE_ROLE_KEY
  const projectRef = process.env.WEEKLY_EMAIL_SUPABASE_REF ?? ''
  const appId = process.env.PRIVY_APP_ID ?? process.env.VITE_PRIVY_APP_ID, appSecret = process.env.PRIVY_APP_SECRET
  if (!/^[a-fA-F0-9]{64}$/.test(keyHex) || !/^[a-z0-9]{20}$/.test(projectRef) || url !== `https://${projectRef}.supabase.co` || !service || (!onlyUnsubscribe && (!appId || !appSecret))) return
  const db = createClient(url, service, { auth: { persistSession: false } })
  const privy = !onlyUnsubscribe && appId && appSecret ? new PrivyClient(appId, appSecret) : null
  return {
    secret: Buffer.from(keyHex, 'hex'),
    verify: async token => privy ? (await privy.verifyAuthToken(token)).userId : null,
    claimed: async owner => {
      const { data, error } = await db.from('players').select('privy_user_id').eq('privy_user_id', owner).maybeSingle()
      if (error) throw error
      return !!data
    },
    contact: async owner => privy ? weeklyGoogleContact((await privy.getUser(owner)).linkedAccounts) : null,
    preference: async owner => {
      const { data, error } = await db.from(TABLE).select(SELECT).eq('privy_user_id', owner).maybeSingle()
      if (error) throw error
      return data as WeeklyPreference | null
    },
    optIn: async (owner, next, prior) => {
      if (!prior) {
        const { error } = await db.from(TABLE).insert({ privy_user_id: owner, ...next })
        if (error && error.code !== '23505') throw error
        return !error
      }
      let q = db.from(TABLE).update(next).eq('privy_user_id', owner).eq('unsubscribe_id', prior.unsubscribe_id)
      q = prior.revoked_at ? q.eq('revoked_at', prior.revoked_at) : q.is('revoked_at', null)
      const { data, error } = await q.select('unsubscribe_id').maybeSingle()
      if (error) throw error
      return !!data
    },
    optOut: async (selector, at) => {
      const key = 'userId' in selector ? 'privy_user_id' : 'unsubscribe_id'
      const value = 'userId' in selector ? selector.userId : selector.unsubscribeId
      const { error } = await db.from(TABLE).update({ revoked_at: at }).eq(key, value).is('revoked_at', null)
      if (error) throw error
    },
    now: () => new Date(),
  }
}
