// Keep street lighting animation outside; an enclosed room uses its own selected
// reflection intensity and a small highlight-only bloom, even at city midnight.
export function roomReflectionIntensity(streetEnv:number, workEnv?:number):number {
  return workEnv ?? Math.min(streetEnv,.18)
}
export function sceneReflectionIntensity(night:number, roomEnv?:number):number {
  return roomEnv ?? (.5*(1-night)+.07*night)
}
export function sceneBloom(night:number, enclosed=false):{threshold:number;strength:number;radius:number} {
  return enclosed
    ? {threshold:1.32,strength:.018,radius:.25}
    : {threshold:1.45-night*.22,strength:.015+night*.105,radius:.24+night*.10}
}
