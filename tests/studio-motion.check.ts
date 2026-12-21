import assert from 'node:assert/strict'
import { studioStride } from '../src/studioMotion.ts'
const pace={walk:1.012,jog:2.88,run:5.839}, motion=studioStride(0.37)
const tick=(speed:number,turn=0,walking=false,dt=1/60)=>motion.update(dt,speed,speed>0,turn,walking,pace,1.2,0.733,0.6)
for(let i=0;i<300;i++){
 const s=tick(i/44); assert(Math.abs(s.walk+s.jog+s.run+s.idle-1)<1e-8); assert(s.phase>=0 && s.phase<1)
 assert(Math.abs(s.pitch)<0.086)
 if(i===96) assert(s.walk>0 && s.jog>0) // overlap, not an abrupt switch
}
for(let i=0;i<120;i++)tick(0)
assert(motion.state.speed<0.001 && motion.state.idle>0.999)
const rested=motion.state.phase; tick(0); assert(Math.abs(motion.state.phase-rested)<1e-9)
for(let i=0;i<20;i++)tick(0,1.4)
assert(motion.state.walk>0.1 && motion.state.run===0 && motion.state.lead>0.1)
for(let i=0;i<80;i++)tick(5.8,0,true)
assert(motion.state.walk>0.99 && motion.state.jog===0)
console.log('PASS studio stride: continuous gait weights, planted stop, pivot, walk-only, bounded lean')
