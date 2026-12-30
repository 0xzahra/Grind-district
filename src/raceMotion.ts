// Circuit-only handling. Preserve the everyday city car model and its parking/reverse controls.
export const raceScale=(circuit:boolean)=>circuit ? .65 : .42
export function raceLateralVelocity(lateral:number,forward:number,headingChange:number,dt:number,handbrake:boolean,grass:boolean):number{
 const generated=lateral+forward*Math.sin(headingChange)
 const grip=grass?3.2:handbrake?2.5:6.8
 return Math.max(-5,Math.min(5,generated*Math.exp(-grip*dt)))
}
export function raceHandbrake(speed:number,dt:number,held:boolean):number{
 if(!held)return speed
 return Math.sign(speed)*Math.max(0,Math.abs(speed)-8.2*dt)
}
export function raceGear(speed:number):string{
 if(speed<-.3)return 'R'
 if(Math.abs(speed)<.3)return 'N'
 return String(Math.max(1,Math.min(6,Math.floor(Math.abs(speed)*3.6/22)+1)))
}

/** Race throttle ramps to the requested positive input within a few frames;
 * no residual acceleration on release or braking. City and auto controls do not use this. */
export function raceThrottle(previous:number,requested:number,dt:number):number {
 if(requested<=.05)return 0
 const target=Math.min(1,Math.max(0,requested))
 return previous+(target-previous)*(1-Math.exp(-10*Math.max(0,dt)))
}
