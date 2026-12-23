// Keep the camera eye on the room side of solid outer walls. This also covers
// the case where a ray starts inside a wall and misses its front-facing surface.
export function clampRoomCameraEye<T extends {x:number;z:number}>(eye:T,bounds:{x:number;z:number;hw:number;hd:number}):T {
  const hw=Math.max(.1,bounds.hw-.08),hd=Math.max(.1,bounds.hd-.08)
  eye.x=Math.max(bounds.x-hw,Math.min(bounds.x+hw,eye.x))
  eye.z=Math.max(bounds.z-hd,Math.min(bounds.z+hd,eye.z))
  return eye
}
