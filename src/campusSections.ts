import type { SkillId } from './logic.js'
export type World = { n: number; title: string; badge: string; reward: string; unlocks: string; missions: SkillId[]; boss?: SkillId; extra?: { title: string; missions: SkillId[]; needsShield?: boolean } }

export const WORLDS: World[] = [
  { n: 1, title: 'The Internet', badge: '', reward: '+$50 in-game balance after all 3 missions', unlocks: 'Opens Blockchain and Scam Safety', missions: ['internet', 'money', 'webEras'] },
  { n: 2, title: 'The Scam That Taught Me', badge: 'Scam Shield', reward: 'Scam Shield badge', unlocks: 'Practise in Scam Inbox', missions: ['redFlags', 'p2pSharks', 'scams'], boss: 'w2Boss' },
  { n: 3, title: 'Blockchain', badge: 'Chain Builder', reward: 'Chain Builder badge', unlocks: 'Opens Blockchain Layers and Uses', missions: ['chainBlocks', 'chainTraits', 'chainTypes', 'chainHistory'], boss: 'trilemma' },
  { n: 4, title: 'Blockchain Layers and Uses', badge: "Builder's Eye", reward: "Builder's Eye badge", unlocks: 'Applies to Careers in Web3', missions: ['layers', 'apps', 'useCases'], boss: 'w4Boss', extra: { title: 'Deep dives', missions: ['defi', 'liquidity', 'swapFees', 'stockTokens', 'stables', 'nfts', 'daos', 'carbon'] } },
  { n: 5, title: 'Careers in Web3', badge: 'Pathfinder', reward: 'Pathfinder badge', unlocks: 'Unlocks jobs and career paths', missions: ['earnWays', 'web2Skill', 'timePaths', 'moneyPaths', 'builderPaths'], boss: 'w5Boss', extra: { title: 'Deep dives', missions: ['community', 'content', 'airdrops', 'staking', 'building', 'agents', 'marketCaps', 'flowRead', 'topDown', 'cycleRisk', 'quantumKeys', 'aiReview', 'aiEvidence', 'aiAgentReview', 'corporateRecords'] } },
  { n: 6, title: 'Your Career', badge: '', reward: 'The open city', unlocks: 'Jobs, careers and the Trading floor', missions: ['spot', 'risk', 'memes'], extra: { title: 'Trading foundations and analysis', missions: ['tradeFoundations', 'tradeCandles', 'tradeLabRisk', 'tradeAdvancedPatterns', 'tradeSmcStructure', 'tradeSmcZones'] } },
  { n: 7, title: 'Wallet Basics', badge: '', reward: '', unlocks: 'Wallet practice', missions: ['wallets', 'custody', 'explorer', 'records'] },
  // 'solCheck' (the token-check lesson, narrated about Solana) is hidden from Wallet Basics: Base only. The lesson and its narration stay in the code.
]


export const campusPath = [1, 3, 4, 5, 2, 6].map(n => WORLDS[n - 1]!)
export const campusDisplaySections: Array<World & { followOn?: World }> = campusPath
  .filter(w => w.n !== 6).map(w => w.n === 5 ? { ...w, followOn: WORLDS[5]! } : w).concat(WORLDS[6]!)

/** Display groups can move without changing the course IDs, unlocks, or credential rules. */
export type CampusLessonGroup = { title?: string; missions: SkillId[]; boss?: SkillId; note?: 'optional' | 'shield' | 'trading' }
export type CampusTopic = { n: number; title: string; summary: string; groups: CampusLessonGroup[]; careerMap?: boolean }
const world = (n: number) => WORLDS[n - 1]!
const group = (n: number, title?: string): CampusLessonGroup => ({ title, missions: world(n).missions, boss: world(n).boss })
const marketLessons: SkillId[] = ['marketCaps', 'flowRead', 'topDown', 'cycleRisk']
const applicationLessons: SkillId[] = ['defi', 'stables', 'nfts', 'daos', 'liquidity', 'swapFees', 'stockTokens', 'carbon']
const topics: CampusTopic[] = [
  { n: 1, title: world(1).title, summary: world(1).reward + ' · ' + world(1).unlocks, groups: [group(1)] },
  { n: 3, title: 'Blockchain', summary: 'From the basics to layers and real-world uses', groups: [
    group(3, 'Blockchain fundamentals'), group(4, 'Layers and uses'),
    { title: 'Explore the applications', missions: applicationLessons, note: 'optional' },
  ] },
  { n: 5, title: world(5).title, summary: world(5).reward + ' · ' + world(5).unlocks, careerMap: true, groups: [
    group(5), { title: 'Deep dives', missions: world(5).extra!.missions.filter(id => id !== 'agents' && id !== 'building' && !marketLessons.includes(id) && !['aiReview','aiEvidence','aiAgentReview','corporateRecords'].includes(id)), note: 'optional' },
    { title: 'AI and automation', missions: ['building', 'agents'], note: 'optional' },
    { title: 'AI judgment and evaluation', missions: ['aiReview', 'aiEvidence', 'aiAgentReview'], note: 'optional' },
    { title: 'Corporate intelligence & financial literacy', missions: ['corporateRecords'], note: 'optional' },
  ] },
  { n: 6, title: 'Trading', summary: 'Read markets and practise with play money', groups: [
    { title: 'Start with the market, candles and risk', missions: ['tradeFoundations', 'tradeCandles', 'tradeLabRisk'], note: 'optional' },
    { title: 'Advanced patterns and market structure', missions: ['tradeAdvancedPatterns', 'tradeSmcStructure', 'tradeSmcZones'], note: 'optional' },
    { title: 'Market analysis', missions: marketLessons, note: 'optional' },
    { ...group(6, 'Trading practice'), note: 'trading' },
  ] },
  { n: 7, title: world(7).title, summary: 'What wallets do, who holds the keys, and how to check your activity', groups: [group(7)] },
  { n: 2, title: world(2).title, summary: world(2).reward + ' · ' + world(2).unlocks, groups: [group(2)] },
]
// One display order is shared by Campus, the career view and the next-lesson chain.
export const campusTopics: CampusTopic[] = [1, 7, 2, 3, 5, 6].map(n => topics.find(t => t.n === n)!)
const trading = campusTopics.find(t => t.n === 6)!
trading.groups = [trading.groups[0]!, trading.groups[3]!, trading.groups[1]!, trading.groups[2]!]
export const campusGroupLessons = (g: CampusLessonGroup): SkillId[] => [...g.missions, ...(g.boss ? [g.boss] : [])]
export const campusTopicLessons = (topic: CampusTopic, requiredOnly = false): SkillId[] =>
  topic.groups.filter(g => !requiredOnly || g.note === undefined || g.note === 'trading').flatMap(campusGroupLessons)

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

/** Topic progress and award progress are different: never change old award IDs. */
export function topicCredentialNote(n: number, skills: Record<string,{passed?:boolean}|undefined>): string {
  if (n === 5 || n === 6) {
    const r = sectionCredential('section-career-web3')!.required
    return `Careers certificate: ${r.filter(id=>skills[id]?.passed).length}/${r.length} lesson requirements (includes three Trading practice lessons; server confirmation required).`
  }
  if (n === 7) {
    const r = sectionCredential('section-7')!.required
    return `Wallet Basics certificate: ${r.filter(id=>skills[id]?.passed).length}/${r.length} lesson requirements; server confirmation required.`
  }
  return ''
}
