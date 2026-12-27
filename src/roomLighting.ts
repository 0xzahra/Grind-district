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
    ? {threshold:1.18,strength:.045,radius:.42}
    : {threshold:1-night*.22,strength:.08+night*.34,radius:.5+night*.15}
}
