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
 audio.onplaying = () => duckMusic(true)
 audio.onpause = () => duckMusic(false)
 let paused = matchMedia('(prefers-reduced-motion: reduce)').matches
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
  audio.onloadedmetadata=audio.onended=audio.onerror=null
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
  const transport=clipControls(seek,rate=>{speed=rate;audio.playbackRate=rate})
  let speed=transport.rate
  releaseVisual=()=>visual?.(elapsed,false,speed)
  const duration=()=>Math.max(readingTime(text),sound&&src&&isFinite(audio.duration)?audio.duration+.35:0)
  function draw(){
   const length=duration()
   paint(elapsed)
   visual?.(elapsed,!paused&&!pendingLead,speed)
   transport.update(elapsed,length)
   meter.style.setProperty('--at',Math.min(100,elapsed/length*100)+'%')
  }
  function seek(time:number){
   const wasLead=pendingLead
   finishLead()
   elapsed=Math.min(time,duration())
   last=performance.now()
   if(src&&sound){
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
  const voice=btn('',()=>{finishLead();sound=!sound;put('gd.lessonVoice',sound?'on':'off');if(sound){status.replaceChildren();paused=false;audio.currentTime=0;elapsed=0}sync()})
  function sync(){
   toggle.textContent=paused?'Play':'Pause'
   toggle.title=toggle.textContent
   toggle.dataset.state=paused?'play':'pause'
   voice.textContent=!src?'Captions':sound?'Sound on':'Listen';voice.disabled=!src
   voice.setAttribute('aria-pressed',String(sound))
   if(!src)voice.title='Captioned segment. Sound preference applies to recorded clips.'
   voiceDone=!src||!sound||audio.ended||(isFinite(audio.duration)&&elapsed>=audio.duration)
   if(paused||voiceDone)audio.pause()
   else {
    audio.play().catch(()=>{if(current()&&!paused&&sound){sound=false;voiceDone=true;sync();status.textContent='Tap Listen for narration.'}})
   }
   last=performance.now()
   cancelAnimationFrame(raf)
   visual?.(elapsed,!paused&&!pendingLead,speed)
   if(!paused)raf=requestAnimationFrame(tick)
  }
  const pause=()=>{finishLead();paused=true;sync()}
  function tick(now:number){
   if(!current()||paused||!root.isConnected)return
   if(document.hidden){pause();return}
   const delta=Math.max(0,Math.min(.25,(now-last)/1000))*speed
   last=now
   elapsed=src&&sound&&!voiceDone&&audio.readyState>=2?audio.currentTime:elapsed+delta
   if(now-lastDraw>49){draw();lastDraw=now}
   if(elapsed>=duration()&&(voiceDone||elapsed>duration()+8)){next();return}
   raf=requestAnimationFrame(tick)
  }
  draw()
  if(src){
   audio.defaultPlaybackRate=speed;audio.src=src;audio.playbackRate=speed
   audio.onloadedmetadata=()=>{if(current())draw()}
   audio.onended=()=>{voiceDone=true};audio.onerror=()=>{voiceDone=true;status.textContent='Recording unavailable · captions only'}
  }
  if(pendingLead){
   toggle.textContent=toggle.title='Play'
   toggle.dataset.state='play'
   voice.textContent=!src?'Captions':sound?'Sound on':'Listen';voice.disabled=!src
   voice.setAttribute('aria-pressed',String(sound))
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
