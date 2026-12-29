import assert from 'node:assert/strict'
import { founderIdentityAllowed, founderHandler } from '../api/_founder.ts'
const email = 'founder@example.invalid'
const now = new Date()
const account = (linkedAccounts: Parameters<typeof founderIdentityAllowed>[0]['linkedAccounts']) => ({ id: 'test-user', linkedAccounts })
assert.equal(founderIdentityAllowed(account([{type:'email',address:email,verifiedAt:now}]), email), true)
assert.equal(founderIdentityAllowed(account([{type:'google_oauth',email:email.toUpperCase(),latestVerifiedAt:now}]), email), true)
assert.equal(founderIdentityAllowed(account([{type:'email',address:email}]), email), false)
assert.equal(founderIdentityAllowed(account([{type:'email',address:'someone-else@example.invalid',verifiedAt:now}]), email), false)
assert.equal(founderIdentityAllowed(account([{type:'twitter_oauth',email,verifiedAt:now}]), email), false)
assert.equal(founderIdentityAllowed(account([{type:'email',address:email,verifiedAt:'invalid'}]), email), false)
assert.equal(founderIdentityAllowed(account([{type:'email',address:email,verifiedAt:now}]), ''), false)
let code = 0
const headers = new Map<string,string>()
const res = { status(n:number) { code=n; return {json(_b:unknown){}} }, setHeader(k:string,v:string){headers.set(k,v)} }
await founderHandler('founder-summary',{method:'POST'},res)
assert.equal(code,405)
await founderHandler('founder-summary',{method:'GET'},res)
assert.equal(code,401)
assert.match(headers.get('Cache-Control') ?? '',/no-store/)
console.log('Founder access: verified identity, other accounts denied, no unauthenticated requests, GET-only and no-store passed.')
