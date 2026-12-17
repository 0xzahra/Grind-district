import assert from 'node:assert/strict'
import { writeAccountSave } from '../api/_accountSave.ts'
import type { SupabaseClient } from '@supabase/supabase-js'

// Test the exact DB adapter contract; never instantiate a Supabase client.
type Row = { save: unknown; version: string; updated_at: string }
const rows = new Map<string, Row>()
let fail = false
let attempts = 0
const db = {
  from(name: string) {
    assert.equal(name, 'player_progress')
    return {
      async insert({ privy_user_id, ...row }: Row & { privy_user_id: string }) {
        attempts++
        if (fail) return { error: { code: 'unavailable' } }
        if (rows.has(privy_user_id)) return { error: { code: '23505' } }
        rows.set(privy_user_id, row)
        return { error: null }
      },
      update(row: Row) {
        attempts++
        const where = new Map<string, string>()
        const q = {
          eq(key: string, value: string) { where.set(key, value); return q },
          select(key: string) { assert.equal(key, 'version'); return q },
          async maybeSingle() {
            if (fail) return { error: { code: 'unavailable' } }
            const user = where.get('privy_user_id')!
            if (rows.get(user)?.version !== where.get('version')) return { data: null, error: null }
            rows.set(user, row)
            return { data: { version: row.version }, error: null }
          },
        }
        return q
      },
    }
  },
} as unknown as Pick<SupabaseClient, 'from'>

const sameAccount = 'fixture-player-a'
const otherAccount = 'fixture-player-b'
const saved = { body: 'zuri', xp: 330, skills: { internet: { passed: true, tries: 1 } } }
const placeholder = { body: 'player', xp: 0, skills: {} }
rows.set(sameAccount, { save: saved, version: 'v1', updated_at: 'existing' })
rows.set(otherAccount, { save: placeholder, version: 'v1', updated_at: 'existing' })

assert.equal((await writeAccountSave(db, sameAccount, placeholder, undefined)).status, 428)
assert.equal(attempts, 0, 'old preview tabs cannot overwrite existing saves')
assert.equal((await writeAccountSave(db, sameAccount, placeholder, null)).status, 409)
assert.deepEqual(rows.get(sameAccount)?.save, saved)
assert.equal((await writeAccountSave(db, sameAccount, [], 'v1')).status, 400)

const completed = { ...saved, xp: 375 }
const [winner, loser] = await Promise.all([
  writeAccountSave(db, sameAccount, completed, 'v1'),
  writeAccountSave(db, sameAccount, placeholder, 'v1'),
])
assert.equal(winner.status, 200)
assert.equal(loser.status, 409)
if (winner.status !== 200) throw new Error('expected a revision')
assert.equal(rows.get(sameAccount)?.version, winner.body.saveRevision)
assert.deepEqual(rows.get(sameAccount)?.save, completed)
assert.deepEqual(rows.get(otherAccount)?.save, placeholder)

fail = true
assert.equal((await writeAccountSave(db, sameAccount, placeholder, winner.body.saveRevision)).status, 503)
assert.deepEqual(rows.get(sameAccount)?.save, completed)
fail = false
const onboarding = 'fixture-new-player'
assert.deepEqual((await Promise.all([
  writeAccountSave(db, onboarding, saved, null),
  writeAccountSave(db, onboarding, placeholder, null),
])).map(r => r.status), [200, 409])
assert.deepEqual(rows.get(onboarding)?.save, saved)
console.log('Account save revision checks passed: legacy, creation, stale tab, failed store, separate account.')

// The real claim handler distinguishes “no row” from “couldn't read it”.
const { registerHooks } = await import('node:module')
Object.assign(process.env, {
  SUPABASE_URL: 'https://test.invalid', SUPABASE_SERVICE_ROLE_KEY: 'fixture',
  PRIVY_APP_ID: 'fixture', PRIVY_APP_SECRET: 'fixture',
})
let progressReadFails = false
let accountReadFails = false
let walletReads = 0
Object.assign(globalThis, { fixtureClaimDb: {
  from(table: string) {
    let user: string
    return {
      select() { return this },
      eq(field: string, value: string) { assert.equal(field, 'privy_user_id'); user = value; return this },
      maybeSingle() {
        if (table === 'players') return accountReadFails
          ? { error: { code: 'unavailable' } } : { data: { username: 'synthetic' } }
        if (table === 'wallets') { walletReads++; return { data: { deposit_tag: '100000', balance: 0 } } }
        assert.equal(table, 'player_progress')
        return progressReadFails ? { error: { code: 'unavailable' } } : { data: rows.get(user) ?? null }
      },
    }
  },
} })
const mocks: Record<string, string> = {
  '@privy-io/server-auth': 'export class PrivyClient { async verifyAuthToken(t) { if(!t.startsWith("fixture-"))throw Error(); return {userId:t} } }',
  '@supabase/supabase-js': 'export function createClient(){return globalThis.fixtureClaimDb}',
}
registerHooks({ resolve(spec, context, next) {
  return Object.hasOwn(mocks, spec) ? { url: 'data:text/javascript,' + encodeURIComponent(mocks[spec]!), shortCircuit: true } : next(spec, context)
} })
const { default: claim } = await import('../api/claim-username.ts')
async function lookup(token: string) {
  const response = { status: 0, body: {} as Record<string, unknown>, cache: '' }
  await claim({ method: 'POST', headers: { authorization: 'Bearer ' + token }, body: {} }, {
    setHeader(name, val) { assert.equal(name, 'Cache-Control'); response.cache = val },
    status(status) { response.status = status; return { json(result) { response.body = result as Record<string, unknown> } } },
  })
  assert.equal(response.cache, 'private, no-store')
  return response
}
assert.equal((await lookup('')).status, 401)
progressReadFails = true
assert.deepEqual(await lookup(sameAccount), {
  status: 503, cache: 'private, no-store',
  body: { error: 'Could not load your saved progress. Try again. Your saved progress was not changed.' },
})
assert.equal(walletReads, 0, 'failed read cannot begin onboarding or wallet work')
progressReadFails = false
assert.deepEqual((await lookup(sameAccount)).body.save, completed)
assert.equal((await lookup(sameAccount)).body.saveRevision, winner.body.saveRevision)
assert.equal((await lookup('fixture-no-cloud-save')).body.saveRevision, null)
accountReadFails = true
assert.equal((await lookup(sameAccount)).status, 503)
assert.deepEqual(rows.get(sameAccount)?.save, completed)
console.log('Account claim tests passed: no-cache, expired session, read outage, empty row and restored avatar/progress.')
