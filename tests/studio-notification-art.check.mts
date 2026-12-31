import assert from 'node:assert/strict'
import {readFile,writeFile} from 'node:fs/promises'
import { GET } from '../api/og.ts'
process.env.VERCEL_ENV = 'preview'
process.env.VERCEL_URL = 'grind-district-git-studio-redesign-zahra-projects.vercel.app'
const original=globalThis.fetch
const seen:string[]=[]
globalThis.fetch=async (input,init)=>{
 const url=String(input)
 if(url.startsWith('https://grind-district-git-studio-redesign-zahra-projects.vercel.app/')){
  const path=new URL(url).pathname
  seen.push(path)
  return new Response(await readFile('public'+path),{headers:{'content-type':'image/png'}})
 }
 return original(input,init)
}
const params=new URLSearchParams({kind:'note',t:'Which chart candle tells the real story?',b:'Practice with play money. Compare the candles and choose your next decision before the chart moves.',c:'Try Playground'})
const r=await GET(new Request('https://grind-district-git-studio-redesign-zahra-projects.vercel.app/api/og?'+params))
assert.equal(r.headers.get('content-type'),'image/png')
const bytes=Buffer.from(await r.arrayBuffer())
assert.equal(bytes.readUInt32BE(16),1024)
assert.equal(bytes.readUInt32BE(20),512)
assert.ok(seen.includes('/notify/zahra-notification-v3.png'))
await writeFile('/tmp/studio-notification.png',bytes)
console.log('PASS new mentor notification art, preview source, 1024x512')
