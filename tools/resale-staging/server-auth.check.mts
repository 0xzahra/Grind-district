import assert from 'node:assert/strict'
import {issueNearSession} from '../../api/_nearAuth.ts'
import {verifyStageActor} from './server-auth.ts'
// Test-only ephemeral signing secret. No production credentials or network.
process.env.DM_SESSION_SECRET='test-only-near-session-signing-key'
delete process.env.PRIVY_APP_ID
delete process.env.VITE_PRIVY_APP_ID
delete process.env.PRIVY_APP_SECRET
const session=issueNearSession('test-player.near')!
assert.equal(await verifyStageActor({},session.token),'near:test-player.near')
assert.equal(await verifyStageActor({},session.token+'x'),null)
assert.equal(await verifyStageActor({authorization:'Bearer token'},session.token),null)
assert.equal(await verifyStageActor({authorization:'Bearer token'},null),null)
assert.equal(await verifyStageActor({},{}),null)
console.log('PASS existing signed NEAR session, tamper rejection and ambiguous credentials')
