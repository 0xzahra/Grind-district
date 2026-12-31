// Studio's original, lightweight editorial portrait. This is a still cutout, not
// a replacement for the speaking 3D rig. Only the camera framing moves.
export const studioPortraitUrl = '/campus/mentor/studio-mentor-portrait-v1.webp'
export const studioPortraitIcon = '/campus/mentor/studio-mentor-icon-v1.webp'

export function portraitFraming(time:number, reduced=false) {
 const t=Number.isFinite(time)?Math.max(0,time):0
 const ease=(1-Math.cos(Math.min(t,8)*Math.PI/8))/2
 return {zoom:reduced?1:1+.045*ease, x:reduced?0:-.012*ease}
}

// A gentle establishing shot, then a face-oriented push and release.
// Time is the narration clock, so pausing and seeking never drift the camera.
export function mentorCameraFrame(time:number,walking=false) {
 const t=Number.isFinite(time)?Math.max(0,time):0
 const smooth=(v:number)=>{const q=Math.max(0,Math.min(1,v));return q*q*(3-2*q)}
 const establish=walking?1-smooth((t-.65)/1.8):0
 const close=smooth((t-1.15)/2.1)*(1-.72*smooth((t-6)/2.3))*(1-establish)
 return {fov:34+2*establish-7*close, targetX:-.22+.22*establish,
  targetY:1.36-.23*establish+.12*close, distance:2.55+1.10*establish, cameraY:1.42-.20*establish}
}

let loaded:Promise<HTMLImageElement>|undefined
export function loadStudioPortrait() {
 if(!loaded)loaded=new Promise<HTMLImageElement>((resolve,reject)=>{
  const image=new Image()
  image.decoding='async'
  image.onload=()=>resolve(image)
  image.onerror=()=>{loaded=undefined;reject(Error('Studio portrait unavailable'))}
  image.src=studioPortraitUrl
 })
 return loaded
}

/** Composite the same cutout in light-device downloads without WebGL. */
export function drawStudioPortrait(g:CanvasRenderingContext2D,image:HTMLImageElement,time:number,
 x:number,y:number,w:number,h:number,reduced=false) {
 if(!image.naturalWidth||!image.naturalHeight)return
 const frame=portraitFraming(time,reduced)
 const ratio=image.naturalWidth/image.naturalHeight
 const height=Math.min(h*.84,w*.74/ratio)*frame.zoom, width=height*ratio
 g.save()
 g.beginPath();g.rect(x,y,w,h);g.clip()
 g.drawImage(image,x+w*.97-width+w*frame.x,y+h*.88-height,width,height)
 g.restore()
}
