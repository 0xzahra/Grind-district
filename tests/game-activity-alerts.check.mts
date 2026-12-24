import assert from 'node:assert/strict'
import type { SupabaseClient } from '@supabase/supabase-js'
import { gameActivityPayload, notifyGameActivity } from '../api/_notify.ts'
for (const kind of ['cash-received','cash-request','party-invite'] as const) {
  const p=gameActivityPayload(kind)
  assert.equal(new URL(p.url).origin,'https://www.grinddistrict.app')
  assert.equal(new URL(p.url).searchParams.get('alert'),kind==='party-invite'?'party':'balance')
  assert(!Object.keys(p).some(k=>/amount|address|recipient|sender|token/i.test(k)))
  assert(!p.body.includes('USDC')&&!p.body.includes('ETH'))
}
const prev=process.env.VERCEL_ENV
try {
  process.env.VERCEL_ENV='preview'
  const never=new Proxy({}, {get(){throw Error('preview must not read subscriptions or send anything')}}) as SupabaseClient
  await notifyGameActivity(never,'sample_player','cash-received')
  await notifyGameActivity(never,'sample_player','party-invite')
}finally{if(prev===undefined)delete process.env.VERCEL_ENV;else process.env.VERCEL_ENV=prev}
console.log('PASS game alerts contain no private amounts or wallet details; preview never calls delivery')
// Synthetic isolated storage and transport only: no network, no opt-in device and no real cash transfer.
const state = new Map<string, string>(), sent: string[]=[]
const fake={storage:{from:()=>({download:async(path:string)=>state.has(path)?{data:new Blob([state.get(path)!]),error:null}:{data:null,error:{message:'not found'}},upload:async(path:string,body:Blob,opts:{upsert:boolean})=>{if(!opts.upsert&&state.has(path))return {error:{message:'duplicate'}};state.set(path,await body.text());return {error:null}}})}} as unknown as SupabaseClient
const sub={endpoint:'https://example.invalid/push',keys:{p256dh:'fixture',auth:'fixture'}}
const mock={send:async (_sub:unknown,payload:string)=>{sent.push(payload)}}
try{
 process.env.VERCEL_ENV='production'
 await notifyGameActivity(fake,'sample_player','cash-received',mock);assert.equal(sent.length,0,'no opted-in subscription means no delivery')
 state.set('push/sample_player.json',JSON.stringify([sub]))
 await notifyGameActivity(fake,'sample_player','cash-received',mock)
 await notifyGameActivity(fake,'sample_player','cash-received',mock)
 assert.equal(sent.length,1,'same alert is rate-limited')
 await notifyGameActivity(fake,'sample_player','party-invite',mock)
 assert.equal(sent.length,2,'different event has its own restricted payload')
 assert.equal(JSON.parse(sent[1]).url,'https://www.grinddistrict.app/?alert=party')
 await notifyGameActivity(fake,'sample_player','cash-request',{send:async()=>{throw {statusCode:410}}})
 assert.deepEqual(JSON.parse(state.get('push/sample_player.json')!),[],'expired subscription is removed')
} finally{if(prev===undefined)delete process.env.VERCEL_ENV;else process.env.VERCEL_ENV=prev}
console.log('PASS synthetic opt-in, per-type cooldown, payload routing and expired-device cleanup; no real push sent')
