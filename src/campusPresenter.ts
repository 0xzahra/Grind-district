import { isEnglish } from './i18n.ts'
import { narration } from './studioVideo.ts'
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
 // Native portrait composition keeps the animated performer separate from teaching art.
 stage.dataset.nativePortrait='true'
 host.style.backgroundImage=`url('${campusScenery(lesson,beatIndex)}')`
 if(cutout){
  illustration.classList.add('st-cutout-art')
  // Separate the diagram from the performer: overlaying it on the scene
  // obscured the face and produced a tiny second panel on mobile.
  const visual=document.createElement('div')
  visual.className='st-campus-visual'
  visual.append(illustration)
  stage.append(host,visual)
 }else {stage.append(host,illustration)}
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const motionButton=document.createElement('button')
 motionButton.type='button';motionButton.className='st-campus-motion-button'
 motionButton.textContent='Enable character motion'
 const hideButton=()=>{motionButton.hidden=true;motionButton.style.setProperty('display','none','important')}
 const showButton=()=>{motionButton.hidden=false;motionButton.style.removeProperty('display')}
 hideButton();host.append(motionButton)
 const status=document.createElement('p')
 status.className='st-campus-motion-status';status.setAttribute('role','status');status.hidden=true
 status.style.setProperty('display','none','important')
 host.append(status)
 let consent=false,requested=false,disposed=false,clock=0,running=false
 let live:ReturnType<typeof import('./campusLiveMentor.ts').campusLiveMentor>|null=null
 let timeout=0
 const allowed=()=>true
 function unavailable(){
  host.classList.remove('st-campus-loading')
  status.textContent='Animated mentor unavailable on this device. The lesson and diagrams remain available.'
  status.hidden=false;status.style.removeProperty('display')
  hideButton()
 }
 function requestLive(){
  if(requested||disposed)return
  if(!allowed()){showButton();return}
  requested=true
  host.classList.add('st-campus-loading')
  void import('./campusLiveMentor.ts').then(({campusLiveMentor})=>{
   if(disposed||!stage.isConnected)return
   // The approved capless portrait is animated independently of the diagram.
   const candidate=campusLiveMentor(narration(line),shot==='seated'?'standing':shot)
   if(!candidate){unavailable();return}
   live=candidate;candidate.canvas.style.display='none';host.append(candidate.canvas)
   const show=()=>{
    if(disposed||!stage.isConnected)return
    clearTimeout(timeout)
    stage.classList.add('st-campus-rigged');host.classList.remove('st-campus-loading')
    candidate.canvas.style.display='block';hideButton();status.hidden=true;status.style.setProperty('display','none','important')
    candidate.sync(clock,running&&(!reduced||consent))
    if(reduced&&!consent)showButton()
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
 function sync(time:number,on:boolean,_rate:number,_duration?:number) {
  // The lesson copy already provides the transcript; do not duplicate it over the scene.
  clock=time;running=on
  if(on)requestLive()
  if(live?.ready)live.sync(time,on&&(!reduced||consent))
 }
 return {stage,sync}
}
