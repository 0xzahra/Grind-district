import { clipControls } from './releasedClipControls.ts'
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
function get(key:string){try{return localStorage.getItem(key)}catch{return null}}
function put(key:string,value:string){try{localStorage.setItem(key,value)}catch{/* device storage unavailable */}}

// Keep one media element across clips. Both players follow the audio clock while speaking.
export function clipPlayback(root: HTMLElement, status: HTMLElement) {
 const audio = new Audio()
 audio.onpause = () => duckMusic(false)
 let paused = matchMedia('(prefers-reduced-motion: reduce)').matches
 let sound=get('gd.lessonVoice')!=='off'&&get('gd.voices')!=='off'
 let raf=0, active=0
 let releaseVisual=()=>{}
 const observer = new MutationObserver(()=>{ if(!root.isConnected) stop() })
 function stop() {
  active++
  releaseVisual();releaseVisual=()=>{}
  observer.disconnect()
  cancelAnimationFrame(raf)
  audio.onloadedmetadata=audio.onended=audio.onerror=audio.onplaying=null
  audio.pause()
  audio.removeAttribute('src')
 }
 function play(text:string, meter:HTMLElement, paint:(time:number)=>void, next:()=>void, onNarrationPlaying?:()=>void,visual?:VisualClock) {
  const id=++active
  const current=()=>id===active
  let began=false
  audio.onplaying=()=>{
   if(!current())return
   duckMusic(true)
   if(!began){began=true;onNarrationPlaying?.()}
  }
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
   visual?.(elapsed,!paused,speed)
   transport.update(elapsed,length)
   meter.style.setProperty('--at',Math.min(100,elapsed/length*100)+'%')
  }
  function seek(time:number){
   elapsed=Math.min(time,duration())
   last=performance.now()
   if(src&&sound){
    voiceDone=isFinite(audio.duration)&&elapsed>=audio.duration
    audio.currentTime=elapsed
    if(voiceDone)audio.pause()
    else if(!paused&&audio.paused)sync()
   }
   draw()
  }
  const toggle=btn('',()=>{paused=!paused;sync()})
  const voice=btn('',()=>{sound=!sound;put('gd.lessonVoice',sound?'on':'off');if(sound){status.replaceChildren();paused=false;audio.currentTime=0;elapsed=0}sync()})
  voice.className='st-audio'
  voice.disabled=!src
  voice.setAttribute('aria-label',src?'Lesson narration':'Captions only')
  voice.title=src?'Lesson narration':'Captioned segment. Sound preference applies to recorded clips.'
  function sync(){
   toggle.textContent=paused?'Play':'Pause'
   toggle.title=toggle.textContent
   toggle.dataset.state=paused?'play':'pause'
   if(src)voice.setAttribute('aria-pressed',String(sound))
   voiceDone=!src||!sound||audio.ended||(isFinite(audio.duration)&&elapsed>=audio.duration)
   if(paused||voiceDone)audio.pause()
   else {
    audio.play().catch(()=>{if(current()&&!paused&&sound){sound=false;voiceDone=true;sync();status.textContent='Tap the sound icon for narration.'}})
   }
   last=performance.now()
   cancelAnimationFrame(raf)
   visual?.(elapsed,!paused,speed)
   if(!paused)raf=requestAnimationFrame(tick)
  }
  const pause=()=>{paused=true;sync()}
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
  if(!root.isConnected)window.setTimeout(()=>{if(current()&&root.isConnected)sync()},0);else sync()
  return {transport,toggle,voice,pause}
 }
 return {stop,play}
}
