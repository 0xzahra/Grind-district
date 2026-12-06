// Real Uniswap on Base, beside the practice Swap desk. Read-only: we ask Uniswap v3's QuoterV2 contract on Base what a
// swap would return right now, and offer a link that opens the same swap in the Uniswap app, where the player reviews
// and signs it with their own wallet. The game never holds keys, never signs and never sends a transaction.
const RPC = 'https://mainnet.base.org'
export const QUOTER_V2 = '0x3d4e44Eb1374240CE5F1B871ab261CD16335B76a' // Uniswap v3 QuoterV2 on Base
const WETH = '0x4200000000000000000000000000000000000006'
const USDC = '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913'
const FEE = 500 // the 0.05% ETH/USDC pool
type T = 'ETH' | 'USDC'
const TOK: Record<T, { addr: string; dec: number }> = { ETH: { addr: WETH, dec: 18 }, USDC: { addr: USDC, dec: 6 } }

export const uniswapPair = (from: string, to: string): boolean => from !== to && from in TOK && to in TOK

const word = (hex: string) => hex.replace(/^0x/, '').toLowerCase().padStart(64, '0')
const units = (n: number, dec: number): bigint => BigInt(Math.floor(n * 10 ** Math.min(dec, 9))) * 10n ** BigInt(Math.max(0, dec - 9))

/** Calldata for quoteExactInputSingle((tokenIn, tokenOut, amountIn, fee, sqrtPriceLimitX96)). */
export function quoteCalldata(from: T, to: T, amountIn: bigint): string {
  return '0xc6a5026a' + word(TOK[from].addr) + word(TOK[to].addr) + word(amountIn.toString(16)) + word(FEE.toString(16)) + word('0')
}

/** What Uniswap on Base would give right now for `amount` of `from`, or null if the quote can't be read. */
export async function uniswapQuote(from: string, to: string, amount: number): Promise<number | null> {
  if (!uniswapPair(from, to) || !(amount > 0)) return null
  const f = from as T, t = to as T
  try {
    const r = await fetch(RPC, {
      method: 'POST', headers: { 'content-type': 'application/json' }, signal: AbortSignal.timeout(6000),
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'eth_call', params: [{ to: QUOTER_V2, data: quoteCalldata(f, t, units(amount, TOK[f].dec)) }, 'latest'] }),
    })
    const j = (await r.json()) as { result?: string }
    if (!j.result || j.result.length < 66) return null
    return Number(BigInt(j.result.slice(0, 66))) / 10 ** TOK[t].dec
  } catch { return null }
}

/** Opens this swap in the Uniswap app on Base; the player connects and signs with their own wallet there. */
export function uniswapLink(from: string, to: string, amount: number): string {
  const p = new URLSearchParams({ chain: 'base', inputCurrency: from === 'ETH' ? 'ETH' : TOK[from as T].addr, outputCurrency: to === 'ETH' ? 'ETH' : TOK[to as T].addr })
  if (amount > 0) { p.set('exactField', 'input'); p.set('exactAmount', String(Number(amount.toPrecision(6)))) }
  return `https://app.uniswap.org/swap?${p.toString()}`
}
