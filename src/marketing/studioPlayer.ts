import '../internetQuiz.css'
import { quizFeedback } from '../quizFeedback.ts'
import { quizPrompt } from '../mentorLines.ts'
import { campusPresenter } from '../campusPresenter.ts'
import { studyFrame } from '../studyFrame.ts'
import { lessonActions } from '../lessonActions.ts'
import { nextLesson, nextLessonLink } from '../lessonSequence.ts'
import { clipPlayback } from '../clipPlayback.ts'
import { practiceLinks } from '../lessonLinks.ts'
import './studio.css'
import { film, topics } from './course.ts'
import { illustrate } from './studioCanvas.ts'
import { downloadLesson } from '../lessonDownload.ts'

type Options={
 junior?:boolean; back:()=>void; leave:()=>void; start?:number; certificate?:()=>void
 finish?:(picks:number[],missed:Set<number>)=>void
}
export function node<K extends keyof HTMLElementTagNameMap>(tag:K,cls='',s=''){
 const el=document.createElement(tag);el.className=cls;el.textContent=s;return el
}
function btn(s:string,fn:()=>void,cls=''){
 const el=node('button',cls,s);el.type='button';el.onclick=fn;return el
}
const shareUrl=(i:number)=>location.origin+'/marketing.html?clip='+(i+1)
export function studio(o:Options){
 const f=film
 const root=node('section','studio');root.setAttribute('aria-label',f.title);root.tabIndex=-1
 const picks:number[]=f.checks.map(()=>-1),missed=new Set<number>(),skipped=new Set<number>()
 let i=0,replay=-1,epoch=0,timer=0
 let next=()=>{},back=()=>{}
 let stopQuiz:(()=>void)|undefined
 function stop(){
  stopQuiz?.();stopQuiz=undefined
  ++epoch;clearTimeout(timer);playback.stop()
 }
 function reset(){
  if(root.contains(document.activeElement))root.focus({preventScroll:true})
  stop();root.replaceChildren()
  for(let p:HTMLElement|null=root;p;p=p.parentElement){if(p.scrollTop)p.scrollTop=0;if(p.id==='sheet')break}
 }
 const exit=(fn:()=>void)=>{stop();fn()}
 const top=(stage:'watch'|'check'|'end'='watch')=>studyFrame(root,{
  id:f.id,title:f.title,clip:i,length:f.beats.length,junior:o.junior,
  stage:stage==='watch'&&replay>=0?'retry':stage,
  complete:j=>picks[j]! >= 0,
  path:o.finish?()=>exit(o.back):undefined,leave:()=>exit(o.leave),pause:()=>pause(),
 })
 const status=node('div','st-status');status.setAttribute('role','status')
 const playback=clipPlayback(root,status)
 function social(parent:HTMLElement=root){
  const row=node('div','st-social')
  row.append(btn('Share',async()=>{
   pause()
   const url=shareUrl(i)
   if(navigator.share)try{await navigator.share({title:f.beats[i]!.heading,url});return}catch(e){if((e as Error).name==='AbortError')return}
   try{await navigator.clipboard.writeText(url);status.textContent='Clip link copied'}catch{const a=node('input');a.readOnly=true;a.value=url;status.replaceChildren(a);a.select()}
  }),btn('Download',()=>{pause();downloadLesson({...f,draw:(g,t,k)=>illustrate(g,f.beats[k]!,t,k)})}))
  parent.append(row,status)
 }
 let pause=()=>{}
 function end(){
  reset();status.replaceChildren();top('end').guide();pause=()=>{};back=()=>paint(i);next=()=>{}
  const missing=picks.findIndex(p=>p===-1)
  const panel=node('div','st-panel')
  panel.append(node('small','',missing<0?'Track complete':'Your progress'),node('h3','',f.title),
   node('p','','Write one sentence naming the person you help and what changes for them. Share one example with permission.'))
  panel.append(node('strong','',picks.filter(n=>n>=0).length+' / '+picks.length+' decisions solved'))
  if(!o.finish){
   const link=nextLessonLink(f.id)
   panel.append(node('small','','Up next · '+nextLesson(f.id).title),link)
   next=()=>link.click()
  }
  if(missing>=0)panel.append(btn('Finish remaining clips',()=>{skipped.clear();retryOnly=true;paint(missing)},o.finish?'st-go':''))

  if(o.certificate)panel.append(btn('View certificate',()=>exit(o.certificate!),'st-go'))
  if(o.finish)panel.append(btn('Your path',o.back))
  panel.append(btn('Replay lesson',()=>{picks.fill(-1);skipped.clear();replay=-1;retryOnly=false;paint(0)}))
  root.append(panel);social()
  if(o.finish&&!o.junior)root.append(practiceLinks(f.id,()=>exit(o.leave)))
  if(o.finish&&missing<0)o.finish(picks.slice(),missed)
 }
 function advance(){
  if(picks[i]===-1&&!skipped.has(i)){check(i);return}
  if(i+1<f.beats.length)paint(i+1);else end()
 }
 let retryOnly=false
 function check(q:number,retrying=false){

  i=q;reset();status.replaceChildren();top('check').guide()
  const quiz=f.checks[q]!,panel=node('div','st-panel')
  const mini=node('canvas','st-mini');mini.width=720;mini.height=540
  illustrate(mini.getContext('2d')!,f.beats[i]!,4,i)
  const prompt=quizPrompt(quiz.prompt),question=node('h3','',prompt)
  panel.append(mini,node('small','','Your move · '+(q+1)+' / '+picks.length),question)
  const engine=node('div','st-internet-voice-engine')
  const cue=__STUDIO_TITLE__&&!o.junior?quizFeedback(root,retrying,prompt,quiz.choices,{host:engine,question}):undefined
  if(cue){stopQuiz=cue.stop;panel.append(engine)}
  const reward=node('div','st-reward');reward.setAttribute('role','status')
  quiz.choices.forEach((s,k)=>{
   const choice=btn(s,()=>{
    if(cue){
     const correct=k===quiz.answer
     if(correct){picks[q]=k;skipped.delete(q)}else missed.add(q)
     next=back=()=>{}
     cue.result(choice,correct,picks.filter(n=>n>=0).length,picks.length,()=>{
      if(!correct){replay=q;paint(i);return}
      if(retryOnly){const m=picks.indexOf(-1);if(m>=0)paint(m);else end()}else advance()
     })
     return
    }
    if(k!==quiz.answer){missed.add(q);replay=q;paint(i);return}
    next=back=()=>{};picks[q]=k;skipped.delete(q);choice.classList.add('st-go')
    panel.querySelectorAll('button').forEach(b=>b.disabled=true)
    reward.textContent='✓ Nice · '+picks.filter(n=>n!==-1).length+' / '+picks.length+' solved'
    const stamp=epoch
    timer=window.setTimeout(()=>{
     if(epoch!==stamp||!root.isConnected)return
     if(retryOnly){const m=picks.indexOf(-1);if(m>=0)paint(m);else end()}else advance()
    },850)
   },'st-choice')
   panel.append(choice)
  })
  if(cue){const tools=node('div','st-internet-quiz-tools');tools.append(cue.readKey);if(cue.audioNote)tools.append(cue.audioNote);panel.append(tools)}
  panel.append(reward,btn('Skip practice',()=>{skipped.add(q);if(retryOnly)end();else advance()},'st-skip'))
  root.append(panel);pause=()=>{};next=()=>{};back=()=>{replay=q;paint(i)}
  const more=node('div','st-foot')
  more.append(btn('Replay clue',back))
  if(!retryOnly)more.append(btn('Watch only',()=>{picks.forEach((p,j)=>{if(p<0)skipped.add(j)});advance()}))
  root.append(more);social()
 }
 function paint(at:number){

  reset();status.replaceChildren()
  i=at;const beat=f.beats[i]!

  const {meter,guide}=top()
  const scene=node('canvas','st-art');scene.width=720;scene.height=540;scene.setAttribute('aria-label',beat.labels.replaceAll('|',', '))
  const g=scene.getContext('2d',{alpha:false})!
  const presenter=campusPresenter(f.id,beat.text,scene,o.junior)
  const visual=presenter?.stage??scene
  const panel=node('article','st-story'),copy=node('div','st-copy')
  copy.append(node('small','',(replay>=0?'Replay · your clue':'18+ city · '+beat.level)))
  if(beat.heading!==f.title)copy.append(node('h3','',beat.heading))
  const caption=node('p','',beat.text);caption.dir='auto';copy.append(caption)
  if(replay>=0&&f.checks[replay]!.hint!==beat.text)copy.append(node('p','st-hint',f.checks[replay]!.hint))
  panel.append(visual,copy);root.append(panel);guide()
  back=()=>{replay=-1;if(i>0)paint(i-1);else if(o.finish)exit(o.back);else paint(0)}
  next=()=>{if(replay>=0){const q=replay;replay=-1;check(q,true)}else advance()}
  const clip=playback.play(beat.text,meter,t=>illustrate(g,beat,t,i),next,undefined,presenter?.sync)
  const {toggle}=clip
  pause=clip.pause
  const skip=btn(replay>=0?'Retry':skipped.has(i)||picks[i]!>=0?'Next':'Your move',next,'st-go')
  const previous=btn('Back',back)
  previous.title=i===0&&o.finish?'Back to your path':'Previous clip'
  previous.disabled=!o.finish&&i===0
  const tools=lessonActions(root,clip,previous,skip)
  if(!o.junior)social(tools)
  root.append(status)
  const foot=node('div','st-foot')
  if(o.finish && !o.junior){
   const links=practiceLinks(f.id,()=>exit(o.leave))
   links.ontoggle=()=>{if(links.open)pause()}
   foot.append(links)
  }
  const chapters=node('details','st-more')
  chapters.append(node('summary','','Topics'))
  topics.forEach((label,j)=>{
   const row=node('div','st-actions')
   for(const k of [2*j,2*j+1])row.append(btn((picks[k]!>=0?'✓ ':'')+f.beats[k]!.level,()=>{replay=-1;retryOnly=false;skipped.delete(k);paint(k)}))
   chapters.append(node('strong','',label),row)
  })
  chapters.ontoggle=()=>{if(chapters.open)pause()}
  foot.append(chapters)
  if(!o.finish&&i===f.beats.length-1)root.append(nextLessonLink(f.id))
  if(o.certificate)foot.append(btn('Certificate',()=>exit(o.certificate!)))
  if(foot.childElementCount)tools.append(foot)
  visual.onclick=()=>toggle.click()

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
  if(root.querySelector('details[open]')||Math.abs(e.deltaY)<20||performance.now()-wheel<520||root.scrollHeight>root.clientHeight+4)return
  wheel=performance.now();e.deltaY>0?next():back()
 },{passive:true})
 root.onkeydown=e=>{
  if(root.querySelector('details[open]'))return
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();e.stopPropagation();e.key==='ArrowDown'?next():back()}
 }
 const pos=o.start??0
 paint(Number.isInteger(pos)&&pos>=0&&pos<f.beats.length?pos:0)
 return root
}
