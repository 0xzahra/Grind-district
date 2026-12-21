// Shared phases align the left-foot lead across the two existing motion libraries.
// These are measured normalized times of peak left-minus-right ankle excursion in +Z.
export const footLead = { m: [0.665, 0.745, 0.720], f: [0.250, 0.260, 0.190] } as const
type Pace = { walk: number; jog: number; run: number }
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))
const ease = (v: number, lo: number, hi: number) => { const t = clamp((v-lo)/(hi-lo),0,1); return t*t*(3-2*t) }
const damp = (a: number, b: number, rate: number, dt: number) => a+(b-a)*(-Math.expm1(-rate*dt))

/** Each figure keeps its own gait clock, including across a walk/jog transition and mixer LOD skips. */
export function studioStride(seed = 0) {
  const s = { phase: ((seed%1)+1)%1, speed:0, pitch:0, lead:0, walk:0, jog:0, run:0, idle:1, pivot:0 }
  return { state:s, update(dt: number, speed:number, moving:boolean, turn:number, walkOnly:boolean, pace:Pace,
    walkDuration:number, jogDuration:number, runDuration:number) {
    dt=clamp(dt,0,0.12)
    if (dt<=0) return s
    const old=s.speed, target=moving && Number.isFinite(speed) ? clamp(speed,0,12) : 0
    s.speed=damp(old,target,target>old?15:21,dt)
    // Turning towards someone is a short shuffle; tiny corrections while standing don't trigger it.
    const pivotAim=target<0.22 ? ease(Math.abs(turn),0.26,1.35)*0.38 : 0
    s.pivot=damp(s.pivot,pivotAim,12,dt)
    const v=Math.max(s.speed,s.pivot)
    const body=Math.max(ease(s.speed,0.035,0.80),s.pivot*1.25)
    const jog=walkOnly ? 0 : ease(s.speed,pace.walk*1.12,pace.jog)
    const run=walkOnly ? 0 : ease(s.speed,pace.jog*1.06,pace.run)
    s.walk=body*(1-jog); s.jog=body*jog*(1-run); s.run=body*jog*run; s.idle=1-body
    const cycle=(1-jog)*clamp(v/pace.walk,0,2)/walkDuration
      +jog*(1-run)*clamp(v/pace.jog,0,1.65)/jogDuration+jog*run*clamp(v/pace.run,0,1.45)/runDuration
    s.phase=(s.phase+dt*cycle)%1
    // Hips/feet remain on the existing planted track. Acceleration loads the upper body slightly.
    s.pitch=damp(s.pitch,clamp((s.speed-old)/dt*0.005,-0.065,0.085),10,dt)
    s.lead=damp(s.lead,clamp(turn,-1,1)*0.24,13,dt)
    return s
  } }
}
