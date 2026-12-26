// Duplicate-proof prevention for the privacy-preserving EAS course proof (schema
// 0xdb007b484dd5d64d0e12d1d1ad9b200517eead6d4c87c509f2ceb5e65a8aef33). Underscore = not a Vercel function.
// NOT wired into any route, the certificate mint, or the CV.
//
// EAS itself only stops a replay of one signed delegated request. A newly signed request for the same
// credential is accepted on-chain as a second attestation, so the app must refuse to prepare it.
// Policy: one proof per credential commitment per chain, whatever the recipient wallet. The deterministic key is
// keccak256(abi.encode(chainId, schemaUid, credentialHash)); credentialHash is the existing salted commitment
// keccak256("grinddistrict:eas:credential:v2:" + certId). Records hold only that key, the commitment, the public
// courseId, issuedAt, chain, status and attestation UID. No name, email, username or raw certificate ID.
//
// Nothing here sends a transaction, signs anything, or reads a key. Base mainnet (8453) preparation is refused
// while mainnet issuance is hard-disabled.
import { encodeAbiParameters, keccak256, type Hex } from 'viem'
import { EAS_TEST_CHAIN, EAS_TEST_UID, credentialCommitment, encodeProof, type ProofCredential } from '../src/easCertificateProof.js'
import { EAS_MAINNET_CHAIN, EAS_MAINNET_ISSUANCE_ENABLED, EAS_MAINNET_UID } from './_certEasMainnet.js'

export type ProofNetwork = 'dry-run' | 'sepolia-prep' | 'mainnet'
export const PROOF_NETWORK_CHAIN: Record<ProofNetwork, number> = { 'dry-run': EAS_TEST_CHAIN, 'sepolia-prep': EAS_TEST_CHAIN, mainnet: EAS_MAINNET_CHAIN }

/** Deterministic dedupe key for one credential commitment on one chain under the course-proof schema. */
export function proofDedupeKey(chainId: number, credentialHash: Hex, schema: Hex = EAS_TEST_UID): Hex {
  if (!Number.isSafeInteger(chainId) || chainId <= 0) throw new Error('Invalid chain id')
  if (!/^0x[0-9a-fA-F]{64}$/.test(credentialHash) || !/^0x[0-9a-fA-F]{64}$/.test(schema)) throw new Error('Invalid commitment or schema')
  return keccak256(encodeAbiParameters([{ type: 'uint256' }, { type: 'bytes32' }, { type: 'bytes32' }], [BigInt(chainId), schema.toLowerCase() as Hex, credentialHash.toLowerCase() as Hex]))
}

export type ProofRecordStatus = 'reserved' | 'issued'
/** Stored duplicate record. Only non-PII fields. */
export type ProofRecord = {
  key: Hex
  chainId: number
  schema: Hex
  credentialHash: Hex
  courseId: string
  issuedAt: number
  status: ProofRecordStatus
  attestationUid: Hex | null
  reservedAt: number
}

/**
 * Storage contract. `claim` must be atomic: of any number of concurrent claims for one key, exactly one inserts.
 * A SQL table with PRIMARY KEY (proof_key) gives this through INSERT ... ON CONFLICT DO NOTHING (see
 * supabase/migrations/20261226130000_eas_credential_proofs.sql, not applied).
 */
export interface ProofRecordStore {
  claim(record: ProofRecord): Promise<{ inserted: boolean; record: ProofRecord }>
  get(key: Hex): Promise<ProofRecord | null>
  markIssued(key: Hex, attestationUid: Hex): Promise<ProofRecord>
  /** Frees a reservation whose attestation was never submitted, so the learner can retry. Issued records stay. */
  releaseReservation(key: Hex): Promise<boolean>
}

/** In-process store for dry-run tests. Each method decides synchronously, so concurrent calls cannot both insert. */
export function createMemoryProofStore(): ProofRecordStore & { size(): number } {
  const rows = new Map<string, ProofRecord>()
  const k = (key: Hex) => key.toLowerCase()
  return {
    async claim(record) {
      const existing = rows.get(k(record.key))
      if (existing) return { inserted: false, record: { ...existing } }
      rows.set(k(record.key), { ...record })
      return { inserted: true, record: { ...record } }
    },
    async get(key) { const r = rows.get(k(key)); return r ? { ...r } : null },
    async markIssued(key, attestationUid) {
      const r = rows.get(k(key))
      if (!r) throw new Error('No reservation for this credential proof')
      if (!/^0x[0-9a-fA-F]{64}$/.test(attestationUid)) throw new Error('Invalid attestation UID')
      if (r.status === 'issued' && r.attestationUid?.toLowerCase() !== attestationUid.toLowerCase()) throw new Error('Credential proof already issued under a different attestation')
      const next: ProofRecord = { ...r, status: 'issued', attestationUid }
      rows.set(k(key), next)
      return { ...next }
    },
    async releaseReservation(key) {
      const r = rows.get(k(key))
      if (!r || r.status !== 'reserved') return false
      rows.delete(k(key))
      return true
    },
    size() { return rows.size },
  }
}

/** An attestation already known for this schema, e.g. read back from a receipt or an explorer listing. */
export type KnownAttestation = { chainId: number; schema: Hex; credentialHash: Hex; uid: Hex; revocationTime?: bigint }

export type DuplicateGuardResult =
  | { outcome: 'prepared'; duplicate: false; key: Hex; credentialHash: Hex; chainId: number; schema: Hex; data: Hex; record: ProofRecord; network: ProofNetwork; submitted: false }
  | { outcome: 'duplicate'; duplicate: true; key: Hex; credentialHash: Hex; chainId: number; schema: Hex; reason: 'already-issued' | 'in-progress' | 'already-attested-onchain'; existing: { status: ProofRecordStatus | 'onchain'; attestationUid: Hex | null }; network: ProofNetwork; submitted: false }

export class MainnetIssuanceDisabledError extends Error {
  constructor() { super('Base mainnet EAS issuance is disabled pending the Base Sepolia earned-certificate test and owner approval'); this.name = 'MainnetIssuanceDisabledError' }
}

/**
 * Reserves the credential commitment once and returns the unsigned proof data, or returns the existing record as a
 * duplicate. Never signs, never sends a transaction. Mainnet is refused unless issuance is explicitly enabled in code.
 */
export async function prepareProofOnce(
  store: ProofRecordStore,
  input: { credential: ProofCredential; network: ProofNetwork; knownAttestations?: readonly KnownAttestation[] },
  now = Date.now(),
): Promise<DuplicateGuardResult> {
  const network = input.network
  if (!(network in PROOF_NETWORK_CHAIN)) throw new Error('Unknown proof network')
  if (network === 'mainnet' && !EAS_MAINNET_ISSUANCE_ENABLED) throw new MainnetIssuanceDisabledError()
  const chainId = PROOF_NETWORK_CHAIN[network]
  const schema = (network === 'mainnet' ? EAS_MAINNET_UID : EAS_TEST_UID).toLowerCase() as Hex
  const c = input.credential
  const data = encodeProof(c) // validates courseId / issuedAt and encodes only commitment, courseId, issuedAt
  const credentialHash = credentialCommitment(c.certId).toLowerCase() as Hex
  const key = proofDedupeKey(chainId, credentialHash, schema)
  const base = { key, credentialHash, chainId, schema, network, submitted: false as const }

  const onchain = (input.knownAttestations ?? []).find(a =>
    a.chainId === chainId && a.schema.toLowerCase() === schema && a.credentialHash.toLowerCase() === credentialHash && (a.revocationTime ?? 0n) === 0n)
  if (onchain) {
    const stored = await store.get(key)
    return { ...base, outcome: 'duplicate', duplicate: true, reason: 'already-attested-onchain', existing: { status: stored?.status ?? 'onchain', attestationUid: onchain.uid } }
  }

  const claim = await store.claim({ key, chainId, schema, credentialHash, courseId: c.courseId, issuedAt: Math.floor(c.issuedMs / 1000), status: 'reserved', attestationUid: null, reservedAt: now })
  if (!claim.inserted) {
    const r = claim.record
    return { ...base, outcome: 'duplicate', duplicate: true, reason: r.status === 'issued' ? 'already-issued' : 'in-progress', existing: { status: r.status, attestationUid: r.attestationUid } }
  }
  return { ...base, outcome: 'prepared', duplicate: false, data, record: claim.record }
}

/** Records the attestation UID after the learner's wallet submitted the reserved proof. Idempotent for the same UID. */
export async function confirmProofIssued(store: ProofRecordStore, key: Hex, attestationUid: Hex) {
  return store.markIssued(key, attestationUid)
}
