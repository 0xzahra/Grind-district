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

// An actual resident's local destination now follows the game clock; after hours they
// walk their local street, not to a closed appointment or an arbitrary hidden location.
import { residentVisitWindow } from '../src/citizens.ts'
assert.equal(residentVisitWindow(route, 10),true)
assert.equal(residentVisitWindow(route, 12.5),false)
assert.equal(residentVisitWindow(route, 15),true)
assert.equal(residentVisitWindow(route, 23),false)
assert.equal(residentVisitWindow(route, 34),true)
const local=civicCitizenSpec(base,7,[],[{id:'bakery',title:'Bakery',x:0,z:15}])
assert.equal(local.entrance?.title,'Bakery')
assert.equal(residentVisitWindow(local,8),true)
assert.equal(residentVisitWindow(local,20),false)
assert.equal(civicCitizenSpec(base,7,[],[{id:'yours',title:'Private house',x:0,z:15}]),base)
assert.equal(civicCitizenSpec(base,7,[{kind:'box',x:0,z:13,hx:.5,hz:.5}],[{id:'bakery',title:'Bakery',x:0,z:15}]),base)
assert.equal(civicCitizenSpec({...base,pause:true},7,[],[{id:'bakery',title:'Bakery',x:0,z:15}]).entrance,undefined)
const quietFocus={x:25,z:25}
try {
 Math.random=()=>.66
 const timed:CitizenSim={spec:route,x:0,z:8,index:1}
 // Start a morning appointment, see an actual target at the Campus threshold, then change to night.
 stepCitizens([timed],.05,[],quietFocus,true,[],10)
 assert.equal(timed.inside,-1)
 assert.equal(timed.tx,venue.x);assert.equal(timed.tz,venue.z)
 const prior={x:timed.x,z:timed.z}
 stepCitizens([timed],.05,[],quietFocus,true,[],23)
 assert.notEqual(timed.inside,-1);assert.notEqual(timed.tz,venue.z)
 assert(Math.hypot(timed.x-prior.x,timed.z-prior.z)<.2,'clock switch must not teleport the resident')
 for(let i=0;i<300;i++){stepCitizens([timed],.05,[],quietFocus,true,[],23);assert.equal(timed.inside,undefined,'after hours do not enter or disappear')}
 const day:CitizenSim={spec:route,x:0,z:8,index:1}
 let arrived=false
 for(let i=0;i<300;i++){stepCitizens([day],.05,[],quietFocus,true,[],10);if((day.inside??0)>0){arrived=true;assert(Math.hypot(day.x-venue.x,day.z-venue.z)<.4);break}}
 assert(arrived,'morning routine must physically reach its threshold')
 const watched:CitizenSim={spec:route,x:0,z:8,index:1}
 for(let i=0;i<300;i++){stepCitizens([watched],.05,[],{x:0,z:15},true,[],10);assert((watched.inside??0)<=0,'never disappear while the player watches')}
}finally{Math.random=original}
console.log('PASS clock-gated public venue intent, safe local approach, daytime arrival, after-hours and observed continuity')
