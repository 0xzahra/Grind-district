/** A reversible copy for workshop work. It never reads or writes the city ledger after construction. */
export type PracticeSpend = 'ok' | 'insufficient' | 'duplicate'
export type PracticeFunds = { balance: () => number; spend: (amount: number, receiptId: string) => PracticeSpend }
export type PracticeWallet = PracticeFunds & { opening: () => number; reset: () => void; useSampleBudget: () => void }
export const practiceMoney = (amount: number) => '$' + amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const toCents = (amount: number) => Math.min(Number.MAX_SAFE_INTEGER, Math.round(amount * 100))
export function makePracticeWallet(currentPlayDollars: number): PracticeWallet {
  const opening = Number.isFinite(currentPlayDollars) ? Math.max(0, toCents(currentPlayDollars)) : 0
  let remaining = opening
  const paid = new Set<string>()
  return {
    opening: () => opening / 100,
    balance: () => remaining / 100,
    spend(amount, receiptId) {
      if (!receiptId || paid.has(receiptId)) return 'duplicate'
      const cost = toCents(amount)
      if (!Number.isFinite(amount) || cost <= 0 || cost > remaining) return 'insufficient'
      paid.add(receiptId)
      remaining -= cost
      return 'ok'
    },
    // Reset only practice money. Keep used receipt IDs blocked across resets.
    reset() { remaining = opening },
    useSampleBudget() { remaining = 2000 },
  }
}
