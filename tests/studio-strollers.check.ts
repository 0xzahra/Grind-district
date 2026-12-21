import assert from 'node:assert/strict'
import { stepCitizens, type CitizenSim } from '../src/citizens.ts'
const p:CitizenSim={spec:{rank:'Shrimp',body:'player',tint:0,luxury:false,mask:'none',drone:'none',pause:true,speed:1.8,points:[{x:12,z:10},{x:12,z:14}]},x:12,z:10,index:1}
const dt=1/60
let peak=0, last=0
for(let i=0;i<300 && !p.wait;i++){
 const prior=p.z;stepCitizens([p],dt,[],undefined,true);const speed=(p.z-prior)/dt
 assert(speed>=0 && speed<=2.25+1e-6)
 if(i===0)assert(speed<0.1)
 if(!p.wait)last=speed
 peak=Math.max(peak,speed)
}
assert(peak>2 && last<1 && p.wait && p.z>13.7 && p.z<14.01)
const stopped=p.z;stepCitizens([p],dt,[],undefined,true);assert.equal(p.z,stopped);assert.equal(p.travelSpeed,0)
console.log('PASS Studio crowd: eases from rest, reaches cruising speed, brakes, arrives and stays still')
