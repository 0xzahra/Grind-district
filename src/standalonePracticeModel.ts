// Stable IDs only: no player names, wallet addresses, typed answers, prices, scores or amounts.
export const standaloneLabs = {
  careerReality:'corporateRecords', networkBasics:'internet', budgetBasics:'money', webBasics:'webEras', tokenEvidence:'solCheck',
  trading:'spot', spot:'spot', perps:'risk', defi:'defi', chart:'spot', chartDrills:'tradeCandles',
  wallets:'wallets', nft:'nfts', launchpad:'scams', agents:'agents', vibe:'building',
  dao:'daos', brand:'content', scamInbox:'w2Boss', bounty:'scams', airdrop:'airdrops', p2p:'p2pSharks',
  arbitrage:'stables', contracts:'chainBlocks', tokenResearch:'solCheck', followMoney:'memes', marketVenues:'spot',
} as const
export type StandaloneLab = keyof typeof standaloneLabs
export type StandalonePracticeEvent = 'practice_start' | 'practice_complete'
export function standalonePracticeProps(lab: unknown): { lab:StandaloneLab; course:string } | null {
  if (typeof lab!=='string'||!Object.hasOwn(standaloneLabs,lab))return null
  const id=lab as StandaloneLab
  return {lab:id,course:standaloneLabs[id]}
}
/** Count each lab once per page session; completion requires its actual start. Re-renders, retries and repeated clicks cannot inflate it. */
export function createStandaloneTracker(emit:(event:StandalonePracticeEvent,props:{lab:StandaloneLab;course:string})=>void){
  const started=new Set<StandaloneLab>(),completed=new Set<StandaloneLab>()
  return {
    start(lab:unknown){const p=standalonePracticeProps(lab);if(!p||started.has(p.lab))return false;started.add(p.lab);emit('practice_start',p);return true},
    complete(lab:unknown){const p=standalonePracticeProps(lab);if(!p||!started.has(p.lab)||completed.has(p.lab))return false;completed.add(p.lab);emit('practice_complete',p);return true},
  }
}
export type StandalonePracticeRow={name:string;anon_id:string;session_id:string;props:Record<string,unknown>|null;created_at:string}
/** Aggregate distinct anonymous browsers, not clicks. Require a start before a completion and preserve chronological learning→practice→CV evidence. */
export function summarizeStandalonePractice(rows:StandalonePracticeRow[],journey:StandalonePracticeRow[]){
  const started=new Map<string,Map<StandaloneLab,number>>(),completed=new Map<string,Map<StandaloneLab,number>>()
  const stepTimes=new Map<string,{lesson:number;cv:number[]}>()
  for(const r of journey){if(r.name!=='step'||!r.anon_id||r.anon_id==='unknown')continue;const t=Date.parse(r.created_at);if(!Number.isFinite(t))continue;const step=r.props?.step;if(step!=='lesson_complete'&&step!=='cv_seen')continue;const v=stepTimes.get(r.anon_id)??{lesson:Infinity,cv:[]};if(step==='lesson_complete')v.lesson=Math.min(t,v.lesson);else v.cv.push(t);stepTimes.set(r.anon_id,v)}
  let earliest=Infinity
  for(const r of [...rows].sort((a,b)=>Date.parse(a.created_at)-Date.parse(b.created_at))){
    if(!r.anon_id||r.anon_id==='unknown')continue
    const p=standalonePracticeProps(r.props?.lab),t=Date.parse(r.created_at)
    if(!p||!Number.isFinite(t)||r.props?.course!==p.course)continue
    if(r.name==='practice_start'){
      earliest=Math.min(earliest,t);const labs=started.get(r.anon_id)??new Map<StandaloneLab,number>();if(!labs.has(p.lab))labs.set(p.lab,t);started.set(r.anon_id,labs)
    }else if(r.name==='practice_complete'&&(started.get(r.anon_id)?.get(p.lab)??Infinity)<=t){
      const labs=completed.get(r.anon_id)??new Map<StandaloneLab,number>();if(!labs.has(p.lab))labs.set(p.lab,t);completed.set(r.anon_id,labs)
    }
  }
  const byLab=Object.keys(standaloneLabs).map(lab=>({lab,started:[...started.values()].filter(x=>x.has(lab as StandaloneLab)).length,completed:[...completed.values()].filter(x=>x.has(lab as StandaloneLab)).length})).filter(x=>x.started>0)
  let lessonBeforePractice=0,cvAfterPractice=0
  for(const [visitor,done] of completed){const j=stepTimes.get(visitor);if(!j)continue;const first=[...done].filter(([lab,t])=>j.lesson<=(started.get(visitor)?.get(lab)??-Infinity)&&t>=j.lesson).map(([,t])=>t);if(first.length){lessonBeforePractice++;if(j.cv.some(t=>t>=Math.min(...first)))cvAfterPractice++}}
  return {trackedSince:Number.isFinite(earliest)?new Date(earliest).toISOString():null,started:started.size,completed:completed.size,lessonBeforePractice,cvAfterPractice,byLab}
}
