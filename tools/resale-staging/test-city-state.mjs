// Run with node --experimental-strip-types tools/resale-staging/test-city-state.mjs
import assert from 'node:assert/strict'
import { createSave, DRONES, VEHICLES } from '../../src/logic.ts'
import { projectResale } from './projection.ts'
import { prepareCityReplacement } from './city-state.ts'
const ids = {
 drones: DRONES.map(x=>x.id), vehicles:VEHICLES.map(x=>x.id),
 homes:['duplex','mansion'], styles:['classic','scandi'], floors:['oak','marble'],
 finishes:['plaster','brick'], roofs:['flat','slate'], lamps:['warm','cool'],
 luxe:['piano'], furniture:['chair']
}
const catalog = [
 {sku:'home:duplex',attached:false,limit:1}, {sku:'furn:chair',attached:true,limit:4},
 {sku:'drone:scout',attached:false,limit:1}, {sku:'vehicle:cityhatch',attached:false,limit:1}
]
const receipt=(id,sku,parent=null,sold=false)=>({id,sku,parent,sold,paid:10000,earned:6000,toppedUp:4000})
const snap={player:'player-a',revision:5,earned:12500,toppedUp:2500,
 receipts:[receipt('home-1','home:duplex'),receipt('f-1','furn:chair','home-1'),
 receipt('f-2','furn:chair','home-1'),receipt('d-1','drone:scout'),receipt('v-1','vehicle:cityhatch')],legacy:[]}
const projected=projectResale('player-a',0,snap,[],catalog,{drone:'scout',
 placements:{'f-1':{x:1,z:2,r:0,tint:0xffeeaa},'f-2':{x:3,z:4,r:1}}})
const save=createSave();save.username='zara';save.xp=42;save.ledger=999;save.ownedDrones=['halo']
const before=structuredClone(save)
const result=prepareCityReplacement(save,projected,'player-a',4,ids)
assert.deepEqual(save,before)
assert.equal(result.save.ledger,150);assert.equal(result.save.toppedUp,25)
assert.equal(result.save.username,'zara');assert.equal(result.save.xp,42)
assert.deepEqual(result.save.ownedDrones,['scout']);assert.deepEqual(result.save.ownedVehicles,['cityhatch'])
assert.deepEqual(result.homes.owned,['duplex']);assert.deepEqual(result.homes.furn.duplex,['chair','chair'])
assert.deepEqual(result.homes.layout.duplex['chair-0'],[1,2,0])
assert.equal(result.homes.tint.duplex['chair-0'],0xffeeaa)
assert.throws(()=>prepareCityReplacement(save,projected,'player-b',0,ids))
assert.throws(()=>prepareCityReplacement(save,projected,'player-a',6,ids))
assert.throws(()=>prepareCityReplacement(save,{...projected,toppedUp:151},'player-a',0,ids))
assert.throws(()=>prepareCityReplacement(save,{...projected,ownedDrones:['unknown']},'player-a',0,ids))
assert.throws(()=>prepareCityReplacement(save,{...projected,homes:{...projected.homes,layout:{duplex:{bad:[1,2,3]}}}},'player-a',0,ids))
const sold={...snap,revision:6,receipts:snap.receipts.map(r=>r.id==='d-1'?{...r,sold:true}:r)}
const after=prepareCityReplacement(result.save,projectResale('player-a',5,sold,[],catalog),'player-a',5,ids)
assert.deepEqual(after.save.ownedDrones,[]);assert.equal(after.save.drone,'none')
console.log('City replacement: authority, isolation, ownership, placement and rejection tests passed')
