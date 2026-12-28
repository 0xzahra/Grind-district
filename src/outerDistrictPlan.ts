// The outer district is scenery beyond the existing walkable City limit. Its grid is aligned
// with the 50m baked streets; reserve the gameplay city, transport corridors and existing venues.
export type ParcelKind='residential'|'commercial'|'service'|'civic'|'park'
export type OuterPlot={x:number;z:number;kind:ParcelKind}
export type OuterBuilding={x:number;z:number;w:number;d:number;h:number;kind:Exclude<ParcelKind,'park'>;style:number}
export const OUTER_GRID=50
export const OUTER_ROAD_Z=-62
export const OUTER_RESERVED:readonly (readonly [number,number,number,number])[]=[
 [-72,-72,72,72], // playable city and promenade; preserve existing central routes
 [130,-70,482,70], // airport layout
 [-308,94,-104,214], // park and zoo
 [-116,-64,-84,-32], [80,-50,128,-2], // existing exterior venues
 [-103,137,103,258] // Grind Raceway and its runoff
]
const hash=(x:number,z:number)=>{let n=Math.imul(x+193,1376312589)^Math.imul(z+427,1597334677);n=Math.imul(n^(n>>>16),0x45d9f3b);return ((n^(n>>>16))>>>0)/4294967296}
export function outerBlocked(x:number,z:number,w:number,d:number,reserved=OUTER_RESERVED):boolean{
 const rx=w/2+1,rz=d/2+1
 return z-rz<-59||reserved.some(([x0,z0,x1,z1])=>x+rx>x0&&x-rx<x1&&z+rz>z0&&z-rz<z1)
}
export function outerDistrictPlan(tier:'low'|'medium'|'high',blockedExtra:(x:number,z:number,w:number,d:number)=>boolean=()=>false){
 const plots:OuterPlot[]=[],buildings:OuterBuilding[]=[]
 const add=(plot:OuterPlot,dx:number,dz:number,w:number,d:number,h:number,style:number)=>{
  const x=plot.x+dx,z=plot.z+dz
  if(Math.abs(dx)+w/2>20||Math.abs(dz)+d/2>20||plot.kind==='park'||outerBlocked(x,z,w,d)||blockedExtra(x,z,w,d))return
  if(buildings.some(b=>Math.abs(b.x-x)<(b.w+w)/2+1&&Math.abs(b.z-z)<(b.d+d)/2+1))return
  buildings.push({x,z,w,d,h,kind:plot.kind,style})
 }
 for(let ix=-10;ix<10;ix++)for(let iz=0;iz<13;iz++){
  const x=ix*OUTER_GRID+25,z=OUTER_ROAD_Z+iz*OUTER_GRID+25
  if(outerBlocked(x,z,4,4))continue
  const r=hash(ix,iz),far=Math.abs(x)>225||z>285
  let kind:ParcelKind=r<.14?'park':r<.48?'residential':r<.71?'commercial':r<.88?'service':'civic'
  if(kind==='park'&&(outerBlocked(x,z,32,32)||blockedExtra(x,z,28,28)))kind='residential'
  const plot={x,z,kind};plots.push(plot)
  if(kind==='park')continue
  const start=buildings.length
  if(far){add(plot,0,0,18,17,7+3.2*Math.floor(r*4),2);if(buildings.length===start)add(plot,10,10,10,12,7,1);continue}
  if(kind==='residential'){
   for(const [dx,dz] of [[-10,-10],[10,10],[-10,10],[10,-10]].slice(0,tier==='low'?2:4))add(plot,dx!,dz!,10.5,12,6.8+3.3*Math.floor(hash(ix+dx!,iz+dz!)*3),Math.floor(r*7))
  }else if(kind==='commercial'){
   add(plot,-10,0,15,23,10+3.4*Math.floor(hash(ix,iz+12)*4),Math.floor(r*9))
   add(plot,11,4,14,14,8+3.4*Math.floor(hash(ix+9,iz)*3),2)
  }else if(kind==='service'){
   add(plot,0,-6,28,14,6.2,1)
   add(plot,-12,11,10,10,5.2,3)
   if(tier!=='low')add(plot,11,11,11,10,5.2,4)
  }else {add(plot,0,0,25,21,10.2,4);if(tier==='high')add(plot,0,15,12,7,3.8,3)}
  // In a partially reserved parcel, a narrow corner infill can still be placed without trespassing onto a venue or road.
  if(buildings.length===start)for(const [dx,dz] of [[-11,-11],[11,11],[-11,11],[11,-11]]){add(plot,dx!,dz!,10,10,6.8,1);if(buildings.length>start)break}
 }
 return {plots,buildings}
}
