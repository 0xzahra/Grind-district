import assert from 'node:assert/strict'
import { roomRouteClear,stepRoomWalker,localRoomObstacle,syncRoomWalkerCollider,roomWalkActive,type IndoorWalker } from '../src/roomWalkers.ts'
import {blocked,type Circle,type Obstacle} from '../src/physics.ts'
const route=[{x:0,z:0},{x:6,z:0}]
const wall:Obstacle={kind:'box',x:3,z:0,hx:.1,hz:.3}
assert.equal(roomRouteClear(route,[wall]),false)
assert.equal(roomRouteClear(route,[]),true)
assert.equal(roomWalkActive(10),true);assert.equal(roomWalkActive(23),false)
let sim:IndoorWalker={x:0,z:0,target:1,dwell:0}
const collider:Circle={kind:'circle',x:460,z:60,r:.36}
const worldOrigin={x:460,z:60}
const before=sim.x
for(let i=0;i<30;i++)stepRoomWalker(sim,route,.1,10,[],{x:.8,z:0})
assert.equal(sim.x,before,'person waits in front of the player')
for(let i=0;i<60;i++){stepRoomWalker(sim,route,.1,10,[wall]);assert(!blocked([wall],sim.x,sim.z,.36));syncRoomWalkerCollider(collider,sim,worldOrigin)}
assert(sim.x>1&&sim.x<3)
assert.equal(collider.x,460+sim.x)
assert.deepEqual(localRoomObstacle(collider,worldOrigin),{kind:'circle',x:collider.x-460,z:0,r:.36})
sim={x:0,z:0,target:1,dwell:0}
let maxStep=0
for(let i=0;i<240;i++){const prev=sim.x;stepRoomWalker(sim,route,.12,i<120?10:23,[]);maxStep=Math.max(maxStep,Math.abs(sim.x-prev));assert(sim.x>=0&&sim.x<=6)}
assert(maxStep<.13)
console.log('PASS indoor routes, wall/player clearance, world collider, clock-paced continuous movement')
