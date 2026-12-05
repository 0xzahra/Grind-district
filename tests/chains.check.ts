// Certificate router (src/chains/router.ts): Base mainnet only, NEAR legacy read-only, and the optional Base EAS attestation.
import { recoverTypedDataAddress, hashDomain, keccak256, toHex, decodeFunctionData, type Hex } from 'viem'
import { privateKeyToAccount, generatePrivateKey } from 'viem/accounts'
import { ROUTES, routeContract, routesFor, walletFor, BUILDER_CODE, BASE_CERT_CHAIN, RETIRED_CERT_CONTRACTS, baseCertChain, evmNftUrl, type RouteId } from '../src/chains/router.ts'
import { BUILDER_CODE as BC, BUILDER_SUFFIX } from '../src/builderCode.ts'

let pass = 0, fail = 0
const check = (c: boolean, m: string) => { if (c) pass++; else { fail++; console.log('  FAIL', m) } }

// ---- router config
check(BUILDER_CODE === BC, 'router Builder Code is the game one')
check(ROUTES.base.deployed === '0xBEC44b497b5D4696644A5ad581804476CB20808f' && ROUTES.base.chainId === 8453 && ROUTES.base.mint, 'Base route points at the live certificate contract and mints')
check(JSON.stringify(Object.keys(ROUTES).sort()) === JSON.stringify(['base', 'base-eas', 'near-legacy']), 'only Base, Base EAS and NEAR legacy routes exist')
check(Object.values(ROUTES).filter((r) => r.mint).every((r) => r.chainId === 8453 && r.family === 'evm'), 'every route that mints is on Base mainnet')
check(!ROUTES['near-legacy'].mint && ROUTES['near-legacy'].status === 'legacy-read-only' && /legacy/i.test(ROUTES['near-legacy'].label), 'NEAR is read-only and labelled legacy')
check(walletFor('base') === 'privy-evm' && walletFor('base-eas') === 'privy-evm', 'Base mints to the game wallet')
check(!Object.values(ROUTES).some((r) => /testnet|devnet|sepolia/i.test(r.network)), 'no testnet or devnet route')
check(JSON.stringify(routesFor('spot')) === JSON.stringify(['base']), 'every course routes to Base only')
const env = { VITE_CERT_NFT_BASE: '0xBEC44b497b5D4696644A5ad581804476CB20808f', VITE_CERT_NFT_NEAR: 'grinddistrict-cert.testnet' }
check(routeContract('base', env) === env.VITE_CERT_NFT_BASE, 'Base contract read from env')
check(routeContract('near-legacy', env) === 'grinddistrict-cert.testnet', 'legacy NEAR contract read from env (for display)')
check(routeContract('base', {}) === null && routeContract('near-legacy', {}) === null, 'routes are off while their env is empty')
check(routeContract('base-eas', { CERT_EAS_SCHEMA_UID: '0x' + '1'.repeat(64) }) === null, 'EAS route needs CERT_EAS=1 too')
for (const id of Object.keys(ROUTES) as RouteId[]) check(ROUTES[id].id === id, `route ${id} keyed by its id`)

// ---- Base chain: mainnet only, retired contracts never trusted
{
  check(BASE_CERT_CHAIN.chainId === 8453 && BASE_CERT_CHAIN.explorer === 'https://basescan.org', 'Base mainnet chain id and explorer')
  check(baseCertChain({}) === null && baseCertChain({ VITE_CERT_NFT_BASE: 'nope' }) === null, 'Base off while its env is empty or invalid')
  const retired = [...RETIRED_CERT_CONTRACTS][0]
  check(!!retired && baseCertChain({ VITE_CERT_NFT_BASE: retired }) === null && baseCertChain({ VITE_CERT_NFT_BASE: retired.toUpperCase().replace('0X', '0x') }, true) === null && routeContract('base', { VITE_CERT_NFT_BASE: retired }) === null, 'a retired contract is never offered or trusted, browser or server')
  const b = baseCertChain({ VITE_CERT_NFT_BASE: env.VITE_CERT_NFT_BASE, VITE_CERT_NFT_BASE_CHAIN: '84532' })
  check(!!b && b.chainId === 8453 && b.rpc === 'https://mainnet.base.org', 'the old Base Sepolia switch is gone: always Base mainnet')
  const s = baseCertChain({ VITE_CERT_NFT_BASE: env.VITE_CERT_NFT_BASE, CERT_BASE_RPC: 'https://example.invalid/rpc' }, true)
  check(!!s && s.rpc === 'https://example.invalid/rpc' && evmNftUrl(s, s.contract, 3n) === `https://basescan.org/nft/${env.VITE_CERT_NFT_BASE}/3`, 'server RPC override and Basescan token link')
  check(baseCertChain({ VITE_CERT_NFT_BASE: env.VITE_CERT_NFT_BASE, CERT_BASE_RPC: 'https://example.invalid/rpc' })!.rpc === BASE_CERT_CHAIN.rpc, 'the browser never uses the server RPC override')
}

// ---- server: legacy NEAR read stays, NEAR minting is gone
const chain = await import('../api/_certChain.ts')
process.env.VITE_CERT_NFT_NEAR = 'grinddistrict-cert.testnet'
check(chain.nearContract() === 'grinddistrict-cert.testnet' && chain.nearNetwork() === 'testnet', 'legacy NEAR contract still readable')
check(chain.baseChainId() === 8453, 'server signs for Base mainnet only')
delete process.env.VITE_CERT_NFT_NEAR

// ---- voucher route: Base only; every other chain is refused
{
  const { certVoucher } = await import('../api/_certMint.ts')
  const row = { cert_id: 'X', serial: 'GD-X', username: 'amina', privy_user_id: 'did:privy:amina', course_id: 'spot', course_title: 'Spot', player_name: 'Amina', issued_ms: 1, issued_date: '2026-11-01', tries: 1, source: 'issued' }
  const q = { select: () => q, eq: () => q, maybeSingle: async () => ({ data: row, error: null }) }
  const db = { from: () => q }
  const o = { code: 0, body: {} as Record<string, unknown> }
  const res = { status: (n: number) => ({ json: (b: unknown) => { o.code = n; o.body = b as Record<string, unknown> } }) }
  for (const c of ['near', 'solana', 'arbitrum', 'optimism', 'robinhood', 'polygon', 'bsc', 'toString']) {
    await certVoucher({ chain: c, course: 'spot', to: '0x000000000000000000000000000000000000000A', receiver: 'amina.testnet' }, res, db as never, 'did:privy:amina', 'amina', async () => ['0x000000000000000000000000000000000000000A'])
    check(o.code === 400 && /Base only/.test(String(o.body.error)), `${c}: refused, Base only`)
  }
  delete process.env.VITE_CERT_NFT_BASE
  process.env.CERT_SIGNER_PRIVATE_KEY = generatePrivateKey()
  await certVoucher({ chain: 'base', course: 'spot', to: '0x000000000000000000000000000000000000000A' }, res, db as never, 'did:privy:amina', 'amina', async () => ['0x000000000000000000000000000000000000000A'])
  check(o.code === 503 && o.body.live === false, 'Base off while its contract env is unset')
  process.env.VITE_CERT_NFT_BASE = [...RETIRED_CERT_CONTRACTS][0]
  await certVoucher({ chain: 'base', course: 'spot', to: '0x000000000000000000000000000000000000000A' }, res, db as never, 'did:privy:amina', 'amina', async () => ['0x000000000000000000000000000000000000000A'])
  check(o.code === 503, 'Base refuses a retired contract even when the env names it')
  process.env.VITE_CERT_NFT_BASE = '0x1111111111111111111111111111111111111111'
  await certVoucher({ chain: 'base', course: 'spot', to: '0x000000000000000000000000000000000000000B' }, res, db as never, 'did:privy:amina', 'amina', async () => ['0x000000000000000000000000000000000000000A'])
  check(o.code === 403 && /not linked/.test(String(o.body.error)), 'Base refuses a wallet not linked to the account')
  await certVoucher({ chain: 'base', course: 'spot', to: '0x000000000000000000000000000000000000000A' }, res, db as never, 'near:amina.testnet', 'amina', async () => [])
  check(o.code === 403, 'NEAR sign-in users cannot mint to Base without a game wallet')
  delete process.env.VITE_CERT_NFT_BASE; delete process.env.CERT_SIGNER_PRIVATE_KEY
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

console.log(`chains: ${pass} passed, ${fail} failed`)
if (fail) process.exit(1)
