// Car lanes and building footprints, shared by the renderer and the automated lane check.
// Roads: two straight arms (x and z axes) from the plaza ring out to a turnaround that stops well short of
// the civic buildings at the arm ends (trading floor, influencer row, learning hall, mempool).
import { GALLERY_FOOT, SHOW_BUILDERS_HUB_BUILDING } from './galleryPlan.ts'
export const ROAD_HALF = 3.2
// Roundabout round the plaza: one-way ring of asphalt between RING_IN and RING_OUT; the arms join it.
export const RING_IN = 15.6
export const RING_OUT = 20.2
export const RING_R = 17.9
export const LANE_INNER = 21
export const LANE_OUTER = 33 // the U-turn apex reaches LANE_OUTER + ROAD_HALF/2
// Each arm ends in a turning circle short of its district hall, never at the building: TURN_C is the circle's centre
// along the arm and TURN_R its radius (wider than the road, so a car's U-turn stays on it). The straight kerbs and
// pavements stop where the circle flares out (FLARE); round the circle and up to the hall is the paved forecourt.
export const TURN_C = 32.6
export const TURN_R = 4
export const FLARE = TURN_C - Math.sqrt(TURN_R ** 2 - ROAD_HALF ** 2) // 30.2
export const ROAD_END = TURN_C + TURN_R // the far edge of the turning circle (36.6)
// Where an arm meets the roundabout the kerb turns the corner on a curve of radius MOUTH_R, like a real junction,
// instead of the asphalt spilling past the kerb line. MOUTH is the distance along the arm where that curve starts
// (the straight kerb and pavement run from there out to FLARE); the curve meets the ring's outer edge MOUTH_ANG
// (radians) to the side of the arm's centre line.
export const MOUTH_R = 2
export const MOUTH = Math.sqrt((RING_OUT + MOUTH_R) ** 2 - (ROAD_HALF + MOUTH_R) ** 2) // 21.6
export const MOUTH_ANG = Math.atan2(ROAD_HALF + MOUTH_R, MOUTH)
/** True if (x, z) is on asphalt where an arm meets the ring, curved corners included (for the lane checks). */
export function onMouth(x: number, z: number, margin = 0): boolean {
  for (const a of ARMS) {
    const along = x * a.ax + z * a.az, lat = Math.abs(-x * a.az + z * a.ax)
    if (along < RING_IN || along > MOUTH + 0.5) continue
    if (lat <= ROAD_HALF - margin) return true
    if (lat <= ROAD_HALF + MOUTH_R && along <= MOUTH && Math.hypot(along - MOUTH, lat - (ROAD_HALF + MOUTH_R)) >= MOUTH_R + margin) return true
  }
  return false
}
export const ARMS = [
  { ax: 1, az: 0 },
  { ax: -1, az: 0 },
  { ax: 0, az: 1 },
  { ax: 0, az: -1 },
] as const

export type Footprint = { x: number; z: number; w: number; d: number; label: string }
// Every building shell (centre, width in x, depth in z). Keep in sync with world.ts / houses.ts.
// The shop and its cases share one footprint west of the gallery approach.
export const GADGETS = { x: -36, z: 16, w: 5.4, d: 4.2 }
export const FOOTPRINTS: Footprint[] = [
  { x: 0, z: -48, w: 16, d: 11, label: 'Campus' },
  { x: 16, z: -54, w: 8, d: 7, label: 'Conference' },
  { x: -16, z: -54, w: 8, d: 7, label: 'Grind Café' },
  { x: -28, z: -53, w: 9, d: 7, label: 'McGrind' },
  { x: -29, z: -34, w: 9, d: 7, label: 'Grind Market' },
  { x: -53, z: -41, w: 10, d: 8, label: 'Grind Bank' },
  { x: -52, z: -28, w: 10, d: 8, label: 'Supper Club' },
  { x: -12, z: -36, w: 3.2, d: 2.2, label: 'Safety desk' },
  { x: 12, z: -36, w: 3.2, d: 2.2, label: 'Lessons desk' },
  { x: -48, z: 0, w: 12, d: 16, label: 'Trading floor' },
  { x: 48, z: 0, w: 12, d: 16, label: 'Influencer row' },
  { x: 0, z: 48, w: 16, d: 11, label: 'Mempool' },
  { x: -22, z: -22, w: 8, d: 8, label: 'Gym' },
  { ...GALLERY_FOOT, label: 'Chain Gallery' }, // Chain Atlas inside (galleryPlan.ts)
  ...(SHOW_BUILDERS_HUB_BUILDING ? [{ x: -19.8, z: 32.8, w: 12.8, d: 27.2, label: 'Builders Hub' }] : []), // hidden: the Chain Gallery stands on its spot
  { x: 36, z: 32, w: 7, d: 6, label: 'Your house' },
  { x: 52, z: 18, w: 6, d: 5, label: 'Notes house' },
  { x: 52, z: 28, w: 6, d: 5, label: 'Set house' },
  { x: 52, z: 40, w: 6, d: 5, label: 'Grove house' },
  { x: 36, z: 46, w: 6, d: 5, label: 'Vacant house' },
  { x: 28, z: -16, w: 8, d: 6, label: 'Terminal café' },
  { x: -28, z: 16, w: 4.4, d: 2.6, label: 'Carbon desk' },
  { ...GADGETS, label: 'Gadgets' },
]

/** Lane centre point for arm `arm`, progress t (0 = plaza ring, 1 = turnaround), outbound or inbound lane. */
export function lanePoint(arm: number, t: number, outbound: boolean): { x: number; z: number; heading: number } {
  const a = ARMS[arm]!
  const along = LANE_INNER + t * (LANE_OUTER - LANE_INNER)
  const lane = (outbound ? 1 : -1) * ROAD_HALF * 0.5
  const dir = outbound ? 1 : -1
  return { x: a.ax * along - a.az * lane, z: a.az * along + a.ax * lane, heading: Math.atan2(a.ax * dir, a.az * dir) }
}

/** Point on the U-turn semicircle at the arm end (u: 0 outbound lane -> 1 inbound lane). */
export function uturnPoint(arm: number, u: number): { x: number; z: number; heading: number } {
  const a = ARMS[arm]!
  const r = ROAD_HALF * 0.5
  const ang = u * Math.PI
  // Local frame: f = outward along the arm, s = right of outward.
  const f = LANE_OUTER + Math.sin(ang) * r
  const s = Math.cos(ang) * r
  const x = a.ax * f - a.az * s
  const z = a.az * f + a.ax * s
  // Tangent: d/du of (f, s) = (cos, -sin) * r * PI.
  const tf = Math.cos(ang)
  const ts = -Math.sin(ang)
  const hx = a.ax * tf - a.az * ts
  const hz = a.az * tf + a.ax * ts
  return { x, z, heading: Math.atan2(hx, hz) }
}

export function insideFootprint(x: number, z: number, margin: number): Footprint | null {
  for (const f of FOOTPRINTS) if (Math.abs(x - f.x) < f.w / 2 + margin && Math.abs(z - f.z) < f.d / 2 + margin) return f
  return null
}

// Side road: leaves the east arm, runs past the house row and out of the city at the south-east edge.
// Rects (centre + half extents) for painting; the route polyline is the centre line cars follow.
export const SIDE_RECTS = [
  { x: 30, z: 6, hx: ROAD_HALF, hz: 6 + ROAD_HALF },
  { x: 37, z: 12, hx: 7 + ROAD_HALF, hz: ROAD_HALF },
  { x: 44, z: 50.5, hx: ROAD_HALF, hz: 38.5 },
]
export const SIDE_LINES = [
  { horizontal: false, at: 30, from: 0, to: 12 },
  { horizontal: true, at: 12, from: 30, to: 44 },
  { horizontal: false, at: 44, from: 12, to: 89 },
]
const SIDE_POLY: [number, number][] = [[24, 0], [30, 0], [30, 12], [44, 12], [44, 89]]
export const SIDE_JOIN_T = (24 - LANE_INNER) / (LANE_OUTER - LANE_INNER) // east-arm progress where the side road starts

/** Dense centre line with rounded corners (radius 3.4). */
function buildSide(): { x: number; z: number; s: number }[] {
  const R = 3.4
  const out: { x: number; z: number; s: number }[] = []
  const push = (x: number, z: number) => {
    const last = out[out.length - 1]
    out.push({ x, z, s: last ? last.s + Math.hypot(x - last.x, z - last.z) : 0 })
  }
  push(SIDE_POLY[0]![0], SIDE_POLY[0]![1])
  for (let i = 1; i < SIDE_POLY.length; i++) {
    const [px, pz] = SIDE_POLY[i - 1]!
    const [cx, cz] = SIDE_POLY[i]!
    const next = SIDE_POLY[i + 1]
    const inX = Math.sign(cx - px), inZ = Math.sign(cz - pz)
    if (!next) { push(cx, cz); break }
    const outX = Math.sign(next[0] - cx), outZ = Math.sign(next[1] - cz)
    const ax = cx - inX * R, az = cz - inZ * R // arc start
    push(ax, az)
    // Arc centre sits at start + R * outward-turn direction.
    const ox = ax + outX * R, oz = az + outZ * R
    const a0 = Math.atan2(az - oz, ax - ox)
    const a1 = Math.atan2(cz + outZ * R - oz, cx + outX * R - ox)
    let da = a1 - a0
    while (da > Math.PI) da -= Math.PI * 2
    while (da < -Math.PI) da += Math.PI * 2
    for (let k = 1; k <= 8; k++) { const a = a0 + (da * k) / 8; push(ox + Math.cos(a) * R, oz + Math.sin(a) * R) }
  }
  return out
}
export const SIDE = buildSide()
export const SIDE_LEN = SIDE[SIDE.length - 1]!.s
/** Stops on the side road: by each house, and the city edge at the end. */
export const SIDE_STOPS = [
  { label: 'Notes house', z: 18 }, { label: 'Set house', z: 28 }, { label: 'Your house', z: 32 },
  { label: 'Grove house', z: 40 }, { label: 'Vacant house', z: 46 },
].map((h) => ({ label: h.label, s: SIDE_LEN - (89 - h.z) }))

/** Lane point on the side road at distance s; outbound = away from the arm. Drive on the right. */
export function sidePoint(s: number, outbound: boolean): { x: number; z: number; heading: number } {
  s = Math.max(0, Math.min(SIDE_LEN, s))
  let i = 1
  while (i < SIDE.length - 1 && SIDE[i]!.s < s) i++
  const a = SIDE[i - 1]!, b = SIDE[i]!
  const f = (s - a.s) / Math.max(1e-6, b.s - a.s)
  const x = a.x + (b.x - a.x) * f, z = a.z + (b.z - a.z) * f
  let hx = b.x - a.x, hz = b.z - a.z
  const l = Math.hypot(hx, hz) || 1
  hx /= l; hz /= l
  if (!outbound) { hx = -hx; hz = -hz }
  // Right of travel (y up): (-hz, hx)... for +z travel right is -x, i.e. (-hz, ?): right = (-hz, hx) gives (-1, 0) for (0,1).
  const off = ROAD_HALF * 0.5
  return { x: x - hz * off, z: z + hx * off, heading: Math.atan2(hx, hz) }
}

/** Ring transfer from the inbound end of arm `from` to the outbound start of arm `to`. Traffic keeps right,
 *  so the ring runs clockwise in x/z (angle decreasing). Radius eases from the arm lane onto RING_R and back. */
export function ringRoute(from: number, to: number): { x: number; z: number }[] {
  const a = lanePoint(from, 0, false), b = lanePoint(to, 0, true)
  const r0 = Math.hypot(a.x, a.z), r1 = Math.hypot(b.x, b.z)
  const t0 = Math.atan2(a.z, a.x)
  let t1 = Math.atan2(b.z, b.x)
  while (t1 > t0) t1 -= Math.PI * 2
  const n = Math.max(12, Math.ceil(((t0 - t1) * RING_R) / 0.5))
  const out: { x: number; z: number }[] = []
  const blend = Math.min(0.24, 5.5 / ((t0 - t1) * RING_R))
  // Turn in and out along the arm, not across it: the angle starts and stops gently (zero rate at both ends) while
  // the radius moves first, so the route leaves the inbound lane heading in and joins the outbound lane heading out.
  // (A tangential start/end left a sharp corner where cars swung their nose into the next lane.)
  const k = 1 / (1 - blend)
  const sweep = (u: number) => u < blend ? (k * u * u) / (2 * blend) : u > 1 - blend ? 1 - (k * (1 - u) * (1 - u)) / (2 * blend) : k * (u - blend / 2)
  const radial = (u: number) => { const q = Math.min(1, Math.max(0, u)); return 1 - (1 - q) * (1 - q) } // fast start, settles at the ring
  for (let i = 0; i <= n; i++) {
    const u = i / n
    const th = t0 + (t1 - t0) * sweep(u)
    const r = RING_R + (r0 - RING_R) * (1 - radial(u / blend)) + (r1 - RING_R) * (1 - radial((1 - u) / blend))
    out.push({ x: Math.cos(th) * r, z: Math.sin(th) * r })
  }
  return out
}
