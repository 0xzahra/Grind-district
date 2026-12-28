// Distances are scaled game-world metres. Train accelerates on the long straights,
// brakes for stations and tight city bends. Road traffic keeps lower corner speeds.
export const METRO_CRUISE=27
export const METRO_ACCEL=2.1
export const METRO_BRAKE=2.8
export const roadCruise=(index:number)=>8.0+(index%4)*.65
export function curveRailLimit(headingBefore:number,headingAfter:number,meters:number):number{
 const angle=Math.abs(Math.atan2(Math.sin(headingAfter-headingBefore),Math.cos(headingAfter-headingBefore)))
 return Math.min(METRO_CRUISE,Math.max(5.5,Math.sqrt(3.3*Math.max(1,meters)/Math.max(.0001,angle))))
}
export function approachRailLimit(safe:number,distance:number):number{
 return Math.min(METRO_CRUISE,Math.sqrt(safe*safe+2*METRO_BRAKE*Math.max(0,distance)))
}
