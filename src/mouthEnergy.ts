// The mentor recordings carry a tiny 20 Hz amplitude envelope, encoded as hex.
// Interpolate neighbouring samples to avoid choppy 20 Hz jaw movement.
export function mouthEnergy(track:string|undefined, seconds:number):number|null {
  if (!track) return null
  if (!Number.isFinite(seconds)||seconds<0) return 0
  const sample=seconds*20,i=Math.floor(sample),f=sample-i
  const n=(k:number)=>parseInt(track[k]??'0',16)/15
  return n(i)*(1-f)+n(i+1)*f
}
