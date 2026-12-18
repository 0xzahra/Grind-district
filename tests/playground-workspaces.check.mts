import assert from 'node:assert/strict'
import {startWallet,walletStep,encodeSet,inspectSet,toyContract,toyRustData,isWorkspace,validTemplate,issueTrial} from '../src/playgroundWorkspaceData.ts'
const [s,received]=walletStep(startWallet(),'receive')
assert.equal(s.available,25);assert.match(received,/settled/)
assert.equal(walletStep(s,'receive')[0],s)
for(const n of [-1,0,0.5,26,Infinity,NaN]) assert.equal(walletStep(s,'send',n)[0],s)
assert.equal(walletStep(s,'approve',3)[0],s)
const [conn]=walletStep(s,'connect');const [cap]=walletStep(conn,'approve',3)
assert.equal(cap.allowance,3);assert.equal(cap.available,25)
const [disc]=walletStep(cap,'disconnect');assert.equal(disc.connected,false);assert.equal(disc.allowance,3)
assert.equal(walletStep(disc,'revoke')[0].allowance,0)
assert.equal(walletStep(s,'send',4)[0].available,21)
for(const n of [0,7,99,256,100000])assert.match(inspectSet(toyContract,encodeSet(n)).message,new RegExp('set\\('+n+'\\)'))
for(const x of ['','0x91',encodeSet(7)+'a',encodeSet(7).replace('60fe','00aa')])assert.equal(inspectSet(toyContract,x).ok,false)
assert.equal(inspectSet('sample-person',encodeSet(7)).ok,false)
assert.equal(toyRustData(513),'01 01 02 00 00 00 00 00 00');assert.equal(isWorkspace('marketplace'),true);assert.equal(isWorkspace('__proto__'),false)
console.log('PASS: paper balances, cap vs connection, strict destination/data decoding and little-endian wire fixtures.')

const rule={cap:100,perCall:40,communityPercent:71}
for(const t of [{...rule,cap:9},{...rule,perCall:101},{...rule,communityPercent:100}])assert.equal(validTemplate(t),false)
assert.equal(issueTrial(rule,0,41),null);assert.equal(issueTrial(rule,90,11),null);assert.equal(issueTrial(rule,0,1.1),null)
let issued=0,pool=0,team=0
for(const amount of [1,3,28,40,28]){const next=issueTrial(rule,issued,amount)!;issued=next.next;pool+=next.community;team+=next.studio}
assert.deepEqual([issued,pool,team],[100,71,29]);assert.equal(issueTrial(rule,issued,1),null)
console.log('PASS: launch template caps, rejected issues and allocation rounding across multiple issues.')
