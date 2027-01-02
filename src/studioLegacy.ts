import './internetQuiz.css'
import { quizFeedback } from './quizFeedback.ts'
import { quizPrompt } from './mentorLines.ts'
import { describeCutaway } from './campusWorkedVisuals.ts'
import { campusPresenter } from './campusPresenter.ts'
import { lessonOpening } from './lessonOpeningView.ts'
import { lessonOpenings } from './lessonOpenings.ts'
import { isEnglish } from './i18n.ts'
import { studyFrame } from './studyFrame.ts'
import { lessonActions } from './lessonActions.ts'
import { addWorkshop } from './workshopButton.ts'
import { nextLesson, nextLessonLink } from './lessonSequence.ts'
import { clipPlayback } from './clipPlayback.ts'
import { practiceLinks, playgroundPracticeButton } from './lessonLinks.ts'
import './studio.css'
import { teenLessons, readingFor, type Film } from './studio.ts'
import { illustrate } from './studioCanvas.ts'
import { warmLessonMarks } from './lessonSceneCutouts.ts'
import { downloadLesson } from './lessonDownload.ts'
import { hasWalletDecisions, walletDecisionPractice } from './walletDecisionPractice.ts'
import './walletDecisionPractice.css'

type Options={
 junior?:boolean; standaloneStarter?:boolean; skipOpening?:boolean; back:()=>void; leave:()=>void; onward?:()=>void; certificate?:()=>void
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
const shareUrl=(film:Film,i:number)=>location.origin+'/watch.html?lesson='+encodeURIComponent(film.id)+'&clip='+(i+1)
export function studio(f:Film,o:Options){
 const root=node('section','studio');root.setAttribute('aria-label',f.title);root.tabIndex=-1
 const picks:number[]=f.checks.map(()=>-1),missed=new Set<number>(),skipped=new Set<number>()
 const params=new URLSearchParams(location.search)
 const opening=!__STUDIO_TITLE__&&!o.junior&&!o.skipOpening&&isEnglish()&&params.get('mentorClipPilot')!=='0'
  &&!params.has('clip')&&params.get('lessonOpening')!=='0'?lessonOpenings[f.id as keyof typeof lessonOpenings]:undefined
 let shownOpening=false
 let removeOpening=()=>{}
 let i=0,replay=-1,epoch=0,timer=0
 let next=()=>{},back=()=>{}
 let stopQuiz:(()=>void)|undefined
 function stop(){
  stopQuiz?.();stopQuiz=undefined
  removeOpening();removeOpening=()=>{}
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
  complete:j=>i > j,
  path:o.finish?()=>exit(o.back):undefined,pathLabel:o.standaloneStarter?'‹ Lobby':undefined,leave:()=>exit(o.leave),pause:()=>pause(),
 })
 const status=node('div','st-status');status.setAttribute('role','status')
 const playback=clipPlayback(root,status)
 function social(parent:HTMLElement=root){
  if(o.junior)return
  const row=node('div','st-social')
  row.append(btn('Share',async()=>{
   pause()
   const url=shareUrl(f,i)
   if(navigator.share)try{await navigator.share({title:f.title,url});return}catch(e){if((e as Error).name==='AbortError')return}
   try{await navigator.clipboard.writeText(url);status.textContent='Clip link copied'}catch{const a=node('input');a.readOnly=true;a.value=url;status.replaceChildren(a);a.select()}
  }),btn('Download',()=>{pause();downloadLesson({...f,draw:(g,t,k)=>illustrate(g,f.beats[k]!,t,k,__STUDIO_TITLE__),...(__STUDIO_TITLE__?{cinematicDraw:(g:CanvasRenderingContext2D,t:number,k:number)=>illustrate(g,f.beats[k]!,t,k,true,true,f.id),warmVisuals:()=>Promise.all(f.beats.map(warmLessonMarks))}:{})})}))
  parent.append(row,status)
 }
 let pause=()=>{}
 const walletExercise=!o.junior&&hasWalletDecisions(f.id)?walletDecisionPractice(()=>pause(),isEnglish()):null
 function end(){
  reset();top('end').guide();pause=()=>{};back=()=>paint(i);next=()=>{}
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
  if(!o.junior)addWorkshop(panel,f.id,pause)
  if(o.finish)panel.append(btn(o.standaloneStarter?'Back to lobby':'Your path',o.back))
  panel.append(btn('Replay lesson',()=>{picks.fill(-1);skipped.clear();retryOnly=false;paint(0)}))
  root.append(panel);social()
  if(o.finish&&!o.junior&&!o.standaloneStarter)root.append(practiceLinks(f.id,()=>exit(o.leave)))
  if(o.finish&&(missing<0||f.beats[f.anchors[missing]!]!.level==='INTERLUDE'))o.finish(picks,missed)
 }
 function advance(){
  const q=f.anchors.findIndex((a,j)=>a===i&&picks[j]===-1&&!skipped.has(j))
  if(q>=0){check(q);return}
  if(i+1<f.beats.length)paint(i+1);else end()
 }
 let retryOnly=false
 function check(q:number,retrying=false){

  i=f.anchors[q]!;reset();top('check').guide();o.track?.(i,true)
  const quiz=f.checks[q]!,panel=node('div','st-panel')
  const mini=node('canvas','st-mini');mini.width=720;mini.height=540
  illustrate(mini.getContext('2d')!,f.beats[i]!,4,i,__STUDIO_TITLE__)
  const prompt=quizPrompt(quiz.prompt),question=node('h3','',prompt)
  panel.append(mini,node('small','',f.id==='challenge'?'Campus Challenge':'Your move'),question)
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
      if(retryOnly){const m=picks.indexOf(-1);if(m>=0)check(m);else end()}else advance()
     })
     return
    }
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
  if(cue){const tools=node('div','st-internet-quiz-tools');tools.append(cue.readKey);if(cue.audioNote)tools.append(cue.audioNote);panel.append(tools)}
  panel.append(reward,btn('Skip practice',()=>{skipped.add(q);if(retryOnly)end();else advance()},'st-skip'))
  root.append(panel);pause=()=>{};next=()=>{};back=()=>{replay=q;paint(i)}
  const more=node('div','st-foot')
  more.append(btn('Replay clue',back))
  if(!retryOnly)more.append(btn('Watch only',()=>{picks.forEach((p,j)=>{if(p<0)skipped.add(j)});advance()}))
  root.append(more)
 }
 function paint(at:number){
  reset();status.replaceChildren()
  i=at;const beat=f.beats[i]!
  o.track?.(i,false)
  const {meter,guide}=top()
  const intro = opening&&at===0&&replay<0&&!shownOpening ? lessonOpening(opening) : undefined
  if(intro)shownOpening=true
  const scene=node('canvas','st-art');scene.width=720;scene.height=540;scene.setAttribute('aria-label',(__STUDIO_TITLE__&&beat.cutaway)?describeCutaway(beat.cutaway,beat.cutawayStage):beat.labels.replaceAll('|',', '))
  const presenter=campusPresenter(f.id,beat.text,scene,o.junior,i,true,f.beats)
  const g=scene.getContext('2d',{alpha:!!presenter})!
  const visual=presenter?.stage??scene
  const panel=node('article','st-story'),copy=node('div','st-copy')
  copy.append(node('small','',(replay>=0?'Replay · your clue':(o.junior?'':teenLessons.includes(f.id)?'13+ · ':'18+ city · ')+beat.level)))
  if(beat.heading!==f.title)copy.append(node('h3','',beat.heading))
  const caption=node('p','',beat.text);caption.dir='auto';copy.append(caption)
  if(replay>=0&&f.checks[replay]!.hint!==beat.text)copy.append(node('p','st-hint',f.checks[replay]!.hint))
  if(beat.ha&&beat.yo){
   const tip=node('div','st-translation')
   for(const [label,text,code] of [['Hausa',beat.ha,'ha'],['Yorùbá',beat.yo,'yo']] as const)tip.append(btn(label,()=>{const line=node('p','st-hint',text);line.lang=code;tip.querySelector('p')?.remove();tip.append(line)}))
   copy.append(tip)
  }
  if(intro){
   const slot=node('div','st-opening-slot')
   visual.hidden=true
   slot.append(intro,visual);panel.append(slot,copy)
   removeOpening=()=>{slot.replaceWith(visual);visual.hidden=false}
  }else panel.append(visual,copy)
  root.append(panel);guide()
  back=()=>{replay=-1;if(i>0)paint(i-1);else if(o.finish)exit(o.back);else paint(0)}
  next=()=>{if(replay>=0){const q=replay;replay=-1;check(q,true)}else advance()}
  const clip=playback.play(beat.text,meter,t=>illustrate(g,beat,t,i,__STUDIO_TITLE__,!!presenter,f.id),next,intro?{milliseconds:1600,finish:removeOpening}:undefined,presenter?.sync)
  const {toggle}=clip
  pause=clip.pause
  if(walletExercise){walletExercise.open=false;root.append(walletExercise)}
  const skip=btn(replay>=0?'Retry':i===f.beats.length-1?'Finish':'Next',next,'st-go')
  const previous=btn('Back',back)
  previous.title=i===0&&o.finish?'Back to your path':'Previous clip'
  previous.disabled=!o.finish&&i===0
  const tools=lessonActions(root,clip,previous,skip)
  if(!o.junior)social(tools)
  if(o.finish && !o.junior){
   const playPractice=playgroundPracticeButton(f.id,()=>pause())
   playPractice.classList.add('st-playground-link')
   root.append(playPractice)
  }
  root.append(status)
  const foot=node('div','st-foot')
  if(o.finish && !o.junior && !o.standaloneStarter){
   const links=practiceLinks(f.id,()=>exit(o.leave))
   links.ontoggle=()=>{if(links.open)pause()}
   foot.append(links)
  }
  if(!o.junior)addWorkshop(foot,f.id,pause)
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
  visual.onclick=()=>toggle.click()
  if(intro)intro.onclick=()=>toggle.click()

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
 const pos=Number(params.get('clip'))-1
 paint(params.get('lesson')===f.id&&Number.isInteger(pos)&&pos>=0&&pos<f.beats.length?pos:0)
 return root
}
