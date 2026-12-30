import { isEnglish } from './i18n.ts'
import { narration, readingTime } from './studioVideo.ts'
import './campusPresenter.css'

export type VisualClock = (time:number,running:boolean,rate:number,duration?:number)=>void

import {campusLocation,campusVideoSource} from './campusScenePlan.ts'
export {campusSet,campusShot,campusScenery,campusLocation,campusVideoSource} from './campusScenePlan.ts'
export type {CampusShot} from './campusScenePlan.ts'

/** Silent, shot-on-location game performance alongside the existing beat-specific art.
 * The lesson player is the only narrator and owns playback, captions and grading. */
export function campusPresenter(lesson:string, line:string, illustration:HTMLCanvasElement, junior=false, beatIndex=0, cutout=true) {
 if (!__STUDIO_TITLE__ || junior || !isEnglish() || new URLSearchParams(location.search).get('mentorClipPilot')==='0') return
 const {set,shot,location:outdoor}=campusLocation(lesson,beatIndex)
 const source=campusVideoSource(lesson,beatIndex)
 const stage=document.createElement('div')
 stage.className='st-campus-presenter'+(cutout?' st-campus-cutout-scene':'')
 stage.dataset.campusSet=set
 stage.dataset.campusShot=shot
 stage.dataset.campusLocation=outdoor
 const host=document.createElement('div')
 host.className='st-campus-host'
 const actor=document.createElement('video')
 actor.playsInline=true;actor.muted=true;actor.defaultMuted=true;actor.loop=shot==='standing'
 actor.preload='none';actor.poster=source+'.webp'
 actor.setAttribute('aria-hidden','true')
 // All eleven presenter plates and posters are native 1080 × 1920. Layout must
 // be stable even for reduced-motion viewers who never fetch video metadata.
 stage.dataset.nativePortrait='true'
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
  host.append(actor,illustration,caption);stage.append(host)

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
