import assert from 'node:assert/strict'
import {landHeight,landTone,LAND_NORTH,CITY_HALF_WIDTH,CITY_SOUTH} from '../src/outerTerrainPlan.ts'
for(let x=-CITY_HALF_WIDTH;x<=CITY_HALF_WIDTH;x+=25)for(let z=LAND_NORTH;z<=CITY_SOUTH;z+=25)assert.equal(landHeight(x,z),0)
for(let x=-750;x<=750;x+=25)assert.equal(landHeight(x,-100),0)
assert.ok(landHeight(640,585)>65&&landHeight(-420,780)>65)
assert.ok(landHeight(505,100)<2&&landHeight(0,592)<2)
assert.deepEqual(landTone(50,50),landTone(50,50))
assert.notDeepEqual(landTone(50,50),landTone(150,200))
for(let x=-750;x<=750;x+=25)for(let z=LAND_NORTH;z<=938;z+=25){
 const h=landHeight(x,z);assert.ok(Number.isFinite(h)&&h>=0&&h<190)
 assert.ok(landTone(x,z).every(n=>n>=0&&n<=255))
}
console.log('PASS continuous terrain, flat developed land, coastal exclusion and mountain relief')
