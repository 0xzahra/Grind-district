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
