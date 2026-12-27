import { readStudyRhythm, studyTimeLabel, studyYears, type StudySummary } from './studyRhythm.ts'
import { recapScope, recapStamp } from './dayRecap.ts'
import { SKILL_META } from './logic.ts'
import './studyRhythm.css'
const el=<K extends keyof HTMLElementTagNameMap>(tag:K,cls='',text='')=>{const x=document.createElement(tag);x.className=cls;x.textContent=text;return x}
export function rhythmClock(data:StudySummary):HTMLElement{
 const wrap=el('div','gd-rhythm-clock');wrap.setAttribute('role','img');wrap.setAttribute('aria-label',data.hours.map((ms,i)=>`${i}:00: ${studyTimeLabel(ms)}`).join('; '))
 const max=Math.max(1,...data.hours)
 for(const [i,ms] of data.hours.entries()){
  const bar=el('i','gd-rhythm-ray');bar.style.setProperty('--turn',`${i*15}deg`);bar.style.setProperty('--length',`${ms>0?24+76*ms/max:10}%`);if(ms>0)bar.dataset.recorded='true';wrap.append(bar)
 }
 for(const [index,label] of ['12 AM','6 AM','12 PM','6 PM'].entries()){const mark=el('span','gd-rhythm-clock-mark',label);mark.dataset.index=String(index);mark.setAttribute('aria-hidden','true');wrap.append(mark)}
 const center=el('div','gd-rhythm-clock-center');center.append(el('small','','RECORDED STUDY'),el('strong','',data.ms?studyTimeLabel(data.ms):'Not recorded'));wrap.append(center);return wrap
}
class RhythmGuard extends HTMLElement{
 check?:()=>void
 private validate=()=>this.check?.()
 connectedCallback(){for(const name of ['gd-auth-changed','storage','focus','pageshow'])window.addEventListener(name,this.validate)}
 disconnectedCallback(){for(const name of ['gd-auth-changed','storage','focus','pageshow'])window.removeEventListener(name,this.validate)}
}
if(!customElements.get('gd-rhythm-guard'))customElements.define('gd-rhythm-guard',RhythmGuard)
export function studyRhythmNodes(isSameSave:()=>boolean){
 const root=el('section','gd-rhythm');root.setAttribute('aria-label','Your private Study Rhythm')
 const guard=document.createElement('gd-rhythm-guard') as RhythmGuard,scope=recapScope(),reset=recapStamp(scope)
 const own=()=>!!scope&&scope===recapScope()&&recapStamp(scope)===reset&&isSameSave()
 const lock=()=>root.replaceChildren(el('p','','Reopen your own profile to view Study Rhythm.'))
 if(!own()){lock();return root}guard.check=()=>{if(!own())lock()}
 const now=new Date(),select=el('select');select.setAttribute('aria-label','Choose Study Rhythm year')
 for(const year of [...new Set([now.getFullYear(),...studyYears(scope)])].sort((a,b)=>b-a)){const opt=el('option','',String(year));opt.value=String(year);select.append(opt)}
 const panel=el('div','gd-rhythm-panel');root.append(guard,el('p','','Your own lesson timestamps and active study time on this device. Times use the local clock when recorded.'),select,panel)
 const paint=()=>{if(!own()){lock();return}const data=readStudyRhythm(Date.now(),Number(select.value),scope)
  const header=el('div','gd-rhythm-hero');header.append(el('small','','YOUR RHYTHM'),el('h4','',data.peak?`You study most during the ${data.peak.split(' · ')[0]!.toLowerCase()}.`:'Study rhythm is taking shape'),el('p','',[data.peakDay?`Most active study day: ${data.peakDay}`:'',data.peakHour?`Busiest hour: ${data.peakHour}`:''].filter(Boolean).join(' · ')||'More recorded study will reveal your pattern.'),rhythmClock(data))
  const results=el('div','gd-rhythm-results');for(const g of data.windows){const row=el('div','gd-rhythm-row');row.append(el('strong','',g.label),el('span','',g.ms?studyTimeLabel(g.ms):'No time recorded'),el('small','',g.accuracy===null?`${g.checks} completed checks · not enough for an accuracy comparison`:`${g.accuracy}% first-try accuracy · ${g.checks} completed checks`));results.append(row)}
  const performance=el('section','gd-rhythm-performance');performance.append(el('h4','','Quiz performance'),el('p','',data.best?`Strongest observed first-try accuracy: ${data.best}. ${data.low?`Lowest observed: ${data.low}.`:''}`:'Keep studying at different times. We need at least 3 completed checks and 10 decisions per compared time window.'),el('small','','This compares recorded first-try quiz accuracy, not brain activity, sleep, health, or intelligence. Lesson difficulty and other factors can change results.'))
  const recent=el('div','gd-rhythm-history');recent.append(el('h4','','Recent lesson timestamps'));if(!data.events.length)recent.append(el('p','','No lesson timestamps recorded yet. Existing untimed lessons are not estimated.'))
  for(const event of data.events){const row=el('div','gd-rhythm-event');const stamp=el('time','',event.local);stamp.dateTime=new Date(event.at).toISOString();row.append(stamp,el('strong','',SKILL_META[event.lesson].title),el('span','',event.kind==='opened'?'Opened':event.questions?`Completed · ${event.correct}/${event.questions} first try`:'Completed'));recent.append(row)}
  panel.replaceChildren(header,results,performance,recent)
 };select.onchange=paint;paint();return root
}
