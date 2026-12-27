import assert from 'node:assert/strict'
import * as THREE from 'three'
Object.assign(globalThis,{__STUDIO_TITLE__:true})
const {FINE_CARS,fineCar}=await import('../src/finecars.ts')
const {ROAD_HALF,TURN_C,TURN_R,ARMS,uturnPoint,insideFootprint}=await import('../src/lanes.ts')
const sizes=FINE_CARS.map(id=>{const box=new THREE.Box3().setFromObject(fineCar(id));return {id,length:box.max.z-box.min.z,width:box.max.x-box.min.x}})
for(const car of sizes){
 assert.ok(ROAD_HALF-car.width>=.75,`${car.id} needs safe two-way lane clearance`)
 for(let i=0;i<=100;i++)for(let arm=0;arm<ARMS.length;arm++){
  const p=uturnPoint(arm,i/100),a=ARMS[arm]!,fx=Math.sin(p.heading),fz=Math.cos(p.heading)
  for(const l of [-car.length/2,car.length/2])for(const w of [-car.width/2,car.width/2]){
   const x=p.x+fx*l+fz*w,z=p.z+fz*l-fx*w
   assert.equal(insideFootprint(x,z,.12),null,`${car.id} footprint hits building while turning`)
   const along=a.ax*x+a.az*z,lat=-a.az*x+a.ax*z
   if(along>TURN_C)assert.ok(Math.hypot(along-TURN_C,lat)<=TURN_R+.05,`${car.id} leaves paved turning bay at arm ${arm}`)
  }
 }
}
console.log('Actual detailed cars:',sizes.map(s=>`${s.id} ${s.width.toFixed(2)}×${s.length.toFixed(2)}m`).join(', '))
console.log('PASS real model envelopes stay inside widened lanes and turning bays')
const {carBodyGap,wouldCrowdCar,carCircles}=await import('../src/trafficClearance.ts')
const a={x:0,z:0,heading:0,length:5.37,width:2.04}
const opposite={...a,x:ROAD_HALF,heading:Math.PI}
assert(carBodyGap(a,opposite)>1)
assert(!wouldCrowdCar(a,opposite,1),'opposite lane is not a blockage')
const ahead={...a,z:5.50}
assert(wouldCrowdCar(a,ahead,.2),'stop before the true front bumper')
assert(!wouldCrowdCar({...a,heading:Math.PI},ahead,.2),'a car already touching can back away')
const junction={...a,x:2.7,z:3.1,heading:Math.PI/2}
assert(wouldCrowdCar(a,junction,1),'crossing a junction car cannot drive through its side')
const shapes=carCircles({...a,heading:Math.PI/2})
assert.equal(shapes.length,3);assert(shapes[0]!.x<0&&shapes[2]!.x>0&&shapes.every(s=>s.r>=a.width/2))
console.log('PASS opposing lanes, true bumpers, cross traffic, separating motion and pose-aligned collision circles')
const {stepCitizens,CITIZENS}=await import('../src/citizens.ts')
const {resolveCollision,PLAYER_R}=await import('../src/physics.ts')
const walker={spec:{...CITIZENS[0]!,points:[{x:14,z:8},{x:24,z:8}]},x:14,z:8,index:1,tx:24,tz:8,travelSpeed:0}
const blockedBy=carCircles({x:19,z:8,heading:Math.PI/2,length:5,width:2})
for(let i=0;i<160;i++){stepCitizens([walker],.05,blockedBy,undefined,true);for(const o of blockedBy)assert(Math.hypot(walker.x-o.x,walker.z-o.z)>=o.r+.34-1e-3,'walker cannot penetrate vehicle')}
const p={x:0,z:10},v={x:5,z:0},npc={kind:'circle' as const,x:2,z:10,r:.42}
for(let i=0;i<20;i++){p.x+=v.x*.05;p.z+=v.z*.05;resolveCollision(p,v,[npc],PLAYER_R);assert(Math.hypot(p.x-npc.x,p.z-npc.z)>=npc.r+PLAYER_R-1e-5,'player cannot pass through pedestrian body')}
console.log('PASS actual citizen avoidance and player collision keep pedestrians and vehicle bodies separate')
