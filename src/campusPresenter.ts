import { isEnglish } from './i18n.ts'
import { narration, readingTime } from './studioVideo.ts'
import { campusScenery } from './campusScenePlan.ts'
import { lessonTourClock } from './lessonTimeline.ts'
import './campusPresenter.css'
export type VisualClock = (time:number,running:boolean,rate:number,duration?:number)=>void

type Rig=NonNullable<ReturnType<typeof import('./campusLiveMentor.ts').campusLiveMentor>>
type TourPool={video:HTMLVideoElement;rig?:Rig;owner?:HTMLElement;host?:HTMLElement;line:string;
 loading?:Promise<void>;notify?:()=>void;failed?:boolean;timer?:number}
let shared:TourPool|undefined
function acquire():TourPool {
 if(shared){clearTimeout(shared.timer);return shared}
 const video=document.createElement('video')
 video.className='st-campus-tour-plate';video.muted=true;video.playsInline=true;video.preload='none';video.setAttribute('aria-hidden','true')
 const pool:TourPool={video,line:''}
 video.onloadeddata=()=>pool.notify?.()
 video.onseeked=()=>pool.notify?.()
 video.onerror=()=>{pool.failed=true;pool.notify?.()}
 shared=pool;return pool
}
function release(pool:TourPool,owner:HTMLElement){
 if(pool.owner!==owner)return
 pool.owner=undefined;pool.host=undefined;pool.notify=undefined
 pool.video.pause()
 // The next beat usually mounts in the same turn. Keep the rig and decoder
 // alive across that cut so neither the gait nor the video restarts.
 pool.timer=window.setTimeout(()=>{
  if(pool.owner||shared!==pool)return
  pool.rig?.dispose();pool.video.removeAttribute('src');pool.video.load();shared=undefined
 },300)
}

/** A continuous city tour, with a live game-rigged mentor and independent
 * caption/art lanes. No camera sway or per-beat walk resets. */
export function campusPresenter(lesson:string,line:string,illustration:HTMLCanvasElement,
 _junior=false,beatIndex=0,cutout=true,beats:readonly {text:string}[]=[{text:line}]) {
 if(!__STUDIO_TITLE__||!isEnglish()||new URLSearchParams(location.search).get('mentorClipPilot')==='0')return
 const tour=lessonTourClock(beats,beatIndex),pool=acquire()
 const stage=document.createElement('div')
 stage.className='st-campus-presenter st-campus-tour'+(cutout?' st-campus-cutout-scene':'')
 const host=document.createElement('div');host.className='st-campus-host'
 host.style.backgroundImage=`url('${campusScenery(lesson,0)}')`
 pool.owner=stage;pool.host=host;pool.line=line
 host.append(pool.video)
 if(pool.rig){host.append(pool.rig.canvas);pool.rig.setVoice(narration(line))}
 const caption=document.createElement('p');caption.className='st-campus-kinetic';caption.setAttribute('aria-hidden','true')
 const words=line.trim().split(/\s+/),phrases:string[]=[]
 for(let i=0;i<words.length;i+=7)phrases.push(words.slice(i,i+7).join(' '))
 let shown=-1
 function phrase(time:number,duration:number){
  const index=Math.min(phrases.length-1,Math.floor(Math.max(0,time)/Math.max(.1,duration)*phrases.length))
  if(index!==shown){shown=index;caption.textContent=phrases[index]??line}
 }
 phrase(0,readingTime(line));illustration.classList.add('st-cutout-art')
 const expand=document.createElement('button');expand.type='button';expand.className='st-campus-expand'
 expand.textContent='⛶';expand.setAttribute('aria-label','Expand lesson scene')
 expand.onclick=async()=>{
  if(document.fullscreenElement===stage){await document.exitFullscreen();return}
  if(stage.classList.contains('st-campus-expanded')){stage.classList.remove('st-campus-expanded');return}
  try{if(!stage.requestFullscreen)throw Error('unsupported');await stage.requestFullscreen()}
  catch{stage.classList.add('st-campus-expanded')}
 }
 stage.addEventListener('keydown',e=>{if(e.key==='Escape')stage.classList.remove('st-campus-expanded')})
 host.append(illustration,caption,expand);stage.append(host)
 let running=false,clock=0,speed=1,disposed=false
 const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
 const saveData=!!(navigator as Navigator & {connection?:{saveData?:boolean}}).connection?.saveData
 const motion=document.createElement('button');motion.type='button';motion.className='st-campus-motion-button'
 motion.textContent='Show animated mentor';if(reduced||saveData)host.append(motion)
 function syncMedia(){
  if(disposed||pool.owner!==stage)return
  const rig=pool.rig,video=pool.video
  if(pool.failed){stage.classList.remove('st-campus-tour-ready');return}
  if(!rig?.ready||video.readyState<2)return
  const t=tour.at(clock)
  if(Math.abs(video.currentTime-t)>(running?.25:.035))video.currentTime=t
  try{video.playbackRate=Math.max(.25,Math.min(4,speed))}catch{/* constrained browser */}
  if(running){if(video.paused)void video.play().catch(e=>{if(e?.name!=='AbortError'){pool.failed=true;stage.classList.remove('st-campus-tour-ready')}})}else video.pause()
  stage.classList.add('st-campus-tour-ready')
  rig.sync(clock,running,speed,t,1)
 }
 pool.notify=syncMedia
 function load(){
  if(pool.failed||pool.owner!==stage)return
  if(!pool.video.getAttribute('src')){
   pool.video.src='/campus/films/city-walk-track-v1.mp4';pool.video.preload='auto';pool.video.load()
  }
  if(pool.rig){syncMedia();return}
  if(!pool.loading)pool.loading=import('./campusLiveMentor.ts').then(({campusLiveMentor})=>{
   if(shared!==pool)return
   const rig=campusLiveMentor(narration(pool.line),'walking')
   if(!rig){pool.failed=true;return}
   pool.rig=rig
   pool.host?.insertBefore(rig.canvas,pool.host.firstChild?.nextSibling??null)
   rig.canvas.addEventListener('mentorready',()=>pool.notify?.(),{once:true})
   rig.canvas.addEventListener('mentorlost',()=>{pool.failed=true;pool.notify?.();rig.dispose()},{once:true})
   if(rig.ready)pool.notify?.()
  }).catch(()=>{pool.failed=true;pool.notify?.()})
 }
 motion.onclick=()=>{motion.remove();load()}
 if(!reduced&&!saveData)queueMicrotask(load)
 const observer=new MutationObserver(()=>{
  if(!stage.isConnected){disposed=true;observer.disconnect();release(pool,stage)}
 })
 queueMicrotask(()=>{if(stage.isConnected)observer.observe(document.body,{childList:true,subtree:true})})
 function sync(time:number,on:boolean,rate:number,duration=readingTime(line)){
  clock=time;running=on;speed=rate;phrase(time,duration)
  if(on&&!reduced&&!saveData)load()
  syncMedia()
 }
 return {stage,sync}
}
export {campusScenery,campusSet,campusShot,campusLocation,campusVideoSource} from './campusScenePlan.ts'
export type {CampusShot} from './campusScenePlan.ts'
