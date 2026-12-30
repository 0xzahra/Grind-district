import { blocked, PLAYER_R, type Circle, type Obstacle, type Vec } from './physics.ts'

export type RoomRoute = readonly Vec[]
export type IndoorWalker = { x: number; z: number; target: number; dwell: number }
export const ROOM_WALKER_R = .36
/** Validate the complete route, not merely its endpoints. Coordinates are room-local. */
export function roomRouteClear(route: RoomRoute, solids: readonly Obstacle[]): boolean {
  if (route.length < 2) return false
  for (let i=0;i<route.length;i++) {
    const a=route[i]!,b=route[(i+1)%route.length]!
    const distance=Math.hypot(b.x-a.x,b.z-a.z), n=Math.max(1,Math.ceil(distance/.14))
    for(let j=0;j<=n;j++){const t=j/n;if(blocked(solids,a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t,ROOM_WALKER_R+.05))return false}
  }
  return true
}
export function roomWalkActive(hour:number):boolean {
  const h=((hour%24)+24)%24
  return h>=7&&h<19
}
/** Small, bounded strides. A person yields instead of pushing the player or walking through an obstacle. */
export function stepRoomWalker(s:IndoorWalker,route:RoomRoute,dt:number,hour:number,solids:readonly Obstacle[],listener?:Vec):number {
  if(!Number.isFinite(dt)||dt<=0||route.length<2)return 0
  dt=Math.min(.12,dt)
  if(s.dwell>0){s.dwell=Math.max(0,s.dwell-dt);return 0}
  const p=route[s.target]!,dx=p.x-s.x,dz=p.z-s.z,d=Math.hypot(dx,dz)
  if(d<.045){s.target=(s.target+1)%route.length;s.dwell=roomWalkActive(hour)?2.8:13;return 0}
  const step=Math.min(d,(roomWalkActive(hour)?1.02:.68)*dt)
  const x=s.x+dx/d*step,z=s.z+dz/d*step
  if(listener&&Math.hypot(x-listener.x,z-listener.z)<ROOM_WALKER_R+PLAYER_R+.08)return 0
  if(blocked(solids,x,z,ROOM_WALKER_R))return 0
  s.x=x;s.z=z
  return step/dt
}
export const localRoomObstacle=(ob:Obstacle,origin:Vec):Obstacle=>({...ob,x:ob.x-origin.x,z:ob.z-origin.z})
export function syncRoomWalkerCollider(c:Circle,s:IndoorWalker,origin:Vec):void {c.x=s.x+origin.x;c.z=s.z+origin.z}
