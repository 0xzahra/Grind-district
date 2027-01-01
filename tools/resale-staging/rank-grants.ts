// Pure planning only. The caller must obtain XP and the credited tier from a
// verified server profile and immutable grant ledger, never a browser save.
import { RANKS, RANK_START, rankFor } from '../../src/logic.ts'

export type RankGrant = { id: string; amountCents: number; tier: number }
export type RankGrantAuthority = {
  player: string
  revision: number
  xp: number
  // -1 means no starter grant has been credited. Otherwise this is the
  // highest *contiguously* credited tier from the authoritative ledger.
  creditedTier: number
}

export function planRankGrants(
  player: string, minimumRevision: number, authority: RankGrantAuthority,
): RankGrant[] {
  const natural = (v: unknown): v is number =>
    typeof v === 'number' && Number.isSafeInteger(v) && v >= 0
  if (!player || authority.player !== player || !natural(minimumRevision) ||
      !natural(authority.revision) || authority.revision < minimumRevision ||
      !natural(authority.xp) || !Number.isSafeInteger(authority.creditedTier) ||
      authority.creditedTier < -1 || authority.creditedTier >= RANKS.length) {
    throw Error('invalid rank authority')
  }
  const target = RANKS.findIndex(r => r.id === rankFor(authority.xp).id)
  if (authority.creditedTier > target) throw Error('rank authority regressed')
  const grants: RankGrant[] = []
  for (let tier = authority.creditedTier + 1; tier <= target; tier++) {
    const rank = RANKS[tier]!
    const previous = tier ? RANK_START[RANKS[tier - 1]!.id] : 0
    const amountCents = (RANK_START[rank.id] - previous) * 100
    if (!Number.isSafeInteger(amountCents) || amountCents <= 0) throw Error('invalid rank schedule')
    grants.push({ id: tier === 0 ? 'starter' : `start:${rank.id}`, amountCents, tier })
  }
  return grants
}
