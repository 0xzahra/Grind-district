// Multichain router (src/chains/router.ts), NEAR mainnet alongside testnet, and the optional Base EAS attestation.
import { recoverTypedDataAddress, hashDomain, keccak256, toHex, decodeFunctionData, type Hex } from 'viem'
import { privateKeyToAccount, generatePrivateKey } from 'viem/accounts'
import { ROUTES, routeContract, routesFor, walletFor, BUILDER_CODE, EVM_CERT_CHAINS, EVM_CERT_ORDER, CERT_MULTI_EVM, RETIRED_CERT_CONTRACTS, evmCertChain, evmNftUrl, isEvmCertKey, type RouteId } from '../src/chains/router.ts'
import { BUILDER_CODE as BC, BUILDER_SUFFIX } from '../src/builderCode.ts'

let pass = 0, fail = 0
const check = (c: boolean, m: string) => { if (c) pass++; else { fail++; console.log('  FAIL', m) } }

// ---- router config
check(BUILDER_CODE === BC, 'router Builder Code is the game one')
check(ROUTES.base.deployed === '0xBEC44b497b5D4696644A5ad581804476CB20808f' && ROUTES.base.chainId === 8453, 'Base route points at the live certificate contract')
check(ROUTES['near-testnet'].status === 'live' && ROUTES['near-mainnet'].deployed === 'cert.grinddistrict.near', 'NEAR testnet stays live, mainnet listed alongside')
check(walletFor('base') === 'privy-evm' && walletFor('base-eas') === 'privy-evm' && walletFor('solana-devnet') === 'solana' && walletFor('near-mainnet') === 'near', 'wallet model: EVM shared, Solana separate, NEAR own flow')
check(Object.values(ROUTES).every((r) => r.gas.payer === 'player' || r.network === 'devnet'), 'players pay their own gas on every real-money route today (only the devnet test route is server-paid)')
check(routesFor('spot').includes('near-testnet') && routesFor('spot').includes('base'), 'every course routes to NEAR testnet and Base')
const env = { VITE_CERT_NFT_BASE: '0xBEC44b497b5D4696644A5ad581804476CB20808f', VITE_CERT_NFT_NEAR: 'grinddistrict-cert.testnet', VITE_CERT_NFT_NEAR_MAINNET: 'cert.grinddistrict.near' }
check(routeContract('base', env) === env.VITE_CERT_NFT_BASE, 'Base contract read from env')
check(routeContract('near-testnet', env) === 'grinddistrict-cert.testnet' && routeContract('near-mainnet', env) === 'cert.grinddistrict.near', 'both NEAR contracts read from env')
check(routeContract('near-mainnet', { VITE_CERT_NFT_NEAR_MAINNET: 'x.testnet' }) === null, 'a .testnet name is refused as the mainnet contract')
check(routeContract('near-mainnet', {}) === null && routeContract('solana-devnet', {}) === null, 'routes are off while their env is empty')
check(routeContract('base-eas', { CERT_EAS_SCHEMA_UID: '0x' + '1'.repeat(64) }) === null, 'EAS route needs CERT_EAS=1 too')
check(ROUTES['solana-devnet'].deployed === '6NJLLRRTkvEwijjSo62HHJF4trQowqJJLWDXxPdMB1Hd' && ROUTES['solana-devnet'].contractEnv === 'VITE_CERT_SOLANA_PROGRAM', 'Solana route points at the grind-cert program')
check(routeContract('solana-devnet', { VITE_CERT_SOLANA_PROGRAM: '6NJLLRRTkvEwijjSo62HHJF4trQowqJJLWDXxPdMB1Hd' }) === '6NJLLRRTkvEwijjSo62HHJF4trQowqJJLWDXxPdMB1Hd', 'Solana program read from env')
check(routeContract('solana-devnet', { VITE_CERT_SOLANA_PROGRAM: '0xBEC44b497b5D4696644A5ad581804476CB20808f' }) === null, 'an EVM address is refused as the Solana program')
for (const id of Object.keys(ROUTES) as RouteId[]) check(ROUTES[id].id === id, `route ${id} keyed by its id`)

// ---- server: NEAR contract per network
const chain = await import('../api/_certChain.ts')
process.env.VITE_CERT_NFT_NEAR = 'grinddistrict-cert.testnet'; delete process.env.VITE_CERT_NFT_NEAR_MAINNET
check(chain.nearContractFor('testnet') === 'grinddistrict-cert.testnet' && chain.nearContractFor('mainnet') === null, 'mainnet off until VITE_CERT_NFT_NEAR_MAINNET is set; testnet unchanged')
process.env.VITE_CERT_NFT_NEAR_MAINNET = 'cert.grinddistrict.near'
check(chain.nearContractFor('mainnet') === 'cert.grinddistrict.near' && chain.nearContractFor('testnet') === 'grinddistrict-cert.testnet', 'with the env set, both networks resolve')
check(chain.nearNetwork() === 'testnet' && chain.nearContract() === 'grinddistrict-cert.testnet', 'the main NEAR contract (testnet) is not replaced')
delete process.env.VITE_CERT_NFT_NEAR_MAINNET

// ---- NEAR mainnet voucher route refuses honestly while off
{
  const { certVoucher } = await import('../api/_certMint.ts')
  const row = { cert_id: 'X', serial: 'GD-X', username: 'amina', privy_user_id: 'did:privy:amina', course_id: 'spot', course_title: 'Spot', player_name: 'Amina', issued_ms: 1, issued_date: '2026-11-01', tries: 1, source: 'issued' }
  const q = { select: () => q, eq: () => q, maybeSingle: async () => ({ data: row, error: null }) }
  const db = { from: () => q }
  const o = { code: 0, body: {} as Record<string, unknown> }
  const res = { status: (n: number) => ({ json: (b: unknown) => { o.code = n; o.body = b as Record<string, unknown> } }) }
  process.env.CERT_NEAR_SIGNER_KEY = 'ed25519:' + '1'.repeat(43)
  await certVoucher({ chain: 'near', network: 'mainnet', course: 'spot', receiver: 'amina.near' }, res, db as never, 'did:privy:amina', 'amina', async () => [])
  check(o.code === 503 && /mainnet/.test(String(o.body.error)), 'mainnet requested while not configured: 503')
  process.env.VITE_CERT_NFT_NEAR_MAINNET = 'cert.grinddistrict.near'
  await certVoucher({ chain: 'near', network: 'mainnet', course: 'spot', receiver: 'amina.testnet' }, res, db as never, 'did:privy:amina', 'amina', async () => [])
  check(o.code === 400 && /mainnet/.test(String(o.body.error)), 'a .testnet receiver is refused for mainnet')
  await certVoucher({ chain: 'near', network: 'mainnet', course: 'spot', receiver: 'amina.near' }, res, db as never, 'near:amina.testnet', 'amina', async () => [])
  check(o.code === 403, 'NEAR sign-in users mint only to the account they signed in with')
  delete process.env.VITE_CERT_NFT_NEAR_MAINNET; delete process.env.CERT_NEAR_SIGNER_KEY
}

// ---- Solana (programs/grind-cert): off while unset, gated like Base/NEAR, nothing personal on-chain
{
  const sol = await import('../api/_certSolana.ts')
  const { certVoucher } = await import('../api/_certMint.ts')
  delete process.env.VITE_CERT_SOLANA_PROGRAM; delete process.env.CERT_SOLANA_SIGNER_KEY
  check(!sol.solanaMintLive() && sol.solanaPlayerId('amina') === null, 'Solana off while program and key are unset')
  const row = { cert_id: 'X', serial: 'GD-X', username: 'amina', privy_user_id: 'did:privy:amina', course_id: 'spot', course_title: 'Spot', player_name: 'Amina', issued_ms: 1, issued_date: '2026-11-01', tries: 1, source: 'issued' }
  const q = { select: () => q, eq: () => q, maybeSingle: async () => ({ data: row, error: null }) }
  const db = { from: () => q }
  const o = { code: 0, body: {} as Record<string, unknown> }
  const res = { status: (n: number) => ({ json: (b: unknown) => { o.code = n; o.body = b as Record<string, unknown> } }) }
  await certVoucher({ chain: 'solana', course: 'spot' }, res, db as never, 'did:privy:amina', 'amina', async () => [])
  check(o.code === 503 && o.body.live === false, 'Solana requested while off: 503')
  process.env.VITE_CERT_SOLANA_PROGRAM = '6NJLLRRTkvEwijjSo62HHJF4trQowqJJLWDXxPdMB1Hd'
  process.env.CERT_SOLANA_SIGNER_KEY = JSON.stringify(Array.from({ length: 64 }, (_, i) => (i * 7) % 256))
  process.env.CERT_SOLANA_RPC = 'http://127.0.0.1:9' // unreachable: no network in checks
  check(sol.solanaMintLive(), 'Solana live with program and key')
  await certVoucher({ chain: 'solana', course: 'spot', owner: 'not-an-address' }, res, db as never, 'did:privy:amina', 'amina', async () => [])
  check(o.code === 400, 'a bad Solana owner address is refused')
  await certVoucher({ chain: 'solana', course: 'spot' }, res, db as never, 'did:privy:amina', 'amina', async () => [])
  check(o.code === 403 && o.body.exam === true, 'Solana needs the exam pass ticket, same as Base and NEAR')
  const pid = sol.solanaPlayerId('Amina')!
  check(pid.length === 32 && pid.equals(sol.solanaPlayerId('amina')!) && !pid.toString('latin1').includes('amina'), 'player id: 32 bytes, case-insensitive, no username on-chain')
  check(sol.courseBytes('spot').length === 32 && sol.courseBytes('spot').subarray(0, 4).toString() === 'spot', 'course id padded to 32 bytes')
  check(sol.certHash('X').toString('hex') === '4b68ab3847feda7d6c62c1fbcbeebfa35eab7351ed5e78f4ddadea5df64b8015', 'cert hash is sha256 of the certificate id')
  const a1 = await sol.certAddress('amina', 'spot'), a2 = await sol.certAddress('amina', 'perps')
  check(!!a1 && sol.isSolanaAddress(a1) && a1 !== a2, 'one certificate address per player and course')
  check(sol.solanaExplorer('abc', 'tx') === 'https://explorer.solana.com/tx/abc?cluster=devnet', 'explorer links point at devnet')
  delete process.env.VITE_CERT_SOLANA_PROGRAM; delete process.env.CERT_SOLANA_SIGNER_KEY; delete process.env.CERT_SOLANA_RPC
}

// ---- EAS (Base) delegated attestation
const eas = await import('../api/_certEas.ts')
// Values read from Base mainnet (EAS predeploy) on 28 Nov 2026: getDomainSeparator() and getAttestTypeHash().
const BASE_DOMAIN_SEPARATOR = '0x6c7caf493ff74dde1783161593c0911e74bb65fce09f90837a991e7282d9e71c'
const BASE_ATTEST_TYPEHASH = '0xfeb2925a02bae3dae48d424a0437a2b6ac939aa9230ddc55a1a76f065d988076'
check(hashDomain({ domain: eas.EAS_DOMAIN, types: { EIP712Domain: [{ name: 'name', type: 'string' }, { name: 'version', type: 'string' }, { name: 'chainId', type: 'uint256' }, { name: 'verifyingContract', type: 'address' }] } }) === BASE_DOMAIN_SEPARATOR, 'EAS domain matches Base mainnet')
check(keccak256(toHex('Attest(' + eas.ATTEST_TYPES.Attest.map((f) => `${f.type} ${f.name}`).join(',') + ')')) === BASE_ATTEST_TYPEHASH, 'Attest type matches Base mainnet')
check(/^0x[0-9a-f]{64}$/.test(eas.schemaUid()) && eas.schemaUid() === eas.schemaUid(eas.CERT_EAS_SCHEMA), 'schema uid is stable')
check(!/ (playerName|name|email|wallet)(,|$)/i.test(eas.CERT_EAS_SCHEMA), 'schema carries no player name, email or wallet field')
delete process.env.CERT_EAS
check(!eas.easLive(), 'EAS off by default')
process.env.CERT_EAS = '1'; process.env.CERT_EAS_SCHEMA_UID = '0x' + '2'.repeat(64)
check(!eas.easLive(), 'EAS stays off when the uid is not this schema')
process.env.CERT_EAS_SCHEMA_UID = eas.schemaUid()
check(eas.easLive(), 'EAS on with the flag and the right uid')
delete process.env.CERT_EAS; delete process.env.CERT_EAS_SCHEMA_UID
{
  const key = generatePrivateKey(), signer = privateKeyToAccount(key), player = privateKeyToAccount(generatePrivateKey()).address
  const d = { v: 2 as const, n: 'Amina', u: 'amina', c: 'spot', t: 'Spot trading', at: Date.parse('2026-11-11T08:42:00Z') }
  const out = await eas.easAttestationRequest(key, player, 'CERTID', d as never, { nonce: 7n, now: Date.parse('2026-11-28T08:00:00Z') })
  check(out.attester === signer.address && out.to === eas.EAS_BASE && out.nonce === '7', 'request names the signer as attester')
  check(out.calldata.endsWith(BUILDER_SUFFIX), 'Builder Code appended to the attestation calldata')
  const call = decodeFunctionData({ abi: eas.ATTEST_BY_DELEGATION_ABI, data: out.calldata.slice(0, out.calldata.length - BUILDER_SUFFIX.length) as Hex })
  const req = call.args[0]
  const sig = (req.signature.r + req.signature.s.slice(2) + req.signature.v.toString(16)) as Hex
  const rec = await recoverTypedDataAddress({ domain: eas.EAS_DOMAIN, types: eas.ATTEST_TYPES, primaryType: 'Attest', message: { attester: req.attester, schema: req.schema, recipient: req.data.recipient, expirationTime: req.data.expirationTime, revocable: req.data.revocable, refUID: req.data.refUID, data: req.data.data, value: req.data.value, nonce: 7n, deadline: req.deadline }, signature: sig })
  check(rec === signer.address && req.data.recipient === player, 'delegated signature recovers to the attester, recipient is the player')
}

// ---- extra EVM certificate chains (OP, Arbitrum, Robinhood Chain, Polygon, BNB Chain)
{
  const want: Record<string, [number, string]> = { base: [8453, 'ETH'], optimism: [10, 'ETH'], arbitrum: [42161, 'ETH'], robinhood: [4663, 'ETH'], polygon: [137, 'POL'], bsc: [56, 'BNB'] }
  check(EVM_CERT_ORDER.length === 6 && EVM_CERT_ORDER[0] === 'base' && EVM_CERT_ORDER.every((k) => EVM_CERT_CHAINS[k].chainId === want[k][0] && EVM_CERT_CHAINS[k].native === want[k][1]), 'six EVM chains with the right chain ids and gas tokens, Base first')
  check(EVM_CERT_ORDER.every((k) => /^https:\/\//.test(EVM_CERT_CHAINS[k].rpc) && /^https:\/\//.test(EVM_CERT_CHAINS[k].explorer)), 'every chain has an https RPC and explorer')
  check((['optimism', 'arbitrum', 'robinhood', 'polygon', 'bsc'] as const).every((k) => ROUTES[k].status === 'planned' && ROUTES[k].gas.payer === 'player' && ROUTES[k].gas.sponsorship === 'none' && walletFor(k) === 'privy-evm'), 'extra EVM routes: paused (planned), player pays, no sponsorship, game wallet')
  check(evmCertChain('arbitrum', {}) === null && evmCertChain('robinhood', { VITE_CERT_NFT_ROBINHOOD: 'nope' }) === null, 'a chain is off while its env is empty or invalid')
  // The 28 Nov contract's owner key was stolen (3 Dec): it stays off even if the env still names it, in any letter case.
  check(RETIRED_CERT_CONTRACTS.has(CERT_MULTI_EVM.toLowerCase()) && (['optimism', 'arbitrum', 'robinhood', 'polygon', 'bsc'] as const).every((k) => evmCertChain(k, { [EVM_CERT_CHAINS[k].contractEnv]: CERT_MULTI_EVM }) === null && evmCertChain(k, { [EVM_CERT_CHAINS[k].contractEnv]: CERT_MULTI_EVM.toLowerCase() }, true) === null), 'the retired contract is never offered or trusted, browser or server')
  const FRESH = '0x1111111111111111111111111111111111111111'
  const rh = evmCertChain('robinhood', { VITE_CERT_NFT_ROBINHOOD: FRESH })
  check(!!rh && evmNftUrl(rh, rh.contract, 3n) === `https://robinhoodchain.blockscout.com/token/${FRESH}/instance/3`, 'Robinhood Chain links tokens the Blockscout way')
  const arb = evmCertChain('arbitrum', { VITE_CERT_NFT_ARBITRUM: FRESH, CERT_RPC_ARBITRUM: 'https://example.invalid/rpc' }, true)
  check(!!arb && arb.rpc === 'https://example.invalid/rpc' && evmNftUrl(arb, arb.contract, 3n) === `https://arbiscan.io/nft/${FRESH}/3`, 'server RPC override and Etherscan-style token link')
  check(evmCertChain('arbitrum', { VITE_CERT_NFT_ARBITRUM: FRESH, CERT_RPC_ARBITRUM: 'https://example.invalid/rpc' })!.rpc === EVM_CERT_CHAINS.arbitrum.rpc, 'the browser never uses the server RPC override')
  const b = evmCertChain('base', { VITE_CERT_NFT_BASE: '0xBEC44b497b5D4696644A5ad581804476CB20808f', VITE_CERT_NFT_BASE_CHAIN: '84532' })
  check(!!b && b.chainId === 84532 && b.explorer === 'https://sepolia.basescan.org', 'Base keeps its Sepolia switch')
  check(isEvmCertKey('bsc') && !isEvmCertKey('near') && !isEvmCertKey('toString'), 'chain keys are checked against the list')

  // Voucher route: off while unset, then signs for that chain's id and contract with the same signer as Base
  const { certVoucher } = await import('../api/_certMint.ts')
  const { baseVoucher, signBaseVoucher, certDomain, VOUCHER_TYPES } = await import('../api/_certVoucher.ts')
  const row = { cert_id: 'X', serial: 'GD-X', username: 'amina', privy_user_id: 'did:privy:amina', course_id: 'spot', course_title: 'Spot', player_name: 'Amina', issued_ms: 1, issued_date: '2026-11-01', tries: 1, source: 'issued' }
  const q = { select: () => q, eq: () => q, maybeSingle: async () => ({ data: row, error: null }) }
  const db = { from: () => q }
  const o = { code: 0, body: {} as Record<string, unknown> }
  const res = { status: (n: number) => ({ json: (x: unknown) => { o.code = n; o.body = x as Record<string, unknown> } }) }
  delete process.env.VITE_CERT_NFT_POLYGON
  process.env.CERT_SIGNER_PRIVATE_KEY = generatePrivateKey()
  await certVoucher({ chain: 'polygon', course: 'spot', to: '0x000000000000000000000000000000000000000A' }, res, db as never, 'did:privy:amina', 'amina', async () => ['0x000000000000000000000000000000000000000A'])
  check(o.code === 503 && o.body.live === false && /Polygon/.test(String(o.body.error)), 'Polygon requested while not configured: 503 naming the chain')
  await certVoucher({ chain: 'dogechain', course: 'spot' }, res, db as never, 'did:privy:amina', 'amina', async () => [])
  check(o.code === 400, 'an unknown chain is refused')
  process.env.VITE_CERT_NFT_POLYGON = FRESH
  await certVoucher({ chain: 'polygon', course: 'spot', to: '0x000000000000000000000000000000000000000B' }, res, db as never, 'did:privy:amina', 'amina', async () => ['0x000000000000000000000000000000000000000A'])
  check(o.code === 403 && /not linked/.test(String(o.body.error)), 'Polygon refuses a wallet not linked to the account')
  await certVoucher({ chain: 'polygon', course: 'spot', to: '0x000000000000000000000000000000000000000A' }, res, db as never, 'near:amina.testnet', 'amina', async () => [])
  check(o.code === 403, 'NEAR sign-in users cannot mint to an EVM chain')
  delete process.env.VITE_CERT_NFT_POLYGON
  // The signature the route makes (signBaseVoucher with the chain's id) recovers to the signer for that chain only.
  const key = generatePrivateKey(), signer = privateKeyToAccount(key).address
  const d = { v: 2 as const, n: 'Amina', u: 'amina', c: 'spot', t: 'Spot trading', at: Date.parse('2026-11-11T08:42:00Z') }
  const v = baseVoucher('0x000000000000000000000000000000000000000A', 'CERTID', d as never)
  for (const k of ['optimism', 'arbitrum', 'robinhood', 'polygon', 'bsc'] as const) {
    const cid = EVM_CERT_CHAINS[k].chainId
    const sig = await signBaseVoucher(key, cid, FRESH as Hex, v)
    const types = VOUCHER_TYPES
    const ok = await recoverTypedDataAddress({ domain: certDomain(cid, FRESH as Hex), types, primaryType: 'Voucher', message: v, signature: sig })
    const other = await recoverTypedDataAddress({ domain: certDomain(8453, FRESH as Hex), types, primaryType: 'Voucher', message: v, signature: sig })
    check(ok === signer && other !== signer, `${k}: voucher signed for chain ${cid} recovers to the signer and is useless on another chain`)
  }
  delete process.env.CERT_SIGNER_PRIVATE_KEY
}

console.log(`chains: ${pass} passed, ${fail} failed`)
if (fail) process.exit(1)
