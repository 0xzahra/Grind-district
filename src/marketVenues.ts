// Deliberately invented venue snapshots for a no-wallet price discovery exercise.
// The pair, fills, reserves and prices below are not real market data.
const asks = [[10.02, 20], [10.12, 30], [10.45, 50]] as const
const reserves = { units: 1_000, quote: 10_000 }
export const referencePrice = 10
export const orderSizes = [10, 40, 100] as const
const amountOk = (units: number) => Number.isSafeInteger(units) && units > 0

export function bookQuote(units: number) {
  if (!amountOk(units)) return null
  let left = units, subtotal = 0, levels = 0
  for (const [price, size] of asks) {
    if (!left) break
    const fill = Math.min(left, size)
    subtotal += fill * price
    left -= fill
    levels++
  }
  if (left) return null
  const fee = subtotal * 0.001
  return { subtotal, fee, total: subtotal + fee, levels }
}

export function poolQuote(units: number) {
  if (!amountOk(units) || units >= reserves.units) return null
  const subtotal = reserves.quote * units / (reserves.units - units)
  const total = subtotal / (1 - 0.003)
  return { subtotal, fee: total - subtotal, total }
}
