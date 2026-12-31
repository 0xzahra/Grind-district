import assert from 'node:assert/strict'
import {createIsolatedCitySession} from './city-session.ts'
import {hasResaleShelf} from '../../src/resaleShelf.ts'
import {prepareCityReplacement} from './city-state.ts'
const catalog=[{sku:'home:duplex',attached:false,limit:1},{sku:'drone:scout',attached:false,limit:1}]
const ids={drones:['scout'],vehicles:[],homes:['duplex'],styles:['classic'],floors:['oak'],finishes:['plaster'],roofs:['flat'],lamps:['warm'],luxe:[],furniture:[]}
let authority=true,rev=1,cpRev=0,checkpoint:Record<string,unknown>={}
let receipts=[{id:'r-home',sku:'home:duplex',parent:null,paid:10000,earned:10000,toppedUp:0,sold:false}]
let city={ledger:0,toppedUp:0,ownedDrones:[],ownedVehicles:[],drone:'none',luxury:false,username:'zahra'}
let lastHomes:unknown
let lastPoint:unknown
const ops:string[]=[]
const snapshot=()=>({authority:{player:'a',revision:rev,earned:25000,toppedUp:0,receipts:structuredClone(receipts),legacy:[]},preferenceRevision:0,preferences:{}})
const cp=()=>({balanceRevision:rev,checkpointRevision:cpRev,checkpoint:structuredClone(checkpoint)})
const transport=async(a:Record<string,unknown>):Promise<unknown>=>{
 ops.push(String(a.op))
 if(a.op==='read')return snapshot()
 if(a.op==='checkpoint-read')return cp()
 if(a.op==='checkpoint-write'){
  assert.equal(a.balanceRevision,rev);assert.equal(a.checkpointRevision,cpRev)
  checkpoint=a.checkpoint as Record<string,unknown>;cpRev++;return cp()
 }
 if(a.op==='sell'){
  assert.equal(a.revision,rev)
  const r=receipts.find(r=>r.id===a.receipt);if(!r||r.sold)throw Error('refused')
  r.sold=true;rev++;return {result:{ok:true},snapshot:snapshot()}
 }
 throw Error('unexpected')
}
const options={player:'a',catalog,transport,authorityReady:()=>authority,
 apply:(p:Parameters<typeof prepareCityReplacement>[1])=>{
  const n=prepareCityReplacement(city as never,p,'a',0,ids as never)
  city=n.save as never;lastHomes=n.homes
 },
 applyCheckpoint:(p:unknown)=>{lastPoint=p},cosmetic:()=>({}),label:(s:string)=>s}
assert.equal(hasResaleShelf(),false)
const session=createIsolatedCitySession(options)
await assert.rejects(session.saveCheckpoint({posX:1,posZ:2,seenIntro:true}),/unavailable/)
await session.start()
assert.equal(hasResaleShelf(),true);assert.equal(city.ledger,250);assert.ok(lastHomes)
await session.saveCheckpoint({posX:1,posZ:2,seenIntro:true})
assert.equal(cpRev,1)
await session.mutate({op:'sell',receipt:'r-home'})
assert.equal(receipts[0].sold,true)
await session.saveCheckpoint({posX:3,posZ:4,seenIntro:true})
assert.deepEqual(ops.slice(-2),['checkpoint-read','checkpoint-write'])
assert.equal(cpRev,2)
authority=false
await assert.rejects(session.mutate({op:'sell',receipt:'r-home'}),/unavailable/)
session.dispose()
assert.equal(hasResaleShelf(),false)
authority=true
const second=createIsolatedCitySession(options);await second.start()
assert.deepEqual(lastPoint,{posX:3,posZ:4,seenIntro:true})
second.dispose()
let release:(v:unknown)=>void=()=>{}
const delayed=createIsolatedCitySession({...options,transport:()=>new Promise(r=>{release=r})})
const start=delayed.start();delayed.dispose()
release(cp());await assert.rejects(start,/changed|Invalid/)
assert.equal(hasResaleShelf(),false)
console.log('PASS isolated city session: projection, resale, checkpoint, account gate and disposal')

// Exercise the actual sale controls while a checkpoint is queued behind them.
class Element {
 tag:string;children:unknown[]=[];textContent='';disabled=false;onclick:(()=>void)|null=null
 constructor(tag:string){this.tag=tag}
 append(...c:unknown[]){this.children.push(...c)}
 replaceChildren(...c:unknown[]){this.children=c}
 setAttribute(_k:string,_v:string){}
 querySelectorAll(tag:string):Element[]{return this.children.flatMap(c=>c instanceof Element?[...(c.tag===tag?[c]:[]),...c.querySelectorAll(tag)]:[])}
}
Object.defineProperty(globalThis,'document',{configurable:true,value:{createElement:(tag:string)=>new Element(tag)}})
const {resaleShelfView}=await import('../../src/resaleShelf.ts')
receipts=[{id:'r-home',sku:'home:duplex',parent:null,paid:10000,earned:10000,toppedUp:0,sold:false}]
rev=1;cpRev=0;checkpoint={};ops.length=0
let unblock:()=>void=()=>{},entered=false
const slow=async(a:Record<string,unknown>)=>{
 if(a.op==='sell'){entered=true;await new Promise<void>(r=>{unblock=r})}
 return transport(a)
}
const ui=createIsolatedCitySession({...options,transport:slow})
await ui.start()
const view=resaleShelfView(()=>{}) as unknown as Element
const button=(label:string)=>{const b=view.querySelectorAll('button').find(x=>x.textContent===label);assert.ok(b);return b}
button('Review sale').onclick!()
button('Confirm sale').onclick!()
await new Promise<void>(r=>setImmediate(r))
assert.equal(entered,true)
const queued=ui.saveCheckpoint({posX:9,posZ:8,seenIntro:true})
await new Promise<void>(r=>setImmediate(r))
assert.equal(ops.includes('checkpoint-write'),false)
unblock();await queued
assert.equal(receipts[0].sold,true)
assert.deepEqual(ops.slice(-3),['sell','checkpoint-read','checkpoint-write'])
ui.dispose()
console.log('PASS real sale controls serialize with city checkpoints')
