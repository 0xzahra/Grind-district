import './wrapped2026.css'
import { rhythmClock } from './studyRhythmView.ts'
import { recapScope } from './dayRecap.ts'
import type { Wrapped2026Data } from './wrapped2026Data.ts'
import { WRAPPED_LOGO, WRAPPED_ART, WRAPPED_DOMAIN, WRAPPED_URL, wrappedHeadline, wrappedPortraitSource, wrappedScenes, type WrappedBook } from './wrapped2026Design.ts'

export type Wrapped2026Options=Readonly<{
 /** Use the existing game-rendered PNG/WebP, never a social or wallet avatar URL. */
 avatarSrc?:string
 /** Called only when the player opts to include the city portrait. */
 captureAvatar?:()=>string|null
 /** For callers doing asynchronous avatar rendering: capture the owner before loading. */
 isCurrent?:()=>boolean
 /** Opens another recorded year when the player switches years. */
 loadYear?:(year:number)=>Wrapped2026Data
 onClose?:()=>void
}>
const make=<K extends keyof HTMLElementTagNameMap>(tag:K,cls='',s='')=>{
 const e=document.createElement(tag);e.className=cls;e.textContent=s;return e
}
function action(text:string,fn:()=>void,cls=''){
 const e=make('button','gd-w26-button '+cls,text);e.type='button';e.onclick=fn;return e
}
const line=(value:string,max:number)=>value.replace(/\s+/g,' ').trim().slice(0,max)
let closeCurrent:(()=>void)|undefined
export function openWrapped2026(data:Wrapped2026Data,opts:Wrapped2026Options={}):()=>void{
 if(opts.isCurrent&&!opts.isCurrent())return ()=>{}
 closeCurrent?.()
 const openedFor=recapScope()
 const ownsSnapshot=()=>recapScope()===openedFor&&(opts.isCurrent?.()??true)
 const originFocus=document.activeElement instanceof HTMLElement?document.activeElement:undefined
 const m=matchMedia('(prefers-reduced-motion: reduce)')
 let savedAvatar=wrappedPortraitSource(opts.avatarSrc)
 let reduced=m.matches,withAvatar=false,index=0,active:AbortController|undefined,downloadUrl:string|undefined
 let manualReduced=false,closed=false,xStart=0,yStart=0,accountTimer=0
 const date=new Date(data.through+'T12:00:00Z')
 const day=Number.isNaN(+date)?String(data.year):new Intl.DateTimeFormat(undefined,{month:'long',day:'numeric',year:'numeric',timeZone:'UTC'}).format(date)
 const nf=new Intl.NumberFormat(undefined)
 const roundedMinutes=data.hours===null?0:Math.round(data.hours*60)
 const timeValue=roundedMinutes<60?(roundedMinutes?nf.format(roundedMinutes)+' min':'<1 min'):
  nf.format(Math.floor(roundedMinutes/60))+'h'+(roundedMinutes%60?' '+nf.format(roundedMinutes%60)+'m':'')
 const facts=[
  ...(data.lessons>0?[{label:'Campus lessons completed',value:nf.format(data.lessons),detail:'Distinct lessons in the dated history'}]:[]),
  ...(data.hours!==null&&data.hours>0?[{label:'Active play',value:timeValue}]:[]),
  ...(data.activities>0?[{label:'Playground practice actions',value:nf.format(data.activities),detail:'Recorded sandbox actions'}]:[]),
  ...data.metrics,
 ].slice(0,6).map(item=>({label:line(item.label,55),value:line(item.value,35),detail:item.detail?line(item.detail,72):undefined})).filter(x=>x.label&&x.value)
 const months=new Intl.DateTimeFormat(undefined,{month:'long',timeZone:'UTC'})
 const dated=data.highlights.filter(x=>Number.isInteger(x.month)&&x.month>=1&&x.month<=12)
 const moments=(dated.length>6?Array.from({length:6},(_,i)=>dated[Math.round(i*(dated.length-1)/5)]!):dated)
  .map(x=>({when:months.format(new Date(Date.UTC(data.year,x.month-1,12))),title:line(x.title,70),detail:x.detail?line(x.detail,100):undefined})).filter(x=>x.title)
 const empty=!facts.length&&!moments.length&&!data.rhythm
 const cutoff='Through ' + day
 const coverage='Recorded activity · '+cutoff
 const book:WrappedBook={year:data.year,cutoff,coverage,facts,moments,rhythm:data.rhythm}
 const edition=data.year+' Wrapped'
 const scenes=wrappedScenes(book)
 const root=make('dialog','gd-w26')
 const titleId='gd-w26-title', stageId='gd-w26-stage'
 root.setAttribute('aria-labelledby',titleId)
 const shell=make('div','gd-w26-shell')
 const head=make('div','gd-w26-head')
 const brand=make('div','gd-w26-edition')
 brand.append(make('h2','',edition));brand.querySelector('h2')!.id=titleId
 const close=action('×',()=>finish(),'gd-w26-close')
 close.setAttribute('aria-label','Close '+edition)
 head.append(brand,close)
 const years=(data.years??[]).filter(y=>Number.isInteger(y))
 if(opts.loadYear&&years.length>1){
  const picker=make('div','gd-w26-years');picker.setAttribute('role','group');picker.setAttribute('aria-label','Choose a Wrapped year')
  for(const y of years){
   const b=action(String(y),()=>{
    if(y===data.year||!ownsSnapshot())return
    const load=opts.loadYear!
    finish()
    openWrapped2026(load(y),opts)
   },'gd-w26-year')
   b.setAttribute('aria-pressed',String(y===data.year))
   b.setAttribute('aria-label',y+' Wrapped')
   picker.append(b)
  }
  head.insertBefore(picker,close)
 }
 const layout=make('div','gd-w26-layout')
 const main=make('div','gd-w26-main')
 const stage=make('section','gd-w26-stage');stage.id=stageId
 stage.setAttribute('aria-label','Current yearbook chapter')
 const prev=action('←',()=>go(index-1),'gd-w26-arrow');prev.setAttribute('aria-label','Previous chapter')
 const next=action('Next →',()=>go(index+1),'gd-w26-next')
 const chapter=make('div','gd-w26-chapters');chapter.setAttribute('aria-label','Choose a chapter')
 chapter.setAttribute('role','group')
 const dots=scenes.map((scene,i)=>{
  const dot=action(String(i+1).padStart(2,'0'),()=>go(i),'gd-w26-dot')
  dot.setAttribute('aria-label',(i+1)+': '+wrappedHeadline(scene));dot.setAttribute('aria-controls',stageId);chapter.append(dot);return dot
 })
 const transport=make('nav','gd-w26-transport');transport.setAttribute('aria-label','Wrapped playback')
 transport.append(prev,chapter,next)
 main.append(stage,transport)
 const aside=make('aside','gd-w26-aside')
 const count=make('p','gd-w26-week',coverage)
 const sub=make('h3','','Save your Wrapped')
 const info=make('p','gd-w26-meta',empty?'There’s not enough dated activity in this save to create a personal recap yet.':'Save a summary picture or a film that plays through every chapter.')
 const buttons=make('div','gd-w26-downloads')
 const png=action('Make summary picture',()=>void generate('picture'),'gd-w26-export-main')
 const movie=action('Make motion video',()=>void generate('video'))
 const cancel=action('Cancel video',()=>active?.abort(),'gd-w26-cancel');cancel.hidden=true
 png.disabled=movie.disabled=empty
 buttons.append(png,movie,cancel)
 const progress=make('progress','gd-w26-progress');progress.max=1;progress.value=0;progress.hidden=true;progress.setAttribute('aria-label','Video preparation progress')
 const status=make('p','gd-w26-status');status.setAttribute('role','status')
 const output=make('section','gd-w26-output');output.hidden=true;output.setAttribute('aria-label','Preview and download')
 const motion=action('',()=>{
  manualReduced=true;reduced=!reduced;paint(false)
 },'gd-w26-motion')
 const prefs=make('div','gd-w26-prefs')
 prefs.append(motion)
 if(savedAvatar||opts.captureAvatar){
  const label=make('label','gd-w26-avatar-toggle')
  const box=make('input');box.type='checkbox'
  box.onchange=()=>{
   if(!ownsSnapshot()){finish();return}
   active?.abort();resetOutput()
   if(box.checked&&!savedAvatar&&opts.captureAvatar){
    try {savedAvatar=wrappedPortraitSource(opts.captureAvatar()??undefined)}catch{/* WebGL can be lost */}
    if(!ownsSnapshot()){finish();return}
   }
   withAvatar=box.checked&&!!savedAvatar
   if(box.checked&&!savedAvatar){box.checked=false;status.textContent='Could not capture your avatar. You can still save your recap.'}
   paint(false)
  }
  label.append(box,document.createTextNode('Include my game avatar'));prefs.append(label)
 }
 const factsNote=make('details','gd-w26-note');const label=make('summary','','What’s included?')
 factsNote.append(label,make('p','','This edition uses the dated '+data.year+' activity available in this save. It may miss activity on other devices, deleted or undated history. An omitted category doesn’t mean zero. Exports show the displayed recap, including aggregate study rhythm when recorded, without individual lesson timestamps, your username, email or wallet address. Nothing is posted automatically.'))
 aside.append(sub,count,info,buttons,progress,status,output,prefs,factsNote)
 layout.append(main,aside)
 const announce=make('p','gd-w26-sr');announce.setAttribute('aria-live','polite')
 shell.append(head,layout,announce)
 root.append(shell)
 function resetOutput(){
  if(downloadUrl)URL.revokeObjectURL(downloadUrl);downloadUrl=undefined
  output.replaceChildren();output.hidden=true
 }
 function finish(){
  if(closed)return
  closed=true;active?.abort();m.removeEventListener('change',systemMotion);resetOutput()
  clearInterval(accountTimer);window.removeEventListener('gd-auth-changed',ownerChanged)
  window.removeEventListener('storage',ownerChanged);window.removeEventListener('focus',ownerChanged)
  document.removeEventListener('visibilitychange',ownerChanged)
  root.close();root.remove();if(closeCurrent===finish)closeCurrent=undefined
  if(originFocus?.isConnected)originFocus.focus({preventScroll:true})
  opts.onClose?.()
 }
 function ownerChanged(){if(!ownsSnapshot())finish()}
 function systemMotion(e:MediaQueryListEvent){if(!manualReduced){reduced=e.matches;paint(false)}}
 function go(to:number){
  if(to<0||to>=scenes.length||to===index)return
  index=to;paint(true)
  // Prev/next can disable on an endpoint; leave keyboard focus in the same control group.
  if(document.activeElement===prev&&prev.disabled||document.activeElement===next&&next.disabled)dots[index]?.focus({preventScroll:true})
 }
 function paint(useAnimation:boolean){
  const s=scenes[index]!
  root.dataset.motion=reduced?'off':'on'
  stage.dataset.theme=s.theme
  stage.dataset.scene=s.key
  if(s.hero)stage.dataset.hero='true';else delete stage.dataset.hero
  const inner=make('div','gd-w26-inner'+(!reduced&&useAnimation?' gd-w26-enter':''))
  const body=make('div','gd-w26-content')
  const strap=make('div','gd-w26-strap')
  const logo=make('img','gd-w26-logo');logo.src=WRAPPED_LOGO;logo.alt='Grind District';logo.draggable=false
  const indicators=make('span','gd-w26-indicators')
  indicators.setAttribute('aria-label', 'Chapter '+(index+1)+' of '+scenes.length)
  for(let i=0;i<scenes.length;i++){
   const dot=make('i');if(i===index)dot.dataset.current='true';indicators.append(dot)
  }
  strap.append(logo,indicators)
  const title=make('h3','gd-w26-heading')
  title.append(document.createTextNode(s.title+' '),make('span','gd-w26-accent',s.accent))
  body.append(title,make('p','gd-w26-dek',empty&&index===0?'No dated '+data.year+' activity was found in this save yet.':s.detail))
  if(s.rhythm){body.append(rhythmClock(s.rhythm));const hint=make('p','gd-w26-dek','Recorded study activity is not a measurement of brain activity.');body.append(hint)}
  if(s.facts.length){
   const stats=make('dl','gd-w26-stats')
   for(const fact of s.facts){
    const row=make('div','gd-w26-stat')
    const key=make('dt','',fact.label),value=make('dd','gd-w26-value',fact.value)
    row.append(key,value);if(fact.detail)row.append(make('dd','gd-w26-detail',fact.detail))
    stats.append(row)
   }
   body.append(stats)
  }
  if(s.moments.length){
   const notes=make('ol','gd-w26-timeline')
   for(const record of s.moments){
    const note=make('li')
    note.append(make('small','',record.when),make('strong','',record.title))
    if(record.detail)note.append(make('p','',record.detail));notes.append(note)
   }
   body.append(notes)
  }
  const picture=make('div','gd-w26-picture')
  if(s.art){
   const city=make('img','gd-w26-city');city.src=WRAPPED_ART[s.art];city.alt='';city.draggable=false;picture.append(city)
  }
  if(s.showAvatar&&withAvatar&&savedAvatar){
   const avatar=make('img','gd-w26-avatar');avatar.src=savedAvatar;avatar.alt='Your in-game avatar';picture.append(avatar)
  }
  const foot=make('div','gd-w26-foot')
  const seal=make('span','',s.hero?'City yearbook '+data.year:s.label)
  const link=make('a','',WRAPPED_DOMAIN);link.href=WRAPPED_URL;link.target='_blank';link.rel='noopener noreferrer'
  foot.append(seal,link)
  inner.append(strap,body)
  if(picture.childElementCount)inner.append(picture)
  inner.append(foot);stage.replaceChildren(inner)
  prev.disabled=index===0
  next.disabled=index===scenes.length-1
  next.textContent=next.disabled?'End of recap':'Next →'
  for(const [i,dot] of dots.entries()){if(index===i)dot.setAttribute('aria-current','step');else dot.removeAttribute('aria-current')}
  motion.textContent=reduced?'Motion: off':'Motion: on';motion.setAttribute('aria-pressed',String(!reduced))
  if(useAnimation)announce.textContent='Chapter '+(index+1)+' of '+scenes.length+': '+wrappedHeadline(s)
 }
 async function generate(kind:'picture'|'video'){
  if(empty||active||closed)return
  if(!ownsSnapshot()){finish();return}
  const run=new AbortController();active=run
  png.disabled=movie.disabled=true
  resetOutput()
  status.textContent=kind==='picture'?'Preparing your picture…':'Making your motion recap. Keep this tab open.'
  try{
   const api=await import('./wrapped2026Export.ts')
   run.signal.throwIfAborted()
   if(kind==='video'&&!api.wrappedVideoType())throw Error('Video export isn’t supported in this browser. You can still save your summary picture.')
   progress.hidden=kind==='picture';cancel.hidden=kind==='picture';progress.value=0
   const payload={book,scenes,avatarSrc:withAvatar?savedAvatar:undefined,reduced}
   const file=kind==='picture'?await api.wrappedPng(payload,run.signal):
    await api.wrappedVideo(payload,run.signal,p=>{progress.value=p})
   if(closed||run.signal.aborted)return
   if(!ownsSnapshot()){finish();return}
   downloadUrl=URL.createObjectURL(file)
   const fmt=kind==='picture'?'PNG':file.type.includes('mp4')?'MP4':'WebM'
   if(kind==='picture'){
    const image=make('img','gd-w26-preview');image.src=downloadUrl;image.alt='Your finished '+edition+' summary';output.append(image)
   }else{
    const player=make('video','gd-w26-preview');player.src=downloadUrl;player.controls=true;player.playsInline=true;player.preload='metadata';player.setAttribute('aria-label','Preview your silent motion recap');output.append(player)
   }
   const save=make('a','gd-w26-button gd-w26-export-main','Download '+fmt)
   save.href=downloadUrl;save.download=file.name
   save.onclick=e=>{if(!ownsSnapshot()){e.preventDefault();finish()}}
   output.append(save)
   const shareData={files:[file],title:'My Grind District '+edition,text:'Make your own: '+WRAPPED_URL}
   try{
    if(navigator.share&&navigator.canShare?.(shareData))output.append(action('Share file',()=>{
     if(!ownsSnapshot()){finish();return}
     void navigator.share(shareData).catch(err=>{if(err?.name!=='AbortError')status.textContent='The share sheet couldn’t open. Download the file instead.'})
    }))
   }catch{/* native file sharing is optional */}
   output.hidden=false
   status.textContent=kind==='picture'?'Picture ready. Preview before downloading or sharing.':fmt+' ready. Preview your silent motion recap, then save it.'
  }catch(err){if(!closed)status.textContent=run.signal.aborted?'Export canceled.':err instanceof Error?err.message:'Could not make this export.'}
  finally{if(active===run)active=undefined;progress.hidden=cancel.hidden=true;png.disabled=movie.disabled=empty}
 }
 root.addEventListener('cancel',e=>{e.preventDefault();finish()})
 root.addEventListener('close',()=>{if(!closed)finish()})
 root.addEventListener('keydown',e=>{
  if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||(e.target instanceof HTMLElement&&e.target.closest('video,input,summary,a')))return
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.stopPropagation();e.preventDefault();go(index+(e.key==='ArrowLeft'?-1:1))}
 })
 stage.addEventListener('touchstart',e=>{if(e.touches.length===1){xStart=e.touches[0]!.clientX;yStart=e.touches[0]!.clientY}},{passive:true})
 stage.addEventListener('touchend',e=>{
  if(e.changedTouches.length!==1||e.touches.length)return
  const t=e.changedTouches[0]!,dx=t.clientX-xStart,dy=t.clientY-yStart
  if(Math.abs(dx)>=60&&Math.abs(dx)>Math.abs(dy)*1.65)go(index+(dx<0?1:-1))
 },{passive:true})
 m.addEventListener('change',systemMotion)
 window.addEventListener('gd-auth-changed',ownerChanged)
 window.addEventListener('storage',ownerChanged);window.addEventListener('focus',ownerChanged)
 document.addEventListener('visibilitychange',ownerChanged)
 accountTimer=window.setInterval(ownerChanged,750)
 closeCurrent=finish;paint(true)
 document.body.append(root);root.showModal();close.focus({preventScroll:true})
 return finish
}
