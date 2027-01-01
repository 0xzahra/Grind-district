import assert from 'node:assert/strict'
import { erasePlayerData } from '../api/_accountErase.js'

function fixture(fail = '') {
  const calls: string[] = []
  let files = ['one.png', 'two.mp4']
  const result = (name: string) => {
    calls.push(name)
    return Promise.resolve({ error: name === fail ? new Error('simulated') : null })
  }
  const db = {
    from(table: string) {
      return { delete() { return {
        eq(_column: string, _value: string) { return result(table) },
        or(_filter: string) { return result(table) },
      } } }
    },
    storage: { from() { return {
      async list() {
        calls.push('list')
        return { error: fail === 'list' ? new Error('simulated') : null,
          data: files.map(name => ({ id: name, name })) }
      },
      async remove(_paths: string[]) {
        calls.push('remove')
        if (fail === 'remove') return { error: new Error('simulated') }
        files = []
        return { error: null }
      },
    } } },
  }
  return { db: db as unknown as Parameters<typeof erasePlayerData>[0], calls }
}

{
  const { db, calls } = fixture()
  await erasePlayerData(db, 'user-1', 'player_1', async () => { calls.push('identity') })
  assert.equal(calls.at(-1), 'identity')
  assert.equal(calls.at(-2), 'players')
  assert(calls.includes('remove'))
}
for (const fail of ['player_progress', 'player_grants', 'cert_passes', 'reward_wallets', 'wallets', 'certificates',
  'public_profiles', 'messages', 'message_blocks', 'referrals', 'list', 'remove', 'players']) {
  const { db, calls } = fixture(fail)
  await assert.rejects(erasePlayerData(db, 'user-1', 'player_1', async () => { calls.push('identity') }))
  assert(!calls.includes('identity'), fail + ': identity must remain available for retry')
  if (fail !== 'players') assert(!calls.includes('players'), fail + ': player row must remain for retry')
}
{
  const { db, calls } = fixture()
  await assert.rejects(erasePlayerData(db, 'user-1', 'player_1', async () => { throw Error('identity failed') }))
  assert(calls.includes('players'))
  // A verified retry can finish identity removal after the player row is gone.
  await erasePlayerData(db, 'user-1', null, async () => { calls.push('identity') })
  assert.equal(calls.at(-1), 'identity')
}
{
  const { db, calls } = fixture()
  await assert.rejects(erasePlayerData(db, 'user-1', 'bad,filter', async () => {}))
  assert.equal(calls.length, 0)
}
console.log('Account erasure failure and retry checks passed (mock data only).')
