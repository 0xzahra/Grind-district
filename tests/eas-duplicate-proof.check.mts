// Offline checks for EAS duplicate-proof prevention. No network, no keys, synthetic fixtures labelled never issued.
import { strict as assert } from 'node:assert'
import { readFileSync, readdirSync } from 'node:fs'
import { decodeAbiParameters, type Hex } from 'viem'
import {
  proofDedupeKey, createMemoryProofStore, prepareProofOnce, confirmProofIssued, MainnetIssuanceDisabledError, PROOF_NETWORK_CHAIN,
} from '../api/_certEasDuplicate.ts'
import { EAS_MAINNET_ISSUANCE_ENABLED, easMainnetIssuer, prepareMainnetProof } from '../api/_certEasMainnet.ts'
import { credentialCommitment, EAS_TEST_UID } from '../src/easCertificateProof.ts'

const SCHEMA = '0xdb007b484dd5d64d0e12d1d1ad9b200517eead6d4c87c509f2ceb5e65a8aef33'
assert.equal(EAS_TEST_UID, SCHEMA)
const A = { certId: 'SYNTHETIC-FIXTURE-A-NEVER-ISSUED', courseId: 'section-1', issuedMs: 1_790_000_000_000 }
const B = { certId: 'SYNTHETIC-FIXTURE-B-NEVER-ISSUED', courseId: 'section-1', issuedMs: 1_790_000_000_000 }
const PII = { name: 'Synthetic Person', email: 'synthetic.person@example.invalid', username: 'syntheticuser' }

// Deterministic key: stable, case-insensitive, differs by credential and by chain.
const hA = credentialCommitment(A.certId)
const key1 = proofDedupeKey(84532, hA)
assert.equal(key1, proofDedupeKey(84532, hA))
assert.equal(key1, proofDedupeKey(84532, hA.toUpperCase().replace('0X', '0x') as Hex))
assert.notEqual(key1, proofDedupeKey(84532, credentialCommitment(B.certId)))
assert.notEqual(key1, proofDedupeKey(8453, hA))
assert.equal(key1.length, 66)
assert.throws(() => proofDedupeKey(0, hA))
assert.throws(() => proofDedupeKey(84532, '0x1234' as Hex))

// 1. First valid request succeeds in dry-run and Sepolia-prep mode.
for (const network of ['dry-run', 'sepolia-prep'] as const) {
  const store = createMemoryProofStore()
  const first = await prepareProofOnce(store, { credential: A, network })
  assert.equal(first.outcome, 'prepared'); assert.equal(first.duplicate, false); assert.equal(first.submitted, false)
  assert.equal(first.key, key1); assert.equal(first.chainId, PROOF_NETWORK_CHAIN[network])
  if (first.outcome === 'prepared') { assert.equal(first.record.status, 'reserved'); assert.equal(first.record.credentialHash, hA) }
  assert.equal(store.size(), 1)

  // 2. Repeated duplicate requests are deduplicated and return the existing record.
  for (let i = 0; i < 3; i++) {
    const dup = await prepareProofOnce(store, { credential: { ...A }, network })
    assert.equal(dup.outcome, 'duplicate'); assert.equal(dup.duplicate, true); assert.equal(dup.key, key1)
    if (dup.outcome === 'duplicate') { assert.equal(dup.reason, 'in-progress'); assert.equal(dup.existing.attestationUid, null) }
  }
  // Same certificate, different issue timestamp or course still maps to the same commitment: still a duplicate.
  const dupOther = await prepareProofOnce(store, { credential: { ...A, issuedMs: A.issuedMs + 5000 }, network })
  assert.equal(dupOther.outcome, 'duplicate')
  // A different certificate is independent.
  const other = await prepareProofOnce(store, { credential: B, network })
  assert.equal(other.outcome, 'prepared')
  assert.equal(store.size(), 2)

  // After the attestation is confirmed, duplicates report already-issued with the existing UID.
  const uid = ('0x' + 'ab'.repeat(32)) as Hex
  const issued = await confirmProofIssued(store, key1, uid)
  assert.equal(issued.status, 'issued')
  assert.equal((await confirmProofIssued(store, key1, uid)).attestationUid, uid) // idempotent
  await assert.rejects(() => confirmProofIssued(store, key1, ('0x' + 'cd'.repeat(32)) as Hex), /different attestation/)
  const dupIssued = await prepareProofOnce(store, { credential: A, network })
  assert.equal(dupIssued.outcome, 'duplicate')
  if (dupIssued.outcome === 'duplicate') { assert.equal(dupIssued.reason, 'already-issued'); assert.equal(dupIssued.existing.attestationUid, uid) }
  // An issued record cannot be released.
  assert.equal(await store.releaseReservation(key1), false)
}

// 2b. Concurrent calls: exactly one prepared, the rest duplicates, one stored record.
{
  const store = createMemoryProofStore()
  const results = await Promise.all(Array.from({ length: 25 }, () => prepareProofOnce(store, { credential: A, network: 'sepolia-prep' })))
  assert.equal(results.filter(r => r.outcome === 'prepared').length, 1)
  assert.equal(results.filter(r => r.outcome === 'duplicate').length, 24)
  assert.equal(store.size(), 1)
  // Mixed concurrent batch of two credentials: one winner each.
  const mixed = await Promise.all(Array.from({ length: 20 }, (_, i) => prepareProofOnce(store, { credential: i % 2 ? B : A, network: 'dry-run' })))
  assert.equal(mixed.filter(r => r.outcome === 'prepared').length, 1) // only B is new
  assert.equal(store.size(), 2)
}

// 2c. A reservation whose attestation was never submitted can be released, then retried once.
{
  const store = createMemoryProofStore()
  await prepareProofOnce(store, { credential: A, network: 'dry-run' })
  assert.equal(await store.releaseReservation(key1), true)
  assert.equal((await prepareProofOnce(store, { credential: A, network: 'dry-run' })).outcome, 'prepared')
  assert.equal((await prepareProofOnce(store, { credential: A, network: 'dry-run' })).outcome, 'duplicate')
}

// 2d. Existing on-chain attestation for the same commitment (even to another wallet) blocks preparation.
{
  const store = createMemoryProofStore()
  const known = [{ chainId: 84532, schema: SCHEMA as Hex, credentialHash: hA, uid: ('0x' + '11'.repeat(32)) as Hex, revocationTime: 0n }]
  const r = await prepareProofOnce(store, { credential: A, network: 'sepolia-prep', knownAttestations: known })
  assert.equal(r.outcome, 'duplicate')
  if (r.outcome === 'duplicate') { assert.equal(r.reason, 'already-attested-onchain'); assert.equal(r.existing.attestationUid, known[0].uid) }
  assert.equal(store.size(), 0)
  // A revoked prior attestation does not count as an active duplicate.
  const revoked = [{ ...known[0], revocationTime: 1_790_000_100n }]
  assert.equal((await prepareProofOnce(store, { credential: A, network: 'sepolia-prep', knownAttestations: revoked })).outcome, 'prepared')
  // An attestation on another chain or schema does not block.
  const store2 = createMemoryProofStore()
  const elsewhere = [{ ...known[0], chainId: 8453 }, { ...known[0], schema: ('0x' + '99'.repeat(32)) as Hex }]
  assert.equal((await prepareProofOnce(store2, { credential: A, network: 'sepolia-prep', knownAttestations: elsewhere })).outcome, 'prepared')
}

// 3. Mainnet issuance remains hard-disabled; the guard refuses mainnet and stores nothing.
{
  assert.equal(EAS_MAINNET_ISSUANCE_ENABLED, false)
  const store = createMemoryProofStore()
  const saved = { ...process.env }
  try {
    Object.assign(process.env, { VERCEL_ENV: 'production', CERT_EAS_MAINNET: '1', CERT_EAS_MAINNET_SCHEMA_UID: SCHEMA, CERT_EAS_MAINNET_ISSUER_ADDRESS: '0x' + '44'.repeat(20) })
    await assert.rejects(() => prepareProofOnce(store, { credential: A, network: 'mainnet' }), (e: unknown) => e instanceof MainnetIssuanceDisabledError && /disabled/.test((e as Error).message))
    assert.equal(easMainnetIssuer(process.env), null)
    await assert.rejects(() => prepareMainnetProof(('0x' + '22'.repeat(20)) as never, A), /disabled/)
  } finally {
    for (const k of Object.keys(process.env)) if (!(k in saved)) delete process.env[k]
    Object.assign(process.env, saved)
  }
  assert.equal(store.size(), 0)
  await assert.rejects(() => prepareProofOnce(store, { credential: A, network: 'other' as never }), /Unknown proof network/)
  // Invalid credentials are rejected before anything is stored.
  await assert.rejects(() => prepareProofOnce(store, { credential: { ...A, courseId: 'Bad Course' }, network: 'dry-run' }), /Invalid/)
  assert.equal(store.size(), 0)
}

// 4. Zero PII: extra name/email/username fields on the input never reach the payload or the stored record.
{
  const store = createMemoryProofStore()
  const withPii = { ...A, ...PII } as typeof A
  const r = await prepareProofOnce(store, { credential: withPii, network: 'dry-run' })
  assert.equal(r.outcome, 'prepared')
  const record = await store.get(key1)
  assert(record)
  assert.deepEqual(Object.keys(record!).sort(), ['attestationUid', 'chainId', 'courseId', 'credentialHash', 'issuedAt', 'key', 'reservedAt', 'schema', 'status'])
  const blobs = [JSON.stringify(r, (_k, v) => typeof v === 'bigint' ? v.toString() : v), JSON.stringify(record)]
  if (r.outcome === 'prepared') {
    blobs.push(Buffer.from(r.data.slice(2), 'hex').toString('utf8'), Buffer.from(r.data.slice(2), 'hex').toString('latin1'))
    const [credentialHash, courseId] = decodeAbiParameters([{ type: 'bytes32' }, { type: 'string' }, { type: 'uint64' }], r.data)
    assert.equal(credentialHash, hA); assert.equal(courseId, A.courseId)
  }
  for (const blob of blobs) for (const secret of [A.certId, PII.name, PII.email, PII.username, 'example.invalid']) assert(!blob.includes(secret), 'leak: ' + secret)
  const dup = await prepareProofOnce(store, { credential: withPii, network: 'dry-run' })
  const dupBlob = JSON.stringify(dup)
  for (const secret of [A.certId, PII.name, PII.email, PII.username]) assert(!dupBlob.includes(secret))
}

// Migration file: prepared, unique constraint present, no PII columns, and not wired into any route.
{
  const sql = readFileSync(new URL('../supabase/migrations/20261226130000_eas_credential_proofs.sql', import.meta.url), 'utf8')
  assert(/proof_key text primary key/.test(sql)); assert(/unique \(chain_id, schema_uid, credential_hash\)/.test(sql))
  assert(/enable row level security/.test(sql)); assert(/NOT applied/.test(sql))
  assert(!/\b(cert_id|email|username|player_name|privy_user_id|recipient)\b/.test(sql.replace(/--.*$/gm, '')))
  for (const f of readdirSync(new URL('../api/', import.meta.url))) {
    if (f.startsWith('_') || !f.endsWith('.ts')) continue
    assert(!readFileSync(new URL('../api/' + f, import.meta.url), 'utf8').includes('_certEasDuplicate'), f + ' wires the guard')
  }
  const apiFiles = readdirSync(new URL('../api/', import.meta.url)).filter(f => !f.startsWith('_') && f.endsWith('.ts'))
  assert(!apiFiles.includes('cert-eas-duplicate.ts'))
}
console.log('EAS duplicate-proof: first request prepared, repeats and 25 concurrent calls deduplicated, on-chain duplicate blocked, mainnet hard-disabled, no PII in payload or record, migration prepared only')
