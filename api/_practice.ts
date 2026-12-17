// Public practice models. The server recalculates the result from the controls,
// never from a client-supplied pass flag, balance or credential.
export const practicalCourses = ['risk','nfts','daos','agents','airdrops','p2pSharks','community','scams','builderPaths'] as const
export type Practical = typeof practicalCourses[number]
export type Attempt = { units: number; control: boolean }
export function practical(id: string): id is Practical {
  return practicalCourses.some(c => c === id)
}
export function simulate(id: Practical, { units: n, control: on }: Attempt) {
  switch (id) {
    case 'risk': return { value: n * (on ? 2 : 5), pass: on && n * 2 <= 10 && n >= 4 }
    case 'nfts': return { value: n * 3 + (on ? 5 : 0), pass: on && n >= 4 && n * 3 + 5 <= 20 }
    case 'daos': return { value: 18 + n * 3, pass: on && 18 + 3 * n >= 30 && 3 * n <= 18 }
    case 'agents': return { value: 2 * n + (on ? 2 : 0), pass: on && n >= 3 && 2 * n + 2 <= 10 }
    case 'airdrops': return { value: n * (on ? 1 : 3), pass: on && n >= 7 && n <= 8 }
    case 'p2pSharks': return { value: n * 4 - 12, pass: on && n * 4 > 12 && n <= 6 }
    case 'community': return { value: n * (on ? 2 : 1), pass: on && n >= 4 && n * 2 <= 12 }
    case 'scams': return { value: 10 - n, pass: on && n >= 7 && n < 10 }
    case 'builderPaths': return { value: n + (on ? 2 : 0), pass: on && n >= 4 && n + 2 <= 7 }
  }
}
export function validPractice(id: string, input: unknown): boolean {
  if (!practical(id)) return true
  if (!input || typeof input !== 'object' || Array.isArray(input)) return false
  const a = input as Attempt
  return Number.isInteger(a.units) && a.units >= 1 && a.units <= 10 && typeof a.control === 'boolean' && simulate(id, a).pass
}
