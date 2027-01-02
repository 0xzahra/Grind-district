// Fixed, forward-only tracking shots. Coordinates are in the city’s metre grid.
// Cuts, rather than a reversing camera, connect the separate walking routes.
export const LESSON_SHOT_SECONDS=10.75
export const LESSON_ROUTES=[
 {x:4.25,z:-36,dx:0,dz:13,camX:1,camZ:4.25},
 {x:-4.25,z:-35,dx:0,dz:12,camX:-1,camZ:4.25},
 {x:9.6,z:7,dx:0,dz:-14,camX:1,camZ:-4.25},
 {x:-11.2,z:-48,dx:0,dz:9,camX:1,camZ:4.25},
 {x:-35.2,z:5.65,dx:13,dz:0,camX:4.25,camZ:1},
 {x:-35,z:-5.65,dx:12,dz:0,camX:4.25,camZ:-1},
 {x:23,z:5.65,dx:13,dz:0,camX:4.25,camZ:1},
 {x:23,z:-4.25,dx:13,dz:0,camX:4.25,camZ:-1},
 {x:5.65,z:23,dx:0,dz:13,camX:1,camZ:4.25},
 {x:-5.65,z:23,dx:0,dz:13,camX:-1,camZ:4.25},
 {x:-9.8,z:7,dx:0,dz:-12,camX:-1,camZ:-4.25},
 {x:-11.6,z:-24,dx:0,dz:-10,camX:-1,camZ:-4.25},
] as const
export const LESSON_PLATE_SECONDS=LESSON_SHOT_SECONDS*LESSON_ROUTES.length
export function lessonRoutePose(time:number){
 const t=((Math.max(0,time)%LESSON_PLATE_SECONDS)+LESSON_PLATE_SECONDS)%LESSON_PLATE_SECONDS
 const shot=Math.min(LESSON_ROUTES.length-1,Math.floor(t/LESSON_SHOT_SECONDS))
 const r=LESSON_ROUTES[shot]!,u=(t-shot*LESSON_SHOT_SECONDS)/LESSON_SHOT_SECONDS
 return {shot,x:r.x+r.dx*u,z:r.z+r.dz*u,dx:r.dx,dz:r.dz,camX:r.camX,camZ:r.camZ,
  speed:Math.hypot(r.dx,r.dz)/LESSON_SHOT_SECONDS}
}
