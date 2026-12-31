import assert from 'node:assert/strict'
import {CityCheckpointClient} from './checkpoint-client.ts'
const point={posX:12,posZ:-4,seenIntro:true}
let state={balanceRevision:3,checkpointRevision:0,checkpoint:{} as Record<string,unknown>}
const calls:Record<string,unknown>[]=[]
let lose=false
const rpc=async(a:Record<string,unknown>)=>{
 calls.push(a)
 if(a.op==='checkpoint-read')return structuredClone(state)
 assert.equal(a.op,'checkpoint-write')
 if(a.balanceRevision!==state.balanceRevision||a.checkpointRevision!==state.checkpointRevision)throw Error('refresh_required')
 state={...state,checkpointRevision:state.checkpointRevision+1,checkpoint:a.checkpoint as Record<string,unknown>}
 if(lose)throw Error('network lost')
 return structuredClone(state)
}
const c=new CityCheckpointClient(rpc)
await assert.rejects(c.write(point),/Read checkpoint/)
assert.equal(await c.read(),null)
await Promise.all([c.write(point),c.write({...point,posX:13})])
assert.equal(state.checkpointRevision,2)
assert.deepEqual(await c.read(),{...point,posX:13})
assert.throws(()=>c.write({...point,posX:Infinity}),/Invalid/)
assert.throws(()=>c.write({...point,ledger:9} as typeof point),/Invalid/)
state.balanceRevision++
await assert.rejects(c.write(point),/refresh_required/)
assert.equal(state.checkpointRevision,2)
lose=true
await assert.rejects(c.write(point),/network lost/)
assert.equal(state.checkpointRevision,3)
assert.equal(calls.filter(a=>a.op==='checkpoint-write').length,4)
assert.deepEqual(await c.read(),point)
let resolveOld:(v:unknown)=>void=()=>{}
const pending=new CityCheckpointClient(()=>new Promise(r=>{resolveOld=r}))
const old=pending.read()
pending.reset(async()=>({balanceRevision:0,checkpointRevision:0,checkpoint:{}}))
resolveOld({balanceRevision:99,checkpointRevision:1,checkpoint:point})
await assert.rejects(old,/changed/)
assert.equal(await pending.read(),null)
const invalid=new CityCheckpointClient(async()=>({balanceRevision:0,checkpointRevision:1,checkpoint:{ledger:10}}))
await assert.rejects(invalid.read(),/Invalid/)
console.log('PASS checkpoint client serialization, stale revisions, lost responses and account reset')
// A delayed old read must not reopen writes after a newer checkpoint was seen.
let release:(v:unknown)=>void=()=>{},readNo=0,failRefresh=false
const race=new CityCheckpointClient(async a=>{
 if(a.op==='checkpoint-read'){
  readNo++
  if(readNo===1)return new Promise(r=>{release=r})
  if(failRefresh)throw Error('offline')
  return {balanceRevision:4,checkpointRevision:2,checkpoint:point}
 }
 throw Error('lost write')
})
const delayed=race.read()
await race.read()
failRefresh=true
await assert.rejects(race.write(point),/lost write/)
release({balanceRevision:3,checkpointRevision:1,checkpoint:point})
await assert.rejects(delayed,/changed/)
await assert.rejects(race.write(point),/Read checkpoint/)
