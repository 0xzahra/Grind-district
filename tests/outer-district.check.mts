import assert from 'node:assert/strict'
import {outerDistrictPlan,outerBlocked,OUTER_GRID,OUTER_ROAD_Z} from '../src/outerDistrictPlan.ts'
for(const tier of ['low','medium','high'] as const){
 const {plots,buildings}=outerDistrictPlan(tier)
 assert.ok(plots.length>20&&buildings.length>40)
 assert.deepEqual(outerDistrictPlan(tier),{plots,buildings})
 assert.ok(new Set(plots.map(p=>p.kind)).size===5)
 for(const b of buildings){
  assert.ok(!outerBlocked(b.x,b.z,b.w,b.d))
  assert.ok(b.h>=3.8&&b.h<24)
  const p=plots.find(p=>Math.abs(p.x-b.x)<21&&Math.abs(p.z-b.z)<21)!
  assert.ok(p&&(p.x-25)%OUTER_GRID===0&&(p.z-OUTER_ROAD_Z-25)%OUTER_GRID===0)
  assert.ok(Math.abs(p.x-b.x)+b.w/2<=20&& Math.abs(p.z-b.z)+b.d/2<=20,'building intrudes into street')
 }
 for(let i=0;i<buildings.length;i++)for(let j=i+1;j<buildings.length;j++){
  const a=buildings[i]!,b=buildings[j]!
  assert.ok(Math.abs(a.x-b.x)>=(a.w+b.w)/2+1||Math.abs(a.z-b.z)>=(a.d+b.d)/2+1)
 }
 console.log('PASS surrounding scenic plots',tier,plots.length,buildings.length)
}
assert.equal(outerDistrictPlan('high',()=>true).buildings.length,0)
