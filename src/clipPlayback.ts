import { clipControls } from './clipControls.ts'
import { narration, readingTime } from './studioVideo.ts'
import { duckMusic } from './music.ts'
import type { VisualClock } from './campusPresenter.ts'

function btn(text:string, action:()=>void) {
  const b=document.createElement('button')
  b.type='button'
  b.textContent=text
  b.onclick=action
  return b
}
type VisualLead = { milliseconds:number; finish:()=>void }

function get(key:string){try{return localStorage.getItem(key)}catch{return null}}
function put(key:string,value:string){try{localStorage.setItem(key,value)}catch{/* device storage unavailable */}}

// Keep one media element across clips. Both players follow the audio clock while speaking.
export function clipPlayback(root: HTMLElement, status: HTMLElement) {
 const audio = new Audio()
 audio.onplaying = null
 audio.onpause = () => duckMusic(false)
 let paused = __STUDIO_TITLE__ || matchMedia('(prefers-reduced-motion: reduce)').matches
 let sound=get('gd.lessonVoice')!=='off'&&get('gd.voices')!=='off'
 let raf=0, active=0
 let releaseVisual=()=>{}
 let stopLead=()=>{}
 const observer = new MutationObserver(()=>{ if(!root.isConnected) stop() })
 function stop() {
  active++
  releaseVisual();releaseVisual=()=>{}
  observer.disconnect()
  stopLead();stopLead=()=>{}
  cancelAnimationFrame(raf)
  audio.onloadedmetadata=audio.onended=audio.onerror=audio.onplaying=null
  audio.pause()
  audio.removeAttribute('src')
 }
 function play(text:string, meter:HTMLElement, paint:(time:number)=>void, next:()=>void, visualLead?:VisualLead,visual?:VisualClock) {
  const id=++active
  const current=()=>id===active
  let pendingLead=!!visualLead,leadTimer=0
  const finishLead=()=>{
   if(!pendingLead)return
   pendingLead=false;clearTimeout(leadTimer);visualLead?.finish()
  }
  stopLead=finishLead
  queueMicrotask(()=>{
   if(!current())return
   for(let parent=root.parentElement;parent;parent=parent.parentElement)observer.observe(parent,{childList:true})
  })
  const src=narration(text)
  let elapsed=0,last=performance.now(),lastDraw=-100,voiceDone=!src||!sound
  // Pause the lesson clock while narration buffers. The limit is per attempt,
  // so slow networks cannot trigger a delayed voice after a caption-only fallback.
  let failedClip=false,attempt=0,lastMove=performance.now(),lastMedia=0
  const fallback=()=>{
   if(!current()||failedClip)return
   ++attempt;failedClip=true;voiceDone=true
   audio.pause()
   duckMusic(false)
   status.textContent='Narration unavailable. Tap Listen to retry; captions continue.'
   voice.setAttribute('aria-pressed','false')
   voice.title='Retry narration'
   voice.setAttribute('aria-label','Retry narration')
   voice.textContent='Listen'
  }
  const transport=clipControls(seek,rate=>{speed=rate;audio.playbackRate=rate})
  let speed=transport.rate
  releaseVisual=()=>visual?.(elapsed,false,speed,duration())
  const duration=()=>Math.max(readingTime(text),sound&&src&&isFinite(audio.duration)?audio.duration+.35:0)
  function draw(){
   const length=duration()
   paint(elapsed)
   visual?.(elapsed,!paused&&!pendingLead,speed,duration())
   transport.update(elapsed,length)
   meter.style.setProperty('--at',Math.min(100,elapsed/length*100)+'%')
  }
  function seek(time:number){
   const wasLead=pendingLead
   finishLead()
   elapsed=Math.min(time,duration())
   last=performance.now()
   if(src&&sound&&!failedClip){
    voiceDone=isFinite(audio.duration)&&elapsed>=audio.duration
    audio.currentTime=elapsed
    if(voiceDone)audio.pause()
    else if(!wasLead&&!paused&&audio.paused)sync()
   }
   draw()
   if(wasLead)sync()
  }
  const toggle=btn('',()=>{
   if(pendingLead){finishLead();paused=false}else paused=!paused
   sync()
  })
  const voice=btn('',()=>{finishLead();sound=failedClip||!sound;failedClip=false;put('gd.lessonVoice',sound?'on':'off');if(sound){status.replaceChildren();paused=false;audio.currentTime=0;elapsed=0}sync()})
  function sync(){
   toggle.textContent=paused?'Play':'Pause'
   toggle.title=toggle.textContent
   toggle.dataset.state=paused?'play':'pause'
   voice.textContent=!src?'Captions':sound&&!failedClip?'Sound on':'Listen';voice.disabled=!src
   voice.setAttribute('aria-pressed',String(sound&&!failedClip))
   if(!src)voice.title='Captioned segment. Sound preference applies to recorded clips.'
   else {voice.title=failedClip?'Retry narration':'Lesson narration';voice.setAttribute('aria-label',failedClip?'Retry narration':voice.textContent??'Lesson narration')}
   voiceDone=!src||!sound||failedClip||audio.ended||(isFinite(audio.duration)&&elapsed>=audio.duration)
   const requested=++attempt
   lastMove=performance.now();lastMedia=audio.currentTime
   if(paused||voiceDone)audio.pause()
   else {
    if(audio.readyState<2)status.textContent='Loading narration…'
    audio.play().catch(error=>{if(current()&&requested===attempt&&!paused&&sound&&error?.name!=='AbortError')fallback()})
   }
   last=performance.now()
   cancelAnimationFrame(raf)
   visual?.(elapsed,!paused&&!pendingLead,speed,duration())
   if(!paused)raf=requestAnimationFrame(tick)
  }
  const pause=()=>{finishLead();paused=true;sync()}
  function tick(now:number){
   if(!current()||paused||!root.isConnected)return
   if(document.hidden){pause();return}
   const delta=Math.max(0,Math.min(.25,(now-last)/1000))*speed
   last=now
   if(src&&sound&&!voiceDone){
    const media=audio.currentTime
    if(Math.abs(media-lastMedia)>.005){lastMedia=media;lastMove=now;status.replaceChildren()}
    elapsed=media
    if(now-lastMove>10000)fallback()
    else if(now-lastMove>1200)status.textContent='Loading narration…'
   }else elapsed+=delta
   if(now-lastDraw>49){draw();lastDraw=now}
   if(elapsed>=duration()&&(voiceDone||elapsed>duration()+8)){next();return}
   raf=requestAnimationFrame(tick)
  }
  draw()
  if(src){
   audio.defaultPlaybackRate=speed;audio.src=src;audio.playbackRate=speed
   audio.onloadedmetadata=()=>{if(current())draw()}
   audio.onended=()=>{if(current())voiceDone=true};audio.onerror=()=>{if(current())fallback()}
   audio.onplaying=()=>{if(!current())return;if(failedClip||paused||!sound){audio.pause();return}status.replaceChildren();lastMove=performance.now();duckMusic(true)}
  }
  if(pendingLead){
   toggle.textContent=toggle.title='Play'
   toggle.dataset.state='play'
   voice.textContent=!src?'Captions':sound&&!failedClip?'Sound on':'Listen';voice.disabled=!src
   voice.setAttribute('aria-pressed',String(sound&&!failedClip))
   if(!src)voice.title='Captioned segment. Sound preference applies to recorded clips.'
   if(!paused){
    leadTimer=window.setTimeout(()=>{
     if(!current()||!root.isConnected)return
     finishLead()
     if(document.hidden)paused=true
     sync()
    },visualLead!.milliseconds)
   }
  }else if(!root.isConnected)window.setTimeout(()=>{if(current()&&root.isConnected)sync()},0);else sync()
  return {transport,toggle,voice,pause}
 }
 return {stop,play}
}
