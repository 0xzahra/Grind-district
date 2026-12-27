import type { Circle, Vec } from './physics.ts'
/** Car envelopes use the dimensions of the actual rendered body, with a small clearance. */
export type RoadBody = Vec & { heading: number; length: number; width: number }
export function carBodyGap(a: RoadBody, b: RoadBody): number {
  const af={x:Math.sin(a.heading),z:Math.cos(a.heading)}, ar={x:af.z,z:-af.x}
  const bf={x:Math.sin(b.heading),z:Math.cos(b.heading)}, br={x:bf.z,z:-bf.x}
  const dx=b.x-a.x,dz=b.z-a.z
  let gap=-Infinity
  for(const u of [af,ar,bf,br]) {
    const dot=(v:Vec)=>Math.abs(v.x*u.x+v.z*u.z)
    const ra=dot(af)*a.length/2+dot(ar)*a.width/2
    const rb=dot(bf)*b.length/2+dot(br)*b.width/2
    gap=Math.max(gap, Math.abs(dx*u.x+dz*u.z)-ra-rb)
  }
  return gap // positive separation; negative penetration, on all four axes
}
export function wouldCrowdCar(a: RoadBody,b: RoadBody,step: number): boolean {
  if(step<=0)return false
  const next={...a,x:a.x+Math.sin(a.heading)*step,z:a.z+Math.cos(a.heading)*step}
  const before=carBodyGap(a,b),after=carBodyGap(next,b)
  return after<.08 && after<before-1e-4
}
export function carCircles(a: RoadBody): Circle[] {
  const r=a.width/2+.08,offset=Math.max(0,a.length/2-r),fx=Math.sin(a.heading),fz=Math.cos(a.heading)
  return [-offset,0,offset].map(d=>({kind:'circle',x:a.x+fx*d,z:a.z+fz*d,r}))
}
