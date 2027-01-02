import type { StoryId } from './cryptoStoriesData.ts'
import type { SkillId } from './logic.ts'

// Editorial links are optional reading, never new completion requirements.
export const storyLessons: Record<StoryId, SkillId[]> = {
 mtgox:['custody','scams'], satoshi:['chainHistory','chainBlocks'], malmi:['chainHistory','builderPaths'],
 vitalik:['chainBlocks','apps'], cz:['custody','scams'], hyperliquid:['tradeFoundations','risk'],
 ansem:['wallets','custody'], brian:['web2Skill','custody'], jesse:['layers','builderPaths'],
 sbf:['custody','scams'], saylor:['moneyPaths','risk'], hal:['chainHistory','wallets'],
 adam:['chainHistory','chainBlocks'], altman:['agents','aiAgentReview'], durov:['wallets','scams'],
 donald:['scams','nfts'], melania:['nfts','scams'], paris:['nfts','content'],
 snoop:['nfts','content'], serena:['nfts','content'],
}
export function storiesForLesson(id:string): StoryId[] {
 return (Object.keys(storyLessons) as StoryId[]).filter(k=>storyLessons[k].some(x=>x===id))
}
export const memeLesson: SkillId = 'memes'

// Keep old course IDs and their credential records intact. Repeated topics point
// to the primary explanation instead of presenting a second starting point.
export const coreReference:Record<string,SkillId> = {
 spot:'tradeFoundations', risk:'tradeLabRisk', moneyPaths:'tradeLabRisk',
 timePaths:'airdrops',
}
export function coreLessonFor(id:string):SkillId|undefined{return coreReference[id]}
