import assert from 'node:assert/strict'
import {bindResaleStorefront} from './storefront-binding.ts'
import {hasResaleShelf} from '../../src/resaleShelf.ts'
const catalog=[{sku:'makeup:kit',attached:false,limit:1}]
let sold=false,ready=false,applied=0
const snapshot=()=>({authority:{player:'a',revision:sold?2:1,earned:10000,toppedUp:0,legacy:[],receipts:[{id:'r1',sku:'makeup:kit',parent:null,paid:1000,earned:1000,toppedUp:0,sold}]},preferenceRevision:0,preferences:{}})
const o={player:'a',catalog,authorityReady:()=>ready,label:(s:string)=>s,cosmetic:()=>({}),apply:()=>{applied++},transport:async(a:Record<string,unknown>)=>{
 if(a.op==='read')return snapshot()
 assert.equal(a.op,'sell');assert.equal(a.revision,1);sold=true;return {result:{returned:500},snapshot:snapshot()}
}}
await assert.rejects(()=>bindResaleStorefront(o),/authority required/)
assert.equal(hasResaleShelf(),false)
ready=true;const binding=await bindResaleStorefront(o)
assert.equal(hasResaleShelf(),true);assert.equal(applied,1)
await binding.coordinator.mutate({op:'sell',receipt:'r1'});assert.equal(applied,2)
sold=false
await assert.rejects(()=>binding.refresh(),/Refresh required/)
sold=true;await binding.refresh()
binding.dispose();assert.equal(hasResaleShelf(),false)
console.log('PASS disabled-by-default storefront binding, verified snapshots, sale and disposal')
