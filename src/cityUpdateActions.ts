/** Destinations for first-party City Updates. Older announcements keep their
 * original read state: identify them by exact published title and body. */
const labels = {
  balance: 'Open Balance', chains: 'Open Chain Atlas', 'course:marketing': 'Open Marketing & Selling',
  gallery: 'Open My Gallery', messages: 'Open Messages', players: 'Open Players',
  quests: 'Open Daily quests', quiz: 'Open Class quiz', radar: 'Open Rug Radar',
  roles: 'Open Builders Hub', teach: 'Open Class quiz setup',
  'panel:about': 'Open About the city', 'panel:bounty': 'Open Bounty board',
  'panel:boutique': 'Open Boutique', 'panel:city': 'Open city map', 'panel:club': 'Open Owner’s Desk',
  'panel:dealer': 'Open the car dealer', 'panel:diploma': 'Open Graduation', 'panel:gadgets': 'Open Gadgets',
  'panel:homes': 'Open Homes', 'panel:learn': 'Open Lessons', 'panel:prayertimes': 'Open prayer times',
  'panel:profile': 'Open Profile', 'panel:seasons': 'Open Seasons', 'panel:settings': 'Open Settings',
  'panel:society': 'Open Society Masterclasses', 'panel:trade': 'Open Trading',
  'profile:cards': 'Open My cards',
} as const
const places = new Set([
  'Barakah Club', 'Campus', 'Campus café', 'Carbon desk', 'Chain Gallery', 'Etiquette House',
  'Grind Bank', 'Grind Café', 'Grind Mall', 'Grind Market', 'Grind Park', 'Grind Ring',
  'Gym', 'Influencer row', 'Masjid', 'McGrind', 'Party yacht', 'Raceway', 'Trading floor', 'Wellness house',
])
const known = new Map<string, keyof typeof labels>([
  ['u1218-profile-my-cards', 'profile:cards'],
  ['u1217-compact-city-settings', 'panel:settings'],
  ['u1217-people-and-starter', 'balance'],
])
export type CityUpdate = { id: string; title: string; body?: string; go?: string; push?: boolean }
export type CityUpdateAction = { go: string; label: string }
export function cityUpdateAction(update: CityUpdate): CityUpdateAction | null {
  const go = known.get(update.id) ?? (update.go === 'place:Metro · Raceway' ? 'place:Raceway' : update.go)
  if (typeof go !== 'string') return null
  if (Object.hasOwn(labels, go)) return { go, label: labels[go as keyof typeof labels] }
  if (go.startsWith('place:') && places.has(go.slice(6))) return { go, label: 'Go to ' + go.slice(6) }
  return null
}
export function cityUpdateIndex(updates: readonly CityUpdate[]) {
  const isCanonical = new Map(updates.map(u => [u.title + '\u0000' + (u.body ?? ''), u]))
  // Ambiguous copies cannot drive a navigation action.
  const repeats = new Set<string>(), seen = new Set<string>()
  for (const u of updates) {
    const signature = u.title + '\u0000' + (u.body ?? '')
    if (seen.has(signature)) repeats.add(signature)
    seen.add(signature)
  }
  return (note: { title: string; body: string }) => {
    const key = note.title + '\u0000' + note.body
    const update = isCanonical.get(key)
    return update ? { update, action: repeats.has(key) ? null : cityUpdateAction(update) } : null
  }
}
