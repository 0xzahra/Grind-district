import { LANE_INNER, RING_OUT, ROAD_HALF } from './lanes.ts'

/** The existing zebra on the north arm, directly toward the Campus forecourt. */
export const CAMPUS_ARM = 3
export const CROSSING_ALONG = RING_OUT + 3.2
export const CROSSING_HALF = 1.1
export const STOP_OFFSET = CROSSING_HALF + 0.55
export const CAMPUS_CURB = ROAD_HALF + 1
export type CampusPhase = 'green' | 'amber' | 'red' | 'walk'

/** Short clearance periods on both sides of WALK; no instant opposing greens. */
export function campusPhase(t: number): CampusPhase {
  const s = (t % 21 + 21) % 21
  return s < 9 ? 'green' : s < 11 ? 'amber' : s < 12.5 ? 'red' : s < 19 ? 'walk' : 'red'
}

export function campusPedestrianAt(x: number, z: number, radius = 0.4): boolean {
  return Math.abs(x) < ROAD_HALF + radius && Math.abs(z + CROSSING_ALONG) < CROSSING_HALF + radius
}

export function campusVehicleAt(x: number, z: number, heading: number, length: number): boolean {
  const sx = Math.abs(Math.sin(heading)), sz = Math.abs(Math.cos(heading))
  return Math.abs(x) < ROAD_HALF + sx * length / 2 + sz * 0.95 &&
    Math.abs(z + CROSSING_ALONG) < CROSSING_HALF + sz * length / 2 + sx * 0.95
}

/** Distance from the front bumper to the lane's pre-zebra stop bar, along the existing route. */
export function campusStopGap(leg: string, arm: number, to: number, z: number, length: number, remaining: number): number {
  if (leg === 'out' && arm === CAMPUS_ARM) return CROSSING_ALONG - STOP_OFFSET + z - length / 2
  if (leg === 'in' && arm === CAMPUS_ARM) return -z - CROSSING_ALONG - STOP_OFFSET - length / 2
  if (leg === 'ring' && to === CAMPUS_ARM) return remaining + CROSSING_ALONG - STOP_OFFSET - LANE_INNER - length / 2
  return Infinity
}

export const pedestrianMayStart = (phase: CampusPhase, vehiclesOnZebra: boolean): boolean => phase === 'walk' && !vehiclesOnZebra
