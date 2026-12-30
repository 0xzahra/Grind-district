import { describeCutaway } from './campusWorkedVisuals.ts'
import { campusPresenter, campusScenery } from './campusPresenter.ts'
import { drawNarratedCutout } from './lessonSceneCutouts.ts'
import { studioFilmAsset, studioHDFilmAsset, defaultHDQuality, studioDownloadEdition } from './studioFilmEdition.ts'
import { campusChartDescription } from './campusCandleChart.ts'
import { layersMentorClip, layersMentorDownload } from './layersMentorMedia.ts'
import { hasWalletDecisions, walletDecisionPractice } from './walletDecisionPractice.ts'
import { walletMentorDownload } from './walletMentorDownload.ts'
import { walletMentorClip } from './walletMentorClips.ts'
import { web2SkillMentorClip } from './web2SkillMentorClips.ts'
import { web2SkillMentorDownload } from './web2SkillMentorDownload.ts'
import { lessonOpening } from './lessonOpeningView.ts'
import { lessonOpenings } from './lessonOpenings.ts'
import { studio as legacyStudio } from './studioLegacy.ts'
import { moneyMentorDownload } from './moneyMentorDownload.ts'
import { webErasMentorDownload } from './webErasMentorDownload.ts'
import { p2pMentorDownload } from './p2pMentorDownload.ts'
import { redFlagsMentorDownload } from './redFlagsMentorDownload.ts'
import { scamsMentorDownload } from './scamsMentorDownload.ts'
import { earnWaysMentorDownload } from './earnWaysMentorDownload.ts'
import { validatedMentorDownload } from './mentorLessonDownloads.ts'
import { coachCues } from './coachCues.ts'
import { quizPrompt } from './mentorLines.ts'
import { quizFeedback } from './quizFeedback.ts'
import { studyFrame } from './studyFrame.ts'
import { lessonIcon } from './lessonIcons.ts'
import { lessonActions } from './releasedLessonActions.ts'
import { addWorkshop } from './workshopButton.ts'
import { nextLesson, nextLessonLink } from './lessonSequence.ts'
import { clipPlayback } from './releasedClipPlayback.ts'
import { practiceLinks, playgroundPracticeButton } from './lessonLinks.ts'
import './studio.css'
import './releasedMentorStudio.css'
import './internetQuiz.css'
import './mentorVideoPilot.css'
import './studioStarterStage.css'
import { teenLessons, readingFor, type Film } from './studio.ts'
import { illustrate } from './studioCanvas.ts'
import { downloadLesson } from './mentorLessonDownloadDialog.ts'
import { internetLessonGuide } from './internetLessonGuide.ts'
import { internetMentorClip } from './internetMentorClips.ts'
import { moneyMentorClip } from './moneyMentorClips.ts'
import { webErasMentorClip } from './webErasMentorClips.ts'
import { p2pMentorClip } from './p2pMentorClips.ts'
import { redFlagsMentorClip } from './redFlagsMentorClips.ts'
import { scamsMentorClip, scamsInboxIntro } from './scamsMentorClips.ts'
import { earnWaysMentorClip } from './earnWaysMentorClips.ts'
import { prefetchVoice, speechBusy, stopSpeaking } from './speech.ts'
import { duckMusic } from './music.ts'
import { isEnglish } from './i18n.ts'
import { drawInternetDecision, drawInternetLesson, internetCue } from './internetLessonArt.ts'

type Options={
 junior?:boolean; standaloneStarter?:boolean; skipOpening?:boolean; autoplay?:boolean; back:()=>void; leave:()=>void; onward?:()=>void; certificate?:()=>void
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
const releasedMentorLessons = new Set(['internet','money','webEras','redFlags','p2pSharks','scams','w2Boss','earnWays','wallets','web2Skill','layers'])
export function studio(f:Film,o:Options){
 // Released mentor lessons retain the original reader for junior and non-English players.
 if(o.junior||!isEnglish()||!releasedMentorLessons.has(f.id))return legacyStudio(f,o)
 const root=node('section','studio gd-release-mentor');root.setAttribute('aria-label',f.title);root.tabIndex=-1
 const studioStarter = __STUDIO_TITLE__ && (f.id==='internet'||f.id==='money'||f.id==='webEras')
 const videoCovers: Record<string,string> = { internet: 'internet', money: 'money', webEras: 'web-eras' }
 let launchAutoplay = studioStarter && o.autoplay === true
 const picks:number[]=f.checks.map(()=>-1),missed=new Set<number>(),skipped=new Set<number>()
 const walletExercise=!o.junior&&hasWalletDecisions(f.id)?walletDecisionPractice(()=>pause(),isEnglish()):null
 const guided=f.id==='internet'&&!o.junior&&isEnglish()?internetLessonGuide:null
 const plannedMoneyMentor=f.id==='money'
 const plannedWebErasMentor=f.id==='webEras'
 const plannedRedFlagsMentor=f.id==='redFlags'
 const plannedP2PMentor=f.id==='p2pSharks'
 const plannedScamsMentor=f.id==='scams'
 const plannedInboxIntro=f.id==='w2Boss'
 const plannedEarnWays=f.id==='earnWays'
 const plannedLayersMentor=f.id==='layers'
 const plannedWalletMentor=f.id==='wallets'
 const plannedWeb2SkillMentor=f.id==='web2Skill'
 let i=0,replay=-1
 let stopQuiz: (()=>void) | undefined
 let classicFilm=false, cleanFilm=__STUDIO_TITLE__, editionSeek:number|undefined
 let fullMasterCaptions=false
 try{fullMasterCaptions=localStorage.getItem('gd.studio.full-captions')==='on'}catch{/* session preference */}
 let recoveryResume=false, recoveryNotice=''
 const network=(navigator as Navigator & {connection?:{saveData?:boolean;effectiveType?:string}}).connection
 let preferHD=defaultHDQuality(network)
 try{const quality=localStorage.getItem('gd.studio.video-quality');if(quality==='hd'||quality==='standard')preferHD=quality==='hd'}catch{/* per-session preference */}

 let stopVideo: (()=>void) | undefined
 // Reuse the actual media element across chapters and quiz breaks. Some
 // browsers grant unmuted playback to an element, not to the entire page.
 const mentorVideo=node('video','st-mentor-video')
 mentorVideo.controls=true;mentorVideo.playsInline=true;mentorVideo.preload=__STUDIO_TITLE__?'none':'metadata'
 if(studioStarter)mentorVideo.poster='/campus/posters/'+videoCovers[f.id]+'.webp'
 try{mentorVideo.muted=localStorage.getItem('gd.lessonVoice')==='off'||localStorage.getItem('gd.voices')==='off'}catch{/* storage can be blocked */}
 // One explicit fallback applies for the rest of a session; the original lessons never disappear.
 const params=new URLSearchParams(location.search)
 const mentorMode=params.get('mentorClipPilot')
 const opening=!plannedLayersMentor&&!plannedWalletMentor&&!plannedWeb2SkillMentor&&!o.junior&&!o.skipOpening&&isEnglish()&&params.get('mentorClipPilot')!=='0'
  &&!params.has('clip')&&params.get('lessonOpening')!=='0'?lessonOpenings[f.id as keyof typeof lessonOpenings]:undefined
 let shownOpening=false
 let removeOpening=()=>{}
 let showMentorFilm = mentorMode!=='0'
 let coveredAppliedInFilm=false, coveredScamsApproval=false, chainMentorPlayback=false
 const clearMentorSource=()=>{
  if(!mentorVideo.hasAttribute('src'))return
  mentorVideo.querySelectorAll('track[data-campus-layer-captions]').forEach(track=>track.remove())
  mentorVideo.removeAttribute('src')
  mentorVideo.load()
 }
 let next=()=>{},back=()=>{}
 function stop(){
  removeOpening();removeOpening=()=>{}
  stopQuiz?.();stopQuiz=undefined;stopVideo?.();stopVideo=undefined;playback.stop()
 }
 function reset(){
  if(root.contains(document.activeElement))root.focus({preventScroll:true})
  stop();root.replaceChildren()
  for(let p:HTMLElement|null=root;p;p=p.parentElement){if(p.scrollTop)p.scrollTop=0;if(p.id==='sheet')break}
 }
 const exit=(fn:()=>void)=>{stop();clearMentorSource();fn()}
 const top=(stage:'watch'|'end'='watch')=>{
 const frame=studyFrame(root,{
  id:f.id,title:f.title,clip:i,length:f.beats.length,junior:o.junior,
  stage:stage==='watch'&&replay>=0?'retry':stage,
  complete:j=>i > j,
  path:o.finish?()=>exit(o.back):undefined,pathLabel:o.standaloneStarter?'‹ Lobby':undefined,leave:()=>exit(o.leave),pause:()=>pause(),
 })
 return frame
 }
 const status=node('div','st-status');status.setAttribute('role','status')
 const playback=clipPlayback(root,status)
 const drawBeat=(g:CanvasRenderingContext2D,t:number,at:number,motion=true,overlay=false)=>{
  if(guided&&!overlay)drawInternetLesson(g,at,t,motion,studioStarter)
  else illustrate(g,f.beats[at]!,t,at,__STUDIO_TITLE__,overlay,f.id)
 }
 const newMentorEdition=plannedRedFlagsMentor?redFlagsMentorDownload:plannedP2PMentor?p2pMentorDownload:plannedScamsMentor?scamsMentorDownload:plannedEarnWays?earnWaysMentorDownload:undefined
 const offlineManifest=plannedMoneyMentor?moneyMentorDownload:plannedWebErasMentor?webErasMentorDownload:plannedLayersMentor?layersMentorDownload:plannedWalletMentor?walletMentorDownload:plannedWeb2SkillMentor?web2SkillMentorDownload:newMentorEdition
 const mentorDownload=()=>offlineManifest?(validatedMentorDownload(classicFilm?offlineManifest:studioDownloadEdition(offlineManifest,preferHD),f)??validatedMentorDownload(studioDownloadEdition(offlineManifest),f)??undefined):undefined
 const openDownload=()=>{pause();downloadLesson({...f,draw:drawBeat},guided?{checks:f.checks}:undefined,(plannedRedFlagsMentor||plannedScamsMentor||plannedLayersMentor)&&!showMentorFilm?undefined:mentorDownload())}
 function social(parent:HTMLElement=root){
  if(o.junior)return
  const row=node('div','st-social')
  row.append(btn('Share',async()=>{
   pause()
   const url=shareUrl(f,i)
   if(navigator.share)try{await navigator.share({title:f.title,url});return}catch(e){if((e as Error).name==='AbortError')return}
   try{await navigator.clipboard.writeText(url);status.textContent='Clip link copied'}catch{const a=node('input');a.readOnly=true;a.value=url;status.replaceChildren(a);a.select()}
  }),btn('Download',openDownload))
  row.children[0]!.prepend(lessonIcon('share'))
  row.children[1]!.prepend(lessonIcon('download'))
  parent.append(row,status)
 }
 let pause=()=>{}
 function end(){
  reset();clearMentorSource();chainMentorPlayback=false
  top('end').guide();pause=()=>{};back=()=>paint(i);next=()=>{}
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
  panel.append(btn('Replay lesson',()=>{picks.fill(-1);skipped.clear();retryOnly=false;coveredScamsApproval=false;paint(0)}))
  root.append(panel);social()
  if(o.finish&&!o.junior&&!o.standaloneStarter)root.append(practiceLinks(f.id,()=>exit(o.leave)))
  if(o.finish&&(missing<0||f.beats[f.anchors[missing]!]!.level==='INTERLUDE'))o.finish(picks,missed)
 }
 function advance(){
  const q=f.anchors.findIndex((a,j)=>a===i&&picks[j]===-1&&!skipped.has(j))
  if(q>=0){check(q);return}
  if(i===3&&guided&&showMentorFilm&&coveredAppliedInFilm){paint(6);return}
  if(i===2&&plannedScamsMentor&&showMentorFilm&&coveredScamsApproval){paint(4);return}
  if(i+1<f.beats.length)paint(i+1);else end()
 }
 let retryOnly=false
 function check(q:number,retrying=false){
  i=f.anchors[q]!;reset();top()
  const quiz=f.checks[q]!,panel=node('div',guided?'st-panel st-internet-quiz':'st-panel')
  const prompt=quizPrompt(quiz.prompt)
  const question=node('h3',guided?'st-internet-question':'',prompt)
  const engine=guided?node('div','st-internet-voice-engine'):undefined
  const cue=quizFeedback(root,retrying,prompt,quiz.choices,engine?{host:engine,question}:undefined)
  stopQuiz=cue.stop;o.track?.(i,true)
  const answers=guided?node('div','st-internet-answers'):panel
  const tools=guided?node('div','st-internet-quiz-tools'):undefined
  const progress=guided?node('small','st-internet-question-number','Question '+(q+1)+' of '+f.checks.length):undefined
  if(guided&&engine&&progress){
   question.tabIndex=-1
   answers.setAttribute('role','group');answers.setAttribute('aria-label','Answer choices')
   panel.append(question,progress,answers,engine)
   // Read and scroll the quiz without accidentally replaying the clip as a
   // side effect of an upward scroll. Native Tab / Enter still work.
   panel.addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp')e.stopPropagation()})
   panel.addEventListener('touchend',e=>e.stopPropagation(),{passive:true})
  }else{
   const row=node('div','st-quiz-strip')
   row.append(node('small','',f.id==='challenge'?'Campus Challenge':'Your move'),cue.readKey)
   const mini=node('canvas','st-mini');mini.width=720;mini.height=540
   illustrate(mini.getContext('2d')!,f.beats[i]!,4,i,__STUDIO_TITLE__)
   panel.append(mini,row,question)
  }
  const onward=()=>{
   if(retryOnly){const m=picks.indexOf(-1);if(m>=0)check(m);else end()}else advance()
  }
  const reward=guided?node('div','st-reward st-guided-feedback'):null
  reward?.setAttribute('role','status');reward?.setAttribute('aria-atomic','true')
  // Continue confirms the handoff without cutting off Zahra's spoken result.
  // The same queued transition runs even if the learner doesn't press it.
  const move=guided?btn('Continue',()=>{
   if(!move)return
   move.textContent='Continuing…'
   move.setAttribute('aria-disabled','true')
  },'st-go st-guide-continue'):null
  if(move)move.hidden=true
  quiz.choices.forEach((s,k)=>{
   const choice=btn(s,()=>{
    if(choice.disabled||!choice.isConnected)return
    const correct=k===quiz.answer
    if(correct){picks[q]=k;skipped.delete(q)}else missed.add(q)
    const count=picks.filter(n=>n!==-1).length
    if(guided&&reward&&move){
     panel.querySelector('.st-reconsider')?.classList.remove('st-reconsider')
     if(!correct){
      choice.classList.add('st-reconsider')
      reward.dataset.result='retry'
      const nudge=guided.nudges[q]!
      reward.textContent='Not quite. '+nudge+' Try another answer.'
      reward.scrollIntoView({block:'nearest',behavior:'instant'})
      cue.announce(nudge)
      return
     }
     choice.classList.add('st-go')
     panel.querySelectorAll('button').forEach(b=>b.disabled=true)
     reward.dataset.result='correct'
     reward.textContent=coachCues.correct+' '+quiz.hint
     if(progress)progress.textContent=count+' of '+picks.length+' solved'
     move.hidden=false;move.disabled=false
     if(tools)tools.hidden=true
     more.querySelectorAll('button').forEach(b=>b.disabled=true)
     back=()=>{};next=()=>move.click()
     cue.announce(coachCues.correct)
     cue.resume(onward, 1100)
     move.focus()
     return
    }
    next=back=()=>{}
    cue.result(choice,correct,count,picks.length,()=>{
     if(!correct){replay=q;paint(i);return}
     onward()
    })
   },'st-choice')
   answers.append(choice)
  })
  if(reward&&move)panel.append(reward,move)
  const skip=btn('Skip practice',()=>{skipped.add(q);if(retryOnly)end();else advance()},'st-skip')
  root.append(panel);pause=()=>{};next=()=>{};back=()=>{replay=q;paint(i)}
  const more=node('div','st-foot')
  more.append(btn('Replay clue',back))
  if(!retryOnly)more.append(btn('Watch only',()=>{picks.forEach((p,j)=>{if(p<0)skipped.add(j)});advance()}))
  if(tools){
   const help=node('details','st-internet-quiz-help')
   help.append(node('summary','','Clue & options'))
   const space=node('div','st-internet-help-body')
   if(guided&&q===0&&!retrying&&!retryOnly)space.append(node('p','st-note',guided.lead))
   space.append(more);more.append(skip)
   help.append(space)
   help.ontoggle=()=>{
    if(!help.open||space.querySelector('canvas'))return
    const diagram=node('canvas','st-internet-quiz-diagram')
    diagram.width=720;diagram.height=540
    diagram.setAttribute('aria-hidden','true')
    const ctx=diagram.getContext('2d')
    if(ctx){drawInternetDecision(ctx,q+1,f.checks.length,studioStarter);space.prepend(diagram)}
   }
   tools.append(cue.readKey,help)
   if(cue.audioNote)tools.append(cue.audioNote)
   panel.append(tools)
   question.focus({preventScroll:true})
  }else{
   panel.append(skip);root.append(more)
  }
 }
 function paint(at:number){
  reset();status.replaceChildren()
  i=at;const beat=f.beats[i]!
  o.track?.(i,false)
  const {meter,guide}=top()
  const mentorSegment=showMentorFilm?(guided?internetMentorClip(i):plannedMoneyMentor?moneyMentorClip(i):plannedWebErasMentor?webErasMentorClip(i):plannedRedFlagsMentor?redFlagsMentorClip(i):plannedP2PMentor?p2pMentorClip(i):plannedScamsMentor?scamsMentorClip(i):plannedInboxIntro?scamsInboxIntro(i):plannedEarnWays?earnWaysMentorClip(i):plannedLayersMentor?layersMentorClip(i):plannedWalletMentor?walletMentorClip(i):plannedWeb2SkillMentor?web2SkillMentorClip(i):undefined):undefined
  if(mentorSegment){
   const intro = !__STUDIO_TITLE__&&opening&&at===0&&replay<0&&!shownOpening ? lessonOpening(opening) : undefined
   if(intro)shownOpening=true
   const wrap=node('div','st-mentor-video-pilot')
   const stage=node('div','st-mentor-video-stage')
   if(mentorSegment.part==='blockchain-layers')wrap.classList.add('st-mentor-wide')
   const video=mentorVideo
   const standard=studioFilmAsset(mentorSegment.file)
   const hd=studioHDFilmAsset(mentorSegment.file)
   const activeHD=!!hd&&preferHD&&!classicFilm
   const alternate=activeHD?hd:standard
   const studioMotion=!!alternate&&!classicFilm
   const mediaSrc=studioMotion?alternate!.src:mentorSegment.file
   const kinetic=studioMotion&&alternate?.masterclass===true
   const fullCaption=node('p','st-masterclass-transcript');fullCaption.hidden=true;fullCaption.setAttribute('aria-label','Full spoken caption')
   let refreshFullCaption=()=>{}
   const startFrom=editionSeek??mentorSegment.start
   editionSeek=undefined
   if(studioMotion){
    wrap.classList.add('st-studio-film');if(activeHD)wrap.classList.add('st-hd-film');if(alternate!.portrait)wrap.classList.add('st-portrait-film');video.poster=alternate!.poster
   }else if(studioStarter)video.poster='/campus/posters/'+videoCovers[f.id]+'.webp'
   else video.removeAttribute('poster')
   const action=node('div','st-mentor-video-actions')
   const clipStatus=node('p','st-mentor-video-status');clipStatus.setAttribute('role','status');clipStatus.textContent=recoveryNotice;recoveryNotice='';if(activeHD)video.title=hd!.qualityLabel+' • use Film options for Data Saver';else video.removeAttribute('title')
   const unmute=btn('Turn sound on',()=>{
    video.muted=__STUDIO_TITLE__?!video.muted:false
    try { localStorage.setItem('gd.lessonVoice',video.muted?'off':'on') } catch { /* use current session */ }
    if(!video.muted)attemptPlayback(false)
   },'st-mentor-video-unmute')
   const paintSound=()=>{
    unmute.hidden=!__STUDIO_TITLE__&&!video.muted
    if(__STUDIO_TITLE__){unmute.replaceChildren(lessonIcon(video.muted?'mute':'sound'));unmute.title=video.muted?'Turn lesson sound on':'Mute lesson sound';unmute.setAttribute('aria-label',unmute.title);unmute.classList.add('st-film-icon')}
   }
   paintSound()
   video.setAttribute('aria-label',mentorSegment.label)
   const play=node('button','st-mentor-video-play st-go','Play clip')
   play.type='button'
   let touchPlayedAt=-Infinity
   // The mobile city, unlike the standalone lesson, can deliver a real touch
   // release over the video without dispatching a compatibility click.
   // Use that trusted release while browser media activation is still live.
   play.onpointerup=event=>{
    if(event.pointerType!=='touch'||!event.isPrimary)return
    const box=play.getBoundingClientRect()
    if(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom)return
    touchPlayedAt=performance.now()
    if(__STUDIO_TITLE__&&!video.paused)pause();else attemptPlayback(false)
   }
   play.onclick=event=>{
    if(event.detail>0&&performance.now()-touchPlayedAt<650)return
    if(__STUDIO_TITLE__&&!video.paused)pause();else attemptPlayback(false)
   }
   const old=btn('Use original lesson',()=>{
    chainMentorPlayback=false;showMentorFilm=false;coveredAppliedInFilm=false;coveredScamsApproval=false;paint(at)
   })
   const proceed=btn(replay<0?'Next':'Retry',()=>next())
   const previous=btn('Back',()=>back())
   previous.disabled=at===0&&!o.finish
   // Keep Play outside the native video surface. Browsers may give media
   // controls their own layer and intercept an otherwise visible overlay.
   const iconKey=(button:HTMLButtonElement,icon:Parameters<typeof lessonIcon>[0],label:string)=>{button.replaceChildren(lessonIcon(icon));button.title=label;button.setAttribute('aria-label',label);button.classList.add('st-film-icon')}
   const showPlay=(shown:boolean)=>{
    if(__STUDIO_TITLE__){play.hidden=false;iconKey(play,shown?'play':'pause',shown?(video.currentTime>mentorSegment.start?'Resume clip':'Play clip'):'Pause clip')}
    else play.hidden=!shown
    proceed.classList.toggle('st-go',!shown)
   }
   if(__STUDIO_TITLE__){iconKey(previous,'previous','Back');iconKey(play,'play','Play clip');iconKey(proceed,replay<0?'next':'retry',replay<0?'Next':'Retry')}
   action.append(previous,play,proceed)
   if(__STUDIO_TITLE__)action.append(unmute)
   stage.append(video)
   const cleanHost=node('div','st-clean-film-host'),cleanCanvas=node('canvas','st-clean-film-art'),cleanCaption=node('p','st-campus-kinetic')
   cleanCanvas.width=720;cleanCanvas.height=540;cleanCanvas.setAttribute('role','img');cleanCanvas.setAttribute('aria-label','Illustration of the spoken lesson');cleanHost.style.backgroundImage=`url('${campusScenery(f.id,at)}')`;cleanHost.append(cleanCanvas)
   const cg=cleanCanvas.getContext('2d',{alpha:true})!,cleanPaint=()=>{
    if(!cleanFilm)return
    const track=video.querySelector<HTMLTrackElement>('track[data-campus-layer-captions]')?.track
    const exact=Array.from(track?.activeCues??[]).map(c=>'text' in c?String(c.text):'').join(' ').replace(/<[^>]*>/g,'').replace(/\s+/g,' ').trim()
    const line=exact||beat.text
    cleanCaption.textContent=line;cleanCanvas.setAttribute('aria-label',line)
    // Keep the precise authored chart / worked example when it belongs to this beat.
    if(!exact||exact===beat.text)illustrate(cg,beat,Math.max(0,video.currentTime-mentorSegment.start),at,true,true,f.id)
    else drawNarratedCutout(cg,{...beat,text:line},Math.max(0,video.currentTime-mentorSegment.start))
   }
   const setClean=()=>{stage.classList.toggle('st-clean-film',cleanFilm);wrap.classList.toggle('st-clean-film-wrap',cleanFilm);video.controls=!cleanFilm;video.setAttribute('aria-hidden',String(cleanFilm));cleanHost.hidden=!cleanFilm;cleanCaption.hidden=!cleanFilm;cleanPaint()}
   stage.append(cleanHost,cleanCaption);setClean()
   if(intro){stage.append(intro);removeOpening=()=>intro.remove()}
   const playPractice=playgroundPracticeButton(f.id,()=>pause())
   playPractice.classList.add('st-playground-link')
   wrap.append(stage,clipStatus);if(kinetic)wrap.append(fullCaption);if(!__STUDIO_TITLE__)wrap.append(unmute);wrap.append(action)
   if(alternate){
    const editions=node('details','st-film-options')
    const optionsKey=node('summary','','Film options');if(__STUDIO_TITLE__){optionsKey.replaceChildren(lessonIcon('more'));optionsKey.setAttribute('aria-label','Film options');optionsKey.title='Film options'};editions.append(optionsKey)
    const swap=btn(classicFilm?'Watch Studio edition':'Watch original film',()=>{
     // Remember the current point without carrying it beyond a chapter boundary.
     editionSeek=Math.max(mentorSegment.start,Math.min(video.currentTime||mentorSegment.start,mentorSegment.end??Infinity))
     const resume=!video.paused
     classicFilm=!classicFilm
     paint(at)
     if(resume)void mentorVideo.play().catch(()=>{/* manual Play remains available */})
    })
    if(hd&&!classicFilm){
     const quality=btn(activeHD?hd.qualityLabel+' · switch to Data Saver':'Standard · switch to '+hd.qualityLabel,()=>{
      editionSeek=Math.max(mentorSegment.start,Math.min(video.currentTime||mentorSegment.start,mentorSegment.end??Infinity))
      const resume=!video.paused;preferHD=!activeHD
      try{localStorage.setItem('gd.studio.video-quality',preferHD?'hd':'standard')}catch{/* session choice */}
      paint(at);if(resume)void mentorVideo.play().catch(()=>{/* manual Play remains available */})
     })
     editions.append(quality)
    }
    if(kinetic){const toggle=btn(fullMasterCaptions?'Hide full captions':'Show full captions',()=>{fullMasterCaptions=!fullMasterCaptions;try{localStorage.setItem('gd.studio.full-captions',fullMasterCaptions?'on':'off')}catch{/* session preference */}toggle.textContent=fullMasterCaptions?'Hide full captions':'Show full captions';refreshFullCaption()});editions.append(toggle)}
    const cleanKey=btn(cleanFilm?'Watch original visuals':'Watch clean illustrations',()=>{cleanFilm=!cleanFilm;setClean();const track=video.querySelector<HTMLTrackElement>('track[data-campus-layer-captions]')?.track;if(track)track.mode=cleanFilm?'hidden':kinetic?'hidden':'showing';cleanKey.textContent=cleanFilm?'Watch original visuals':'Watch clean illustrations'});editions.append(cleanKey,swap,old);if(__STUDIO_TITLE__)action.append(editions);else wrap.append(editions)
   }else {const cleanKey=btn(cleanFilm?'Watch original visuals':'Watch clean illustrations',()=>{cleanFilm=!cleanFilm;setClean();cleanKey.textContent=cleanFilm?'Watch original visuals':'Watch clean illustrations'});wrap.append(old,cleanKey)}
   if(__STUDIO_TITLE__){iconKey(playPractice,'practice',playPractice.textContent?.trim()||'Practice in Playground');action.append(playPractice)}else wrap.append(playPractice)
   if(replay>=0)wrap.append(node('p','st-hint',guided?.nudges[replay]??f.checks[replay]!.hint))
   if(!o.junior){
    const saveClip=btn(mentorSegment.part==='inbox-intro'?'Download original lesson':'Download',openDownload)
    if(__STUDIO_TITLE__){iconKey(saveClip,'download',saveClip.textContent||'Download');action.append(saveClip)}else{saveClip.prepend(lessonIcon('download'));wrap.append(saveClip)}
   }
   root.append(wrap)
   if(walletExercise){walletExercise.open=false;root.append(walletExercise)}
   guide()
   let completed=false,engaged=false,played=false,initialized=false,requests=0,wantsPlayback=false
   const visible=()=>!root.closest('[hidden],[inert],dialog:not([open])')
   const active=()=>!completed&&video.isConnected&&video.parentElement===stage&&visible()
   function attemptPlayback(automatic:boolean, allowMutedFallback=false){
    if(!active()||document.hidden)return
    removeOpening()
    wantsPlayback=true
    const request=++requests
    void video.play().catch(error=>{
     if(!active()||request!==requests||error?.name==='AbortError')return
     if(error?.name==='NotAllowedError'&&allowMutedFallback&&!video.muted){
      video.muted=true
      unmute.hidden=false
      attemptPlayback(true)
      return
     }
     chainMentorPlayback=false
     showPlay(true)
     if(error?.name==='NotAllowedError'){
      clipStatus.textContent=automatic?'Autoplay is blocked. Choose Play clip to continue.':'Playback is blocked. Try the video’s Play control.'
     }else{
      clipStatus.textContent='Video unavailable. Try Play again or use the original lesson.'
     }
    })
   }
   const endSegment=(watched:boolean)=>{
    if(!active() || (watched && __STUDIO_TITLE__ && (!engaged || !played)))return
    completed=true;video.pause()
    if(replay>=0){const q=replay;replay=-1;check(q,true);return}
    if(mentorSegment.part==='key'&&watched)coveredAppliedInFilm=true
    if(mentorSegment.part==='scams-approval'&&watched)coveredScamsApproval=true
    i=mentorSegment.quizAt
    advance()
   }
   next=()=>endSegment(false)
   back=()=>{chainMentorPlayback=false;replay=-1;if(at>0)paint(mentorSegment.previous);else if(o.finish)exit(o.back)}
   pause=()=>{
    chainMentorPlayback=false;requests++;wantsPlayback=false
    video.pause()
    duckMusic(false)
    if(!__STUDIO_TITLE__)play.textContent=played?'Resume clip':'Play clip'
    showPlay(true)
   }
   const checkRange=()=>{
    if(!active()||!initialized)return
    cleanPaint()
    const end=mentorSegment.end??video.duration
    if(video.currentTime+0.075<mentorSegment.start){video.currentTime=mentorSegment.start;return}
    if(mentorSegment.end!==undefined&&video.currentTime>=end){if(!__STUDIO_TITLE__ || (engaged&&played))endSegment(true);return}
    if(Number.isFinite(end)&&end>mentorSegment.start)meter.style.setProperty('--at',Math.min(100,100*(video.currentTime-mentorSegment.start)/(end-mentorSegment.start))+'%')
   }
   video.onplay=()=>{if(active()){removeOpening();engaged=true}}
   video.onplaying=()=>{
    if(!active())return
    if(document.hidden){pause();return}
    played=true;chainMentorPlayback=true
    if(!video.muted&&speechBusy())stopSpeaking()
    duckMusic(!video.muted)
    showPlay(false);clipStatus.textContent=''
   }
   video.onvolumechange=()=>{
    paintSound()
    if(!active()||video.paused||!played)return
    if(!video.muted&&speechBusy())stopSpeaking()
    duckMusic(!video.muted)
   }
   video.onpause=()=>{
    // A natural ending also fires pause. It must not break the chain.
    if(!active()||!engaged||video.ended||video.error||!video.paused)return
    pause()
   }
   const position=()=>{
    if(!active()||initialized)return
    initialized=true
    if(Math.abs(video.currentTime-startFrom)>.01)video.currentTime=startFrom
    checkRange()
   }
   video.onloadedmetadata=position
   video.ontimeupdate=video.onseeked=checkRange
   video.onended=()=>endSegment(true)
   video.onerror=()=>{if(active()){
    removeOpening();chainMentorPlayback=false
    // A missing/unsupported edition cannot strand a fresh guest. Preserve a
    // player's explicit play intent and last position, not speculative autoplay.
    if(activeHD||studioMotion){
     recoveryResume=wantsPlayback||!video.paused
     editionSeek=Math.max(mentorSegment.start,Math.min(video.currentTime||mentorSegment.start,mentorSegment.end??Infinity))
     if(activeHD){preferHD=false;recoveryNotice='HD could not load. Switched to Data Saver.'}
     else{classicFilm=true;recoveryNotice='Studio video could not load. Switched to the original lesson.'}
     paint(at);return
    }
    showPlay(true);clipStatus.textContent='Video unavailable. Use the original lesson to continue.'
   }}
   const detached=new MutationObserver(()=>{
    if(!root.isConnected){stopVideo?.();clearMentorSource()}
    else if(!visible())pause()
   })
   const observeShell=()=>{
    for(let parent:HTMLElement|null=root;parent;parent=parent.parentElement)if(video.isConnected)
     detached.observe(parent,{childList:true,attributes:true,attributeFilter:['hidden','inert','open']})
   }
   observeShell();queueMicrotask(observeShell)
   const hold=()=>{if(document.hidden)pause()}
   document.addEventListener('visibilitychange',hold)
   stopVideo=()=>{
    requests++
    detached.disconnect()
    document.removeEventListener('visibilitychange',hold)
    video.onended=video.onerror=video.ontimeupdate=video.onloadedmetadata=video.onseeked=video.onplay=video.onplaying=video.onpause=video.onvolumechange=null
    video.pause()
    duckMusic(false)
   }
   const sameSource=video.getAttribute('src')===mediaSrc
   // Replace scoped tracks on every source switch. Studio videos use the unchanged released VTT.
   if(!sameSource){
    video.querySelectorAll('track[data-campus-layer-captions]').forEach(track=>track.remove())
    video.src=mediaSrc
    if(studioMotion||mentorSegment.part==='blockchain-layers'){
     const captions=node('track')
     captions.dataset.campusLayerCaptions=''
     captions.kind='captions';captions.srclang='en';captions.label='English'
     captions.src=mentorSegment.file.split('?')[0]!.replace(/\.mp4$/,'.en.vtt')
     captions.onload=()=>{
      // Position captions above the transport/scrubber; keep the lower teaching diagram
      // clear on motion clips. This changes presentation, not any cue text or timing.
      for(const cue of Array.from(captions.track.cues??[]))if('snapToLines' in cue){
       const c=cue as VTTCue;c.snapToLines=false;c.line=studioMotion?(alternate?.masterclass?88:31):72;c.size=Math.min(c.size||100,86)
      }
     }
     video.append(captions);captions.track.mode=cleanFilm||kinetic?'hidden':'showing'
     if(cleanFilm)captions.track.oncuechange=cleanPaint
    }
   }
   if(kinetic){
    const track=video.querySelector<HTMLTrackElement>('track[data-campus-layer-captions]')?.track
    if(track){
     refreshFullCaption=()=>{const text=Array.from(track.activeCues??[]).map(c=>'text' in c?String(c.text):'').join(' ').replace(/\s+/g,' ').trim();fullCaption.textContent=text;fullCaption.hidden=!fullMasterCaptions||!text}
     track.mode='hidden';track.oncuechange=()=>{refreshFullCaption();cleanPaint()};refreshFullCaption()
    }
   }
   // Only the title's explicit Try button can start the first clip on entry.
   // A normal course visit stays on the new cover until the player hits Play.
   queueMicrotask(()=>{
    if(!active())return
    if(sameSource&&video.readyState>=1)position()
    if(recoveryResume){
     recoveryResume=false
     attemptPlayback(false)
     return
    }
    if(launchAutoplay){
     launchAutoplay=false
     attemptPlayback(true,true)
     return
    }
    if(!chainMentorPlayback||document.hidden)return
    const connection=(navigator as Navigator & {connection?:{saveData?:boolean;effectiveType?:string}}).connection
    if(!connection?.saveData&&!/2g$/.test(connection?.effectiveType??''))attemptPlayback(true)
   })
   return
  }
  clearMentorSource()
  const scene=node('canvas','st-art');scene.width=720;scene.height=540;scene.setAttribute('role','img');scene.setAttribute('aria-label',(__STUDIO_TITLE__&&beat.cutaway)?describeCutaway(beat.cutaway,beat.cutawayStage):beat.campusChart ? campusChartDescription+(beat.campusChart==='replay' ? ' Later closes are 101, then 98.' : '') : beat.labels.replaceAll('|',', '))
  const presenter=showMentorFilm?campusPresenter(f.id,beat.text,scene,o.junior,i,!guided):undefined
  const g=scene.getContext('2d',{alpha:!!presenter})!
  const visual=presenter?.stage??scene
  const panel=node('article','st-story'),copy=node('div','st-copy')
  copy.append(node('small','',(replay>=0?'Replay · your clue':(o.junior?'':teenLessons.includes(f.id)?'13+ · ':'18+ city · ')+beat.level)))
  const heading=guided?.chapters[i]??beat.heading
  if(heading!==f.title)copy.append(node('h3','',heading))
  const caption=node('p','',beat.text);caption.dir='auto';copy.append(caption)
  if(plannedP2PMentor&&(i===4||i===5))copy.append(node('small','st-note','Updated text · no recording for this card yet.'))
  if(replay>=0){
   const hint=guided?.nudges[replay]??f.checks[replay]!.hint
   if(hint!==beat.text)copy.append(node('p','st-hint',hint))
  }
  if(beat.ha&&beat.yo){
   const tip=node('div','st-translation')
   for(const [label,text,code] of [['Hausa',beat.ha,'ha'],['Yorùbá',beat.yo,'yo']] as const)tip.append(btn(label,()=>{const line=node('p','st-hint',text);line.lang=code;tip.querySelector('p')?.remove();tip.append(line)}))
   copy.append(tip)
  }
  panel.append(visual,copy);root.append(panel);guide()
  back=()=>{replay=-1;if(i>0)paint(i-1);else if(o.finish)exit(o.back);else paint(0)}
  next=()=>{if(replay>=0){const q=replay;replay=-1;check(q,true)}else advance()}
  const following=f.beats[at+1]
  const connection=(navigator as Navigator & {connection?:{saveData?:boolean;effectiveType?:string}}).connection
  // The current narration never waits on prefetch. Warm only the next recording after
  // playback begins, and respect Data Saver and 2G.
  const warmNext=guided&&following&&replay<0&&!connection?.saveData&&!/2g$/.test(connection?.effectiveType??'')
   ?()=>prefetchVoice([following.text]):undefined
  const motion=!guided||!matchMedia('(prefers-reduced-motion: reduce)').matches
  let shown=''
  const clip=playback.play(beat.text,meter,t=>{
   if(guided){
    const cue=internetCue(at,t)
    if(cue.title!==shown){shown=cue.title;scene.setAttribute('aria-label',cue.title+'. '+cue.detail)}
   }
   drawBeat(g,t,at,motion,!!presenter)
  },next,warmNext,presenter?.sync)
  const {toggle}=clip
  pause=clip.pause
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
  const pair=node('div','st-practice-tools')
  const foot=node('div','st-foot')
  if(o.finish && !o.junior && !o.standaloneStarter){
   const links=practiceLinks(f.id,()=>exit(o.leave))
   links.ontoggle=()=>{if(links.open)pause()}
   pair.append(links)
  }
  if(!o.junior)addWorkshop(foot,f.id,pause)
  if(o.group)foot.append(btn('Group',()=>exit(()=>o.group!(()=>paint(i)))))
  if(o.certificate)foot.append(btn('Certificate',()=>exit(o.certificate!)))
  const details=node('details','st-more');details.append(node('summary','','Notes'),node('p','',f.sources),...(beat.level==='LIFE SKILLS'?[]:[node('p','','Practice only. No financial advice.')]))
  details.ontoggle=()=>{if(details.open)pause()}
  for(const [name,url] of readingFor(f.id)){
   const link=node('a','',name);link.href=url;link.rel='noopener noreferrer';link.target='_blank';details.append(link)
  }
  if(o.ask)details.append(o.ask)
  if(!o.junior)pair.append(details)
  if(pair.childElementCount)tools.append(pair)
  if(foot.childElementCount)tools.append(foot)
  visual.onclick=()=>toggle.click()

 }
 let x=0,y=0,start=0
 root.addEventListener('touchstart',e=>{x=e.touches[0]!.clientX;y=e.touches[0]!.clientY;start=root.scrollTop},{passive:true})
 root.addEventListener('touchend',e=>{
  const t=e.changedTouches[0]!,dy=t.clientY-y
  if(__STUDIO_TITLE__||(e.target as Element).closest('.st-transport,.st-mentor-video-pilot,.gd-study-bubble')||root.querySelector('details[open]'))return
  if(Math.abs(dy)<55||Math.abs(dy)<Math.abs(t.clientX-x)||Math.abs(start-root.scrollTop)>6)return
  if(dy<0)next();else back()
 },{passive:true})
 let wheel=0
 root.addEventListener('wheel',e=>{
  if(__STUDIO_TITLE__||root.querySelector('details[open]')||Math.abs(e.deltaY)<20||performance.now()-wheel<520||root.scrollHeight>root.clientHeight+4)return
  wheel=performance.now();e.deltaY>0?next():back()
 },{passive:true})
 root.onkeydown=e=>{
  if(__STUDIO_TITLE__||(e.target as Element).closest('.st-mentor-video-pilot'))return
  if(root.querySelector('details[open]'))return
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();e.stopPropagation();e.key==='ArrowDown'?next():back()}
 }
 const pos=Number(params.get('clip'))-1
 paint(params.get('lesson')===f.id&&Number.isInteger(pos)&&pos>=0&&pos<f.beats.length?pos:0)
 return root
}
