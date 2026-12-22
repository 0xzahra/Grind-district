// Preview quote schedule. Values are integral cents and non-withdrawable game dollars.
// This is not a token-mint schedule and must not be used for GRIND issuance.
export const GAME_CREDIT_PACK_CENTS = [500, 1000, 2500, 5000, 10000] as const
export type GameCreditPackCents = typeof GAME_CREDIT_PACK_CENTS[number]
export function gameCreditPackQuote(cents: number) {
  if (!GAME_CREDIT_PACK_CENTS.includes(cents as GameCreditPackCents)) throw new Error('Choose a listed game credit pack')
  const feeCents = cents / 50
  return { totalCents: cents, feeCents, netCents: cents - feeCents, gameDollars: cents * 20 }
}
