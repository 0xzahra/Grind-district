// Small, bounded head turns lead the body during conversations and walking.
// The body still owns its heading; this never changes collision or navigation.
export function gazeTarget(target:number,heading:number):number{
 if(!Number.isFinite(target)||!Number.isFinite(heading))return 0
 const delta=Math.atan2(Math.sin(target-heading),Math.cos(target-heading))
 return Math.max(-.42,Math.min(.42,delta*.72))
}
export function easeGaze(current:number,target:number,dt:number):number{
 if(!Number.isFinite(current)||!Number.isFinite(target))return 0
 const seconds=Math.max(0,Math.min(.1,Number.isFinite(dt)?dt:0))
 return current+(Math.max(-.42,Math.min(.42,target))-current)*(1-Math.exp(-8*seconds))
}
