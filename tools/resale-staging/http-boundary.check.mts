import assert from 'node:assert/strict'
import {createStageBoundary} from './http-boundary.ts'
let calls=0,enabled=true
const deps={
 enabled:()=>enabled,
 verify:async(h:Record<string,string|undefined>,s:unknown)=>h.authorization==='Bearer valid'&&!s?'a':null,
 exists:async(p:string)=>p==='a',
 authorize:async()=>false,
 rpc:async()=>{calls++;return {authority:{player:'a'}}}
}
const handle=createStageBoundary(deps)
const req=(body:unknown,authorization?:string,method='POST')=>({method,headers:{authorization},body})
assert.equal((await handle(req({action:{op:'read'}}))).status,401)
assert.equal((await handle(req({action:{op:'read'},player:'b'},'Bearer valid'))).status,400)
assert.equal((await handle(req({action:{op:'read',player:'b'}},'Bearer valid'))).status,400)
assert.equal((await handle(req({action:{op:'buy',sku:'makeup:kit',receipt:'00000000-0000-4000-8000-000000000001',revision:0}},'Bearer valid'))).status,403)
assert.equal((await handle(req({action:{op:'read'}},'Bearer valid','GET'))).status,405)
const ok=await handle(req({action:{op:'read'}},'Bearer valid'));assert.equal(ok.status,200);assert.equal(ok.headers['Cache-Control'],'private, no-store')
assert.equal(calls,1)
enabled=false;assert.equal((await handle(req({action:{op:'read'}},'Bearer valid'))).status,404);assert.equal(calls,1)
for(const error of ['stale balance revision','stale preference revision','stale checkpoint revision','course version changed']){
 const failed=createStageBoundary({...deps,enabled:()=>true,rpc:async()=>{throw Error(error)}})
 const response=await failed(req({action:{op:'checkpoint-read'}},'Bearer valid'))
 assert.equal(response.status,409)
 assert.deepEqual(response.body,{error:'refresh_required'})
}
const down=createStageBoundary({...deps,enabled:()=>true,rpc:async()=>{throw Error('secret database detail')}})
assert.deepEqual((await down(req({action:{op:'read'}},'Bearer valid'))).body,{error:'temporarily_unavailable'})
console.log('PASS disabled boundary, authentication, identity spoofing, authorization, method, cache and error redaction')
