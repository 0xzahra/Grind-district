import { isEnglish } from './i18n.ts'
import { narration, readingTime } from './studioVideo.ts'
import './campusPresenter.css'

export type VisualClock = (time:number,running:boolean,rate:number,duration?:number)=>void

const desks = new Set(['spot','risk','marketCaps','flowRead','topDown','cycleRisk','tradeFoundations','tradeCandles','tradeLabRisk','tradeAdvancedPatterns','tradeSmcStructure','tradeSmcZones','stockTokens','memes','staking','stables','liquidity','swapFees','defi','money','moneyPaths'])
const safety = new Set(['wallets','custody','explorer','solCheck','records','scams','redFlags','p2pSharks','w2Boss','challenge','quantumKeys','airdrops','chainTraits','trilemma','aiEvidence'])
const teams = new Set(['marketing','growth','discipline','consistency','psychology','procrastination','listening','conversation','speaking','temperament','ethics','community','content','web2Skill','corporateRecords','building','agents','aiReview','aiAgentReview','timePaths','builderPaths','earnWays','w5Boss','daos','carbon'])
export function campusSet(lesson:string) {
 return desks.has(lesson) ? 'trading' : safety.has(lesson) ? 'safety' : teams.has(lesson) ? 'workshop' : 'arcade'
}

/** Silent, shot-on-location game performance alongside the existing beat-specific art.
 * The lesson player is the only narrator and owns playback, captions and grading. */
export function campusPresenter(lesson:string, line:string, illustration:HTMLCanvasElement, junior=false, beatIndex=0) {
 if (!__STUDIO_TITLE__ || junior || !isEnglish() || new URLSearchParams(location.search).get('mentorClipPilot')==='0') return
 const set=campusSet(lesson)
 const stage=document.createElement('div')
 stage.className='st-campus-presenter'
 stage.dataset.campusSet=set
 const source='/campus/presenter/'+set
 const host=document.createElement('div')
 host.className='st-campus-host'
 const actor=document.createElement('video')
 actor.playsInline=true;actor.muted=true;actor.defaultMuted=true;actor.loop=true
 actor.preload='none';actor.poster=source+'.webp'
 actor.setAttribute('aria-hidden','true')
 const name=document.createElement('span')
 name.className='st-campus-host-name'
 const voiced=!!narration(line)
 name.textContent=voiced?'Zahra Usman · Campus mentor':'Illustrated lesson · captions only'
 // Keep the words on their own dedicated strip, never on the mentor or the
 // instructional diagram. The full transcript remains below the stage.
 const caption=document.createElement('p')
 caption.className='st-campus-kinetic'
 caption.setAttribute('aria-hidden','true')
 const phrases:string[]=[]
 for(const sentence of line.split(/(?<=[.!?;]|[.!?;][”’"])\s+/u)){
  const words=sentence.trim().split(/\s+/).filter(Boolean)
  const chunkSize=Math.ceil(words.length/Math.max(1,Math.ceil(words.length/7)))
  for(let i=0;i<words.length;i+=chunkSize)phrases.push(words.slice(i,i+chunkSize).join(' '))
 }
 const ends:number[]=[]
 let wordCount=0
 for(const chunk of phrases){wordCount+=chunk.split(/\s+/).length;ends.push(wordCount)}
 const phrase=document.createElement('span')
 caption.append(phrase)
 let lastPhrase=-1
 const showPhrase=(seconds:number,duration=readingTime(line))=>{
  const readWords=Math.max(0,seconds)/Math.max(.1,duration)*wordCount
  const found=ends.findIndex(end=>readWords<end)
  const index=found<0?phrases.length-1:found
  if(index===lastPhrase)return
  lastPhrase=index;phrase.textContent=phrases[index]??line
  phrase.classList.remove('st-caption-pop')
  void phrase.offsetWidth
  phrase.classList.add('st-caption-pop')
 }
 showPhrase(0)
 host.append(actor,name);stage.append(host,caption,illustration)
 const connection=(navigator as Navigator & {connection?:{saveData?:boolean;effectiveType?:string}}).connection
 const motion=!matchMedia('(prefers-reduced-motion: reduce)').matches&&!connection?.saveData&&!/2g$/.test(connection?.effectiveType??'')
 let enabled=false,failed=false
 actor.addEventListener('error',()=>{failed=true;actor.removeAttribute('src');actor.load()},{once:true})
 function sync(time:number,running:boolean,rate:number,duration?:number) {
  showPhrase(time,duration)
  if(failed||!voiced||!motion)return
  if(!running){enabled=false;if(!actor.paused)actor.pause();return}
  if(!actor.hasAttribute('src'))actor.src=source+'.mp4'
  // Alternate the editorial start within the actual scene rather than replaying the same opening pose on every card.
  const sceneDuration=actor.duration
  if(Number.isFinite(sceneDuration)&&sceneDuration>0){
   const offset=(beatIndex*.73)%sceneDuration,target=(time+offset)%sceneDuration
   const distance=Math.abs(actor.currentTime-target)
   if(Math.min(distance,sceneDuration-distance)>.55)actor.currentTime=target
  }
  if(actor.playbackRate!==rate)actor.playbackRate=rate
  if(!enabled){enabled=true;void actor.play().catch(()=>{ /* Keep the poster if the device blocks motion. */ })}
 }
 return {stage,sync}
}
