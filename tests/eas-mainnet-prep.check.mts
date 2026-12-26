// Offline checks for the prepared Base mainnet EAS proof. No network writes, no keys, no real credential.
import { strict as assert } from 'node:assert'
import { decodeFunctionData, hashDomain, type Address } from 'viem'
import {
  EAS_MAINNET_CHAIN, EAS_MAINNET_ADDRESS, EAS_MAINNET_REGISTRY, EAS_MAINNET_SCHEMA, EAS_MAINNET_UID, EAS_MAINNET_DOMAIN,
  EAS_MAINNET_ISSUANCE_ENABLED, EAS_MAINNET_SCHEMA_ABI, EAS_SEPOLIA_TEST_ISSUER, mainnetSchemaRegistrationPlan,
  mainnetSchemaMatches, easMainnetIssuer, easMainnetStatus, prepareMainnetProof, encodeProof, credentialCommitment,
} from '../api/_certEasMainnet.ts'
import { EAS_TEST_UID, EAS_TEST_SCHEMA } from '../src/easCertificateProof.ts'
import { CERT_EAS_SCHEMA } from '../api/_certEas.ts'

assert.equal(EAS_MAINNET_CHAIN, 8453)
assert.equal(EAS_MAINNET_ADDRESS, '0x4200000000000000000000000000000000000021')
assert.equal(EAS_MAINNET_REGISTRY, '0x4200000000000000000000000000000000000020')
assert.equal(EAS_MAINNET_SCHEMA, EAS_TEST_SCHEMA)
assert.equal(EAS_MAINNET_SCHEMA, 'bytes32 credentialHash,string courseId,uint64 issuedAt')
assert.notEqual(EAS_MAINNET_SCHEMA, CERT_EAS_SCHEMA)
assert(!/username|email|serial|certId|playerName|name/i.test(EAS_MAINNET_SCHEMA.replace('courseId', '')))
assert.equal(EAS_MAINNET_UID, '0xdb007b484dd5d64d0e12d1d1ad9b200517eead6d4c87c509f2ceb5e65a8aef33')
assert.equal(EAS_MAINNET_UID, EAS_TEST_UID)
assert.equal(hashDomain({ domain: EAS_MAINNET_DOMAIN, types: { EIP712Domain: [
  { name: 'name', type: 'string' }, { name: 'version', type: 'string' }, { name: 'chainId', type: 'uint256' }, { name: 'verifyingContract', type: 'address' },
] } }), '0x6c7caf493ff74dde1783161593c0911e74bb65fce09f90837a991e7282d9e71c')

const plan = mainnetSchemaRegistrationPlan()
assert.equal(plan.chainId, 8453); assert.equal(plan.to, EAS_MAINNET_REGISTRY); assert.equal(plan.value, '0'); assert.equal(plan.submitted, false)
const dec = decodeFunctionData({ abi: EAS_MAINNET_SCHEMA_ABI, data: plan.data })
assert.equal(dec.functionName, 'register'); assert.equal(dec.args[0], EAS_MAINNET_SCHEMA)
assert.equal(dec.args[1].toLowerCase(), '0x0000000000000000000000000000000000000000'); assert.equal(dec.args[2], true)
assert(mainnetSchemaMatches({ uid: EAS_MAINNET_UID, resolver: '0x0000000000000000000000000000000000000000', revocable: true, schema: EAS_MAINNET_SCHEMA }))
assert(!mainnetSchemaMatches({ uid: EAS_MAINNET_UID, resolver: '0x0000000000000000000000000000000000000000', revocable: false, schema: EAS_MAINNET_SCHEMA }))

// Disabled even when every environment gate is set.
assert.equal(EAS_MAINNET_ISSUANCE_ENABLED, false)
const ready = { VERCEL_ENV: 'production', CERT_EAS_MAINNET: '1', CERT_EAS_MAINNET_SCHEMA_UID: EAS_MAINNET_UID, CERT_EAS_MAINNET_ISSUER_ADDRESS: '0x' + '44'.repeat(20) }
assert.equal(easMainnetIssuer(ready), null)
assert.equal(easMainnetIssuer({ ...ready, CERT_EAS_MAINNET_ISSUER_ADDRESS: EAS_SEPOLIA_TEST_ISSUER }), null)
assert.equal(easMainnetStatus(ready).issuanceEnabled, false)
await assert.rejects(() => prepareMainnetProof(('0x' + '22'.repeat(20)) as Address, { certId: 'SYNTHETIC FIXTURE - NEVER ISSUED', courseId: 'section-1', issuedMs: Date.now() }), /disabled/)

const c = { certId: 'SYNTHETIC FIXTURE - NEVER ISSUED', courseId: 'section-1', issuedMs: Date.now() }
assert(!Buffer.from(encodeProof(c).slice(2), 'hex').toString('utf8').includes(c.certId))
assert.equal(credentialCommitment(c.certId).length, 66)
console.log('EAS mainnet prep: identical privacy schema and UID, Base mainnet domain, unsigned registration plan, issuance hard-disabled, separate-issuer gate passed')
