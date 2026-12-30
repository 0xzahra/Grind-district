import assert from 'node:assert/strict'
import {paidFunding,halfPriceReturn,bundlePrice,bundleFunding} from './receipt-allocation.ts'
assert.deepEqual(paidFunding({earned:100,toppedUp:400},300),{earned:100,toppedUp:200})
assert.deepEqual(halfPriceReturn({earned:100,toppedUp:200}),{earned:50,toppedUp:100})
assert.throws(()=>paidFunding({earned:1,toppedUp:1},3))
for(let e=0;e<100;e++)for(let t=0;t<100;t++){if(!e&&!t)continue;const r=halfPriceReturn({earned:e,toppedUp:t});assert(r.earned<=e&&r.toppedUp<=t&&r.earned+r.toppedUp===Math.floor((e+t)/2));if(!e)assert.equal(r.earned,0);if(!t)assert.equal(r.toppedUp,0)}
const values=bundlePrice(81600,[{sku:'look',list:48000},{sku:'jewel',list:54000}])
assert.equal(values.reduce((n,v)=>n+v.paid,0),81600)
assert.deepEqual(values,[{sku:'look',paid:38400},{sku:'jewel',paid:43200}])
const funded=bundleFunding({earned:30000,toppedUp:51600},values)
const returns=funded.map(i=>halfPriceReturn(i.paid))
assert.equal(returns.reduce((n,r)=>n+r.earned+r.toppedUp,0),40800)
assert.equal(returns.reduce((n,r)=>n+r.earned,0),15000)
assert.equal(returns.reduce((n,r)=>n+r.toppedUp,0),25800)
for(let p=1;p<=100;p++){const x=bundlePrice(p,[{sku:'a',list:33},{sku:'b',list:67}]);assert.equal(x.reduce((n,v)=>n+v.paid,0),p)}
assert.throws(()=>bundlePrice(100,[{sku:'a',list:10}]))
assert.throws(()=>bundlePrice(8,[{sku:'a',list:10},{sku:'a',list:10}]))
console.log('PASS 9,999 funding splits, half-price exactness, actual discounted bundle basis, source preservation, allocation and invalid requests')
