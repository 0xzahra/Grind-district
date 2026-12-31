import assert from 'node:assert/strict'
import {ResaleCoordinator} from './client-coordinator.ts'
const catalog=[{sku:'makeup:kit',attached:false,limit:1}]
const receipt={id:'r1',sku:'makeup:kit',parent:null,paid:1000,earned:1000,toppedUp:0,sold:false}
const env=(player:string,revision:number,sold=false,pref=0)=>({authority:{player,revision,earned:10000,toppedUp:0,legacy:[],receipts:revision?[{...receipt,sold}]:[]},preferenceRevision:pref,preferences:{graphics:'high'}})
let pending:Array<(x:unknown)=>void>=[]
const deferred=()=>new Promise<unknown>(resolve=>pending.push(resolve))
const applied:Array<{player:string;owned:boolean}>=[]
const c=new ResaleCoordinator('a',deferred,catalog,p=>applied.push({player:p.player,owned:p.makeupOwned}))
const old=c.refresh(),newer=c.refresh()
pending[1]!(env('a',2,true));assert.equal(await newer,true)
pending[0]!(env('a',1,false));assert.equal(await old,false)
assert.deepEqual(applied,[{player:'a',owned:false}])
const staleAccount=c.refresh();c.reset('b')
pending[2]!(env('a',3));assert.equal(await staleAccount,false)
const wrong=c.refresh();pending[3]!(env('a',3));await assert.rejects(()=>wrong,/Wrong account/)
const newAccount=c.refresh();pending[4]!(env('b',0));assert.equal(await newAccount,true)
assert.deepEqual(applied.at(-1),{player:'b',owned:false})
let revision=0, calls:string[]=[], failOnce=true
const d=new ResaleCoordinator('a',async a=>{
 calls.push(String(a.op))
 if(a.op==='read')return env('a',revision,revision>1)
 if(a.revision!==revision)throw Error('stale')
 revision++
 if(failOnce){failOnce=false;throw Error('network lost after commit')}
 return {result:{ok:true},snapshot:env('a',revision,revision>1)}
},catalog,()=>{})
await d.refresh()
await assert.rejects(()=>d.mutate({op:'buy',receipt:'r1'}),/network lost/)
assert.deepEqual(calls,['read','buy','read'])
await d.mutate({op:'sell',receipt:'r1'})
assert.deepEqual(calls,['read','buy','read','sell'])
console.log('PASS out-of-order snapshots, sold ownership, account switching, lost response and no automatic financial retry')

let remote=1, failApply=false, operations:string[]=[]
const e=new ResaleCoordinator('a',async a=>{
 operations.push(String(a.op))
 if(a.op==='read')return env('a',remote,remote>1)
 return {result:{ok:true},snapshot:env('a',++remote,remote>1)}
},catalog,()=>{if(failApply)throw Error('local apply failed')})
await e.refresh()
remote=2;failApply=true
await assert.rejects(()=>e.refresh(),/local apply failed/)
await assert.rejects(()=>e.mutate({op:'sell',receipt:'r1'}),/Refresh your account first/)
assert.deepEqual(operations,['read','read'])
remote=1;failApply=false
assert.equal(await e.refresh(),false) // failed revision 2 must not be rolled back
await assert.rejects(()=>e.mutate({op:'sell',receipt:'r1'}),/Refresh your account first/)
remote=2;assert.equal(await e.refresh(),true)
await e.mutate({op:'sell',receipt:'r1'})
assert.deepEqual(operations,['read','read','read','read','sell'])
console.log('PASS failed local apply blocks mutations and preserves high-water revision until recovery')
