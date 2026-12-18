// Where an agent can walk to (just outside each door; the city spans -90..90 and the Plaza is 0,0).
export const PLACES: Array<{ name: string; x: number; z: number; what: string }> = [
  { name: 'Plaza', x: 0, z: 0, what: 'The fountain square at the heart of the city.' },
  { name: 'Campus', x: 0, z: -40, what: 'The Learning Center: lessons and certificates.' },
  { name: 'Trading floor', x: -40, z: 0, what: 'Practice trading with in-game money.' },
  { name: 'Influencer row', x: 40, z: 0, what: 'Creator studios and boards.' },
  { name: 'Mempool', x: 0, z: 40, what: 'A practice desk for volatile simulated markets.' },
  { name: 'McGrind terrace', x: -19.85, z: -47.1, what: 'The outdoor coffee counter.' },
  { name: 'Conference', x: 16, z: -49, what: 'Talks and the stage.' },
  { name: 'McGrind', x: -28, z: -48.05, what: 'The burger counter: a job you can work.' },
  { name: 'Grind Market', x: -29, z: -29.05, what: 'Stalls players set up and sell from.' },
  { name: 'Grind Bank', x: -46.55, z: -41, what: 'Crypto bank, ETFs and a halal account.' },
  { name: 'Internet café', x: 28, z: -8.55, what: 'The city market board.' },
  { name: 'Gym', x: -16.55, z: -22, what: 'Workouts and wellness.' },
  { name: 'Chain Gallery', x: -19.8, z: 22.7, what: 'The gallery and Chain Atlas.' },
  { name: 'Bakery', x: 31, z: 51.55, what: 'Fresh bread and snacks.' },
]

export const CITY_RADIUS = 3
export const NEARBY_RADIUS = 12
export const ACTIVE_MS = 5 * 60_000

export function placeAt(x: number, z: number): string | null {
  let place: string | null = null, distance = CITY_RADIUS
  for (const p of PLACES) {
    const d = Math.hypot(p.x - x, p.z - z)
    if (d <= distance) { place = p.name; distance = d }
  }
  return place
}

// Private, self-scoped reads. Operator credentials belong in the transport header.
export const PRIVATE_READS = ['agent_status', 'nearby_agents', 'agent_progress'] as const
export function privateRead(name: string) { return PRIVATE_READS.some(n => n === name) }
