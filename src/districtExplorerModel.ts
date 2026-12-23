import {blocked, resolveCollision, PLAYER_R, type Obstacle} from './physics.ts'
export const EXPLORER_STOPS = [
  {label:'Plaza', x:0,z:12,lookX:0,lookZ:0},
  {label:'Campus',x:0,z:-27,lookX:0,lookZ:-48},
  {label:'Trading Floor',x:-33,z:0,lookX:-48,lookZ:0},
  {label:'Chain Gallery',x:-18,z:23,lookX:-19.8,lookZ:35.5},
  {label:'McGrind',x:-23,z:-35,lookX:-28,lookZ:-52},
] as const
export type ExplorerPose={x:number,z:number,yaw:number}
export function explorerSpawn(i:number,obstacles:readonly Obstacle[]):ExplorerPose{
 const s=EXPLORER_STOPS[i]??EXPLORER_STOPS[0], r=PLAYER_R+.1
 let x:number=s.x,z:number=s.z
 if(blocked(obstacles,x,z,r)){
  outer:for(let radius=1;radius<=12;radius++)for(let j=0;j<16;j++){
   const a=j*Math.PI/8,nx=s.x+Math.sin(a)*radius,nz=s.z+Math.cos(a)*radius
   if(!blocked(obstacles,nx,nz,r)){x=nx;z=nz;break outer}
  }
 }
 if(blocked(obstacles,x,z,r)){x=0;z=8}
 return {x,z,yaw:Math.atan2(s.lookX-x,s.lookZ-z)}
}
export function explorerStep(p:ExplorerPose,walk:number,turn:number,dt:number,obstacles:readonly Obstacle[],comfort=false):void{
 dt=Math.max(0,Math.min(.05,dt));p.yaw+=Math.max(-1,Math.min(1,turn))*dt*(comfort?1.05:1.65)
 const speed=Math.max(-1,Math.min(1,walk))*(comfort?2.3:3.5)
 const vel={x:Math.sin(p.yaw)*speed,z:Math.cos(p.yaw)*speed}
 p.x+=vel.x*dt;p.z+=vel.z*dt;resolveCollision(p,vel,obstacles,PLAYER_R+.08)
}
