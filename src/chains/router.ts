// Certificate router: which chain and contract a certificate (credential) is minted on, who pays the gas, and which
// wallet signs. Pure config, no secrets: imported by the game (src/) and the server (api/). docs/multichain-router.md
// explains every entry. A route is only usable when its contract env is set; status says what is actually on-chain.
//
// Base mainnet is the only chain certificates are minted on. Privy's embedded EVM wallet holds the certificate.
// Every mint needs a server-signed voucher, issued only after a server-graded exam pass (cert_passes + pass ticket),
// see api/_certMint.ts. NEAR stays as a read-only legacy route so certificates minted there earlier still show on
// their public page; nothing new is minted on NEAR.

export type RouteId = 'base' | 'base-eas' | 'near-legacy'
export type Family = 'evm' | 'near'
export type Wallet = 'privy-evm' | 'near'
export type Status = 'live' | 'built-off' | 'legacy-read-only'

export type Gas = {
  /** Who pays the network fee today. */
  payer: 'player' | 'sponsor' | 'none'
  /** Optional sponsorship route and the flags that switch it on (all must be set). */
  sponsorship: 'none' | 'cdp-paymaster'
  sponsorFlags?: string[]
  /** Base Builder Code appended to the calldata (ERC-8021). */
  builderCode?: string
}

export type Route = {
  id: RouteId
  label: string
  family: Family
  network: string
  /** EVM chain id, when EVM. */
  chainId?: number
  /** Env var holding the contract address / account / schema; the route is off while it is empty. */
  contractEnv: string
  /** The address that is deployed for this route (for docs and checks); the env value is what the code uses. */
  deployed?: string
  standard: string
  wallet: Wallet
  gas: Gas
  status: Status
  /** false: the game only reads this route (legacy display), it never mints or signs for it. */
  mint: boolean
  note: string
}

/**
 * Certificate contracts retired for good: their owner was a deployer wallet whose key is no longer safe, so whoever
 * holds that key can change their signer. The game never offers them, signs for them or trusts their records again,
 * whatever the env says.
 */
export const RETIRED_CERT_CONTRACTS: ReadonlySet<string> = new Set(['0x6bc81e26832986d56b6e59c31599f3113971ec33'])

export type EvmCertChainKey = 'base'
export type EvmCertChain = {
  key: EvmCertChainKey
  label: string
  chainId: number
  /** Public RPC with CORS (browser reads); the server may override it with CERT_BASE_RPC. */
  rpc: string
  explorer: string
  explorerName: string
  /** Gas token the player pays with. */
  native: string
  color: string
  contractEnv: string
  deployed: string
}
/** Base mainnet: the one chain certificates are minted on. */
export const BASE_CERT_CHAIN: EvmCertChain = { key: 'base', label: 'Base', chainId: 8453, rpc: 'https://mainnet.base.org', explorer: 'https://basescan.org', explorerName: 'Basescan', native: 'ETH', color: '#0052ff', contractEnv: 'VITE_CERT_NFT_BASE', deployed: '0xBEC44b497b5D4696644A5ad581804476CB20808f' }

/**
 * Base with its configured contract, or null while the env is empty, invalid or names a retired contract.
 * `serverRpc` applies the server-only RPC override (CERT_BASE_RPC).
 */
export function baseCertChain(env: Record<string, string | undefined>, serverRpc = false): (EvmCertChain & { contract: `0x${string}` }) | null {
  const contract = String(env[BASE_CERT_CHAIN.contractEnv] ?? '').trim()
  if (!/^0x[0-9a-fA-F]{40}$/.test(contract) || RETIRED_CERT_CONTRACTS.has(contract.toLowerCase())) return null
  const over = serverRpc ? env.CERT_BASE_RPC : undefined
  return { ...BASE_CERT_CHAIN, ...(over ? { rpc: over } : {}), contract: contract as `0x${string}` }
}
export const evmNftUrl = (c: Pick<EvmCertChain, 'explorer'>, contract: string, id: bigint | string) => `${c.explorer}/nft/${contract}/${id}`
export const evmTxUrl = (c: Pick<EvmCertChain, 'explorer'>, hash: string) => `${c.explorer}/tx/${hash}`
export const evmAddressUrl = (c: Pick<EvmCertChain, 'explorer'>, a: string) => `${c.explorer}/address/${a}`

export const BUILDER_CODE = 'bc_ke1fy1yi'

export const ROUTES: Record<RouteId, Route> = {
  'base': {
    id: 'base', label: 'Base', family: 'evm', network: 'base-mainnet', chainId: 8453,
    contractEnv: 'VITE_CERT_NFT_BASE', deployed: BASE_CERT_CHAIN.deployed,
    standard: 'ERC-721 soulbound (ERC-5192), EIP-712 voucher', wallet: 'privy-evm',
    gas: { payer: 'player', sponsorship: 'cdp-paymaster', sponsorFlags: ['VITE_GASLESS=1', 'CDP_PAYMASTER_URL'], builderCode: BUILDER_CODE },
    status: 'live', mint: true, note: 'Owner is the Safe; vouchers signed by the server certificate signer.',
  },
  'base-eas': {
    id: 'base-eas', label: 'Base (EAS attestation)', family: 'evm', network: 'base-mainnet', chainId: 8453,
    contractEnv: 'CERT_EAS_SCHEMA_UID', deployed: '0x4200000000000000000000000000000000000021',
    standard: 'EAS delegated attestation (attestByDelegation), schema CERT_EAS_SCHEMA', wallet: 'privy-evm',
    gas: { payer: 'player', sponsorship: 'cdp-paymaster', sponsorFlags: ['CERT_EAS=1', 'CERT_EAS_SCHEMA_UID'], builderCode: BUILDER_CODE },
    status: 'built-off', mint: true, note: 'Schema not registered yet. Server code returns an attestation request only when the flag is on.',
  },
  'near-legacy': {
    id: 'near-legacy', label: 'NEAR (legacy)', family: 'near', network: 'legacy',
    contractEnv: 'VITE_CERT_NFT_NEAR',
    standard: 'NEP-171 soulbound (legacy, read-only)', wallet: 'near',
    gas: { payer: 'none', sponsorship: 'none' },
    status: 'legacy-read-only', mint: false, note: 'Read-only: certificates minted on NEAR earlier still show on their public page. Nothing new is minted on NEAR.',
  },
}

/** Every course mints on Base only. */
export const DEFAULT_ROUTES: RouteId[] = ['base']
export const routesFor = (_course: string): RouteId[] => DEFAULT_ROUTES

type Env = Record<string, string | undefined>
const VALID: Record<Family, RegExp> = {
  evm: /^0x[0-9a-fA-F]{40}$/,
  near: /^[a-z0-9._-]{2,64}$/,
}

/** The configured contract for a route, or null while the route is off. */
export function routeContract(id: RouteId, env: Env): string | null {
  const r = ROUTES[id]
  const v = String(env[r.contractEnv] ?? '').trim()
  if (id === 'base-eas') return /^0x[0-9a-fA-F]{64}$/.test(v) && env.CERT_EAS === '1' ? v : null
  if (!VALID[r.family].test(v)) return null
  if (r.family === 'evm' && RETIRED_CERT_CONTRACTS.has(v.toLowerCase())) return null
  return v
}

/** Which wallet address a route mints to. */
export const walletFor = (id: RouteId): Wallet => ROUTES[id].wallet
