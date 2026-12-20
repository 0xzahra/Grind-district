import type { SkillId } from './logic.js'
export type World = { n: number; title: string; badge: string; reward: string; unlocks: string; missions: SkillId[]; boss?: SkillId; extra?: { title: string; missions: SkillId[]; needsShield?: boolean } }

export const WORLDS: World[] = [
  { n: 1, title: 'The Internet', badge: '', reward: '+$50 in-game balance', unlocks: 'Opens Blockchain and Scam Safety', missions: ['internet', 'money', 'webEras'] },
  { n: 2, title: 'The Scam That Taught Me', badge: 'Scam Shield', reward: 'Scam Shield badge', unlocks: 'Unlocks Wallet missions', missions: ['redFlags', 'p2pSharks', 'scams'], boss: 'w2Boss', extra: { title: 'Wallet missions', missions: ['wallets', 'custody', 'explorer', 'solCheck', 'records'], needsShield: true } },
  { n: 3, title: 'Blockchain', badge: 'Chain Builder', reward: 'Chain Builder badge', unlocks: 'Opens Blockchain Layers and Uses', missions: ['chainBlocks', 'chainTraits', 'chainTypes', 'chainHistory'], boss: 'trilemma' },
  { n: 4, title: 'Blockchain Layers and Uses', badge: "Builder's Eye", reward: "Builder's Eye badge", unlocks: 'Applies to Careers in Web3', missions: ['layers', 'apps', 'useCases'], boss: 'w4Boss', extra: { title: 'Deep dives', missions: ['defi', 'liquidity', 'swapFees', 'stockTokens', 'stables', 'nfts', 'daos', 'carbon'] } },
  { n: 5, title: 'Careers in Web3', badge: 'Pathfinder', reward: 'Pathfinder badge', unlocks: 'Unlocks jobs and career paths', missions: ['earnWays', 'web2Skill', 'timePaths', 'moneyPaths', 'builderPaths'], boss: 'w5Boss', extra: { title: 'Deep dives', missions: ['community', 'content', 'airdrops', 'staking', 'building', 'agents', 'marketCaps', 'flowRead', 'topDown', 'cycleRisk', 'quantumKeys'] } },
  { n: 6, title: 'Your Career', badge: '', reward: 'The open city', unlocks: 'Jobs, careers and the Trading floor', missions: ['spot', 'risk', 'memes'] },
]


export const campusPath = [1, 3, 4, 5, 2, 6].map(n => WORLDS[n - 1]!)
export const campusDisplaySections: Array<World & { followOn?: World }> = campusPath
  .filter(w => w.n !== 6).map(w => w.n === 5 ? { ...w, followOn: WORLDS[5]! } : w)

const required = (w: World) => [...w.missions, ...(w.boss ? [w.boss] : [])]
const retiredSections = [
  { id: 'section-5', world: 5, title: 'The Earning Map', required: required(WORLDS[4]!), retired: true },
  { id: 'section-6', world: 6, title: 'Your Career', required: required(WORLDS[5]!), retired: true },
]
export const sectionCredentials = campusDisplaySections.map(w => ({
  id: w.followOn ? 'section-career-web3' : 'section-' + w.n, world: w.n, title: w.title,
  required: [...required(w), ...(w.followOn ? required(w.followOn) : [])], retired: false,
}))
export const sectionCredential = (id: string) => [...sectionCredentials, ...retiredSections].find(w => w.id === id)
export function missingSectionLessons(id: string, skills: Record<string, {passed?: boolean} | undefined> | undefined) {
  return sectionCredential(id)?.required.filter(course => !skills?.[course]?.passed)
}
