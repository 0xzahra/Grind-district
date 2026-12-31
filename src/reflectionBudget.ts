/** Reflection passes must never render each other. A room with two mirrors
 * otherwise recursively redraws the city, even when only one is visible. */
let active=false
export const inReflection=()=>active
export function beginReflection(){if(active)return false;active=true;return true}
export function endReflection(){active=false}

/** Keep moving reflections responsive, but don't redraw a still room every
 * frame. The main scene and its lighting continue at the normal frame rate. */
export function reflectionDue(now:number,last:number,moved:boolean,coarse:boolean){
 return now-last >= (moved ? (coarse?33:22) : 125)
}
export function reflectionSize(w:number,h:number,coarse:boolean,quality:'low'|'medium'|'high'): [number,number]{
 const max=coarse?(quality==='high'?1024:quality==='medium'?768:512):(quality==='high'?1536:1024)
 const scale=Math.min(1,max/Math.max(1,w),max/Math.max(1,h))
 return [Math.max(1,Math.round(w*scale)),Math.max(1,Math.round(h*scale))]
}
