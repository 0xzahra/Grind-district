/** Shared orbit maths for the free city overview. It never moves the player's avatar or save. */
export type CityOverview = { x:number; z:number; yaw:number; pitch:number; distance:number;wide?:boolean }
const clamp=(v:number,lo:number,hi:number)=>Math.max(lo,Math.min(hi,v))
export function cityOverviewFit(aspect:number,fov:number): number {
  // 124m central city, including its corners. Show the whole footprint on tall phones too.
  return clamp(91/(Math.tan(fov*Math.PI/360)*Math.min(1,Math.max(.3,aspect))),145,480)
}
export function outerDistrictFit(aspect:number,fov:number):number {return clamp(230/(Math.tan(fov*Math.PI/360)*Math.min(1,Math.max(.4,aspect))),340,620)}
export function overviewZoom(state:CityOverview,wheel:number): void {
  state.distance=clamp(state.distance*Math.exp(clamp(wheel,-330,330)*.003),36,state.wide?620:500)
}
export function overviewPose(s:CityOverview): {x:number;y:number;z:number} {
  const ground=Math.cos(s.pitch)*s.distance
  return { x:s.x+Math.sin(s.yaw)*ground, y:Math.sin(s.pitch)*s.distance, z:s.z+Math.cos(s.yaw)*ground }
}
export function overviewInput(s:CityOverview,frame:{lookX:number;lookY:number;zoom:number;x:number;y:number},dt:number):void {
  s.yaw-=frame.lookX*.0052;s.pitch=clamp(s.pitch-frame.lookY*.0036,.58,1.55)
  overviewZoom(s,frame.zoom)
  const pace=clamp(s.distance*.16,8,60)*Math.min(dt,.1)
  s.x=clamp(s.x+(Math.cos(s.yaw)*frame.x-Math.sin(s.yaw)*frame.y)*pace,s.wide?-260:-70,s.wide?260:70)
  s.z=clamp(s.z+(-Math.sin(s.yaw)*frame.x-Math.cos(s.yaw)*frame.y)*pace,s.wide?-52:-70,s.wide?380:70)
}
