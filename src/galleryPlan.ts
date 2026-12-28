// Where the Chain Gallery stands in the city and how it is laid out. Plain numbers only, so the city, the lane check,
// the flat map, the minimap, the gallery visitors and the gallery builder all share them.
//
// TO MOVE THE GALLERY: change GALLERY_AT (the centre of the hall, world metres). Everything else follows it. It now stands on
// the Builders Hub's old spot, south-west of the plaza. The hall is 19 m wide (x) and 24 m deep (z); the doorway faces north.

import { vrGroundHeight } from './parkVrModel.ts'

export const GALLERY_AT = { x: -19.8, z: 32.8 }

/** The Builders Hub street building (the Hub itself stays in the menu). Hidden since the Chain Gallery took its spot; true brings the building back (and move GALLERY_AT). */
export const SHOW_BUILDERS_HUB_BUILDING = false as boolean

const HALF_W = 9.5, HALF_D = 12

/** Footprint in world metres. */
export const CITY_GALLERY = { x0: GALLERY_AT.x - HALF_W, x1: GALLERY_AT.x + HALF_W, z0: GALLERY_AT.z - HALF_D, z1: GALLERY_AT.z + HALF_D, h: 5.6, door: [GALLERY_AT.x - 2, GALLERY_AT.x + 2] as [number, number] }

export const GALLERY_CX = GALLERY_AT.x
export const GALLERY_CZ = GALLERY_AT.z
export const GALLERY_W = HALF_W * 2
export const GALLERY_D = HALF_D * 2

/** Centre and size, in the shape the lane check, the flat map and the minimap use. */
export const GALLERY_FOOT = { x: GALLERY_AT.x, z: GALLERY_AT.z, w: GALLERY_W, d: GALLERY_D }

/** The ring of chain blocks round the Chain Atlas stand in the middle. */
export const GALLERY_RING = { x: GALLERY_AT.x, z: GALLERY_AT.z + 2.2, r: 6.8 }

/** The welcome spot just inside the doorway. */
export const GALLERY_DOOR_AT = { x: GALLERY_CX, z: CITY_GALLERY.z0 + 1.9 }

/** A point in the hall, in metres from the middle of the Atlas stand (for the visitors' routes). */
export const galleryPoint = (dx: number, dz: number): { x: number; z: number } => ({ x: GALLERY_RING.x + dx, z: GALLERY_RING.z + dz })

/** True inside the hall (for the district name on the map and in the "Heading to" lines). */
export const inGallery = (x: number, z: number): boolean => x > CITY_GALLERY.x0 && x < CITY_GALLERY.x1 && z > CITY_GALLERY.z0 && z < CITY_GALLERY.z1

export const MEME_GALLERY_FLOOR = {x:48,z:0,hx:6,hz:8,y:.145} as const

// The gallery slab tops out at 10 cm, above the plaza paving. Use the same support for all walkers.
export const streetHeight = (x: number, z: number) => {
  if (inGallery(x, z)) return 0.11
  if (Math.abs(x-MEME_GALLERY_FLOOR.x)<=MEME_GALLERY_FLOOR.hx && Math.abs(z-MEME_GALLERY_FLOOR.z)<=MEME_GALLERY_FLOOR.hz) return MEME_GALLERY_FLOOR.y
  const vrSupport=vrGroundHeight(x,z)
  if(vrSupport!==null)return vrSupport
  if (typeof __STUDIO_TITLE__ !== 'undefined' && __STUDIO_TITLE__) {
    // Actual timber deck tops, including the narrow yacht pier.
    if (x >= 42.9 && x <= 45.1 && z >= -51.8 && z <= -47.4) return 0.15
    if (x >= 24 && x <= 60 && z >= -47.7 && z < -47.2) return 0.36
    if (x >= 24 && x <= 60 && z >= -47.2 && z <= -43.2) return 0.13
    if (x >= 36.2 && x <= 43.8 && z >= -28.15 && z <= -22.85) return 0.09
  }
  return 0.04
}

/** The three-level Art Gallery waterfront pavilion. Clear beach props and palms around its podium. */
export const ART_PAVILION = { x:10,z:-66.5,hx:13.3,hz:6.8 }
export const artPavilionClear=(x:number,z:number,margin=0)=>Math.abs(x-ART_PAVILION.x)>ART_PAVILION.hx+margin||Math.abs(z-ART_PAVILION.z)>ART_PAVILION.hz+margin
