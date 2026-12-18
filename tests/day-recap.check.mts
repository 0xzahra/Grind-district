// Deterministic local browser clock/storage fixture, no network or user data.
import assert from 'node:assert/strict'
import {blankBook,addSpan,totals,timeLabel,beginRecap,snapshot,noteRecap,noteLesson,recapScope,recapRows,clearRecap,readScreenTime} from '../src/dayRecap.ts'
const b=blankBook()
const midnight=new Date(2026,11,21,0,0).getTime()
addSpan(b,midnight-5e3,midnight+5e3)
assert.equal(totals(b,midnight+6e3).today,5000)
assert.equal(totals(b,midnight+6e3).week,5000)
assert.equal(totals(b,midnight+6e3).all,10000)
addSpan(b,midnight,midnight+6e3)
assert.equal(totals(b,midnight+6e3).all,11000,'overlapping intervals not doubled')
addSpan(b,midnight+6e3,midnight+4e7)
assert.equal(totals(b,midnight+6e3).all,11000,'sleep not backfilled')
assert.equal(timeLabel(3600000+120000),'1 h 2 min')
let now=midnight;Date.now=()=>now
let owner:string|null='first',focus=true
const handlers=new Map<string,Function[]>(),storage=new Map<string,string>();let tick:()=>void=()=>{}
const on=(k:string,fn:Function)=>handlers.set(k,[...(handlers.get(k)??[]),fn])
Object.assign(globalThis,{window:{addEventListener:on,setInterval:(f:()=>void)=>{tick=f;return 1}},document:{addEventListener:on,hasFocus:()=>focus,visibilityState:'visible'},localStorage:{getItem:(k:string)=>storage.get(k)??null,setItem:(k:string,v:string)=>storage.set(k,v),removeItem:(k:string)=>storage.delete(k)}})
const emit=(k:string,detail?:unknown)=>handlers.get(k)?.forEach(f=>f({detail}))
beginRecap(()=>owner)
const advance=(seconds:number)=>{for(let i=0;i<seconds;i+=10){now+=10000;tick()}}
advance(150);assert.equal(snapshot().today,120000,'two-minute idle cutoff')
emit('pointerdown');advance(10);assert.equal(snapshot().today,130000)
focus=false;emit('blur');advance(50);assert.equal(snapshot().today,130000)
focus=true;emit('focus');advance(10);noteRecap('wallet');noteLesson('internet');noteLesson('internet');noteRecap('interaction');noteRecap('purchase');noteRecap('metAgent')
assert.deepEqual(recapRows(snapshot()),['1 lesson completed','✓ What the internet is','Wallets practice ×1'])
assert.equal(recapRows(snapshot(),true).length,6)
for(const practice of ['contracts','token','wallet','nfts','defi'])emit('gd:recap-practice',practice)
emit('gd:recap-practice','untrusted handle');emit('gd:recap-practice',{message:'private text'});assert.equal(snapshot().counts.contracts,1);assert.equal(snapshot().counts.token,1);assert.equal(snapshot().counts.wallet,2);assert(!JSON.stringify(snapshot()).match(/untrusted|private text/))
const screenBefore = [...storage]
assert.deepEqual(readScreenTime(),{today:140000,week:140000,all:140000})
assert.deepEqual([...storage],screenBefore,'read-only display never flushes the recorder')
const stale=recapScope();owner='second';emit('gd-auth-changed')
assert.deepEqual(readScreenTime(),{today:0,week:0,all:0},'new own scope cannot see previous time')
noteRecap('purchase',stale);assert.equal(snapshot().all,0);assert.deepEqual(snapshot().counts,{})
advance(10);assert.equal(snapshot().all,10000);clearRecap();assert.equal(snapshot().all,0)
owner=null;assert.deepEqual(snapshot().counts,{});assert.equal(readScreenTime(),null,'no bound owner cannot read time')
owner='first';assert.equal(snapshot().all,140000)
console.log('PASS recap: midnight, Monday, overlapping tabs, sleep, idle, focus, reset, owner switching and private-by-default counts')
