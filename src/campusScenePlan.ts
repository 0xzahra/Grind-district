const desks = new Set(['spot','risk','marketCaps','flowRead','topDown','cycleRisk','tradeFoundations','tradeCandles','tradeLabRisk','tradeAdvancedPatterns','tradeSmcStructure','tradeSmcZones','stockTokens','memes','staking','stables','liquidity','swapFees','defi','money','moneyPaths'])
const safety = new Set(['wallets','custody','explorer','solCheck','records','scams','redFlags','p2pSharks','w2Boss','challenge','quantumKeys','airdrops','chainTraits','trilemma','aiEvidence'])
const teams = new Set(['marketing','growth','discipline','consistency','psychology','procrastination','listening','conversation','speaking','temperament','ethics','community','content','web2Skill','corporateRecords','building','agents','aiReview','aiAgentReview','timePaths','builderPaths','earnWays','w5Boss','daos','carbon'])
export function campusSet(lesson:string) {
 return desks.has(lesson) ? 'trading' : safety.has(lesson) ? 'safety' : teams.has(lesson) ? 'workshop' : 'arcade'
}

// People & Stories uses the real city stills, separate from the narrated Campus performance.
const scenery={
 arcade:['premium-campus-exterior.webp','beach-real.webp','park-rides.webp','campus-interior-real.webp','mcgrind-street-real.webp'],
 trading:['premium-bank-upper.webp','mcgrind-street-real.webp','beach-real.webp','premium-campus-exterior.webp','park-rides.webp'],
 safety:['campus-interior-real.webp','premium-campus-exterior.webp','beach-real.webp','premium-metro-cabin.webp','park-zoo.webp'],
 workshop:['mcgrind-street-real.webp','campus-interior-real.webp','park-rides.webp','beach-real.webp','premium-campus-exterior.webp'],
} as const
export function campusScenery(lesson:string,index:number){const list=scenery[campusSet(lesson)];return '/screens/studio/'+list[Math.max(0,Math.floor(index))%list.length]}
export type CampusShot = 'standing' | 'seated' | 'walking'
/** Give each subject a recognizable setting. Change B-roll between beats, not in the
 * middle of a diagram: analytical topics open at the trading or safety desk, life
 * and career topics open as a seated discussion; fundamentals can open with a walk.
 * The existing topic-specific narration, chart, illustration and grading stay intact. */
export function campusShot(lesson:string,beatIndex:number):CampusShot {
 const set=campusSet(lesson),i=Math.max(0,Math.floor(beatIndex))
 if(i===0)return set==='workshop'?'seated':set==='arcade'?'walking':'standing'
 if(i%5===4)return 'walking'
 if(i%3===2)return 'seated'
 return 'standing'
}

export function campusLocation(lesson:string,beatIndex:number){
 const set=campusSet(lesson),i=Math.max(0,Math.floor(beatIndex)),shot=campusShot(lesson,i)
 const phase=lesson==='chainTypes'?0:Array.from(lesson).reduce((n,c)=>n+c.charCodeAt(0),0)%6
 // Topic-specific opening; subsequent cuts vary systematically through real city scenes.
 if(i===0)return {set,shot,location:set}
 const outdoor=['park-seat','campus-plaza','park-walk','waterfront-walk',null,'carousel-walk'][(i+phase)%6]
 if(outdoor)return {set,shot:outdoor==='park-seat'?'seated' as const:'walking' as const,location:outdoor}
 return {set,shot,location:set}
}
export function campusVideoSource(lesson:string,beatIndex:number){
 const {set,shot,location}=campusLocation(lesson,beatIndex)
 return '/campus/presenter/'+(location!==set?location:shot==='seated'?'mentor-seated':shot==='walking'?'mentor-walk':set)
}

