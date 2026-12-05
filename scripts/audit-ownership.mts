// Read-only ownership audit. For every contract in config/contracts.ts it calls owner() (0x8da5cb5b) and, when
// the contract's ABI has it, isOperator(address) for the compromised address, over a public RPC per chain.
// No keys, no wallet, no transactions: only eth_call reads.
//
//   npm run audit:ownership      (or: pnpm audit:ownership)
//
// Optional: AUDIT_RPC_<CHAIN>=<url> overrides a chain's public RPC (for example AUDIT_RPC_BASE).
// Exit code: 0 = every contract OK; 1 = a contract's owner is, or its operator includes, the compromised address;
// 2 = nothing compromised found, but at least one read failed (so the verdict is incomplete).
import { createPublicClient, http, defineChain, getAddress, type Abi } from 'viem'
import { CONTRACTS, type ContractEntry } from '../config/contracts.ts'

const COMPROMISED = getAddress('0xd10254315501fde0fe240e3ec0420fab0c97ee61')
const ABI = [
  { type: 'function', name: 'owner', stateMutability: 'view', inputs: [], outputs: [{ type: 'address' }] },
  { type: 'function', name: 'isOperator', stateMutability: 'view', inputs: [{ name: 'operator', type: 'address' }], outputs: [{ type: 'bool' }] },
] as const satisfies Abi

type Row = { chain: string; contract: string; owner: string; compromised: string; action: string; level: 0 | 1 | 2 }

const clientFor = (c: ContractEntry) => {
  const rpc = process.env[`AUDIT_RPC_${c.chain.toUpperCase()}`] || c.rpc
  const chain = defineChain({ id: c.chainId, name: c.chain, nativeCurrency: { name: 'native', symbol: 'NATIVE', decimals: 18 }, rpcUrls: { default: { http: [rpc] } } })
  return createPublicClient({ chain, transport: http(rpc, { timeout: 15_000, retryCount: 2 }) })
}

async function audit(c: ContractEntry): Promise<Row> {
  const pub = clientFor(c)
  const contract = `${c.name} ${c.address}${c.status === 'retired' ? ' (retired)' : ''}`
  let owner: `0x${string}`
  try {
    owner = await pub.readContract({ address: c.address, abi: ABI, functionName: 'owner' })
  } catch (e) {
    return { chain: c.chain, contract, owner: `read failed: ${String((e as Error).message ?? e).split('\n')[0].slice(0, 60)}`, compromised: 'unknown', action: 'CHECK AGAIN', level: 2 }
  }
  const ownerBad = getAddress(owner) === COMPROMISED
  let operatorBad = false
  let operatorNote = ''
  if (c.functions.includes('isOperator')) {
    try {
      operatorBad = await pub.readContract({ address: c.address, abi: ABI, functionName: 'isOperator', args: [COMPROMISED] })
      operatorNote = operatorBad ? 'operator' : ''
    } catch {
      return { chain: c.chain, contract, owner, compromised: ownerBad ? 'YES (owner); operator read failed' : 'operator read failed', action: ownerBad ? 'REDEPLOY' : 'CHECK AGAIN', level: ownerBad ? 1 : 2 }
    }
  }
  if (ownerBad) return { chain: c.chain, contract, owner, compromised: `YES (owner${operatorBad ? ' + operator' : ''})`, action: 'REDEPLOY', level: 1 }
  // The owner is safe but the compromised address is still an operator: the owner (the Safe) has to remove it.
  if (operatorBad) return { chain: c.chain, contract, owner, compromised: `YES (${operatorNote})`, action: 'REMOVE OPERATOR (owner action)', level: 1 }
  return { chain: c.chain, contract, owner, compromised: 'no', action: 'OK', level: 0 }
}

const rows = await Promise.all(CONTRACTS.map(audit))
const head = ['chain', 'contract', 'owner()', 'compromised?', 'action']
const cells = rows.map((r) => [r.chain, r.contract, r.owner, r.compromised, r.action])
const w = head.map((h, i) => Math.max(h.length, ...cells.map((c) => c[i].length)))
const line = (c: string[]) => c.map((x, i) => x.padEnd(w[i])).join(' | ')
console.log(line(head))
console.log(w.map((n) => '-'.repeat(n)).join('-|-'))
for (const c of cells) console.log(line(c))
const worst = Math.max(0, ...rows.map((r) => r.level))
console.log('')
console.log(`Checked ${rows.length} contracts against ${COMPROMISED} at ${new Date().toISOString()} (read-only).`)
if (worst === 1) console.log('VERDICT: compromised address found. See the action column.')
else if (worst === 2) console.log('VERDICT: incomplete. Some reads failed; run again or set AUDIT_RPC_<CHAIN>.')
else console.log('VERDICT: OK. No contract is owned or operated by the compromised address.')
process.exit(worst === 1 ? 1 : worst === 2 ? 2 : 0)
