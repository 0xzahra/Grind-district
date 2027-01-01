import { isEnglish } from './i18n.ts'
import { narration, readingTime } from './studioVideo.ts'
import './campusPresenter.css'

export type VisualClock = (time:number,running:boolean,rate:number,duration?:number)=>void

import {campusLocation,campusScenery} from './campusScenePlan.ts'
export {campusSet,campusShot,campusScenery,campusLocation,campusVideoSource} from './campusScenePlan.ts'
export type {CampusShot} from './campusScenePlan.ts'

/** Silent, shot-on-location game performance alongside the existing beat-specific art.
 * The lesson player is the only narrator and owns playback, captions and grading. */
export function campusPresenter(lesson:string, line:string, illustration:HTMLCanvasElement, junior=false, beatIndex=0, cutout=true) {
 if (!__STUDIO_TITLE__ || junior || !isEnglish() || new URLSearchParams(location.search).get('mentorClipPilot')==='0') return
 const {set,shot,location:outdoor}=campusLocation(lesson,beatIndex)
 const stage=document.createElement('div')
 stage.className='st-campus-presenter'+(cutout?' st-campus-cutout-scene':'')
 stage.dataset.campusSet=set
 stage.dataset.campusShot=shot
 stage.dataset.campusLocation=outdoor
 const host=document.createElement('div')
 host.className='st-campus-host'
 // The speaking character is always the live skinned figure, not an image.
 stage.dataset.nativePortrait='true'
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
 host.style.backgroundImage=`url('${campusScenery(lesson,beatIndex)}')`
 if(cutout){
  illustration.classList.add('st-cutout-art')
  host.append(illustration,caption);stage.append(host)
 }else {stage.append(host,caption,illustration)}
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const connection=(navigator as Navigator & {connection?:{saveData?:boolean}}).connection
 const saveData=!!connection?.saveData
 const motionButton=document.createElement('button')
 motionButton.type='button';motionButton.className='st-campus-motion-button'
 motionButton.textContent='Show animated mentor'
 const hideButton=()=>{motionButton.hidden=true;motionButton.style.setProperty('display','none','important')}
 const showButton=()=>{motionButton.hidden=false;motionButton.style.removeProperty('display')}
 hideButton();host.append(motionButton)
 // Expand the actual scene, not a cropped thumbnail. Native fullscreen is
 // preferred; a fixed overlay provides the same control on older browsers.
 const expand=document.createElement('button')
 expand.type='button';expand.className='st-campus-expand';expand.textContent='⛶'
 expand.setAttribute('aria-label','Expand lesson scene');expand.title='Expand lesson scene'
 host.append(expand)
 const syncExpand=()=>{const on=document.fullscreenElement===stage||stage.classList.contains('st-campus-expanded')
  expand.textContent=on?'×':'⛶';expand.setAttribute('aria-label',on?'Exit expanded scene':'Expand lesson scene')}
 expand.onclick=async()=>{
  if(document.fullscreenElement===stage){await document.exitFullscreen();return}
  if(stage.classList.contains('st-campus-expanded')){stage.classList.remove('st-campus-expanded');syncExpand();return}
  try{if(!stage.requestFullscreen)throw Error('unsupported');await stage.requestFullscreen()}
  catch{stage.classList.add('st-campus-expanded');syncExpand()}
 }
 stage.addEventListener('fullscreenchange',syncExpand)
 stage.addEventListener('keydown',e=>{if(e.key==='Escape'&&stage.classList.contains('st-campus-expanded')){stage.classList.remove('st-campus-expanded');syncExpand()}})

 const status=document.createElement('p')
 status.className='st-campus-motion-status';status.setAttribute('role','status');status.hidden=true
 status.style.setProperty('display','none','important')
 host.append(status)
 let consent=false,requested=false,disposed=false,clock=0,running=false
 let live:ReturnType<typeof import('./campusLiveMentor.ts').campusLiveMentor>|null=null
 let timeout=0
 const allowed=()=>consent||(!reduced&&!saveData)
 function unavailable(){
  status.textContent='Animated mentor unavailable on this device. The lesson and diagrams remain available.'
  status.hidden=false;status.style.removeProperty('display')
  hideButton()
 }
 function requestLive(){
  if(requested||disposed)return
  if(!allowed()){showButton();return}
  requested=true
  void import('./campusLiveMentor.ts').then(({campusLiveMentor})=>{
   if(disposed||!stage.isConnected)return
   // The native seated footage contains a cap. Use the same cap-free
   // standing rig for those scenes until a seated animation is available.
   const candidate=campusLiveMentor(narration(line),shot==='seated'?'standing':shot)
   if(!candidate){unavailable();return}
   live=candidate;candidate.canvas.style.display='none';host.append(candidate.canvas)
   const show=()=>{
    if(disposed||!stage.isConnected)return
    clearTimeout(timeout)
    stage.classList.add('st-campus-rigged')
    candidate.canvas.style.display='block';hideButton();status.hidden=true;status.style.setProperty('display','none','important')
    candidate.sync(clock,running)
   }
   timeout=window.setTimeout(()=>{
    if(!candidate.ready){candidate.dispose();live=null;unavailable()}
   },15000)
   candidate.canvas.addEventListener('mentorready',show,{once:true})
   candidate.canvas.addEventListener('mentorlost',()=>{
    clearTimeout(timeout);candidate.dispose();candidate.canvas.remove()
    stage.classList.remove('st-campus-rigged');live=null;unavailable()
   },{once:true})
   if(candidate.ready)show()
   const observer=new MutationObserver(()=>{
    if(!stage.isConnected){disposed=true;observer.disconnect();clearTimeout(timeout);candidate.dispose()}
   })
   observer.observe(document.body,{childList:true,subtree:true})
  }).catch(()=>{if(!disposed)unavailable()})
 }
 motionButton.onclick=()=>{consent=true;hideButton();requestLive()}
 // Show the original rig even before Play; never leave a tiny empty card as the cover.
 queueMicrotask(requestLive)
 function sync(time:number,on:boolean,_rate:number,duration?:number) {
  showPhrase(time,duration)
  clock=time;running=on
  if(on)requestLive()
  if(live?.ready)live.sync(time,on)
 }
 return {stage,sync}
}
