import { playgroundSpaces } from './playgroundCatalogue.ts'
import { places } from './cityCues.ts'

/** Where a guide answer can take the player with one tap. */
export type GuideGo =
  | { kind: 'playground'; space: string; tab?: 'spot' | 'perps' | 'defi'; label: string }
  | { kind: 'campus'; label: string }
  | { kind: 'lesson'; id: string; label: string }
  | { kind: 'profile'; label: string }
  | { kind: 'conference'; label: string }

type GuideEntry = { name: string; aliases?: string[]; answer: string }
const cityEntries: GuideEntry[] = [
  { name: 'Start playing', aliases: ['start', 'get started', 'first lesson', 'need a wallet'], answer: 'You don’t need a wallet to enter the city. Tap Lessons for your first Campus lesson, or use Menu → Playground to try an activity with play money.' },
  { name: 'Campus lessons', aliases: ['campus', 'lessons', 'course', 'courses', 'quiz', 'quizzes'], answer: 'Tap Lessons at the top of the city to open Campus. Start with The Internet, then look for Blockchain, Careers in Web3, Trading and The Scam That Taught Me. Open the topic to see its lessons and checks.' },
  { name: 'Certificates and CV', aliases: ['certificate', 'certificates', 'mint my certificate', 'my cv', 'cv', 'on-chain cv'], answer: 'Read the lessons and complete the required checks in Campus. Look for your earned certificates in your profile or CV. On-chain minting is an optional extra; the game will show the options available for that certificate.' },
  { name: 'Playground', aliases: ['practice', 'sandbox', 'new to web3', 'beginner guide'], answer: 'Open Menu → Playground. Start with “New to Web3? Non-technical vs Technical” if you’re not sure which practice to try. Playground uses play money and doesn’t require a real wallet.' },
  { name: 'NFT Creator Workshop', aliases: ['creator workshop', 'create an nft', 'nft studio'], answer: 'Open Menu → Playground → NFT Marketplace → Studio / Create, then choose Creator Workshop. You can practise setting up a collection without minting a real NFT.' },
  { name: 'Chart Lab', aliases: ['bar replay', 'candlestick practice', 'chart patterns'], answer: 'Open Menu → Playground → Chart Lab. Tap a candle for its details, turn Patterns on to see labels, or use Bar Replay to step through candles.' },
  { name: 'Web3 Metas', aliases: ['metas', 'web3 trends', 'meta timeline', 'pattern recognition quiz'], answer: 'Tap Metas beside Zahra Mentor on the joystick arc. It opens a timeline of Web3 trends and a two-choice practice question. The quiz is about weighing clues, not predicting prices.' },
  { name: 'City Stats', aliases: ['stats dashboard', 'stats', 'back to the city', 'back to city'], answer: 'Tap the visitor count near the top to see City Stats. From the dashboard, Back to the city should return to your existing visit when you opened it from the game.' },
  { name: 'Memes', aliases: ['meme gallery', 'share a meme', 'download a meme'], answer: 'Open Menu → Memes to browse the collection or open the Meme Gallery. Open a meme to share it or save a copy.' },
  { name: 'Builders Hub', aliases: ['career tracks', 'career quiz', 'find a role', 'role quiz'], answer: 'Open Menu → Builders Hub for the career tracks and role quiz. For lessons about Web3 work, open Careers in Web3 at Campus.' },
  { name: 'Daily Quests', aliases: ['daily quest', 'quests', 'daily tasks'], answer: 'Open Menu → Quests to see the current activities. Open a quest to read what counts, then follow its button to the right place when one is available.' },
  { name: 'Map and movement', aliases: ['map', 'move', 'walk', 'controls', 'camera controls'], answer: 'Open Menu → Map to look up a place. Drag the joystick to walk on a phone, or use W, A, S and D on a keyboard. The round camera button beside the joystick changes your view.' },
  { name: 'Needs and mood', aliases: ['needs', 'hunger', 'tired', 'energy', 'free will'], answer: 'Open Menu → Needs to see what your character needs and get a tip. Free Will is in the Needs screen. Your character’s needs are part of the game, not your real health.' },
  { name: 'In-game wallet', aliases: ['in-game balance', 'play money', 'withdraw', 'withdrawal', 'wallet history'], answer: 'Open Menu → Wallet to see your in-game balance and its history. City dollars are for practice and cannot be withdrawn. For wallet practice, use Menu → Playground → Wallets.' },
  { name: 'Profile and daybook', aliases: ['profile', 'daybook', 'my cards', 'day recap', 'how my day went'], answer: 'Open Menu → Profile. Look under My cards for your day recap and shareable cards. Your profile also holds your persona and other player information.' },
  { name: 'Home', aliases: ['my house', 'go home', 'starter home'], answer: 'Use the City Map to find your home, or choose Home when the menu offers it. Inside, look for the laptop and closet. Choose Outside to leave.' },
  { name: 'Parks', aliases: ['park', 'zoo', 'carousel', 'ferris wheel'], answer: 'Open Menu → Map to see destinations. Once you reach an attraction, walk near its entrance or sign to see what you can do there.' },
  { name: 'Grind Bank', aliases: ['bank'], answer: 'Use the City Map to find Grind Bank. The balance you see there is in-game money for practice, not a bank deposit or something you can withdraw.' },
  { name: 'Alerts and Inbox', aliases: ['alerts', 'notifications', 'inbox'], answer: 'Open Menu → Alerts for city notices, or Menu → Inbox for messages.' },
]
const spaces: GuideEntry[] = playgroundSpaces.map(x => ({ name: x.name, answer: `Open Menu → Playground → ${x.name}. ${x.line} You’re practising in the game, not signing a real transaction.` }))
const roomEntries: GuideEntry[] = Object.entries(places)
  .filter(([key]) => !['street','map','venue','park','door','campus','residence','house','mosque','barakah','bank'].includes(key))
  .map(([, [name, answer]]) => ({ name, answer }))
export const cityGuideEntries = [...cityEntries, ...spaces, ...roomEntries]
export const cityStarterQuestions = ['Where do I start?', 'Where is Chart Lab?', 'How do I earn a certificate?', 'Where is the NFT Creator Workshop?', 'Where are Web3 Metas?', 'Where is my daybook?']
const normalize = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
const routeQuestion = /\b(where|find|open|enter|visit|start|reach|show me|take me|how do i|how can i|how to|which menu|which button|in the game|grind district)\b/
const entriesWithNames = cityGuideEntries.flatMap(entry => [entry.name, ...(entry.aliases ?? [])].map(name => ({ entry, name: normalize(name) })))
  .sort((a, b) => b.name.length - a.name.length)
export function cityGuideAnswer(question: string) {
  const normalized = normalize(question)
  if (!normalized || /\b(seed phrase|private key|real money|real (funds|assets)|should i (buy|sell|invest)|recover (my|a) (wallet|account))\b/.test(normalized)) return null
  const isRoute = routeQuestion.test(normalized)
  const padded = ` ${normalized} `
  const exact = entriesWithNames.find(({ name, entry }) => normalized === name && entry.name !== 'Start playing')
  const found = exact ?? (isRoute ? entriesWithNames.find(({ name }) => padded.includes(` ${name} `)) : null)
  return found ? { answer: found.entry.answer, by: `Grind District guide · ${found.entry.name}` } : null
}
