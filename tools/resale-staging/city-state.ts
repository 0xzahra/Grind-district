// Prepare a replacement for the actual city save and home store. This adapter
// is deliberately pure: the caller must authenticate, gate and persist it.
// Never merge locally owned items or balances into a server projection.
import type { Save, DroneId, VehicleId } from '../../src/logic.ts'
import type { HomeId, StyleId, FloorId, FinishId, RoofId, LampId, LuxeId, readHomes } from '../../src/homesShop.ts'
import type { projectResale } from './projection.ts'

type Homes = ReturnType<typeof readHomes>
type Projection = ReturnType<typeof projectResale>
type Ids = {
 drones: readonly DroneId[]; vehicles: readonly VehicleId[]; homes: readonly HomeId[];
 styles: readonly StyleId[]; floors: readonly FloorId[]; finishes: readonly FinishId[];
 roofs: readonly RoofId[]; lamps: readonly LampId[]; luxe: readonly LuxeId[]; furniture: readonly string[]
}
export type CityReplacement = { save: Save; homes: Homes; revision: number }

function list<T extends string>(values: readonly string[], allowed: readonly T[]): T[] {
 if (!Array.isArray(values) || values.some(v => !allowed.includes(v as T)) || new Set(values).size !== values.length)
  throw Error('Invalid city inventory')
 return [...values] as T[]
}
function one<T extends string>(value: string | undefined, allowed: readonly T[], fallback: T): T {
 return value !== undefined && allowed.includes(value as T) ? value as T : fallback
}
function finite(n: unknown): n is number { return typeof n === 'number' && Number.isFinite(n) }

/** Pass only a projection produced by projectResale from the verified response.
 * No I/O, events, mutation, reward grants or legacy save synchronization here.
 * The caller owns the account generation check and revision watermark.
 */
export function prepareCityReplacement(
 current: Save, projected: Projection, expectedPlayer: string, minimumRevision: number, ids: Ids,
): CityReplacement {
 if (!expectedPlayer || projected.player !== expectedPlayer ||
  !Number.isSafeInteger(minimumRevision) || minimumRevision < 0 ||
  !Number.isSafeInteger(projected.revision) || projected.revision < minimumRevision ||
  !finite(projected.ledger) || !finite(projected.toppedUp) ||
  projected.ledger < 0 || projected.toppedUp < 0 || projected.toppedUp > projected.ledger ||
  Math.abs(projected.ledger * 100 - Math.round(projected.ledger * 100)) > 0.00001 ||
  Math.abs(projected.toppedUp * 100 - Math.round(projected.toppedUp * 100)) > 0.00001)
  throw Error('Invalid or stale city authority')
 const ownedDrones = list(projected.ownedDrones, ids.drones)
 const ownedVehicles = list(projected.ownedVehicles, ids.vehicles)
 const owned = list(projected.homes.owned, ids.homes)
 const styles = list(projected.homes.styles, ids.styles)
 const floors = list(projected.homes.floors, ids.floors)
 const finishes = list(projected.homes.finishes, ids.finishes)
 const roofs = list(projected.homes.roofs, ids.roofs)
 const homes: Homes = { owned, styles, floors, finishes, roofs, style:{}, floor:{}, lamp:{},
  out:{}, luxe:{}, furn:{}, layout:{}, tint:{} }
 for (const home of owned) {
  const h = projected.homes
  homes.style[home] = one(h.style[home], styles, 'classic')
  homes.floor[home] = one(h.floor[home], floors, 'oak')
  if (h.lamp[home] && ids.lamps.includes(h.lamp[home] as LampId)) homes.lamp[home] = h.lamp[home] as LampId
  const outside = h.out[home]
  if (outside) {
   if (!Number.isSafeInteger(outside.colour) || outside.colour < 0 || outside.colour > 0xffffff) throw Error('Invalid home colour')
   homes.out[home] = { finish:one(outside.finish,finishes,'plaster'), roof:one(outside.roof,roofs,'flat'), colour:outside.colour, glass:outside.glass === true }
  }
  homes.luxe[home] = list(h.luxe[home] ?? [], ids.luxe)
  // Furniture may have multiple instances. Validate each ID without deduplication.
  const furniture = h.furn[home] ?? []
  if (furniture.some(id => !ids.furniture.includes(id))) throw Error('Invalid furniture')
  homes.furn[home] = [...furniture]
  const layout: Record<string,[number,number,number]> = {}
  const tint: Record<string,number> = {}
  const keys = new Set([...homes.luxe[home]!.map(id => 'luxe-' + id)])
  const counts = new Map<string,number>()
  for (const id of furniture) { const n=counts.get(id) ?? 0; keys.add(id+'-'+n); counts.set(id,n+1) }
  for (const [key, pos] of Object.entries(h.layout[home] ?? {})) {
   if (!keys.has(key) || !Array.isArray(pos) || pos.length !== 3 || !pos.every(finite)) throw Error('Invalid home placement')
   layout[key] = [...pos]
  }
  for (const [key, colour] of Object.entries(h.tint[home] ?? {})) {
   if (!keys.has(key) || !Number.isSafeInteger(colour) || colour < 0 || colour > 0xffffff) throw Error('Invalid furniture tint')
   tint[key] = colour
  }
  homes.layout[home] = layout; homes.tint[home] = tint
 }
 const drone = one(projected.drone, ownedDrones, 'none' as const)
 const save: Save = { ...current, ledger:projected.ledger, toppedUp:projected.toppedUp,
  ownedDrones, ownedVehicles, drone, luxury:projected.luxury === true }
 return { save, homes, revision:projected.revision }
}
