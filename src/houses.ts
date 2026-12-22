export type HouseId = 'yours' | 'adaeze' | 'malik' | 'nia' | 'vacant'
export type DoorSide = 'px' | 'nx' | 'pz' | 'nz'

export type House = {
  id: HouseId
  x: number
  z: number
  w: number
  d: number
  h: number
  door: DoorSide
  title: string
  subtitle: string
  spotTitle: string
  body: string
  enter: string
  seed: number
}

export const HOUSES: House[] = [
  {
    id: 'yours',
    x: 36,
    z: 32,
    w: 7,
    d: 6,
    h: 3.6,
    door: 'nx',
    title: 'Your house',
    subtitle: 'the key is yours',
    spotTitle: 'Your house',
    body: 'Your home. Go inside to rest, change your look, and claim your room.',
    enter: 'Go inside',
    seed: 31,
  },
  {
    id: 'adaeze',
    x: 52,
    z: 18,
    w: 6,
    d: 5,
    h: 3.4,
    door: 'nx',
    title: 'Notes',
    subtitle: 'course notes',
    spotTitle: 'Notes house',
    body: 'A study house full of course notes. Drop in to review what you have learned.',
    enter: 'Knock',
    seed: 33,
  },
  {
    id: 'malik',
    x: 52,
    z: 28,
    w: 6,
    d: 5,
    h: 3.4,
    door: 'nx',
    title: 'The set',
    subtitle: 'one set',
    spotTitle: 'Set house',
    body: 'A home gym. Stop by to log a daily workout set.',
    enter: 'Knock',
    seed: 35,
  },
  {
    id: 'nia',
    x: 52,
    z: 40,
    w: 6,
    d: 5,
    h: 3.4,
    door: 'nx',
    title: 'Grove',
    subtitle: 'the grove',
    spotTitle: 'Grove house',
    body: 'A green home that grows seedlings. Learn how climate pledges work in the city.',
    enter: 'Knock',
    seed: 39,
  },
  {
    id: 'vacant',
    x: 36,
    z: 46,
    w: 6,
    d: 5,
    h: 3.2,
    door: 'nz',
    title: 'Vacant',
    subtitle: 'key on the hook',
    spotTitle: 'Vacant house',
    body: 'An empty house waiting for a new resident. Have a look around.',
    enter: 'Look in',
    seed: 43,
  },
]

const IDS = new Set<string>(HOUSES.map((house) => house.id))

export function isHouseId(value: string): value is HouseId {
  return IDS.has(value)
}

/** A readable unit reference for the existing per-handle private rooms.
 * The complete address (kind + the unique public game handle) identifies the
 * room, not the six-digit display number alone. Never expose account IDs. */
export function homeUnit(username:string,kind:'house'|'duplex'|'mansion'|'penthouse'|'skyhouse'='house'){
  const owner=username.trim().toLowerCase()
  if(owner==='guest'||!/^[a-z0-9_]{3,20}$/.test(owner))return null
  let hash=2166136261
  for(const ch of kind+':'+owner){hash^=ch.charCodeAt(0);hash=Math.imul(hash,16777619)}
  const number=String((hash>>>0)%1000000).padStart(6,'0')
  return {number,owner,kind,key:kind+':'+owner,label:'Unit '+number+' · @'+owner}
}
