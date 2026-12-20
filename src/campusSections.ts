import type { SkillId } from './logic.js'
export type World = { n: number; title: string; badge: string; reward: string; unlocks: string; missions: SkillId[]; boss?: SkillId; extra?: { title: string; missions: SkillId[]; needsShield?: boolean } }

export const WORLDS: World[] = [
  { n: 1, title: 'The Internet', badge: '', reward: '+$50 in-game balance', unlocks: 'Opens Scams on Campus', missions: ['internet', 'money', 'webEras'] },
  { n: 2, title: 'The Scam That Taught Me', badge: 'Scam Shield', reward: 'Scam Shield badge', unlocks: 'Unlocks Wallet missions', missions: ['redFlags', 'p2pSharks', 'scams'], boss: 'w2Boss', extra: { title: 'Wallet missions', missions: ['wallets', 'custody', 'explorer', 'solCheck', 'records'], needsShield: true } },
  { n: 3, title: 'Blockchain Basics', badge: 'Chain Builder', reward: 'Chain Builder badge', unlocks: 'Opens Layers and Uses', missions: ['chainBlocks', 'chainTraits', 'chainTypes', 'chainHistory'], boss: 'trilemma' },
  { n: 4, title: 'Layers and Uses', badge: "Builder's Eye", reward: "Builder's Eye badge", unlocks: 'Opens The Earning Map', missions: ['layers', 'apps', 'useCases'], boss: 'w4Boss', extra: { title: 'Deep dives', missions: ['defi', 'liquidity', 'swapFees', 'stockTokens', 'stables', 'nfts', 'daos', 'carbon'] } },
  { n: 5, title: 'The Earning Map', badge: 'Pathfinder', reward: 'Pathfinder badge', unlocks: 'Unlocks Careers', missions: ['earnWays', 'web2Skill', 'timePaths', 'moneyPaths', 'builderPaths'], boss: 'w5Boss', extra: { title: 'Deep dives', missions: ['community', 'content', 'airdrops', 'staking', 'building', 'agents', 'marketCaps', 'flowRead', 'topDown', 'cycleRisk', 'quantumKeys'] } },
  { n: 6, title: 'Your Career', badge: '', reward: 'The open city', unlocks: 'Jobs, careers and the Trading floor', missions: ['spot', 'risk', 'memes'] },
]


export const sectionCredentials = WORLDS.map(w => ({id: 'section-' + w.n, world: w.n, title: w.title, required: [...w.missions, ...(w.boss ? [w.boss] : [])]}))
export const sectionCredential = (id: string) => sectionCredentials.find(w => w.id === id)
export function missingSectionLessons(id: string, skills: Record<string, {passed?: boolean} | undefined> | undefined) {
  return sectionCredential(id)?.required.filter(course => !skills?.[course]?.passed)
}
