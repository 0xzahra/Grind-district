/** Free, session-only arcade scoring. No game-wallet, account or token effects. */
export type VrTheme = 'orbit' | 'reef'
export const VR_LANES = [-2.45, 0, 2.45] as const
export const VR_SECONDS = 42
export const VR_GATES = 12
export function vrGateLane(theme: VrTheme, i: number): number {
  const sequence = theme === 'orbit' ? [1,0,2,1,2,0,1,2,0,1,0,2] : [1,2,1,0,2,0,1,0,2,1,2,0]
  return sequence[i % sequence.length]!
}
export function vrNextLane(lane: number, direction: -1 | 1): number { return Math.max(0,Math.min(2,lane+direction)) }
export function vrCollected(x: number, lane: number): boolean { return Math.abs(x-VR_LANES[lane]!) < .86 }
