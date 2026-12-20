import assert from 'node:assert/strict'
import { beginRecap, type DayRecapRecord } from '../src/dayRecap.ts'
import { readWrapped2026, summarizeWrapped2026 } from '../src/wrapped2026Data.ts'
const row=(day:string,ms=0,lessons:DayRecapRecord['lessons']=[],counts:DayRecapRecord['counts']={}):DayRecapRecord=>({day,ms,lessons,counts})
const now=new Date(2026,11,20,12).getTime()
const rows=[row('2025-12-31',3600000,['spot'],{wallet:99}),row('2026-01-01',1800000,['internet'],{wallet:2,purchase:9,interaction:8,metAgent:7}),row('2026-01-01',3600000,['internet'],{wallet:1}),row('2026-02-29',0,['spot'],{wallet:99}),row('2026-11-01',1800000,['internet','wallets'],{defi:1}),row('2026-12-21',0,['spot'],{wallet:99}),row('2027-01-01',0,['spot'],{wallet:99})]
const d=summarizeWrapped2026(rows,now)
assert.deepEqual([d.coverage,d.through,d.yearInProgress,d.lessons,d.hours,d.activities],['partial','2026-12-20',true,2,1.5,3])
assert.deepEqual(d.highlights.map(x=>x.month),[1,11])
assert.equal(summarizeWrapped2026([],now).hours,null)
assert.equal(summarizeWrapped2026(rows,new Date(2026,11,31,12).getTime()).yearInProgress,true)
assert.equal(summarizeWrapped2026(rows,new Date(2027,0,1,0).getTime()).yearInProgress,false)
let owner:string|null='current', writes=0
const reads:string[]=[]
const current=JSON.stringify({all:99999999,through:0,days:{'2026-12-19':{ms:1_800_000,lessons:['internet'],counts:{wallet:1,interaction:90}}}})
Object.assign(globalThis,{window:{addEventListener(){},setInterval(){}},document:{addEventListener(){},visibilityState:'hidden',hasFocus:()=>false},localStorage:{getItem:(k:string)=>{reads.push(k);return k==='gd.day.v1.current'?current:null},setItem:()=>writes++,removeItem:()=>writes++}})
beginRecap(()=>owner)
assert.equal(readWrapped2026(now).activities,1)
assert.deepEqual(reads,['gd.day.v1.current.reset','gd.day.v1.current'])
owner=null
assert.equal(readWrapped2026(now).activities,0)
assert.deepEqual(reads,['gd.day.v1.current.reset','gd.day.v1.current'])
assert.equal(writes,0)
console.log('PASS Wrapped: local-date cutoffs, dedup, trusted metrics, scope, no writes')
