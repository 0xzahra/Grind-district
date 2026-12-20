import assert from 'node:assert/strict'
import { WEEKLY_EMAIL_CONSENT } from '../src/weeklyEmailCopy.ts'
import { weeklyEmailRoute, weeklyGoogleContact, weeklyRecipient, type WeeklyDeps, type WeeklyPreference } from '../api/_weeklyEmail.ts'

const a = 'did:privy:demoA', b = 'did:privy:demoB'
const now = new Date('2026-12-20T04:00:00Z')
const contactA = { subject: '100000000000000000001', address: 'weekly.fixture@gmail.com' }
const contactB = { subject: '100000000000000000002', address: 'other.fixture@gmail.com' }
const link = { type: 'google_oauth', subject: contactA.subject, email: contactA.address, firstVerifiedAt: now }
assert.deepEqual(weeklyGoogleContact([link]), contactA)
assert.equal(weeklyGoogleContact([{ ...link, email: 'somebody@example.com' }]), null)
assert.equal(weeklyGoogleContact([{ ...link, type: 'email' }]), null)
assert.equal(weeklyGoogleContact([{ ...link, firstVerifiedAt: undefined }]), null)
assert.equal(weeklyGoogleContact([link, { ...link, subject: contactB.subject }]), null)

const rows = new Map<string, WeeklyPreference>()
const contacts = new Map([[a, contactA], [b, contactB]])
const reads: string[] = []
const writes: string[] = []
let failWrite = false
const deps: WeeklyDeps = {
  secret: Buffer.alloc(32, 0x42),
  verify: async t => t === 'fixture-a' ? a : t === 'fixture-b' ? b : t === 'fixture-near' ? 'near:alice.testnet' : null,
  claimed: async user => user === a || user === b,
  contact: async user => { reads.push(user); return contacts.get(user) ?? null },
  preference: async user => rows.get(user) ?? null,
  optIn: async (user, pref, prior) => {
    if (failWrite || (rows.get(user) ?? null) !== prior) return false
    rows.set(user, pref); writes.push('subscribe:' + user); return true
  },
  optOut: async (selector, at) => {
    const entry = 'userId' in selector ? [...rows].find(([u]) => u === selector.userId)
      : [...rows].find(([, row]) => row.unsubscribe_id === selector.unsubscribeId)
    if (entry && !entry[1].revoked_at) {
      rows.set(entry[0], { ...entry[1], revoked_at: at }); writes.push('unsubscribe:' + entry[0])
    }
  },
  now: () => now,
}
const optIn = { action: 'subscribe', consentVersion: WEEKLY_EMAIL_CONSENT, adultAttestation: true, weeklyOptIn: true }
const req = async (method: string, who?: 'a' | 'b' | 'near', body?: unknown, query: Record<string, unknown> = { op: 'weekly-email' }, claimedOwner?: string) => {
  const headers: Record<string, string> = {}
  const request = {
    method, query, body,
    headers: who ? { authorization: 'Bearer fixture-' + who, 'x-weekly-email-owner': claimedOwner ?? (who === 'a' ? a : b) } : {},
  }
  let status = 0, response: unknown
  await weeklyEmailRoute(request, {
    setHeader(k, v) { headers[k] = v },
    status(rd) { status = rd; return { json(v) { response = v } } },
  }, deps)
  return { status, response, headers }
}
assert.equal((await req('GET')).status, 401)
assert.equal((await req('POST', 'near', optIn)).status, 401)
assert.equal((await req('POST', 'a', optIn, undefined, b)).status, 409)
assert.deepEqual(reads, [])
const first = await req('GET', 'a')
assert.deepEqual(first.response, { eligible: true, subscribed: false, hasConsent: false })
assert.equal(first.headers['Cache-Control'], 'private, no-store')
assert.equal(writes.length, 0, 'sign-in and status never produce consent')
assert.equal((await req('POST', 'a', { ...optIn, adultAttestation: false })).status, 400)
assert.equal((await req('POST', 'a', { ...optIn, weeklyOptIn: false })).status, 400)
assert.equal((await req('POST', 'a', { ...optIn, address: 'non-consenting@example.com' })).status, 400)
assert.equal(rows.size, 0)
failWrite = true
assert.equal((await req('POST', 'a', optIn)).status, 409)
failWrite = false
const enabled = await req('POST', 'a', optIn)
assert.deepEqual(enabled.response, { eligible: true, subscribed: true, hasConsent: true })
assert.ok(!JSON.stringify(rows.get(a)).includes(contactA.address))
assert.ok(!JSON.stringify(rows.get(a)).includes(contactA.subject))
assert.equal((await req('GET', 'b')).status, 200)
assert.equal(rows.size, 1)
const recipient = weeklyRecipient(deps.secret, rows.get(a)!, contactA)!
assert.equal(recipient.address, contactA.address)
assert.ok(!recipient.unsubscribe.includes(a) && !recipient.unsubscribe.includes('@'))
const initialId = rows.get(a)!.unsubscribe_id
assert.equal((await req('POST', 'a', optIn)).status, 200)
assert.equal(rows.get(a)!.unsubscribe_id, initialId, 'repeating opt-in is idempotent')
const off = { op: 'weekly-email-off', token: recipient.unsubscribe }
assert.equal((await req('GET', undefined, undefined, off)).status, 405, 'mail scanners must not opt a player out')
assert.equal((await req('POST', undefined, undefined, off)).status, 400)
const tamperedLink = recipient.unsubscribe.split('.')
tamperedLink[1] = (tamperedLink[1]?.startsWith('A') ? 'B' : 'A') + tamperedLink[1]?.slice(1)
assert.equal((await req('POST', undefined, 'List-Unsubscribe=One-Click', { ...off, token: tamperedLink.join('.') })).status, 400)
assert.equal((await req('POST', undefined, 'List-Unsubscribe=One-Click', off)).status, 200)
assert.equal(weeklyRecipient(deps.secret, rows.get(a)!, contactA), null)
assert.equal((await req('POST', undefined, { action: 'unsubscribe', token: recipient.unsubscribe }, { op: 'weekly-email-off' })).status, 200)
assert.equal((await req('POST', 'a', optIn)).status, 200)
assert.equal(rows.get(a)!.unsubscribe_id, initialId)
contacts.set(a, { ...contactA, address: 'changed.fixture@gmail.com' })
assert.deepEqual((await req('GET', 'a')).response, { eligible: true, subscribed: false, hasConsent: true })
assert.equal(weeklyRecipient(deps.secret, rows.get(a)!, contacts.get(a)!), null)
assert.equal((await req('POST', 'a', optIn)).status, 200)
assert.notEqual(rows.get(a)!.unsubscribe_id, initialId)
assert.equal((await req('POST', undefined, { 'List-Unsubscribe': 'One-Click' }, off)).status, 200)
assert.equal(rows.get(a)!.revoked_at, null, 'stale link cannot opt out a different destination')
contacts.delete(a)
assert.equal((await req('POST', 'a', { action: 'unsubscribe' })).status, 200, 'can withdraw consent after unlinking Google')
assert.equal(rows.get(a)!.revoked_at, now.toISOString())
assert.equal(rows.has(b), false)
console.log('PASS: verified Gmail ownership, no implicit enrollment, account isolation, versioned opt-in, destination rotation, API scanner and token checks, and immediate withdrawal')
