// A public position is its index plus one. There are no player identifiers,
// handles, avatars, per-account flags, claim state or clickable profile URLs.
export type PublicStandings = {
  source: 'live-public' | 'city'
  weekStart: number
  weekEnd: number
  total: number
  learners: number
  week: number[]
  allTime: number[]
}

/** Reconstruct from a strict numeric allowlist at both ends of the public route.
 * An incomplete feed is not an empty week. Never return the supplied object. */
export function readStandings(input: unknown): PublicStandings | null {
  if (!input || typeof input !== 'object') return null
  const { source, weekStart, weekEnd, total, learners, week, allTime } = input as PublicStandings
  if (source !== 'city' && source !== 'live-public') return null
  if (!Number.isSafeInteger(weekStart) || !Number.isSafeInteger(weekEnd)
    || weekEnd - weekStart !== 7 * 86_400_000 || weekStart < 0 || weekEnd > 8.64e15) return null
  if (!Number.isSafeInteger(total) || total < 1 || !Number.isSafeInteger(learners) || learners < 0) return null
  const scores = (list: unknown, limit: number): list is number[] => Array.isArray(list)
    && list.length <= Math.min(limit, learners)
    && list.every((n, i) => Number.isSafeInteger(n) && n > 0 && n <= total && (!i || n <= list[i - 1]))
  if (!scores(week, 3) || !scores(allTime, 10) || allTime.length !== Math.min(learners, 10)) return null
  return { source, weekStart, weekEnd, total, learners, week: [...week], allTime: [...allTime] }
}
