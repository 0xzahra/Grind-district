import { strict as assert } from 'node:assert'
import {EXPLORER_STOPS,explorerSpawn,explorerStep} from '../src/districtExplorerModel.ts'
import {blocked,PLAYER_R,type Obstacle} from '../src/physics.ts'
const obstacles:Obstacle[]=[{kind:'box',x:0,z:12,hx:1,hz:1}]
for(let i=0;i<EXPLORER_STOPS.length;i++){const p=explorerSpawn(i,obstacles);assert(!blocked(obstacles,p.x,p.z,PLAYER_R+.08));const old={...p};explorerStep(p,1,0,.05,obstacles);assert(Math.hypot(p.x-old.x,p.z-old.z)>0);const yaw=p.yaw;explorerStep(p,0,1,.05,obstacles);assert(p.yaw>yaw)}
const p={x:61.95,z:0,yaw:Math.PI/2};for(let i=0;i<200;i++)explorerStep(p,1,0,.05,[]);assert(p.x<=62)
console.log('District Explorer: safe landmark spawn, walk, turn, city boundary checks passed')
