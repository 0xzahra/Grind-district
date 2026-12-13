// Every EVM contract Grind District has deployed, by chain. Public addresses only (no keys, nothing secret).
// Read by scripts/audit-ownership.mts, which checks each one's owner() on-chain, read-only.
// `functions` lists the view functions the contract's ABI has that the audit may call.

export type AuditFunction = 'owner' | 'isOperator'
export type ContractEntry = {
  chain: string
  chainId: number
  name: string
  address: `0x${string}`
  /** Public RPC (no key). The audit can override it with AUDIT_RPC_<CHAIN> (for example AUDIT_RPC_BASE). */
  rpc: string
  functions: AuditFunction[]
  status: 'live' | 'retired'
  note?: string
}

export const CONTRACTS: ContractEntry[] = [
  { chain: 'base', chainId: 8453, name: 'GrindCertificate', address: '0xBEC44b497b5D4696644A5ad581804476CB20808f', rpc: 'https://mainnet.base.org', functions: ['owner'], status: 'live' },
  { chain: 'base', chainId: 8453, name: 'GrindLedger', address: '0x88091D65d38a4e153267f43744fb48E10E456D30', rpc: 'https://mainnet.base.org', functions: ['owner', 'isOperator'], status: 'live' },
  { chain: 'base', chainId: 8453, name: 'GrindTreasury', address: '0x6bC81E26832986d56B6e59c31599F3113971Ec33', rpc: 'https://mainnet.base.org', functions: ['owner'], status: 'live' },
  { chain: 'arbitrum', chainId: 42161, name: 'GrindCertificate', address: '0x6bC81E26832986d56B6e59c31599F3113971Ec33', rpc: 'https://arb1.arbitrum.io/rpc', functions: ['owner'], status: 'retired' },
  { chain: 'optimism', chainId: 10, name: 'GrindCertificate', address: '0x6bC81E26832986d56B6e59c31599F3113971Ec33', rpc: 'https://mainnet.optimism.io', functions: ['owner'], status: 'retired' },
  { chain: 'polygon', chainId: 137, name: 'GrindCertificate', address: '0x6bC81E26832986d56B6e59c31599F3113971Ec33', rpc: 'https://polygon-bor-rpc.publicnode.com', functions: ['owner'], status: 'retired' },
  { chain: 'bsc', chainId: 56, name: 'GrindCertificate', address: '0x6bC81E26832986d56B6e59c31599F3113971Ec33', rpc: 'https://bsc-dataseed.binance.org', functions: ['owner'], status: 'retired' },
  { chain: 'robinhood', chainId: 4663, name: 'GrindCertificate', address: '0x6bC81E26832986d56B6e59c31599F3113971Ec33', rpc: 'https://rpc.mainnet.chain.robinhood.com', functions: ['owner'], status: 'retired' },
]
