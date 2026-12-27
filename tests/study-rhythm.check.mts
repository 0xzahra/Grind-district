import assert from 'node:assert/strict'
import { addStudyEvent, addStudySpan, summarizeStudy, readStudyRhythm, studyYears, type StudyBook } from '../src/studyRhythm.ts'
import { beginRecap, clearRecap } from '../src/dayRecap.ts'
import { readWrapped } from '../src/wrapped2026Data.ts'
const at=(date:number,hour:number,min=0)=>new Date(2026,11,date,hour,min).getTime()
const book:StudyBook={reset:'',through:0,days:{},events:[]}
const span=(date:number,hour:number,min:number,ms:number)=>addStudySpan(book,at(date,hour,min),at(date,hour,min)+ms)
span(20,5,59,15000);addStudySpan(book,at(20,5,59)+15000,at(20,6,0)+5000) // too large, ignored
addStudySpan(book,at(20,5,59)+45000,at(20,6,0)+15000)
assert.equal(book.days['2026-12-20']?.['5']?.ms,30000)
assert.equal(book.days['2026-12-20']?.['6']?.ms,15000)
addStudySpan(book,at(20,6,0),at(20,6,0)+15000) // duplicate tab span
assert.equal(book.days['2026-12-20']?.['6']?.ms,15000)
for(let d=21;d<=23;d++){
 span(d,8,0,30000);addStudyEvent(book,at(d,8),'internet','opened');addStudyEvent(book,at(d,8,1),'internet','completed',4,4)
 span(d,14,0,10000);addStudyEvent(book,at(d,14),'wallets','opened');addStudyEvent(book,at(d,14,1),'wallets','completed',2,4)
}
let s=summarizeStudy(book,2026,at(27,10))
assert.equal(s.sessions,6);assert.equal(s.ms,165000);assert.equal(s.peak,'Morning · 6 AM–12 PM');assert.equal(s.peakHour,'8 AM–9 AM');assert.equal(s.best,'Morning · 6 AM–12 PM');assert.equal(s.low,'Afternoon · 12–6 PM');assert.equal(s.windows[1]?.accuracy,100);assert.equal(s.windows[2]?.accuracy,50)
assert.equal(s.events[0]?.local,'2026-12-23 14:01');assert.equal(summarizeStudy(book,2027,at(27,10)).ms,0)
assert.equal(summarizeStudy({reset:'',through:0,days:{},events:[]},2026,at(27,10)).best,null)
const store=new Map<string,string>();let owner='one'
Object.assign(globalThis,{window:{addEventListener(){},setInterval(){}},document:{addEventListener(){},visibilityState:'hidden',hasFocus:()=>false},localStorage:{getItem:(k:string)=>store.get(k)??null,setItem:(k:string,v:string)=>store.set(k,v),removeItem:(k:string)=>store.delete(k)}})
beginRecap(()=>owner);store.set('gd.study-rhythm.v1.one',JSON.stringify(book));assert.equal(readStudyRhythm(at(27,10)).sessions,6);assert.equal(readWrapped(at(27,10)).rhythm?.best,s.best);assert.deepEqual(studyYears(),[2026]);owner='two';assert.equal(readStudyRhythm(at(27,10)).sessions,0);assert.equal(readWrapped(at(27,10)).rhythm,undefined);owner='one';clearRecap();assert.equal(store.has('gd.study-rhythm.v1.one'),false);assert.equal(readStudyRhythm(at(27,10)).sessions,0)
console.log('study rhythm: time boundaries, idle/suspended gaps, deduplication, owner privacy, reset, evidence thresholds, year and Wrapped checks passed')
