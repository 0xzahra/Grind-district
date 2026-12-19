// Skill Passport: stamps group by World in Campus order, nothing unpassed shows, and the module has no NEAR or
// testnet code left in it.
import { readFileSync } from 'node:fs'
const store = new Map<string, string>()
;(globalThis as unknown as { localStorage: Storage }).localStorage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => { store.set(k, v) }, removeItem: (k: string) => { store.delete(k) }, clear: () => store.clear(), key: () => null, length: 0 } as Storage
const m = await import('../src/skillPassport.ts')
const { WORLDS } = await import('../src/worlds.ts')
const fail = (msg: string) => { throw new Error(msg) }
if (m.passportGroups(() => false).length !== 0) fail('no passes must mean no stamps')
const first = WORLDS[0]!.missions[0]!
const g = m.passportGroups((id) => id === first || id === 'solCheck')
if (!g[0] || g[0].ids.join() !== first || g[0].title !== WORLDS[0]!.title) fail('the first stamp must show the topic name without a number')
if (!g.some((x) => x.ids.includes('solCheck'))) fail('the Solana check must stamp when passed')
const all = g.flatMap((x) => x.ids)
if (new Set(all).size !== all.length) fail('a course must stamp once')
if (m.passedAt(first, [{ id: 'a', at: 42, label: 'Passed x', detail: '', kind: 'skill' }]) !== null) fail('only the matching course counts')
const oldTrilemma = [{ id: 'legacy', at: 43, label: 'Passed The trilemma tightrope', detail: '', kind: 'skill' as const }]
if (m.passedAt('trilemma', oldTrilemma) !== 43) fail('the renamed trilemma stamp keeps its older completion date')
if (m.passedAt(first, oldTrilemma) !== null) fail('the old trilemma label does not match another course')
const src = readFileSync(new URL('../src/skillPassport.ts', import.meta.url), 'utf8').split('\n').filter((l) => !l.trim().startsWith('//')).join('\n')
if (/near|testnet|devnet/i.test(src)) fail('the passport must not reach NEAR or any test network')
console.log('skill-passport ok')
