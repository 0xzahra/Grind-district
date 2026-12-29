import type * as THREE from 'three'
import {createAvatar} from './avatars.ts'
import {cityHour} from './cityClock.ts'
import type {Circle,Obstacle,Vec} from './physics.ts'
import {roomRouteClear,stepRoomWalker,localRoomObstacle,syncRoomWalkerCollider,ROOM_WALKER_R,type IndoorWalker,type RoomRoute} from './roomWalkers.ts'
type Context={group:THREE.Group;ox:number;oz:number;cap:number;obstacles:Obstacle[];onTick:(f:(dt:number)=>void)=>void;player?:()=>Vec}
/** Actual animated, collidable people in open public-room corridors. Created only when the room is built;
 * use the existing cast and animation, with no new lights or avatars in the outdoor world. */
export function mountRoomWalkers(c:Context,routes:readonly RoomRoute[]):number {
 const origin={x:c.ox,z:c.oz}
 const staticLocal=c.obstacles.map(o=>localRoomObstacle(o,origin))
 const max=c.cap<=36?1:2
 const walkers:Array<{sim:IndoorWalker;route:RoomRoute; collider:Circle; avatar:ReturnType<typeof createAvatar>;nearby:Obstacle[]}>=[]
 for(const route of routes){
  if(walkers.length>=max||!roomRouteClear(route,staticLocal))continue
  const start=route[0]!
  if(walkers.some(w=>Math.hypot(w.sim.x-start.x,w.sim.z-start.z)<1.6))continue
  const i=walkers.length, avatar=createAvatar(i===0?'zuri':'player',i===0?0x3d7660:0x9b7d52,false,28+i)
  const sim:IndoorWalker={...start,target:1,dwell:i*3}
  avatar.object.position.set(sim.x,.022,sim.z);avatar.object.userData.camPass=true
  avatar.object.name='studio-indoor-walker'
  c.group.add(avatar.object)
  const collider:Circle={kind:'circle',x:sim.x+c.ox,z:sim.z+c.oz,r:ROOM_WALKER_R}
  const minX=Math.min(...route.map(p=>p.x))-2,maxX=Math.max(...route.map(p=>p.x))+2,minZ=Math.min(...route.map(p=>p.z))-2,maxZ=Math.max(...route.map(p=>p.z))+2
  const nearby=staticLocal.filter(o=>{const hx=o.kind==="circle"?o.r:o.hx,hz=o.kind==="circle"?o.r:o.hz;return o.x+hx>=minX&&o.x-hx<=maxX&&o.z+hz>=minZ&&o.z-hz<=maxZ})
  c.obstacles.push(collider);walkers.push({avatar,sim,route,collider,nearby})
 }
 c.onTick(dt=>{
  const player=c.player?.(),listener=player?{x:player.x-c.ox,z:player.z-c.oz}:undefined
  for(const w of walkers){
   const prior={x:w.sim.x,z:w.sim.z}
   const others=walkers.filter(o=>o!==w).map(o=>localRoomObstacle(o.collider,origin))
   const pace=stepRoomWalker(w.sim,w.route,dt,cityHour(),[...w.nearby,...others],listener)
   if(pace>0)w.avatar.face(w.sim.x-prior.x,w.sim.z-prior.z,dt,true)
   w.avatar.step(dt,pace>0,pace)
   w.avatar.object.position.set(w.sim.x,.022,w.sim.z)
   syncRoomWalkerCollider(w.collider,w.sim,origin)
  }
 })
 return walkers.length
}
