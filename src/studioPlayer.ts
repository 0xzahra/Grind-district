import { lessonActions } from './lessonActions.ts'
import { nextLesson, nextLessonLink } from './lessonSequence.ts'
import { clipControls } from './clipControls.ts'
import { practiceLinks } from './lessonLinks.ts'
import './studio.css'
import { teenLessons, readingFor, type Film } from './studio.ts'
import { illustrate } from './studioCanvas.ts'
import { narration, readingTime } from './studioVideo.ts'
import { downloadLesson } from './lessonDownload.ts'

type Options={
 junior?:boolean; back:()=>void; leave:()=>void; onward?:()=>void; certificate?:()=>void
 finish?:(picks:number[],missed:Set<number>)=>void
 group?:(back:()=>void)=>void; ask?:HTMLElement
 track?:(idx:number,question:boolean)=>void
}
export function node<K extends keyof HTMLElementTagNameMap>(tag:K,cls='',s=''){
 const el=document.createElement(tag);el.className=cls;el.textContent=s;return el
}
function btn(s:string,fn:()=>void,cls=''){
 const el=node('button',cls,s);el.type='button';el.onclick=fn;return el
}
function get(key:string){try{return localStorage.getItem(key)}catch{return null}}
function put(key:string,value:string){try{localStorage.setItem(key,value)}catch{/* device storage unavailable */}}
const shareUrl=(film:Film,i:number)=>location.origin+'/watch.html?lesson='+encodeURIComponent(film.id)+'&clip='+(i+1)
export function studio(f:Film,o:Options){
 const root=node('section','studio');root.setAttribute('aria-label',f.title);root.tabIndex=-1
 const picks:number[]=f.checks.map(()=>-1),missed=new Set<number>(),skipped=new Set<number>()
 let i=0,replay=-1,paused=matchMedia('(prefers-reduced-motion: reduce)').matches,epoch=0,raf=0,timer=0
 const audio=new Audio()
 let sound=get('gd.lessonVoice')!=='off'&&get('gd.voices')!=='off'
 let next=()=>{},back=()=>{}
 function stop(){
  ++epoch;cancelAnimationFrame(raf);clearTimeout(timer)
  audio.onloadedmetadata=audio.onended=audio.onerror=null;audio.pause();audio.removeAttribute('src')
 }
 function reset(){
  if(root.contains(document.activeElement))root.focus({preventScroll:true})
  stop();root.replaceChildren()
  for(let p:HTMLElement|null=root;p;p=p.parentElement){if(p.scrollTop)p.scrollTop=0;if(p.id==='sheet')break}
 }
 const observe=new MutationObserver(()=>{if(!root.isConnected){stop();observe.disconnect()}})
 function watchRemoval(){
  observe.disconnect()
  for(let parent=root.parentElement;parent;parent=parent.parentElement)observe.observe(parent,{childList:true})
 }
 const exit=(fn:()=>void)=>{stop();fn()}
 const top=()=>{
  const nav=node('div','st-nav')
  if(o.finish)nav.append(btn('‹ Path',()=>exit(o.back)))
  nav.append(node('span','st-title',f.title),btn(o.finish?'Exit':'City',()=>exit(o.leave)))
  nav.lastElementChild!.setAttribute('aria-label',o.finish?'Exit lesson':'Visit the city')
  root.append(nav)
  const meter=node('div','st-meter')
  f.beats.forEach((_,j)=>meter.append(node('i',i>j?'done':i===j?'current':'')))
  root.append(meter)
  return meter.querySelector<HTMLElement>('.current')!
 }
 const status=node('div','st-status');status.setAttribute('role','status')
 function social(parent:HTMLElement=root){
  if(o.junior)return
  const row=node('div','st-social')
  row.append(btn('Share',async()=>{
   pause()
   const url=shareUrl(f,i)
   if(navigator.share)try{await navigator.share({title:f.title,url});return}catch(e){if((e as Error).name==='AbortError')return}
   try{await navigator.clipboard.writeText(url);status.textContent='Clip link copied'}catch{const a=node('input');a.readOnly=true;a.value=url;status.replaceChildren(a);a.select()}
  }),btn('Download',()=>{pause();downloadLesson({...f,draw:(g,t,k)=>illustrate(g,f.beats[k]!,t,k)})}))
  parent.append(row,status)
 }
 let pause=()=>{}
 function end(){
  reset();top();pause=()=>{};back=()=>paint(i);next=()=>{}
  const missing=picks.findIndex(p=>p===-1)
  const panel=node('div','st-panel')
  panel.append(node('small','',f.id==='challenge'?'Campus Challenge':'Your takeaway'),node('h3','',f.title),node('p','',f.beats.find(b=>b.level.endsWith('Advanced'))?.text??f.beats.at(-1)!.text))
  panel.append(node('strong','',picks.filter(n=>n>=0).length+' / '+picks.length+' decisions solved'))
  if(!o.finish){
   const link=nextLessonLink(f.id)
   panel.append(node('small','','Up next · '+nextLesson(f.id).title),link)
   next=()=>link.click()
  }
  if(missing>=0)panel.append(btn('Try skipped decisions',()=>{skipped.clear();retryOnly=true;check(missing)},o.finish?'st-go':''))
  if(o.junior&&missing<0)panel.append(node('strong','','★ Stop complete'))
  if(o.onward)panel.append(btn(o.junior?'Next stop ↑':'Next lesson ↑',o.onward,'st-go'))
  if(o.certificate)panel.append(btn('View certificate',()=>exit(o.certificate!),'st-go'))
  if(o.finish)panel.append(btn('Your path',o.back))
  panel.append(btn('Replay lesson',()=>{picks.fill(-1);skipped.clear();retryOnly=false;paint(0)}))
  root.append(panel);social()
  if(o.finish&&!o.junior)root.append(practiceLinks(f.id,()=>exit(o.leave)))
  if(o.finish&&(missing<0||f.beats[f.anchors[missing]!]!.level==='INTERLUDE'))o.finish(picks,missed)
 }
 function advance(){
  const q=f.anchors.findIndex((a,j)=>a===i&&picks[j]===-1&&!skipped.has(j))
  if(q>=0){check(q);return}
  if(i+1<f.beats.length)paint(i+1);else end()
 }
 let retryOnly=false
 function check(q:number){

  i=f.anchors[q]!;reset();top();o.track?.(i,true)
  const quiz=f.checks[q]!,panel=node('div','st-panel')
  const mini=node('canvas','st-mini');mini.width=720;mini.height=540
  illustrate(mini.getContext('2d')!,f.beats[i]!,4,i)
  panel.append(mini,node('small','',f.id==='challenge'?'Campus Challenge':'Your move'),node('h3','',quiz.prompt.replace(/^\d+\. |^(?:Slide it|Slide the timeline|Match it|Sort it|Connect it|Stack it|Roleplay|Flag it): /,'')))
  const reward=node('div','st-reward');reward.setAttribute('role','status')
  quiz.choices.forEach((s,k)=>{
   const choice=btn(s,()=>{
    if(k!==quiz.answer){missed.add(q);replay=q;paint(i);return}
    picks[q]=k;skipped.delete(q);choice.classList.add('st-go')
    panel.querySelectorAll('button').forEach(b=>b.disabled=true)
    reward.textContent='✓ Nice · '+picks.filter(n=>n!==-1).length+' / '+picks.length+' solved'
    const stamp=epoch
    timer=window.setTimeout(()=>{
     if(epoch!==stamp||!root.isConnected)return
     if(retryOnly){const m=picks.indexOf(-1);if(m>=0)check(m);else end()}else advance()
    },850)
   },'st-choice')
   panel.append(choice)
  })
  panel.append(reward,btn('Skip practice',()=>{skipped.add(q);if(retryOnly)end();else advance()},'st-skip'))
  root.append(panel);pause=()=>{};next=()=>{};back=()=>{replay=q;paint(i)}
  const more=node('div','st-foot')
  more.append(btn('Replay clue',back))
  if(!retryOnly)more.append(btn('Watch only',()=>{picks.forEach((p,j)=>{if(p<0)skipped.add(j)});advance()}))
  root.append(more)
 }
 function paint(at:number){
  queueMicrotask(watchRemoval)
  reset();status.replaceChildren()
  i=at;const beat=f.beats[i]!,my=epoch
  o.track?.(i,false)
  const meter=top()
  const scene=node('canvas','st-art');scene.width=720;scene.height=540;scene.setAttribute('aria-label',beat.labels.replaceAll('|',', '))
  const g=scene.getContext('2d',{alpha:false})!
  const panel=node('article','st-story'),copy=node('div','st-copy')
  copy.append(node('small','',(replay>=0?'Replay · your clue':(o.junior?'':teenLessons.includes(f.id)?'13+ · ':'18+ city · ')+beat.level)+'   /   '+(i+1)+' of '+f.beats.length))
  if(beat.heading!==f.title)copy.append(node('h3','',beat.heading))
  copy.append(node('p','',beat.text))
  if(replay>=0&&f.checks[replay]!.hint!==beat.text)copy.append(node('p','st-hint',f.checks[replay]!.hint))
  if(beat.ha&&beat.yo){
   const tip=node('div','st-translation')
   for(const [label,text,code] of [['Hausa',beat.ha,'ha'],['Yorùbá',beat.yo,'yo']] as const)tip.append(btn(label,()=>{const line=node('p','st-hint',text);line.lang=code;tip.querySelector('p')?.remove();tip.append(line)}))
   copy.append(tip)
  }
  panel.append(scene,copy);root.append(panel)
  const src=narration(beat.text)
  let elapsed=0,last=performance.now(),lastDraw=-100,voiceDone=!src||!sound
  const transport=clipControls(seek,rate=>{speed=rate;audio.playbackRate=rate})
  let speed=transport.rate
  const duration=()=>Math.max(readingTime(beat.text),sound&&src&&isFinite(audio.duration)?audio.duration+.35:0)
  function draw(){
   const length=duration()
   illustrate(g,beat,elapsed,i)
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
  const controls=node('div','st-controls')
  back=()=>{replay=-1;if(i>0)paint(i-1);else if(o.finish)exit(o.back);else paint(0)}
  next=()=>{if(replay>=0){const q=replay;replay=-1;check(q)}else advance()}
  const toggle=btn('',()=>{paused=!paused;sync()})
  const voice=btn('',()=>{sound=!sound;put('gd.lessonVoice',sound?'on':'off');if(sound){status.replaceChildren();paused=false;audio.currentTime=0;elapsed=0}sync()})
  function sync(){
   toggle.textContent=paused?'Play':'Pause'
   voice.textContent=!src?'Captions':sound?'Sound on':'Listen';voice.disabled=!src
   voice.setAttribute('aria-pressed',String(sound))
   if(!src)voice.title='Captioned segment. Sound preference applies to recorded clips.'
   voiceDone=!src||!sound||audio.ended||(isFinite(audio.duration)&&elapsed>=audio.duration)
   if(paused||voiceDone)audio.pause()
   else {
    audio.play().catch(()=>{if(epoch===my&&!paused&&sound){sound=false;voiceDone=true;sync();status.textContent='Tap Listen for narration.'}})
   }
   last=performance.now()
   cancelAnimationFrame(raf)
   if(!paused)raf=requestAnimationFrame(tick)
  }
  pause=()=>{paused=true;sync()}
  const skip=btn(replay>=0?'Retry':i===f.beats.length-1?'Finish ↑':'Next ↑',next,'st-go')
  controls.append(btn('‹',back),toggle,voice,skip)
  controls.firstElementChild!.setAttribute('aria-label','Previous clip')
  if(!o.finish&&i===0)(controls.firstElementChild as HTMLButtonElement).disabled=true
  root.append(transport.row,controls)
  const tools=o.junior?root:lessonActions(root,pause)
  social(tools)
  const foot=node('div','st-foot')
  if(o.finish && !o.junior){
   const links=practiceLinks(f.id,()=>exit(o.leave))
   links.ontoggle=()=>{if(links.open)pause()}
   foot.append(links)
  }
  if(o.group)foot.append(btn('Group',()=>exit(()=>o.group!(()=>paint(i)))))
  if(o.onward&&!o.junior)foot.append(btn('Next lesson',()=>exit(o.onward!)))
  if(!o.finish&&i===f.beats.length-1)root.append(nextLessonLink(f.id))
  if(o.certificate)foot.append(btn('Certificate',()=>exit(o.certificate!)))
  const details=node('details','st-more');details.append(node('summary','','Notes'),node('p','',f.sources),...(beat.level==='LIFE SKILLS'?[]:[node('p','','Practice only. No financial advice.')]))
  details.ontoggle=()=>{if(details.open)pause()}
  for(const [name,url] of readingFor(f.id)){
   const link=node('a','',name);link.href=url;link.rel='noopener noreferrer';link.target='_blank';details.append(link)
  }
  if(o.ask)details.append(o.ask)
  if(!o.junior)foot.append(details)
  if(foot.childElementCount)tools.append(foot)
  scene.onclick=()=>toggle.click()
  function tick(now:number){
   if(epoch!==my||paused||!root.isConnected)return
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
   audio.onloadedmetadata=()=>{if(epoch===my)draw()}
   audio.onended=()=>{voiceDone=true};audio.onerror=()=>{voiceDone=true;status.textContent='Recording unavailable · captions only'}
  }
  if(!root.isConnected)window.setTimeout(()=>{if(epoch===my&&root.isConnected)sync()},0);else sync()
 }
 let x=0,y=0,start=0
 root.addEventListener('touchstart',e=>{x=e.touches[0]!.clientX;y=e.touches[0]!.clientY;start=root.scrollTop},{passive:true})
 root.addEventListener('touchend',e=>{
  const t=e.changedTouches[0]!,dy=t.clientY-y
  if((e.target as Element).closest('.st-timeline')||root.querySelector('details[open]'))return
  if(Math.abs(dy)<55||Math.abs(dy)<Math.abs(t.clientX-x)||Math.abs(start-root.scrollTop)>6)return
  if(dy<0)next();else back()
 },{passive:true})
 let wheel=0
 root.addEventListener('wheel',e=>{
  if(Math.abs(e.deltaY)<20||performance.now()-wheel<520||root.scrollHeight>root.clientHeight+4)return
  wheel=performance.now();e.deltaY>0?next():back()
 },{passive:true})
 root.onkeydown=e=>{
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();e.stopPropagation();e.key==='ArrowDown'?next():back()}
 }
 const params=new URLSearchParams(location.search),pos=Number(params.get('clip'))-1
 paint(params.get('lesson')===f.id&&Number.isInteger(pos)&&pos>=0&&pos<f.beats.length?pos:0)
 return root
}
