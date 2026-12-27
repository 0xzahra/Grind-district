/** Free, local-only arcade scoring. No game-wallet, account or token effects. */
export type VrTheme = 'orbit' | 'reef'
// Shared between the actual pavilion meshes and street support.
export const VR_PAVILION = { x:-135.5,z:108.8,w:12.8,d:10.4,entryZ:115.7 }
export const VR_FLOOR = { plinth: .16, top: .215, approach: .08, margin: .3, pathWidth: 2.6, pathLength: 6 }
export function vrGroundHeight(x:number,z:number):number|null {
 const p=VR_PAVILION, f=VR_FLOOR, dx=Math.abs(x-p.x), dz=z-p.z
 if(dx<=p.w/2&&Math.abs(dz)<=p.d/2)return f.top+.005
 if(dx<=p.w/2+f.margin&&Math.abs(dz)<=p.d/2+f.margin)return f.plinth+.005
 if(dx<=f.pathWidth/2&&dz>=p.d/2&&dz<=p.d/2+f.pathLength)return f.approach+.005
 return null
}
export const VR_LANES = [-2.45, 0, 2.45] as const
export const VR_SECONDS = 42
export const VR_GATES = 12
export function vrGateLane(theme: VrTheme, i: number, course = 0): number {
  const sequence = theme === 'orbit' ? [1,0,2,1,2,0,1,2,0,1,0,2] : [1,2,1,0,2,0,1,0,2,1,2,0]
  const n = Math.max(0, Math.floor(course))
  const offset = n % sequence.length
  const lane = sequence[(i + offset) % sequence.length]!
  return Math.floor(n / sequence.length) % 2 ? 2 - lane : lane
}
export function vrNextLane(lane: number, direction: -1 | 1): number { return Math.max(0,Math.min(2,lane+direction)) }
export function vrCollected(x: number, lane: number): boolean { return Math.abs(x-VR_LANES[lane]!) < .86 }

/** A perfect run is a skill goal, never currency or a reputation reward. */
export function vrRunResult(score: number, streak: number) {
  const gates = Math.max(0, Math.min(VR_GATES, Math.floor(score)))
  return { gates, streak: Math.max(0, Math.min(gates, Math.floor(streak))), medal: gates === VR_GATES ? 'Perfect' : gates >= 9 ? 'Gold' : gates >= 6 ? 'Silver' : 'Explorer' }
}
