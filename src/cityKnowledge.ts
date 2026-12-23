import { playgroundSpaces } from './playgroundCatalogue.ts'
import { places } from './cityCues.ts'

/** Where a guide answer can take the player with one tap. */
export type GuideGo =
  | { kind: 'playground'; space: string; tab?: 'spot' | 'perps' | 'defi'; label: string }
  | { kind: 'campus'; label: string }
  | { kind: 'lesson'; id: string; label: string }
  | { kind: 'profile'; label: string }
  | { kind: 'conference'; label: string }

type GuideEntry = { name: string; aliases?: string[]; answer: string; go?: GuideGo; follow?: string[] }
const pg = (space: string, label: string, tab?: 'spot' | 'perps' | 'defi'): GuideGo => ({ kind: 'playground', space, label, ...(tab ? { tab } : {}) })

const cityEntries: GuideEntry[] = [
  { name: 'Start playing', aliases: ['start', 'get started', 'first lesson', 'need a wallet', 'new here', 'beginner', 'where do i begin'], answer: 'Welcome in. You don’t need a wallet to play. Start with your first Campus lesson, it only takes a minute, and then try one Playground lab with play money. Want me to open Campus for you?', go: { kind: 'campus', label: 'Open Campus lessons' }, follow: ['How do I earn a certificate?', 'Where is the Playground?'] },
  { name: 'Campus lessons', aliases: ['campus', 'lessons', 'course', 'courses', 'quiz', 'quizzes'], answer: 'Tap Lessons at the top of the city to open Campus. Start with The Internet, then move on to Blockchain, Careers in Web3, Trading and The Scam That Taught Me. Each lesson is short and ends with a quick check.', go: { kind: 'campus', label: 'Open Campus lessons' }, follow: ['How do I earn a certificate?', 'Where do I practise wallets?'] },
  { name: 'Certificates and CV', aliases: ['certificate', 'certificates', 'mint my certificate', 'my cv', 'cv', 'on-chain cv'], answer: 'Every lesson you pass goes on your in-game CV. To earn a verified certificate, sign in and pass the checks for the whole section. You’ll find your certificates in your profile. Minting one on-chain is optional, and the game shows you the options for each certificate.', go: { kind: 'profile', label: 'Open my profile' }, follow: ['What should I learn next?', 'Where is the Playground?'] },
  { name: 'Playground', aliases: ['practice', 'sandbox', 'new to web3', 'beginner guide', 'practice labs', 'labs'], answer: 'Open Menu → Playground. At the top you’ll see Chart Lab, Wallets and Trading, and all the practice spaces are below, including NFT Marketplace, Token Studio, Smart Contracts and Personal Brand. Everything there uses play money, so you can make mistakes safely.', go: pg('home', 'Open the Playground'), follow: ['Where do I practise DeFi?', 'Where is the multisig wallet?'] },
  { name: 'NFT Creator Workshop', aliases: ['creator workshop', 'create an nft', 'nft studio'], answer: 'Open Menu → Playground → NFT Marketplace → Studio / Create, then choose Creator Workshop. You can design a collection there without minting a real NFT.', go: pg('nft', 'Open NFT Marketplace') },
  { name: 'Chart Lab', aliases: ['bar replay', 'candlestick practice', 'chart patterns', 'candles'], answer: 'Open Menu → Playground → Chart Lab. Tap any candle to see its prices, turn Patterns on to see labels, or use Bar Replay to watch the candles form one by one. It’s the best place to start if charts still look like noise.', go: pg('chart', 'Open Chart Lab'), follow: ['Where is Spot trading?', 'Where is Perps?'] },
  { name: 'Web3 Metas', aliases: ['metas', 'web3 trends', 'meta timeline', 'pattern recognition quiz'], answer: 'Tap Metas beside Zahra Mentor on the joystick arc. It opens a timeline of Web3 trends and a two-choice practice question. The quiz is about weighing clues, not predicting prices.' },
  { name: 'City Stats', aliases: ['stats dashboard', 'stats', 'back to the city', 'back to city'], answer: 'Tap the visitor count near the top to see City Stats. From the dashboard, Back to the city should return to your existing visit when you opened it from the game.' },
  { name: 'Memes', aliases: ['meme gallery', 'share a meme', 'download a meme'], answer: 'Open Menu → Memes to browse the collection or open the Meme Gallery. Open a meme to share it or save a copy.' },
  { name: 'Builders Hub', aliases: ['career tracks', 'career quiz', 'find a role', 'role quiz', 'career', 'job', 'jobs', 'get a job', 'work in web3'], answer: 'Open Menu → Builders Hub for the career tracks and the role quiz. For lessons about Web3 work, open Careers in Web3 at Campus. A good order is to pass a few lessons, practise the matching lab, and then show that proof on your CV.', go: { kind: 'campus', label: 'Open Campus lessons' }, follow: ['How do I earn a certificate?', 'Where is Personal Brand?'] },
  { name: 'Daily Quests', aliases: ['daily quest', 'quests', 'daily tasks'], answer: 'Open Menu → Quests to see today’s activities. Open a quest to read what counts, then follow its button to the right place when one is available.' },
  { name: 'Map and movement', aliases: ['map', 'move', 'walk', 'controls', 'camera controls', 'joystick', 'navigate', 'get around'], answer: 'Open Menu → Map to look up a place. Drag the joystick to walk on a phone, or use W, A, S and D on a keyboard. The round camera button beside the joystick changes your view. If you see a resident nearby, tap them to chat.' },
  { name: 'Needs and mood', aliases: ['needs', 'hunger', 'tired', 'energy', 'free will'], answer: 'Open Menu → Needs to see what your character needs and get a tip. Free Will is in the Needs screen. Your character’s needs are part of the game, not your real health.' },
  { name: 'In-game wallet', aliases: ['in-game balance', 'play money', 'withdraw', 'withdrawal', 'wallet history'], answer: 'Open Menu → Wallet to see your in-game balance and its history. City dollars are for practice and cannot be withdrawn. For wallet practice, use Menu, then Playground, then Wallets.', go: pg('wallets', 'Open Wallets') },
  { name: 'Profile and daybook', aliases: ['profile', 'daybook', 'my cards', 'day recap', 'how my day went'], answer: 'Open Menu → Profile. Look under My cards for your day recap and shareable cards. Your profile also holds your persona and other player information.', go: { kind: 'profile', label: 'Open my profile' } },
  { name: 'Home', aliases: ['my house', 'go home', 'starter home'], answer: 'Use the City Map to find your home, or choose Home when the menu offers it. Inside, look for the laptop and closet. Choose Outside to leave.' },
  { name: 'Parks', aliases: ['park', 'zoo', 'carousel', 'ferris wheel'], answer: 'Open Menu → Map to see destinations. Once you reach an attraction, walk near its entrance or sign to see what you can do there.' },
  { name: 'Grind Bank', aliases: ['bank'], answer: 'Use the City Map to find Grind Bank. The balance you see there is in-game money for practice, not a bank deposit or something you can withdraw.' },
  { name: 'Alerts and Inbox', aliases: ['alerts', 'notifications', 'inbox'], answer: 'Open Menu → Alerts for city notices, or Menu, then Inbox for messages.' },
  { name: 'City residents', aliases: ['npc', 'npcs', 'residents', 'city characters', 'talk to people', 'chat with residents'], answer: 'Walk up to a resident in the city and tap them, or tap the small card that appears when you pass by. They’ll greet you, chat about what they’re working on, and point you to a lesson or lab that fits where you are. Real players have a gold ring at their feet.' },
  { name: 'Conference Spaces', aliases: ['spaces', 'live space', 'audio space', 'conference', 'conference centre', 'events', 'ama'], answer: 'The Conference centre near Campus hosts simulated practice Spaces, with scripted speakers and audience characters rather than real attendees. Join one to listen to the speakers, see the audience react, and raise your hand to ask a question or share what you learned. It’s a friendly room to practise speaking up.', go: { kind: 'conference', label: 'Open the Conference centre' }, follow: ['Where is the mock interview?'] },
  { name: 'Mock interview', aliases: ['interview', 'mock interview', 'job interview', 'interview practice'], answer: 'You can practise a job interview at the Conference centre. An interviewer asks you questions, listens while you answer, and follows up on what you actually said, just like a real interview. Afterwards you get honest notes on what went well.', go: { kind: 'conference', label: 'Open the Conference centre' }, follow: ['Where is Builders Hub?', 'How do I earn a certificate?'] },
]

// Richer answers for the live Playground labs. Anything not listed keeps the catalogue line.
const spaceDetail: Record<string, { aliases: string[]; answer: string; go?: GuideGo; follow?: string[] }> = {
  wallets: { aliases: ['wallet', 'hot wallet', 'cold wallet', 'grind key', 'hardware wallet', 'multisig', 'multi sig', 'safe wallet', 'multichain', 'multichain wallet', 'approvals'], answer: 'Wallets is one of the best places to build safe habits. Open Menu → Playground → Wallets. You can switch between a Hot wallet for everyday practice, a Cold wallet on the GRIND KEY device where you check every detail on the device screen, and a Multisig where several owners must approve before anything moves. The Multichain portfolio shows your play balances across six chains: Base, Ethereum, Solana, Arbitrum, Polygon and BNB Chain. Try Receive first, then Send, and look at the fee before you confirm.', go: pg('wallets', 'Open Wallets'), follow: ['What is the difference between a hot and cold wallet?', 'Where is Smart Contracts?'] },
  nft: { aliases: ['nft', 'nfts', 'nft marketplace', 'marketplace', 'opensea'], answer: 'The NFT Marketplace works like the big marketplaces you may have seen. Open Menu → Playground → NFT Marketplace. Connect a practice wallet, browse items, open one to see its properties, price history and offers, then try Buy now, Make offer or List mine. Studio / Create is where you make your own practice collection.', go: pg('nft', 'Open NFT Marketplace'), follow: ['Where is the NFT Creator Workshop?', 'Where is Token Studio?'] },
  trading: { aliases: ['spot', 'spot trading', 'perps', 'perpetuals', 'perpetual', 'leverage', 'defi', 'defi lab', 'defi practice lab', 'liquidity pool', 'impermanent loss'], answer: 'Trading has three desks. Spot is where you buy and sell the coin itself. Perps let you follow the price with leverage, and the desk shows how a small move against you can wipe out a position. The DeFi Practice Lab covers liquidity pools, impermanent loss, staking, lending and borrowing, with a health factor so you can see liquidation coming. Open Menu → Playground → Trading, and pick Spot, Perps or DeFi.', go: pg('trading', 'Open Trading'), follow: ['Where is Chart Lab?', 'Where is Perps?'] },
  launchpad: { aliases: ['token studio', 'tokenomics', 'create a token', 'launch a token', 'token launch', 'launchpad'], answer: 'Token Studio is where you design your own practice token. Open Menu → Playground → Token Studio. You can name the token, set its supply and tokenomics, read the code behind it, and test a launch with play money. The stress test shows how the price reacts when people sell.', go: pg('launchpad', 'Open Token Studio'), follow: ['Where is Smart Contracts?', 'Where is the NFT Marketplace?'] },
  contracts: { aliases: ['smart contract', 'smart contracts', 'transaction builder', 'contracts explorer', 'contract'], answer: 'Smart Contracts has two parts. The Smart Contracts Explorer shows what a contract does and what could go wrong before you approve it. The Transaction Builder lets you put a practice transaction together and read the review screen, including the network fee. Open Menu → Playground → Smart Contracts.', go: pg('contracts', 'Open Smart Contracts'), follow: ['Where do I practise wallets?', 'Where is Token Studio?'] },
  brand: { aliases: ['personal brand', 'infofi', 'profile bio', 'bio', 'post formats', 'linkedin'], answer: 'Personal Brand and InfoFi helps you present yourself clearly. Open Menu → Playground → Personal Brand. In Personal Brand and InfoFi you build an X or LinkedIn profile preview and watch the signal meter score it. In Post Formats and InfoFi you compare before and after versions of build logs, threads, case studies and replies, and keep a practice log.', go: pg('brand', 'Open Personal Brand'), follow: ['Where is Builders Hub?', 'Where is the mock interview?'] },
}
const spaces: GuideEntry[] = playgroundSpaces.map(x => {
  const d = spaceDetail[x.id]
  return { name: x.name, aliases: d?.aliases, answer: d?.answer ?? `Open Menu → Playground → ${x.name}. ${x.line} You’re practising in the game, not signing a real transaction.`, go: d?.go ?? pg(x.id, `Open ${x.name}`), follow: d?.follow }
})
const roomEntries: GuideEntry[] = Object.entries(places)
  .filter(([key]) => !['street','map','venue','park','door','campus','residence','house','mosque','barakah','bank'].includes(key))
  .map(([, [name, answer]]) => ({ name, answer }))

// Plain explanations of ideas players ask about in the labs, in simple words.
const conceptEntries: GuideEntry[] = [
  { name: 'hot and cold wallets', aliases: ['difference between a hot and cold wallet', 'hot vs cold', 'hot versus cold'], answer: 'A hot wallet lives on your phone or computer and is always online, which is handy but easier to attack. A cold wallet, like the GRIND KEY device in Wallets, keeps the keys offline, so you confirm each action on the device itself. Many people keep daily amounts in a hot wallet and savings in a cold one.', go: pg('wallets', 'Open Wallets') },
  { name: 'multisig', aliases: ['what is a multisig', 'what is multisig', 'how does multisig work', 'safe multisig'], answer: 'A multisig wallet needs more than one owner to approve before funds move, for example two of three owners. If one key is stolen, the thief still can’t move anything alone. In Wallets, choose Multisig and try the 1-key compromise test to see it for yourself.', go: pg('wallets', 'Open Wallets') },
  { name: 'spot and perps', aliases: ['difference between spot and perps', 'spot vs perps', 'what are perps'], answer: 'With Spot you buy the coin itself and own it. With Perps you hold a contract that follows the price, often with leverage, so gains and losses grow faster and a sharp move can liquidate you. Try both desks with play money and compare.', go: pg('trading', 'Open Trading', 'perps') },
  { name: 'impermanent loss', aliases: ['what is impermanent loss'], answer: 'When you add two tokens to a liquidity pool and their prices move apart, you can end up with less value than if you had just held them. That gap is called impermanent loss. The DeFi Practice Lab lets you watch it happen with a price shock.', go: pg('trading', 'Open DeFi', 'defi') },
  { name: 'next step', aliases: ['what should i learn next', 'what next', 'what should i do next', 'next lesson', 'recommend', 'suggestion'], answer: 'A nice rhythm is one short Campus lesson, then the matching Playground lab to practise it, then check your CV to see your progress. If you’re new, start with The Internet at Campus, then try Wallets or Chart Lab.', go: { kind: 'campus', label: 'Open Campus lessons' }, follow: ['How do I earn a certificate?', 'Where is the Playground?'] },
  { name: 'greeting', aliases: ['hi', 'hello', 'hey', 'hi zahra', 'hello zahra', 'good morning', 'good evening'], answer: 'Hi, I’m glad you stopped by. Ask me where anything is, how a lab works, or what to learn next. You can also tap one of the topics below.' },
  { name: 'thanks', aliases: ['thanks', 'thank you', 'thank u', 'thx'], answer: 'You’re welcome. Take your time, and come back whenever you have another question.' },
]

export const cityGuideEntries = [...cityEntries, ...spaces, ...roomEntries, ...conceptEntries]
export const cityStarterQuestions = ['Where do I start?', 'Where is Chart Lab?', 'How do I earn a certificate?', 'Where do I practise wallets?', 'Where is the multisig wallet?', 'Where do I practise DeFi?', 'What should I learn next?', 'Where is the mock interview?']
const normalize = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
const routeQuestion = /\b(where|find|open|enter|visit|start|reach|show me|take me|how do i|how can i|how to|which menu|which button|in the game|grind district|practise|practice|explain|tell me about|what is|what are|what s|whats|how does|difference)\b/
const entriesWithNames = cityGuideEntries.flatMap(entry => [entry.name, ...(entry.aliases ?? [])].map(name => ({ entry, name: normalize(name) })))
  .sort((a, b) => b.name.length - a.name.length)

export type GuideAnswer = { answer: string; by: string; go?: GuideGo; follow?: string[] }

/** A friendly local answer about the game, or null when the question is not about finding or using something here. */
export function cityGuideAnswer(question: string): GuideAnswer | null {
  const normalized = normalize(question)
  if (!normalized || /\b(seed phrase|private key|real money|real (funds|assets)|should i (buy|sell|invest)|recover (my|a) (wallet|account))\b/.test(normalized)) return null
  const isRoute = routeQuestion.test(normalized)
  const padded = ` ${normalized} `
  const exact = entriesWithNames.find(({ name, entry }) => normalized === name && entry.name !== 'Start playing')
  // Short greetings only match exactly, so "hi" never catches a longer lesson question.
  const found = exact ?? (isRoute ? entriesWithNames.find(({ name }) => padded.includes(` ${name} `)) : null)
    ?? entriesWithNames.find(({ name, entry }) => entry.name === 'greeting' || entry.name === 'thanks' ? false : name.length > 3 && padded.includes(` ${name} `) && /\b(lab|studio|wallet|multisig|grind key|playground|interview|spaces|certificate)\b/.test(normalized))
  if (!found) return null
  const { entry } = found
  return { answer: entry.answer, by: `Zahra, city guide, ${entry.name}`, go: entry.go, follow: entry.follow }
}
