// Real reference quotes only. All balances, fees and transfers are training fixtures.
export const walletPriceIds = { ETH: 'ethereum', SOL: 'solana', POL: 'polygon-ecosystem-token', BNB: 'binancecoin', USDC: 'usd-coin' } as const
export type WalletSymbol = keyof typeof walletPriceIds
export type WalletQuote = { usd: number; chg: number | null }
export type WalletQuotes = Partial<Record<WalletSymbol, WalletQuote>>
export const nativeToken = (network: string): WalletSymbol => network === 'Demo Harbor' ? 'SOL' : network === 'Polygon' ? 'POL' : network === 'BNB Chain' ? 'BNB' : 'ETH'
export const pocketSymbol = (network: string, asset: string): WalletSymbol => asset === 'LAB' ? 'USDC' : nativeToken(network)
export function parseWalletQuotes(raw: unknown): WalletQuotes {
  if (!raw || typeof raw !== 'object') return {}
  const p = (raw as {prices?: unknown}).prices
  if (!p || typeof p !== 'object') return {}
  const result: WalletQuotes = {}
  for (const symbol of Object.keys(walletPriceIds) as WalletSymbol[]) {
    const row = (p as Record<string, unknown>)[walletPriceIds[symbol]]
    if (!row || typeof row !== 'object') continue
    const {usd, chg} = row as {usd?: unknown; chg?: unknown}
    if (typeof usd !== 'number' || !Number.isFinite(usd) || usd <= 0) continue
    result[symbol] = {usd, chg: typeof chg === 'number' && Number.isFinite(chg) && chg > -100 ? chg : null}
  }
  return result
}
export function quoteValue(balance: number, quote?: WalletQuote): number | null {
  return quote && Number.isFinite(balance) && balance >= 0 ? balance * quote.usd : null
}
// Exact price-induced change of the current quantity, not actual wallet P&L.
export function quoteDelta(balance: number, quote?: WalletQuote): number | null {
  return quote && quote.chg !== null && quote.chg > -100 ? balance * quote.usd * quote.chg / (100 + quote.chg) : null
}
export function portfolioValue(positions: Array<{balance: number; symbol: WalletSymbol}>, quotes: WalletQuotes): number | null {
  const values = positions.map(x => quoteValue(x.balance, quotes[x.symbol]))
  return values.every(x => x !== null) ? values.reduce<number>((sum, x) => sum + x!, 0) : null
}
