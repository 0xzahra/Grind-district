import assert from 'node:assert/strict'
import { CITIZENS, civicCitizenSpec, stepCitizens, type CitizenSim } from '../src/citizens.ts'
import { blocked, type Obstacle } from '../src/physics.ts'
const points=[{x:0,z:8},{x:0,z:11}]
const base={...CITIZENS[0]!,points,pause:false,stay:false}
const venue={id:'learn',title:'Campus',x:0,z:15}
const route=civicCitizenSpec(base,0,[],[venue])
assert.deepEqual(route.entrance,{x:0,z:15,title:'Campus'})
assert.equal(route.points.length,3);assert.equal(base.points.length,2)
const wall:Obstacle={kind:'box',x:0,z:15,hx:1,hz:1}
assert.equal(civicCitizenSpec(base,0,[wall],[venue]),base)
const street:Obstacle={kind:'box',x:0,z:12,hx:1,hz:.45}
const walker:CitizenSim={spec:route,x:0,z:8,index:1,tx:0,tz:15,travelSpeed:0}
for(let i=0;i<200;i++){stepCitizens([walker],.05,[],undefined,true,[street]);assert(!blocked([street],walker.x,walker.z,.339),'NPC must not walk through a façade')}
const chair:Obstacle={kind:'box',x:-18,z:35,hx:.56,hz:.43}
const galleryWalker:CitizenSim={spec:{...base,stay:true,points:[{x:-18,z:32},{x:-18,z:38}]},x:-18,z:32,index:1,tx:-18,tz:38,travelSpeed:1.1}
for(let i=0;i<24;i++){stepCitizens([galleryWalker],.38,[],undefined,true,[chair]);assert(!blocked([chair],galleryWalker.x,galleryWalker.z,.339),'Gallery-local walker must not clip through chairs on dropped frames')}
const original=Math.random
try {
 Math.random=()=>.1
 const ambient:CitizenSim={spec:base,x:0,z:8,index:1}
 for(let i=0;i<160;i++){stepCitizens([ambient],.05,[],{x:25,z:25},true);assert.equal(ambient.inside,undefined,'ordinary pavement is not a building entrance')}
 const entrant:CitizenSim={spec:route,x:0,z:14.7,index:1}
 let visited=false
 for(let i=0;i<50;i++){stepCitizens([entrant],.1,[],{x:25,z:25},true);if((entrant.inside??0)>0){visited=true;assert(Math.hypot(entrant.x-venue.x,entrant.z-venue.z)<.4);break}}
 assert(visited,'a real threshold can lead to an off-camera visit')
}finally{Math.random=original}
console.log('PASS genuine venue destinations, no sidewalk disappearances, no walking through blocked façades')
