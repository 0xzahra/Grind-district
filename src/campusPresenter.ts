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

/** Silent, shot-on-location game performance alongside the existing beat-specific art.
 * The lesson player is the only narrator and owns playback, captions and grading. */
export function campusPresenter(lesson:string, line:string, illustration:HTMLCanvasElement, junior=false, beatIndex=0, cutout=true) {
 if (!__STUDIO_TITLE__ || junior || !isEnglish() || new URLSearchParams(location.search).get('mentorClipPilot')==='0') return
 const set=campusSet(lesson),originalShot=campusShot(lesson,beatIndex)
 const outdoor = beatIndex%5===1?'campus-plaza':beatIndex%5===2?'park-walk':beatIndex%5===3?'waterfront-walk':undefined
 const shot=outdoor?'walking':originalShot
 const stage=document.createElement('div')
 stage.className='st-campus-presenter'+(cutout?' st-campus-cutout-scene':'')
 stage.dataset.campusSet=set
 stage.dataset.campusShot=shot
 const source='/campus/presenter/'+(outdoor??(shot==='seated'?'mentor-seated':shot==='walking'?'mentor-walk':set))
 stage.dataset.campusLocation=outdoor??set
 const host=document.createElement('div')
 host.className='st-campus-host'
 const actor=document.createElement('video')
 actor.playsInline=true;actor.muted=true;actor.defaultMuted=true;actor.loop=shot==='standing'
 actor.preload='none';actor.poster=source+'.webp'
 actor.setAttribute('aria-hidden','true')
 const voiced=!!narration(line)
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
  lastPhrase=index
  const words=phrases[index]??line
  // Accent one meaningful word in the exact spoken phrase. No word is inserted,
  // removed or retimed and normal text remains available in the transcript.
  const matches=[...words.matchAll(/[\p{L}\p{N}][\p{L}\p{N}'’-]{5,}/gu)]
  const emphasis=matches.sort((a,b)=>b[0].length-a[0].length)[0]
  if(emphasis&&emphasis.index!==undefined){
   const start=emphasis.index,mark=document.createElement('strong');mark.textContent=emphasis[0]
   phrase.replaceChildren(words.slice(0,start),mark,words.slice(start+emphasis[0].length))
  }else phrase.textContent=words
  phrase.classList.remove('st-caption-pop')
  void phrase.offsetWidth
  phrase.classList.add('st-caption-pop')
 }
 showPhrase(0)
 if(cutout){
  host.style.backgroundImage=`url('${source}.webp')`
  illustration.classList.add('st-cutout-art')
  host.append(actor,illustration);stage.append(host,caption)

 }else {host.append(actor);stage.append(host,caption,illustration)}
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
   const offset=shot==='standing'?(beatIndex*.73)%sceneDuration:0
   // A walking shot has a real start and finish; looping it would teleport the mentor.
   // Hold the final frame through the rest of the narrated explanation.
   const target=shot==='standing'?(time+offset)%sceneDuration:Math.min(time,Math.max(0,sceneDuration-.045))
   const distance=Math.abs(actor.currentTime-target)
   if((shot==='standing'?Math.min(distance,sceneDuration-distance):distance)>.55)actor.currentTime=target
   if(shot!=='standing'&&time>=sceneDuration-.045){if(!actor.paused)actor.pause();enabled=false;return}
  }
  if(actor.playbackRate!==rate)actor.playbackRate=rate
  if(!enabled){enabled=true;void actor.play().catch(()=>{ /* Keep the poster if the device blocks motion. */ })}
 }
 return {stage,sync}
}
