/** User-visible notifications only navigate to named, local game destinations.
 * This allowlist is intentionally narrower than app navigation or URLs. */
const actions = {
  'tool:chart-lab': 'Open Chart Lab',
  'tool:memes': 'Open Memes',
  'profile:cards': 'Open My card',
  'profile:daybook': 'Open diary',
  'panel:about': 'Open About the city',
  'panel:boutique': 'Open Boutique',
  'panel:bounty': 'Open Meme templates',
  'tool:post-meme': 'Open Meme templates',
  'panel:city': 'Open city map',
  'panel:club': 'Open Owner’s Desk',
  'panel:dealer': 'Open the car dealer',
  'panel:diploma': 'Open Graduation',
  'panel:gadgets': 'Open Gadgets',
  'panel:homes': 'Open Homes',
  'panel:learn': 'Open Lessons',
  'panel:prayertimes': 'Open prayer times',
  'panel:profile': 'Open Profile',
  'panel:seasons': 'Open Seasons',
  'panel:settings': 'Open Settings',
  'panel:society': 'Open Society Masterclasses',
  'panel:trade': 'Open Trading',
  'panel:cruise': 'Open Harbour & cruises',
  'place:Barakah Club': 'Go to Barakah Club',
  'place:Campus': 'Go to Campus',
  'place:Campus café': 'Go to Campus café',
  'place:Carbon desk': 'Go to the Carbon desk',
  'place:Chain Gallery': 'Go to the Chain Gallery',
  'place:Etiquette House': 'Go to Etiquette House',
  'place:Grind Bank': 'Go to Grind Bank',
  'place:Grind Café': 'Go to Grind Café',
  'place:Grind Market': 'Go to Grind Market',
  'place:Grind Mall': 'Go to Grind Mall',
  'place:Grind Park': 'Go to Grind Park',
  'place:Grind Ring': 'Go to the Grind Ring',
  'place:The Grind Ring': 'Go to the Grind Ring',
  'place:Gym': 'Go to the gym',
  'place:Meme Gallery': 'Go to Meme Gallery',
  'place:Masjid': 'Go to the Masjid',
  'place:McGrind': 'Go to McGrind',
  'place:Party yacht': 'Go to the party yacht',
  'place:Raceway': 'Go to the Raceway',
  'place:Trading floor': 'Go to the Trading floor',
  'place:Wellness house': 'Go to the Wellness house',
  'course:marketing': 'Open Marketing & Selling',
  'invite:friends': 'Open friend requests',
  'invite:party': 'Open party invites',
  balance: 'Open Balance',
  chains: 'Open Chain Atlas',
  chat: 'Open Messages',
  gallery: 'Open My Gallery',
  messages: 'Open Messages',
  players: 'Open Players',
  quests: 'Open Daily quests',
  quiz: 'Open Class quiz',
  radar: 'Open Rug Radar',
  roles: 'Open Builders Hub',
  teach: 'Open Class quiz setup',
  'note:streak': 'View daily streak reward',
} as const

const releaseActions: Readonly<Record<string, keyof typeof actions>> = {
  'u1220-meme-history': 'tool:memes',
  'u1218-chart-lab-reading': 'tool:chart-lab',
  'u1218-chart-ranges-pool-practice': 'tool:chart-lab',
  'u1217-chart-research-practice': 'tool:chart-lab',
  'u1218-profile-my-cards': 'profile:cards',
  'u1218-harbour': 'panel:cruise',
  'u1218-featured-campus-key': 'panel:learn',
  'u1218-brand-rehearsal': 'course:marketing',
  'u1217-hear-quiz': 'panel:learn',
}
// Earlier releases saved titles and bodies, but not the release ID. The known
// old copy keeps those cards working without replacing or re-unreading them.
const oldReleaseIds = new Map([
  ['A clearer Chart Lab','u1218-chart-lab-reading'],
  ['Find your pictures in My cards','u1218-profile-my-cards'],
  ['Explore a chart and try a liquidity pool','u1218-chart-ranges-pool-practice'],
  ['Replay candles, compare venues, and research a token','u1217-chart-research-practice'],
  ['Go straight to the harbour','u1218-harbour'],
  ['Open your lesson from the city','u1218-featured-campus-key'],
  ['Try your personal brand before you publish','u1218-brand-rehearsal'],
  ['Hear the pop quiz before you answer','u1217-hear-quiz'],
])
const directMessage = /^dm:[a-z0-9_.-]{1,48}$/i
export type NotificationAction = {
  go: keyof typeof actions | `dm:${string}`
  label: string
}

/** Invalid metadata is displayed as text only; no generic panel cast or URL. */
export function notificationAction(note: { title: string; go?: string; release?: string }): NotificationAction | null {
  // If a note supplies an invalid action, do not try to interpret it as a URL
  // or probe another destination. The detail card is always available.
  let go = note.go ?? releaseActions[note.release ?? oldReleaseIds.get(note.title) ?? '']
  if (note.release === 'u1220-meme-history' || (note.title === 'The meme came before the coin' && go === 'panel:trade')) go = 'tool:memes'
  if (go === 'streak') go = 'note:streak'
  if (go === 'place:Metro · Raceway') go = 'place:Raceway'
  if (typeof go !== 'string') return null
  if (Object.hasOwn(actions, go)) {
    const known = go as keyof typeof actions
    return {go:known,label:actions[known]}
  }
  if (directMessage.test(go)) return {go:go as `dm:${string}`,label:'Open private thread'}
  return null
}
