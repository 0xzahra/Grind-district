// Search from the driver door outwards; never place a player in an occupied spot.
import { resolveCollision, CITY_LIMIT, type Obstacle } from './physics.ts'

type XZ = { x: number; z: number }
export function studioVehicleExit(
  { x, z }: XZ, heading: number, width: number, length: number, obstacles: readonly Obstacle[],
): XZ | null {
  const fx = Math.sin(heading), fz = Math.cos(heading)
  const rx = fz, rz = -fx
  const side = width / 2 + 0.75, end = length / 2 + 0.95
  // The Studio cockpit is on model +X. When that door is blocked,
  // check the other side, then around the bumpers outside the car.
  const offsets = [[side, 0.28], [-side, 0.28], [side, -end], [-side, -end],
    [0, -end], [side, end], [-side, end], [0, end]] as const
  for (const [across, along] of offsets) {
    const point = { x: x + rx * across + fx * along, z: z + rz * across + fz * along }
    if (Math.max(Math.abs(point.x), Math.abs(point.z)) > CITY_LIMIT - 0.5) continue
    const adjusted = { ...point }
    resolveCollision(adjusted, { x: 0, z: 0 }, obstacles, 0.45)
    if (Math.hypot(adjusted.x - point.x, adjusted.z - point.z) < 0.025) return point
  }
  return null
}
