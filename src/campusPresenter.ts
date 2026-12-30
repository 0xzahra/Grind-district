import { isEnglish } from './i18n.ts'
import { readingTime } from './studioVideo.ts'
import './campusPresenter.css'

export type VisualClock = (time:number,running:boolean,rate:number,duration?:number)=>void

const desks = new Set(['spot','risk','marketCaps','flowRead','topDown','cycleRisk','tradeFoundations','tradeCandles','tradeLabRisk','tradeAdvancedPatterns','tradeSmcStructure','tradeSmcZones','stockTokens','memes','staking','stables','liquidity','swapFees','defi','money','moneyPaths'])
const safety = new Set(['wallets','custody','explorer','solCheck','records','scams','redFlags','p2pSharks','w2Boss','challenge','quantumKeys','airdrops','chainTraits','trilemma','aiEvidence'])
const teams = new Set(['marketing','growth','discipline','consistency','psychology','procrastination','listening','conversation','speaking','temperament','ethics','community','content','web2Skill','corporateRecords','building','agents','aiReview','aiAgentReview','timePaths','builderPaths','earnWays','w5Boss','daos','carbon'])
export function campusSet(lesson:string) {
 return desks.has(lesson) ? 'trading' : safety.has(lesson) ? 'safety' : teams.has(lesson) ? 'workshop' : 'arcade'
}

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

/** Clean scenic background from existing real city captures. Variation is editorial,
 * with no on-screen mentor, no captions over an actor, and no external image fetch. */
const scenery = {
 arcade:['premium-campus-exterior.webp','beach-real.webp','park-rides.webp','campus-interior-real.webp','mcgrind-street-real.webp'],
 trading:['premium-bank-upper.webp','mcgrind-street-real.webp','beach-real.webp','premium-campus-exterior.webp','park-rides.webp'],
 safety:['campus-interior-real.webp','premium-campus-exterior.webp','beach-real.webp','premium-metro-cabin.webp','park-zoo.webp'],
 workshop:['mcgrind-street-real.webp','campus-interior-real.webp','park-rides.webp','beach-real.webp','premium-campus-exterior.webp'],
} as const
export function campusScenery(lesson:string,index:number){const set=campusSet(lesson),list=scenery[set];return '/screens/studio/'+list[Math.max(0,Math.floor(index))%list.length]}
export function campusPresenter(lesson:string,line:string,illustration:HTMLCanvasElement,junior=false,beatIndex=0,_cutout=true){
 if(!__STUDIO_TITLE__||junior||!isEnglish()||new URLSearchParams(location.search).get('mentorClipPilot')==='0')return
 const stage=document.createElement('div');stage.className='st-campus-presenter st-campus-cutout-scene st-clean-scene';stage.dataset.campusSet=campusSet(lesson);stage.dataset.campusShot=campusShot(lesson,beatIndex)
 const host=document.createElement('div');host.className='st-campus-host';host.style.backgroundImage=`url('${campusScenery(lesson,beatIndex)}')`;host.dataset.scene=campusScenery(lesson,beatIndex)
 illustration.classList.add('st-cutout-art');host.append(illustration)
 const caption=document.createElement('p');caption.className='st-campus-kinetic';caption.setAttribute('aria-hidden','true');const phrase=document.createElement('span');caption.append(phrase);stage.append(host,caption)
 const phrases:string[]=[]
 for(const sentence of line.split(/(?<=[.!?;]|[.!?;][”’"])\s+/u)){const words=sentence.trim().split(/\s+/).filter(Boolean),chunkSize=Math.ceil(words.length/Math.max(1,Math.ceil(words.length/7)));for(let i=0;i<words.length;i+=chunkSize)phrases.push(words.slice(i,i+chunkSize).join(' '))}
 const ends:number[]=[];let wordCount=0;for(const chunk of phrases){wordCount+=chunk.split(/\s+/).length;ends.push(wordCount)}let last=-1
 const showPhrase=(seconds:number,duration=readingTime(line))=>{const readWords=Math.max(0,seconds)/Math.max(.1,duration)*wordCount;const found=ends.findIndex(end=>readWords<end);const index=found<0?phrases.length-1:found;if(index===last)return;last=index;const words=phrases[index]??line
  const matches=[...words.matchAll(/[\p{L}\p{N}][\p{L}\p{N}'’-]{5,}/gu)],emphasis=matches.sort((a,b)=>b[0].length-a[0].length)[0]
  if(emphasis&&emphasis.index!==undefined){const start=emphasis.index,mark=document.createElement('strong');mark.textContent=emphasis[0];phrase.replaceChildren(words.slice(0,start),mark,words.slice(start+emphasis[0].length))}else phrase.textContent=words
  phrase.classList.remove('st-caption-pop');void phrase.offsetWidth;phrase.classList.add('st-caption-pop')}
 showPhrase(0)
 function sync(time:number,_running:boolean,_rate:number,duration?:number){showPhrase(time,duration)}
 return {stage,sync}
}
