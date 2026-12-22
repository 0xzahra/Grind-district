import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import type { Hex } from 'viem'
import { credentialCommitment, encodeTestCredential, verifyCredentialProof, TEST_CREDENTIAL_SCHEMA_UID, TEST_CREDENTIAL_SCHEMA } from '../src/integrations/credentialCommitment.ts'
import { inspectTestWallet } from '../src/integrations/testWalletReadiness.ts'
const id='private-test-username:certificate:course:123'
const salt=('0x'+randomBytes(32).toString('hex')) as Hex
const alternate=('0x'+randomBytes(32).toString('hex')) as Hex
const data=encodeTestCredential(credentialCommitment(id,salt))
const issuer=('0x'+'11'.repeat(20)) as Hex
const player=('0x'+'22'.repeat(20)) as Hex
const input={chainId:84532,schema:TEST_CREDENTIAL_SCHEMA_UID,attester:issuer,expectedIssuer:issuer,recipient:player,expectedRecipient:player,data,revocationTime:0n,expirationTime:0n,now:100n,certificateId:id,salt}
assert.equal(TEST_CREDENTIAL_SCHEMA,'bytes32 credentialCommitment')
assert.equal(data.length,66)
assert.equal(verifyCredentialProof(input),true)
assert.equal(verifyCredentialProof({...input,chainId:8453}),false)
assert.equal(verifyCredentialProof({...input,certificateId:id+'wrong'}),false)
assert.equal(verifyCredentialProof({...input,salt:alternate}),false)
assert.equal(verifyCredentialProof({...input,attester:player}),false)
assert.equal(verifyCredentialProof({...input,recipient:issuer}),false)
assert.equal(verifyCredentialProof({...input,revocationTime:5n}),false)
assert.equal(verifyCredentialProof({...input,expirationTime:100n}),false)
assert.throws(()=>credentialCommitment(id,'0x'+'00'.repeat(32) as Hex))
const calls:string[]=[]
const wallet={request:async ({method}:{method:string})=>{calls.push(method);return method==='eth_chainId'?'0x14a34':[player]}}
assert.deepEqual(await inspectTestWallet(wallet),{state:'ready',chainId:84532,account:player})
assert.deepEqual(calls,['eth_chainId','eth_accounts','eth_chainId'])
assert.deepEqual(await inspectTestWallet(undefined),{state:'unavailable'})
assert.deepEqual(await inspectTestWallet({request:async()=> '0x2105'}),{state:'wrong-network'})
assert.deepEqual(await inspectTestWallet({request:async({method})=>method==='eth_chainId'?'0x14a34':[]}),{state:'not-connected'})
let seen=0
assert.deepEqual(await inspectTestWallet({request:async({method})=>method==='eth_accounts'?[player]:++seen===1?'0x14a34':'0x2105'}),{state:'wrong-network'})
assert.deepEqual(await inspectTestWallet({request:async({method})=>method==='eth_chainId'?'0x14a34':[player,issuer]}),{state:'invalid-response'})
console.log('PASS: private salted commitment, issuer/recipient binding, chain, simulated expiry/revocation, no signing wallet methods, and wrong-network/disconnect protection.')
