import assert from 'node:assert/strict'
import handler from '../../api/resale-preview.ts'
delete process.env.VERCEL_ENV
let status=0,body:unknown;const headers:Record<string,string>={}
const res={setHeader:(k:string,v:string)=>{headers[k]=v},status:(n:number)=>{status=n;return {json:(v:unknown)=>{body=v}}}}
await handler({method:'POST',headers:{},body:{action:{op:'read'}}},res)
assert.equal(status,404);assert.deepEqual(body,{error:'not_found'});assert.equal(headers['Cache-Control'],'private, no-store')
console.log('PASS actual preview route fails closed without isolated configuration')
