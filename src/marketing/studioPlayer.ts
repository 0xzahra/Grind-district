import './studio.css'
import { film, topics, type Film } from './course.ts'
import { illustrate } from './studioCanvas.ts'
import { movie, readingTime } from './studioVideo.ts'

type Options={
 back:()=>void; leave:()=>void; start?:number; certificate?:()=>void
 finish?:(picks:number[],missed:Set<number>)=>void
}
export function node<K extends keyof HTMLElementTagNameMap>(tag:K,cls='',s=''){
 const el=document.createElement(tag);el.className=cls;el.textContent=s;return el
}
function btn(s:string,fn:()=>void,cls=''){
 const el=node('button',cls,s);el.type='button';el.onclick=fn;return el
}
function get(key:string){try{return localStorage.getItem(key)}catch{return null}}
function put(key:string,value:string){try{localStorage.setItem(key,value)}catch{/* device storage unavailable */}}
const shareUrl=(i:number)=>location.origin+'/marketing.html?clip='+(i+1)
function download(film:Film,i:number){
 const dlg=node('dialog','studio-modal'),panel=node('div','studio')
 const abort=new AbortController()
 let url=''
 const title=node('strong','',film.title),msg=node('div','st-note','Vertical video with captions and a Grind District watermark. Keep this tab open while it plays through.')
 const actions=node('div','st-actions')
 const close=btn('Close',()=>dlg.close())
 dlg.onclose=()=>{abort.abort();if(url)URL.revokeObjectURL(url);dlg.remove()}
 const save=async(one:number|null)=>{
  actions.replaceChildren();msg.textContent='Preparing video…';close.textContent='Cancel'
  try{
   const file=await movie(film,one,abort.signal,t=>msg.textContent=t+' · keep this tab open')
   if(abort.signal.aborted)return
   url=URL.createObjectURL(file)
   const a=node('a','st-go','Save '+file.name.split('.').pop()!.toUpperCase());a.download=file.name;a.href=url
   actions.append(a)
   if(navigator.canShare?.({files:[file]}))actions.append(btn('Save or share',()=>void navigator.share({files:[file]}).catch(()=>{})))
   msg.textContent='Ready · '+(file.size/1e6).toFixed(1)+' MB. On iPhone, select Save Video or Save to Files.'
  }catch(e){msg.textContent=e instanceof Error?e.message:'Video export failed. Try again.';actions.append(btn('Try again',()=>void save(one)))}
  close.textContent='Close'
 }
 actions.append(btn('This clip',()=>void save(i)),btn('Full lesson',()=>void save(null),'st-go'))
 panel.append(title,msg,actions,close);dlg.append(panel);document.body.append(dlg);dlg.showModal()
}
export function studio(o:Options){
 const f=film
 const root=node('section','studio');root.setAttribute('aria-label',f.title);root.tabIndex=-1
 const picks:number[]=f.checks.map(()=>-1),missed=new Set<number>(),skipped=new Set<number>()
 let i=0,replay=-1,paused=matchMedia('(prefers-reduced-motion: reduce)').matches,epoch=0,raf=0,timer=0
 let next=()=>{},back=()=>{}
 function stop(){
  ++epoch;cancelAnimationFrame(raf);clearTimeout(timer)

 }
 function reset(){
  if(root.contains(document.activeElement))root.focus({preventScroll:true})
  stop();root.replaceChildren()
  for(let p:HTMLElement|null=root;p;p=p.parentElement){if(p.scrollTop)p.scrollTop=0;if(p.id==='sheet')break}
 }
 const exit=(fn:()=>void)=>{stop();fn()}
 const top=()=>{
  const nav=node('div','st-nav')
  nav.append(btn(o.finish?'‹ Path':'‹ City',()=>exit(o.back)),node('span','st-title',f.title),btn('Exit',()=>exit(o.leave)))
  nav.lastElementChild!.setAttribute('aria-label','Exit lesson')
  root.append(nav)
  const meter=node('div','st-meter')
  f.beats.forEach((_,j)=>meter.append(node('i',i===j?'current':picks[j]!>=0?'done':'')))
  root.append(meter)
  return meter.querySelector<HTMLElement>('.current')!
 }
 const status=node('div','st-status');status.setAttribute('role','status')
 function social(){
  const row=node('div','st-social')
  const likeKey='gd.liked.marketing.'+(i+1)
  let liked=get(likeKey)==='1'
  const like=btn('',()=>{liked=!liked;put(likeKey,liked?'1':'0');sync()})
  function sync(){like.textContent=liked?'♥ Liked':'♡ Like';like.setAttribute('aria-pressed',String(liked))}
  sync()
  row.append(like,btn('Share',async()=>{
   pause()
   const url=shareUrl(i)
   if(navigator.share)try{await navigator.share({title:f.beats[i]!.heading,url});return}catch(e){if((e as Error).name==='AbortError')return}
   try{await navigator.clipboard.writeText(url);status.textContent='Clip link copied'}catch{const a=node('input');a.readOnly=true;a.value=url;status.replaceChildren(a);a.select()}
  }),btn('↓ Download',()=>{pause();download(f,i)}))
  root.append(row,status)
 }
 let pause=()=>{}
 function end(){
  reset();status.replaceChildren();top();pause=()=>{};back=()=>paint(i);next=()=>{}
  const missing=picks.findIndex(p=>p===-1)
  const panel=node('div','st-panel')
  panel.append(node('small','',missing<0?'Track complete':'Your progress'),node('h3','',f.title),
   node('p','','Write one sentence naming the person you help and what changes for them. Share one example with permission.'))
  panel.append(node('strong','',picks.filter(n=>n>=0).length+' / '+picks.length+' decisions solved'))
  if(missing>=0)panel.append(btn('Finish remaining clips',()=>{skipped.clear();retryOnly=true;paint(missing)},'st-go'))

  if(o.certificate)panel.append(btn('View certificate',()=>exit(o.certificate!),'st-go'))
  if(!o.finish)panel.append(node('p','st-note','This shared page is for practice. Complete all 14 decisions inside Campus for your certificate and CV line.'))
  panel.append(btn(o.finish?'Your path':'Open the city',o.back),btn('Replay lesson',()=>{picks.fill(-1);skipped.clear();replay=-1;retryOnly=false;paint(0)}))
  root.append(panel);social()
  if(o.finish&&missing<0)o.finish(picks.slice(),missed)
 }
 function advance(){
  if(picks[i]===-1&&!skipped.has(i)){check(i);return}
  if(i+1<f.beats.length)paint(i+1);else end()
 }
 let retryOnly=false
 function check(q:number){

  i=q;reset();status.replaceChildren();top()
  const quiz=f.checks[q]!,panel=node('div','st-panel')
  const mini=node('canvas','st-mini');mini.width=720;mini.height=540
  illustrate(mini.getContext('2d')!,f.beats[i]!,4,i)
  panel.append(mini,node('small','','Your move · '+(q+1)+' / '+picks.length),node('h3','',quiz.prompt))
  const reward=node('div','st-reward');reward.setAttribute('role','status')
  quiz.choices.forEach((s,k)=>{
   const choice=btn(s,()=>{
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
  panel.append(reward,btn('Skip practice',()=>{skipped.add(q);if(retryOnly)end();else advance()},'st-skip'))
  root.append(panel);pause=()=>{};next=()=>{};back=()=>{replay=q;paint(i)}
  const more=node('div','st-foot')
  more.append(btn('Replay clue',back))
  if(!retryOnly)more.append(btn('Watch only',()=>{picks.forEach((p,j)=>{if(p<0)skipped.add(j)});advance()}))
  root.append(more);social()
 }
 function paint(at:number){

  reset();status.replaceChildren()
  i=at;const beat=f.beats[i]!,my=epoch

  const meter=top()
  const scene=node('canvas','st-art');scene.width=720;scene.height=540;scene.setAttribute('aria-label',beat.labels.replaceAll('|',', '))
  const g=scene.getContext('2d',{alpha:false})!
  const panel=node('article','st-story'),copy=node('div','st-copy')
  copy.append(node('small','',(replay>=0?'Replay · your clue':beat.level)+'   /   '+(i+1)+' of '+f.beats.length))
  if(beat.heading!==f.title)copy.append(node('h3','',beat.heading))
  copy.append(node('p','',beat.text))
  if(replay>=0&&f.checks[replay]!.hint!==beat.text)copy.append(node('p','st-hint',f.checks[replay]!.hint))
  panel.append(scene,copy);root.append(panel)
  let elapsed=0,last=performance.now(),lastDraw=-100
  const controls=node('div','st-controls')
  back=()=>{replay=-1;if(i>0)paint(i-1);else exit(o.back)}
  next=()=>{if(replay>=0){const q=replay;replay=-1;check(q)}else advance()}
  const toggle=btn('',()=>{paused=!paused;sync()})
  function sync(){
   toggle.textContent=paused?'Play':'Pause'
   last=performance.now()
   cancelAnimationFrame(raf)
   if(!paused)raf=requestAnimationFrame(tick)
  }
  pause=()=>{paused=true;sync()}
  const skip=btn(replay>=0?'Retry':skipped.has(i)||picks[i]!>=0?'Next ↑':'Your move',next,'st-go')
  controls.append(btn('‹',back),toggle,skip)
  controls.firstElementChild!.setAttribute('aria-label','Previous clip')
  root.append(controls);social()
  const foot=node('div','st-foot')
  const chapters=node('details','st-more')
  chapters.append(node('summary','','Topics'))
  topics.forEach((label,j)=>{
   const row=node('div','st-actions')
   for(const k of [2*j,2*j+1])row.append(btn((picks[k]!>=0?'✓ ':'')+f.beats[k]!.level,()=>{replay=-1;retryOnly=false;skipped.delete(k);paint(k)}))
   chapters.append(node('strong','',label),row)
  })
  chapters.ontoggle=()=>{if(chapters.open)pause()}
  foot.append(chapters)
  if(!o.finish)foot.append(btn('Earn on Campus',()=>exit(o.back)))
  if(o.certificate)foot.append(btn('Certificate',()=>exit(o.certificate!)))
  root.append(foot)
  scene.onclick=()=>toggle.click()
  function tick(now:number){
   if(epoch!==my||paused||!root.isConnected)return
   if(document.hidden){pause();return}
   elapsed+=Math.min(.12,(now-last)/1000);last=now
   const duration=readingTime(beat.text)
   if(now-lastDraw>49){illustrate(g,beat,elapsed,i);lastDraw=now;meter.style.setProperty('--at',Math.min(100,elapsed/duration*100)+'%')}
   if(elapsed>=duration){next();return}
   raf=requestAnimationFrame(tick)
  }
  illustrate(g,beat,paused?5.5:0,i)
  if(!root.isConnected)window.setTimeout(()=>{if(epoch===my&&root.isConnected)sync()},0);else sync()
 }
 let x=0,y=0,start=0
 root.addEventListener('touchstart',e=>{x=e.touches[0]!.clientX;y=e.touches[0]!.clientY;start=root.scrollTop},{passive:true})
 root.addEventListener('touchend',e=>{
  const t=e.changedTouches[0]!,dy=t.clientY-y
  if(root.querySelector('details[open]'))return
  if(Math.abs(dy)<55||Math.abs(dy)<Math.abs(t.clientX-x)||Math.abs(start-root.scrollTop)>6)return
  if(dy<0)next();else back()
 },{passive:true})
 let wheel=0
 root.addEventListener('wheel',e=>{
  if(Math.abs(e.deltaY)<20||performance.now()-wheel<520||root.scrollHeight>root.clientHeight+4)return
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
