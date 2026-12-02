// The Solana long-tail desk from the command line: the same code the game (Trade > Solana) and the MCP server use.
// Run:
//   node --experimental-strip-types --import ./scripts/ts-hooks.mjs scripts/sol-check.ts --trending
//   node --experimental-strip-types --import ./scripts/ts-hooks.mjs scripts/sol-check.ts --new
//   node --experimental-strip-types --import ./scripts/ts-hooks.mjs scripts/sol-check.ts <mint address>
// Optional: COINGECKO_PRO_API_KEY or COINGECKO_DEMO_API_KEY (else CoinGecko's public on-chain API), SOLANA_RPC_URL.
import { solPools, solTokenCheck } from '../api/_cgSolana.ts'

const arg = process.argv[2] ?? '--trending'
const hours = (iso: string) => Math.round((Date.now() - Date.parse(iso)) / 3_600_000)
if (arg === '--trending' || arg === '--new') {
  const list = await solPools(arg === '--new' ? 'new' : 'trending')
  if (!list) { console.error('CoinGecko is busy (or rate-limited). Try again in a minute, or set a CoinGecko key.'); process.exit(1) }
  for (const p of list) console.log(`${p.sym.padEnd(12)} $${p.price.toPrecision(4).padEnd(12)} pool $${Math.round(p.liq).toLocaleString('en-US').padEnd(12)} ${String(hours(p.created)).padStart(6)} h  ${p.dex.padEnd(12)} ${p.mint}`)
  console.log(`\n${list.length} tokens. Check one: scripts/sol-check.ts <mint>`)
} else {
  const c = await solTokenCheck(arg.trim())
  if (!c) { console.error('No Solana token found at that address (or the networks are busy).'); process.exit(1) }
  console.log(`${c.sym} · ${c.name}\n$${c.price} · pool $${Math.round(c.liq).toLocaleString('en-US')} · ${c.pool?.name ?? 'no pool'} ${c.pool?.dex ? `on ${c.pool.dex}` : ''}`)
  console.log(`Verdict: ${c.verdict} (${c.score}/100)${c.chain ? ` · read at Solana slot ${c.chain.slot}` : ''}\n`)
  for (const k of c.checks) console.log(`${k.status === 'ok' ? 'OK  ' : k.status === 'warn' ? 'WARN' : k.status === 'bad' ? 'BAD ' : '??  '} [${k.source === 'solana' ? 'Solana mainnet' : 'CoinGecko'}] ${k.label}: ${k.says}`)
  if (c.networkFeeUsd != null) console.log(`\nNetwork fee for a swap right now: about $${c.networkFeeUsd.toFixed(5)}`)
  console.log(`${c.links.explorer}\n${c.credit}`)
}
