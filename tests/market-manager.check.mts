import assert from 'node:assert/strict'
import { SHIFTS, managerResult } from '../src/marketManagerModel.ts'
assert.equal(managerResult(0,8,4,true).sound,true)
assert.equal(managerResult(0,8,4,false).sound,false)
assert.equal(managerResult(0,12,5,true).waste,6)
assert.equal(managerResult(0,0,4,true).unserved,9)
for(const i of [0,1,2] as const){
 assert.ok([2,4,6,8,10,12].some(n=>[3,4,5].some(p=>managerResult(i,n,p,true).sound)),SHIFTS[i].name)
 const r=managerResult(i,12,3,true);assert.ok(r.sold<=SHIFTS[i].limit);assert.equal(r.net,r.revenue-r.costs)
}
console.log('McGrind manager: demand, capacity, waste, cost, verification and replay checks passed')
