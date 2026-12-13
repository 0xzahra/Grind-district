export const CITY_LIMIT = 62
export const PLAYER_R = 0.42

export type Circle = { kind: 'circle'; x: number; z: number; r: number }
export type Box = { kind: 'box'; x: number; z: number; hx: number; hz: number }
export type Obstacle = Circle | Box

export type Vec = { x: number; z: number }

/** Ground past the city's edge that players may still walk on: each metro station's approach, its ticket hall and
 *  the foot of its stairs (set by metro.ts once the stations are built). */
export type Pocket = { minX: number; maxX: number; minZ: number; maxZ: number }
export const walkPockets: Pocket[] = []
const pocketAt = (x: number, z: number, margin = 0): Pocket | undefined =>
  walkPockets.find((p) => x >= p.minX - margin && x <= p.maxX + margin && z >= p.minZ - margin && z <= p.maxZ + margin)
/** Whether a spot on the ground can be walked to: inside the city, or in a station's pocket. */
export function walkable(x: number, z: number): boolean {
  return (Math.abs(x) <= CITY_LIMIT && Math.abs(z) <= CITY_LIMIT) || !!pocketAt(x, z)
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

function pushCircle(pos: Vec, vel: Vec, obstacle: Circle, radius: number): void {
  const dx = pos.x - obstacle.x
  const dz = pos.z - obstacle.z
  const min = obstacle.r + radius
  const distSq = dx * dx + dz * dz
  if (distSq >= min * min) return
  // Exactly on the centre (a jump straight onto a round obstacle): step out to the south rather than stay inside.
  const dist = Math.sqrt(distSq)
  const nx = dist > 1e-4 ? dx / dist : 0
  const nz = dist > 1e-4 ? dz / dist : 1
  const push = min - dist
  pos.x += nx * push
  pos.z += nz * push
  const into = vel.x * nx + vel.z * nz
  if (into < 0) {
    vel.x -= into * nx
    vel.z -= into * nz
  }
}

function pushBox(pos: Vec, vel: Vec, box: Box, radius: number): void {
  const minX = box.x - box.hx
  const maxX = box.x + box.hx
  const minZ = box.z - box.hz
  const maxZ = box.z + box.hz
  const closestX = clamp(pos.x, minX, maxX)
  const closestZ = clamp(pos.z, minZ, maxZ)
  let dx = pos.x - closestX
  let dz = pos.z - closestZ
  const distSq = dx * dx + dz * dz
  if (distSq >= radius * radius) return
  if (distSq > 1e-10) {
    const dist = Math.sqrt(distSq)
    const nx = dx / dist
    const nz = dz / dist
    const push = radius - dist
    pos.x += nx * push
    pos.z += nz * push
    const into = vel.x * nx + vel.z * nz
    if (into < 0) {
      vel.x -= into * nx
      vel.z -= into * nz
    }
    return
  }
  const penLeft = pos.x - minX
  const penRight = maxX - pos.x
  const penNorth = pos.z - minZ
  const penSouth = maxZ - pos.z
  const least = Math.min(penLeft, penRight, penNorth, penSouth)
  if (least === penLeft) {
    pos.x = minX - radius
    if (vel.x > 0) vel.x = 0
  } else if (least === penRight) {
    pos.x = maxX + radius
    if (vel.x < 0) vel.x = 0
  } else if (least === penNorth) {
    pos.z = minZ - radius
    if (vel.z > 0) vel.z = 0
  } else {
    pos.z = maxZ + radius
    if (vel.z < 0) vel.z = 0
  }
}

export function resolveCollision(pos: Vec, vel: Vec, obstacles: readonly Obstacle[], radius: number, unbounded = false): void {
  // Past the city's edge inside a station's pocket: held inside the pocket instead of the city square.
  const pocket = !unbounded && (Math.abs(pos.x) > CITY_LIMIT || Math.abs(pos.z) > CITY_LIMIT) ? pocketAt(pos.x, pos.z, 1.5) : undefined
  if (pocket) {
    if (pos.x < pocket.minX) { pos.x = pocket.minX; if (vel.x < 0) vel.x = 0 } else if (pos.x > pocket.maxX) { pos.x = pocket.maxX; if (vel.x > 0) vel.x = 0 }
    if (pos.z < pocket.minZ) { pos.z = pocket.minZ; if (vel.z < 0) vel.z = 0 } else if (pos.z > pocket.maxZ) { pos.z = pocket.maxZ; if (vel.z > 0) vel.z = 0 }
    unbounded = true
  }
  if (unbounded) {
    /* interiors live outside the city square */
  } else if (pos.x > CITY_LIMIT) {
    pos.x = CITY_LIMIT
    if (vel.x > 0) vel.x = 0
  } else if (pos.x < -CITY_LIMIT) {
    pos.x = -CITY_LIMIT
    if (vel.x < 0) vel.x = 0
  }
  if (unbounded) {
    /* skip */
  } else if (pos.z > CITY_LIMIT) {
    pos.z = CITY_LIMIT
    if (vel.z > 0) vel.z = 0
  } else if (pos.z < -CITY_LIMIT) {
    pos.z = -CITY_LIMIT
    if (vel.z < 0) vel.z = 0
  }
  for (let pass = 0; pass < 3; pass += 1) {
    for (const obstacle of obstacles) {
      if (obstacle.kind === 'circle') pushCircle(pos, vel, obstacle, radius)
      else pushBox(pos, vel, obstacle, radius)
    }
  }
}

export function blocked(obstacles: readonly Obstacle[], x: number, z: number, radius: number): boolean {
  if (Math.abs(x) > CITY_LIMIT - 0.2 || Math.abs(z) > CITY_LIMIT - 0.2) return true
  for (const obstacle of obstacles) {
    if (obstacle.kind === 'circle') {
      const dx = x - obstacle.x
      const dz = z - obstacle.z
      const min = obstacle.r + radius
      if (dx * dx + dz * dz < min * min) return true
      continue
    }
    const closestX = clamp(x, obstacle.x - obstacle.hx, obstacle.x + obstacle.hx)
    const closestZ = clamp(z, obstacle.z - obstacle.hz, obstacle.z + obstacle.hz)
    const dx = x - closestX
    const dz = z - closestZ
    if (dx * dx + dz * dz < radius * radius) return true
  }
  return false
}

/** Keep a held stick moving past a round kiosk, tree or pedestrian. Pick the
 * nearer tangent, including when the stick points exactly through the centre. */
export function steerAround(pos: Vec, velocity: Vec, nearby: readonly Obstacle[]): void {
  const speed = Math.hypot(velocity.x, velocity.z)
  if (speed < 0.1) return
  let nearest = 0.24
  let turnX = velocity.x, turnZ = velocity.z
  for (const o of nearby) {
    if (o.kind !== 'circle') continue
    const dx = pos.x - o.x, dz = pos.z - o.z
    const distance = Math.hypot(dx, dz)
    const gap = distance - o.r - PLAYER_R
    if (gap >= nearest || distance < 0.001 || dx * velocity.x + dz * velocity.z >= 0) continue
    const tangent = (velocity.x * dz - velocity.z * dx) / distance
    if (Math.abs(tangent) >= speed * 0.72) continue
    nearest = gap
    const slide = (tangent < 0 ? -1 : 1) * speed * 0.72 / distance
    turnX = dz * slide
    turnZ = -dx * slide
  }
  velocity.x = turnX
  velocity.z = turnZ
}
