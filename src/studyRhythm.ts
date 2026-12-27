import { localDayKey, recapScope, recapStamp, timeLabel } from './dayRecap.ts'
import { SKILL_META, type SkillId } from './logic.ts'

// Private on-device learning diary. No answers, text, identifiers, or telemetry leave the device.
// Local wall-clock date/hour are captured at the moment of study, not inferred from old passes.
export type StudyBucket = { ms: number; sessions: number; checks: number; correct: number; questions: number }
export type StudyEvent = { at: number; local: string; lesson: SkillId; kind: 'opened' | 'completed'; correct?: number; questions?: number }
export type StudyBook = { reset: string; through: number; days: Record<string, Record<string, StudyBucket>>; events: StudyEvent[] }
const emptyBucket = (): StudyBucket => ({ ms:0,sessions:0,checks:0,correct:0,questions:0 })
const blank = (reset:string):StudyBook => ({reset,through:0,days:{},events:[]})
const key = (scope:string) => 'gd.study-rhythm.v1.' + scope.slice('gd.day.v1.'.length)
const dayValid = (s:string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && Number.isFinite(Date.parse(s+'T00:00:00Z')) && new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s
const n = (v:unknown,max=100_000) => typeof v==='number' && Number.isSafeInteger(v) && v>=0 && v<=max ? v : 0
const hour = (at:number) => new Date(at).getHours()
const localStamp = (at:number) => {const d=new Date(at);return localDayKey(at)+' '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')}
const bucket=(book:StudyBook,at:number)=> (book.days[localDayKey(at)]??={})[hour(at)]??=emptyBucket()
function read(scope:string):StudyBook {
 const reset=recapStamp(scope), out=blank(reset)
 try {
  const raw=JSON.parse(localStorage.getItem(key(scope))??'null') as StudyBook|null
  if(!raw||raw.reset!==reset)return out
  out.through=n(raw.through,Number.MAX_SAFE_INTEGER)
  for(const [day,hours] of Object.entries(raw.days??{})){
   if(!dayValid(day)||!hours||typeof hours!=='object')continue
   for(const [h,b] of Object.entries(hours))if(/^(?:[0-9]|1[0-9]|2[0-3])$/.test(h)&&b){
    const questions=n(b.questions)
    ;(out.days[day]??={})[h]={ms:n(b.ms,7_200_000),sessions:n(b.sessions),checks:n(b.checks),questions,correct:Math.min(questions,n(b.correct))}
   }
  }
  out.events=(Array.isArray(raw.events)?raw.events:[]).filter(e=>e && Number.isSafeInteger(e.at) && e.at>0 && typeof e.local==='string' && /^\d{4}-\d\d-\d\d \d\d:\d\d$/.test(e.local) && Object.hasOwn(SKILL_META,e.lesson) && ['opened','completed'].includes(e.kind)).slice(-120).map(e=>({at:e.at,local:e.local,lesson:e.lesson,kind:e.kind,...(e.kind==='completed'&&n(e.questions)?{questions:n(e.questions),correct:Math.min(n(e.correct),n(e.questions))}:{})}))
 }catch{/* private storage unavailable */}
 return out
}
function write(scope:string,book:StudyBook){try{localStorage.setItem(key(scope),JSON.stringify(book))}catch{/* no persisted claim */}}
export function clearStudyRhythm(scope:string){try{localStorage.removeItem(key(scope))}catch{/* stamp still prevents old reads */}}
export function addStudySpan(book:StudyBook,from:number,to:number){
 if(!Number.isSafeInteger(from)||!Number.isSafeInteger(to)||to<=from||to-from>30_000)return
 from=Math.max(from,book.through);if(from>=to)return
 book.through=to
 // Split across real minute boundaries; local dates/hours follow device timezone (including DST).
 while(from<to){const end=Math.min(to,(Math.floor(from/60_000)+1)*60_000);const b=bucket(book,from);b.ms=Math.min(7_200_000,b.ms+end-from);from=end}
}
export function addStudyEvent(book:StudyBook,at:number,lesson:SkillId,kind:StudyEvent['kind'],correct?:number,questions?:number){
 if(!Number.isSafeInteger(at)||at<=0||!Object.hasOwn(SKILL_META,lesson))return
 const b=bucket(book,at),q=n(questions,100),c=Math.min(q,n(correct,100))
 if(kind==='opened')b.sessions++
 else if(q){b.checks++;b.questions+=q;b.correct+=c}
 book.events.push({at,local:localStamp(at),lesson,kind,...(kind==='completed'&&q?{correct:c,questions:q}:{})});book.events=book.events.slice(-120)
}
const windows=['Night · 12–6 AM','Morning · 6 AM–12 PM','Afternoon · 12–6 PM','Evening · 6 PM–12 AM'] as const
const weekdays=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']
export type StudySummary = { hours:number[]; sessions:number; ms:number; peak:string|null; peakDay:string|null; peakHour:string|null; windows:{label:string;ms:number;checks:number;accuracy:number|null}[]; best:string|null; low:string|null; events:StudyEvent[] }
export function summarizeStudy(book:StudyBook,year:number,now=Date.now()):StudySummary{
 const hours=Array<number>(24).fill(0), days=Array<number>(7).fill(0), groups=Array.from({length:4},emptyBucket),today=localDayKey(now)
 for(const [d,buckets] of Object.entries(book.days)){
  if(!d.startsWith(year+'-')||d>today||!dayValid(d))continue
  const weekday=new Date(d+'T12:00:00Z').getUTCDay()
  for(const [h,b] of Object.entries(buckets)){
   const i=Number(h);if(!Number.isInteger(i)||i<0||i>23)continue
   const g=groups[Math.floor(i/6)]!;hours[i]!+=b.ms;days[weekday]!+=b.ms
   for(const k of ['ms','sessions','checks','questions','correct'] as const)g[k]+=b[k]
  }
 }
 const max=Math.max(...days),peakDay=max>0&&days.filter(x=>x===max).length===1?weekdays[days.indexOf(max)]!:null
 const peakValue=Math.max(...groups.map(g=>g.ms)),peak=peakValue>0&&groups.filter(g=>g.ms===peakValue).length===1?windows[groups.findIndex(x=>x.ms===peakValue)]!:null
 const maxHour=Math.max(...hours),peakIndex=hours.indexOf(maxHour)
 const formatHour=(i:number)=>`${i%12||12} ${i<12?'AM':'PM'}`
 const peakHour=maxHour>0&&hours.filter(x=>x===maxHour).length===1?`${formatHour(peakIndex)}–${formatHour((peakIndex+1)%24)}`:null
 const qualified=groups.map((g,i)=>({i,score:g.questions?g.correct/g.questions:0,qualified:g.checks>=3&&g.questions>=10})).filter(g=>g.qualified).sort((a,b)=>b.score-a.score)
 const first=qualified[0],last=qualified.at(-1),best=qualified.length>=2&&first&&first.score>qualified[1]!.score?windows[first.i]!:null
 const low=qualified.length>=2&&last&&last.score<qualified.at(-2)!.score?windows[last.i]!:null
 return {hours,sessions:groups.reduce((s,g)=>s+g.sessions,0),ms:hours.reduce((s,h)=>s+h,0),peak,peakDay,peakHour,windows:groups.map((g,i)=>({label:windows[i]!,ms:g.ms,checks:g.checks,accuracy:g.checks>=3&&g.questions>=10?Math.round(g.correct/g.questions*100):null})),best,low,events:book.events.filter(e=>e.local.startsWith(year+'-')&&e.at<=now).slice(-20).reverse()}
}
export function readStudyRhythm(now=Date.now(),year=new Date(now).getFullYear(),scope=recapScope()):StudySummary {
 return summarizeStudy(scope?read(scope):blank(''),year,now)
}
export function studyYears(scope=recapScope()):number[]{return scope?[...new Set(Object.keys(read(scope).days).map(d=>Number(d.slice(0,4))))]:[]}
export const studyTimeLabel=timeLabel

// A lesson session has a captured owner/reset guard. Only visible, focused use counts.
// Render progress is recognized without reading the player's answers or form text.
let stopCurrent:(()=>void)|undefined
export function beginStudyLesson(lesson:SkillId,getScope:()=>string|null,root:HTMLElement){
 stopCurrent?.()
 const scope=getScope(),reset=recapStamp(scope),now=Date.now()
 if(!scope)return {finish:(_c:number,_q:number)=>{},stop:()=>{}}
 let epoch=now,recent=now,stopped=false,done=false,sliderValue='',slider:HTMLInputElement|null=null
 const valid=()=>getScope()===scope&&recapStamp(scope)===reset
 const active=()=>root.isConnected&&document.visibilityState==='visible'&&document.hasFocus()
 const record=(kind:StudyEvent['kind'],c?:number,q?:number)=>{if(!valid())return;const b=read(scope);addStudyEvent(b,Date.now(),lesson,kind,c,q);write(scope,b)}
 record('opened')
 const flush=()=>{const at=Date.now();if(valid()&&active()&&epoch<recent+120_000){const b=read(scope);addStudySpan(b,epoch,Math.min(at,recent+120_000));write(scope,b)}epoch=at}
 const nudge=()=>{if(!active())return;flush();recent=Date.now()}
 const interrupt=()=>{flush();epoch=Date.now();recent=epoch-120_000}
 const resume=()=>{epoch=Date.now();recent=epoch}
 const stop=()=>{if(stopped)return;flush();stopped=true;clearInterval(timer);for(const type of ['pointerdown','keydown','wheel','touchstart'])root.removeEventListener(type,nudge,true);document.removeEventListener('visibilitychange',visibility);window.removeEventListener('blur',interrupt);window.removeEventListener('focus',resume);window.removeEventListener('pagehide',stop);window.removeEventListener('gd-auth-changed',stop);if(stopCurrent===stop)stopCurrent=undefined}
 const visibility=()=>document.hidden?interrupt():resume()
 const timer=window.setInterval(()=>{if(!valid()||!root.isConnected){stop();return}const next=root.querySelector<HTMLInputElement>('.st-timeline input[type="range"]');if(next&&next.getClientRects().length&&(slider!==next||sliderValue!==next.value))recent=Date.now();slider=next;sliderValue=next?.value??'';flush()},10_000)
 for(const type of ['pointerdown','keydown','wheel','touchstart'])root.addEventListener(type,nudge,{capture:true,passive:true})
 document.addEventListener('visibilitychange',visibility);window.addEventListener('blur',interrupt);window.addEventListener('focus',resume);window.addEventListener('pagehide',stop);window.addEventListener('gd-auth-changed',stop)
 stopCurrent=stop
 return {stop,finish:(c:number,q:number)=>{if(done||stopped||!valid())return;done=true;flush();record('completed',c,q);stop()}}
}
export function endStudyLesson(){stopCurrent?.()}
