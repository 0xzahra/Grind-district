// Prepared Base MAINNET equivalent of the privacy-preserving EAS course proof. NOT wired into any route,
// the certificate mint, or the CV. Underscore = not a Vercel function.
// Mainnet issuance is hard-disabled in code (EAS_MAINNET_ISSUANCE_ENABLED = false). Turning it on needs a reviewed
// code change plus Zahra's approval of the schema registration transaction, the separate production issuer, gas
// costs and production activation. Nothing here sends a transaction or registers a schema.
import { encodeFunctionData, type Address, type Hex } from 'viem'
import {
  EAS_TEST_ADDRESS, EAS_TEST_REGISTRY, EAS_TEST_RESOLVER, EAS_TEST_SCHEMA, EAS_TEST_SCHEMA_ABI, EAS_TEST_UID,
  credentialCommitment, decodeProof, encodeProof, type ProofAttestation, type ProofCredential,
} from '../src/easCertificateProof.js'

export const EAS_MAINNET_CHAIN = 8453
export const EAS_MAINNET_RPC = 'https://mainnet.base.org'
export const EAS_MAINNET_EXPLORER = 'https://base.easscan.org'
/** Official Base predeploys, identical addresses on Base Sepolia and Base mainnet. */
export const EAS_MAINNET_ADDRESS = EAS_TEST_ADDRESS
export const EAS_MAINNET_REGISTRY = EAS_TEST_REGISTRY
/** Identical to the schema registered on Base Sepolia: same string, zero resolver, revocable. */
export const EAS_MAINNET_SCHEMA = EAS_TEST_SCHEMA
export const EAS_MAINNET_RESOLVER = EAS_TEST_RESOLVER
export const EAS_MAINNET_REVOCABLE = true
/** Schema UID is chain-independent, so the mainnet UID equals the Base Sepolia UID. */
export const EAS_MAINNET_UID: Hex = EAS_TEST_UID
/** Checked on-chain: getDomainSeparator() on Base mainnet EAS equals this domain (version 1.3.0). */
export const EAS_MAINNET_DOMAIN = { name: 'EAS', version: '1.3.0', chainId: EAS_MAINNET_CHAIN, verifyingContract: EAS_MAINNET_ADDRESS } as const

/** Hard off. Do not flip without the approvals listed above. */
export const EAS_MAINNET_ISSUANCE_ENABLED = false as boolean

/** Dedicated preview test issuer that registered the Base Sepolia schema. Never a production issuer. */
export const EAS_SEPOLIA_TEST_ISSUER = '0xea1e6b235e7e769A0c8Be3d917af9E411a0dCA24' as const

/** Unsigned registration call for review only: SchemaRegistry.register(schema, 0x0, true), value 0. */
export const mainnetSchemaRegistrationPlan = () => ({
  chainId: EAS_MAINNET_CHAIN,
  to: EAS_MAINNET_REGISTRY,
  value: '0',
  data: encodeFunctionData({ abi: EAS_MAINNET_SCHEMA_ABI, functionName: 'register', args: [EAS_MAINNET_SCHEMA, EAS_MAINNET_RESOLVER, true] }),
  expectedUid: EAS_MAINNET_UID,
  submitted: false as const,
})
export const EAS_MAINNET_SCHEMA_ABI = EAS_TEST_SCHEMA_ABI

export const mainnetSchemaMatches = (s: { uid: Hex; resolver: Address; revocable: boolean; schema: string }) =>
  s.uid.toLowerCase() === EAS_MAINNET_UID && s.resolver.toLowerCase() === EAS_MAINNET_RESOLVER && s.revocable === true && s.schema === EAS_MAINNET_SCHEMA

type Env = Record<string, string | undefined>
const ADDRESS = /^0x[0-9a-fA-F]{40}$/

/**
 * Returns the approved separate production issuer ADDRESS (public, not a key) only when every gate passes.
 * Always null while EAS_MAINNET_ISSUANCE_ENABLED is false. The production issuer must differ from the
 * certificate mint signer and from the Base Sepolia test issuer.
 */
export function easMainnetIssuer(env: Env = process.env, mintSigner?: Address | null): Address | null {
  if (!EAS_MAINNET_ISSUANCE_ENABLED) return null
  if (env.VERCEL_ENV !== 'production' || env.CERT_EAS_MAINNET !== '1') return null
  if ((env.CERT_EAS_MAINNET_SCHEMA_UID ?? '').toLowerCase() !== EAS_MAINNET_UID) return null
  const issuer = env.CERT_EAS_MAINNET_ISSUER_ADDRESS ?? ''
  if (!ADDRESS.test(issuer)) return null
  const lower = issuer.toLowerCase()
  if (lower === EAS_SEPOLIA_TEST_ISSUER.toLowerCase()) return null
  if (mintSigner && lower === mintSigner.toLowerCase()) return null
  if (lower === (env.CERT_EAS_TEST_ISSUER_ADDRESS ?? '').toLowerCase()) return null
  return issuer as Address
}

export function easMainnetStatus(env: Env = process.env) {
  return {
    network: 'Base', chainId: EAS_MAINNET_CHAIN, schema: EAS_MAINNET_UID, schemaString: EAS_MAINNET_SCHEMA,
    revocable: EAS_MAINNET_REVOCABLE, issuanceEnabled: EAS_MAINNET_ISSUANCE_ENABLED, issuer: easMainnetIssuer(env),
  }
}

/** Refuses to prepare any mainnet delegated attestation while issuance is disabled. Never sends a transaction. */
export async function prepareMainnetProof(_recipient: Address, _c: ProofCredential): Promise<never> {
  throw new Error('Base mainnet EAS issuance is disabled pending the Base Sepolia earned-certificate test and owner approval')
}

export { credentialCommitment, decodeProof, encodeProof }
export type { ProofAttestation, ProofCredential }
