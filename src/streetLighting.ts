import { RING_OUT, RING_IN, ROAD_HALF, ROAD_END, TURN_C, TURN_R, SIDE_RECTS, insideFootprint, onMouth } from './lanes.ts'
import { CITY_LIMIT, type Obstacle } from './physics.ts'

export type Streetlamp = { x:number; z:number; aim:readonly [number,number] }
type Rect = { x:number; z:number; hx:number; hz:number }
type Position = { x:number; z:number }

/** Additional LED poles in the verges of the roundabout, Campus approaches and residential road. */
export function extraStreetlamps():Streetlamp[] {
  const poles:Streetlamp[]=[]
  // Keep well away from every axis-aligned junction, facing the middle of the road.
  for(let quadrant=0;quadrant<4;quadrant++) for(const deg of [24,45,66]){
    const t=(quadrant*90+deg)*Math.PI/180,c=Math.cos(t),s=Math.sin(t),r=RING_OUT+1.45
    poles.push({x:r*c,z:r*s,aim:[-c,-s]})
  }
  // Opposite side of the housing boulevard and the approaches after the turnarounds.
  for(const z of [20,28,39,50,58]) poles.push({x:39.15,z,aim:[1,0]})
  for(const z of [28,39,53]) poles.push({x:48.85,z,aim:[-1,0]})
  poles.push({x:25.1,z:7.6,aim:[1,0]},{x:36.5,z:7.1,aim:[0,1]})
  for(const side of [-1,1]) poles.push({x:side*5.0,z:-40.5,aim:[-side,0]})
  return poles
}

/** Reject poles and their bases in a car lane, building, existing collider, walkway or already-lit junction. */
export function streetlampClear(p:Streetlamp,obstacles:readonly Obstacle[],paths:readonly Rect[],existing:readonly Position[]):boolean{
  const {x,z}=p,m=.65,r=Math.hypot(x,z)
  if(Math.abs(x)>CITY_LIMIT-1||Math.abs(z)>CITY_LIMIT-1||insideFootprint(x,z,m))return false
  if(r>=RING_IN-m&&r<=RING_OUT+m||onMouth(x,z,-m))return false
  if(Math.abs(x)<ROAD_HALF+m&&Math.abs(z)<ROAD_END+m||Math.abs(z)<ROAD_HALF+m&&Math.abs(x)<ROAD_END+m)return false
  if([[TURN_C,0],[-TURN_C,0],[0,TURN_C],[0,-TURN_C]].some(([a,b])=>Math.hypot(x-a!,z-b!)<TURN_R+m))return false
  if(SIDE_RECTS.some(o=>Math.abs(x-o.x)<o.hx+m&&Math.abs(z-o.z)<o.hz+m))return false
  if(obstacles.some(o=>o.kind==='circle'?Math.hypot(x-o.x,z-o.z)<o.r+m:Math.abs(x-o.x)<o.hx+m&&Math.abs(z-o.z)<o.hz+m))return false
  if(paths.some(o=>Math.abs(x-o.x)<o.hx+.35&&Math.abs(z-o.z)<o.hz+.35))return false
  return existing.every(o=>Math.hypot(x-o.x,z-o.z)>=4.2)
}
