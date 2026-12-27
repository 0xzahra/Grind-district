// Shared exterior and auditorium geometry. Seats are geometry, not network capacity.
export const SUMMIT_VENUE = { x: 22, z: -54, w: 22, d: 14, h: 10.8 } as const
// One entrance-side reception plan. The exterior lobby is compressed into the
// street footprint; the walk-in auditorium retains its full-scale seating.
export const SUMMIT_RECEPTION = {
  exterior: { x: 3.5, z: 4.15, width: 3.0, depth: .8, staffZ: 3.35 },
  room: { x: -21.3, z: 16.25, width: 3.8, depth: 1.0, staffZ: 17.12, interactZ: 14.8 },
  title: 'SUMMIT REGISTRATION',
} as const
export const SUMMIT_TARGET = 1000
export const SUMMIT_ROOM = { w: 52, d: 64, H: 8.4 } as const
export const SUMMIT_AISLES: Array<[number, number]> = [
  [-25.9,-24.4], [-15.1,-13.5], [-4.3,-2.7], [6.4,7.9],
]
export const SUMMIT_ROWS = {
  x0:-25.9,x1:7.9,front:4.4,dir:-1 as const,rows:28,rowD:1.22,rise:0.18,
  aisles:SUMMIT_AISLES,seatW:0.75,
}
// Same block calculation as the renderer; never interpret this as connected players.
export function summitSeatCount():number {
  let n=0, cur=SUMMIT_ROWS.x0
  for (const [a,b] of SUMMIT_AISLES) {
    if(a-cur>SUMMIT_ROWS.seatW) n+=Math.max(1,Math.floor((a-cur-.1)/SUMMIT_ROWS.seatW))
    cur=Math.max(cur,b)
  }
  if(SUMMIT_ROWS.x1-cur>SUMMIT_ROWS.seatW) n+=Math.max(1,Math.floor((SUMMIT_ROWS.x1-cur-.1)/SUMMIT_ROWS.seatW))
  return n*SUMMIT_ROWS.rows
}
