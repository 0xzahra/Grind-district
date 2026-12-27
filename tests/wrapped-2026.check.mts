import assert from 'node:assert/strict'
import { beginRecap, type DayRecapRecord } from '../src/dayRecap.ts'
import { defaultWrappedYear, readWrapped, readWrapped2026, summarizeWrapped2026, summarizeWrappedYear, wrappedYearChoices } from '../src/wrapped2026Data.ts'
const row=(day:string,ms=0,lessons:DayRecapRecord['lessons']=[],counts:DayRecapRecord['counts']={}):DayRecapRecord=>({day,ms,lessons,counts})
const now=new Date(2026,11,20,12).getTime()
const rows=[row('2025-12-31',3600000,['spot'],{wallet:99}),row('2026-01-01',1800000,['internet'],{wallet:2,purchase:9,interaction:8,metAgent:7}),row('2026-01-01',3600000,['internet'],{wallet:1}),row('2026-02-29',0,['spot'],{wallet:99}),row('2026-11-01',1800000,['internet','wallets'],{defi:1}),row('2026-12-21',0,['spot'],{wallet:99}),row('2027-01-01',0,['spot'],{wallet:99})]
const d=summarizeWrapped2026(rows,now)
assert.deepEqual([d.coverage,d.through,d.yearInProgress,d.lessons,d.hours,d.activities],['partial','2026-12-20',true,2,1.5,3])
assert.deepEqual(d.highlights.map(x=>x.month),[1,11])
assert.equal(summarizeWrapped2026([],now).hours,null)
assert.equal(summarizeWrapped2026(rows,new Date(2026,11,31,12).getTime()).yearInProgress,true)
assert.equal(summarizeWrapped2026(rows,new Date(2027,0,1,0).getTime()).yearInProgress,false)

// Year rollover: the default Wrapped year follows the live calendar with no code change.
const history:DayRecapRecord[]=[
  row('2026-02-14',5400000,['internet'],{wallet:4}),
  row('2026-11-08',1800000,['wallets'],{risk:2}),
  row('2027-03-02',3600000,['spot','internet'],{defi:3}),
  row('2028-06-10',900000,['scams'],{scams:1}),
]
const at=(y:number,m:number,day:number)=>new Date(y,m-1,day,12).getTime()
// Rest of the year: the active year.
assert.equal(defaultWrappedYear(history,at(2026,12,26)),2026)
assert.equal(defaultWrappedYear(history,at(2027,2,1)),2027)
assert.equal(defaultWrappedYear(history,at(2027,7,15)),2027)
assert.equal(defaultWrappedYear(history,at(2028,9,9)),2028)
// January: look back on the year that just ended when it has activity.
assert.equal(defaultWrappedYear(history,at(2027,1,10)),2026)
assert.equal(defaultWrappedYear(history,at(2028,1,10)),2027)
assert.equal(defaultWrappedYear(history,at(2029,1,10)),2028)
// January with nothing recorded last year: the new year.
assert.equal(defaultWrappedYear([],at(2027,1,10)),2027)
assert.equal(defaultWrappedYear([row('2028-01-03',60000)],at(2029,1,5)),2028)
assert.equal(defaultWrappedYear([row('2026-01-03',60000)],at(2029,1,5)),2029)
for(const [when,year,lessons,through,inProgress] of [
  [at(2026,12,26),2026,2,'2026-12-26',true],
  [at(2027,1,10),2026,2,'2026-12-31',false],
  [at(2027,7,15),2027,2,'2027-07-15',true],
  [at(2028,1,10),2027,2,'2027-12-31',false],
  [at(2028,9,9),2028,1,'2028-09-09',true],
] as const){
  const w=summarizeWrappedYear(history,when)
  assert.deepEqual([w.year,w.lessons,w.through,w.yearInProgress],[year,lessons,through,inProgress],String(new Date(when)))
}
// Switching between recorded years.
assert.deepEqual(wrappedYearChoices(history,at(2028,9,9)),[2028,2027,2026])
assert.deepEqual(wrappedYearChoices(history,at(2027,1,10)),[2027,2026])
const y2026=summarizeWrappedYear(history,at(2028,9,9),2026)
assert.deepEqual([y2026.year,y2026.lessons,y2026.hours,y2026.activities,y2026.through],[2026,2,2,6,'2026-12-31'])
const y2027=summarizeWrappedYear(history,at(2028,9,9),2027)
assert.deepEqual([y2027.year,y2027.lessons,y2027.hours,y2027.activities],[2027,2,1,3])
assert.equal(summarizeWrappedYear(history,at(2028,9,9),2028).highlights[0]?.month,6)

// Storage: existing 2026 days migrate into the per-year archive and survive the 365-day prune and later years.
let owner:string|null='current'
const store=new Map<string,string>()
const reads:string[]=[]
const current=JSON.stringify({all:99999999,through:0,days:{'2026-12-19':{ms:1_800_000,lessons:['internet'],counts:{wallet:1,interaction:90}}}})
store.set('gd.day.v1.current',current)
Object.assign(globalThis,{window:{addEventListener(){},setInterval(){}},document:{addEventListener(){},visibilityState:'hidden',hasFocus:()=>false},localStorage:{
  getItem:(k:string)=>{reads.push(k);return store.get(k)??null},
  setItem:(k:string,v:string)=>{store.set(k,String(v))},
  removeItem:(k:string)=>{store.delete(k)},
}})
beginRecap(()=>owner)
assert.equal(readWrapped2026(now).activities,1)
// Migration: the old day book was copied into the archive, keyed by year, without changing the day book.
const archived=JSON.parse(store.get('gd.wrapped.v1.current')!)
assert.deepEqual(Object.keys(archived.years),['2026'])
assert.equal(archived.years['2026']['2026-12-19'].ms,1_800_000)
assert.equal(store.get('gd.day.v1.current'),current)
assert.ok(reads.includes('gd.day.v1.current'))
// Later years: the day book drops 2026 after 365 days, the archive keeps it.
store.set('gd.day.v1.current',JSON.stringify({all:99999999,through:0,days:{
  '2027-03-02':{ms:3_600_000,lessons:['spot'],counts:{defi:3}},
  '2028-06-10':{ms:900_000,lessons:['scams'],counts:{scams:1}},
}}))
const later=at(2028,9,9)
const kept=readWrapped(later,2026)
assert.deepEqual([kept.lessons,kept.hours,kept.activities],[1,0.5,1])
assert.deepEqual(readWrapped(later).years,[2028,2027,2026])
assert.equal(readWrapped(later).year,2028)
assert.equal(readWrapped(at(2029,1,15)).year,2028)
assert.equal(readWrapped(later,2027).activities,3)
// Another owner slot never sees this archive.
owner='someone-else'
assert.equal(readWrapped(later,2026).lessons,0)
owner=null
assert.equal(readWrapped2026(now).activities,0)
assert.equal(readWrapped(later).lessons,0)
console.log('PASS Wrapped: local-date cutoffs, dedup, trusted metrics, scope, archive migration, 2026/2027/2028 rollover and January look-back')
