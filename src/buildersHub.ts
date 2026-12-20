import { createZahraGuide } from './zahraGuide.ts'
import './buildersFolio.css'
// The Builders Hub: who's who in Web3 (OGs, builders, bug hunters, shitposters...), the slang everyone uses (with a
// quick quiz), and the Web2-to-Web3 match: six questions about what you do and like today, then your best-fit Web3
// roles, the skills that carry over, what to learn, and a path through the game's lessons and career tracks.
// Results stay on this device (localStorage), outside the save.
import type { SkillId } from './logic.ts'

type Role = { id: string; name: string; emoji: string; what: string; earn: string; start: string; watch: string; lessons: SkillId[]; track?: string }
export const ROLES: Role[] = [
  { id: 'og', name: 'OG', emoji: '🏛️', what: 'Someone who was there early: in a community, on a chain or in a project before it was popular. Respected for history and for helping newcomers.', earn: 'Status, early access and allowlists; often hired as moderators, advisors or ambassadors.', start: 'You cannot buy OG status: show up early to something you believe in, help, and stay consistent for years.', watch: 'Being early is not the same as being right. OGs lose money too.', lessons: ['community', 'webEras'], track: 'community' },
  { id: 'builder', name: 'Builder', emoji: '🛠️', what: 'Writes the smart contracts, apps and tools everyone else uses: developers, product people and designers who ship.', earn: 'Salaries, grants, hackathon prizes, bounties, and sometimes tokens.', start: 'Build a tiny app, put it on GitHub, enter a hackathon. Shipped work beats certificates.', watch: 'Paid in tokens? They can fall 90%. Ask for part in stablecoins.', lessons: ['building', 'builderPaths'], track: 'building' },
  { id: 'founder', name: 'Founder', emoji: '🚀', what: 'Starts a project: finds a problem, a team and money (grants, investors or a community).', earn: 'Ownership of what they build; most projects fail, a few win big.', start: 'Solve a problem you have yourself; talk to 20 users before you write code.', watch: 'Launching a token is not a business model.', lessons: ['building', 'daos'], track: 'business' },
  { id: 'bughunter', name: 'Bug hunter', emoji: '🐞', what: 'A security researcher (whitehat) who finds flaws in smart contracts before attackers do, and reports them privately.', earn: 'Bug bounties (some of the biggest payouts in tech) and audit contests; full-time auditor jobs.', start: 'Learn Solidity, read past audit reports and hacks, then join public audit contests.', watch: 'Only responsible disclosure. Exploiting a bug, even "to prove it", is theft.', lessons: ['scams', 'swapFees', 'building'], track: 'building' },
  { id: 'community', name: 'Community manager', emoji: '🤝', what: 'Runs the Discord or Telegram: welcomes people, answers questions, stops scammers, runs events.', earn: 'A salary, often remote; mods and ambassadors earn smaller stipends.', start: 'Be the most helpful person in a community you like; offer to moderate.', watch: 'Never DM people first, never ask for seed phrases, and burn-out is real.', lessons: ['community', 'redFlags'], track: 'community' },
  { id: 'creator', name: 'Content creator / KOL', emoji: '🎙️', what: 'Explains crypto in threads, videos and spaces. A KOL (key opinion leader) is a creator whose posts move people.', earn: 'Sponsorships, InfoFi rewards for attention, ghostwriting, jobs that find you through your posts.', start: 'Post one useful thread a week about something you learned. Consistency beats virality.', watch: 'Always disclose paid posts and your bags. Shilling scams ends careers.', lessons: ['content', 'cycleRisk'], track: 'content' },
  { id: 'shitposter', name: 'Shitposter', emoji: '🤡', what: 'Posts memes, jokes and hot takes on Crypto Twitter. Good shitposting is a real skill: it makes ideas spread.', earn: 'Attention that turns into community and marketing jobs, collaborations and followers.', start: 'Be funny about what you actually understand. Punch up, not down.', watch: 'A joke about a token can read as advice. Do not spread scams for likes.', lessons: ['content', 'memes'], track: 'content' },
  { id: 'replyguy', name: 'Reply guy', emoji: '💬', what: 'Grows by replying thoughtfully under big accounts until people notice.', earn: 'Followers, then the same paths as creators.', start: 'Add something useful in every reply: a source, a number, a counterpoint.', watch: '"Great post!" replies get you muted, not noticed.', lessons: ['content'], track: 'content' },
  { id: 'researcher', name: 'Researcher / analyst', emoji: '🔬', what: 'Digs into tokens, protocols and on-chain data, and writes clear reports.', earn: 'Research jobs at funds and protocols, paid reports, grants for dashboards.', start: 'Pick one protocol, read its docs and data, publish a short report. Repeat.', watch: 'Being early to a narrative feels like research; check the numbers.', lessons: ['topDown', 'marketCaps', 'explorer'], track: 'researcher' },
  { id: 'trader', name: 'Trader / degen', emoji: '📈', what: 'Buys and sells for profit; a degen takes big risks on memecoins and leverage.', earn: 'Profits, sometimes; most beginners lose money.', start: 'Practise with in-game cash. Risk 1% per trade. Keep a journal.', watch: 'Leverage and memecoins are the fastest ways to lose everything.', lessons: ['risk', 'cycleRisk', 'flowRead'], track: 'trading' },
  { id: 'farmer', name: 'Airdrop farmer', emoji: '🌾', what: 'Uses new protocols early, hoping to be rewarded with tokens later.', earn: 'Airdrops, when they come; points are a score, not a promise.', start: 'Pick a few real protocols you would use anyway; track your time and fees.', watch: 'Fake airdrop sites drain wallets. Many accounts from one person ("sybil") get banned.', lessons: ['airdrops', 'scams'], track: 'airdrops' },
  { id: 'grinder', name: 'Ecosystem grinder', emoji: '⚙️', what: 'Picks one chain or project and works it day and night: testing, writing guides, helping, building small tools.', earn: 'Recognition, ambassador roles, grants and jobs inside that ecosystem.', start: 'Choose one ecosystem (see the Chain Atlas) and go deep for three months.', watch: 'Do not tie all your money and time to one token.', lessons: ['earnWays', 'timePaths'], track: 'jobs' },
  { id: 'bd', name: 'BD (business development)', emoji: '🤝', what: 'Makes partnerships happen: integrations, listings, collaborations.', earn: 'Salary plus bonuses or tokens.', start: 'Sales or partnership experience transfers directly; learn the products well.', watch: 'Promises made in DMs must be in writing.', lessons: ['useCases', 'apps'], track: 'business' },
  { id: 'designer', name: 'Designer / artist', emoji: '🎨', what: 'Designs apps, brands and NFT art.', earn: 'Freelance work, salaries, NFT sales and royalties (where respected).', start: 'Redesign a confusing crypto app screen and post the before and after.', watch: 'Copied art gets called out fast. Original work only.', lessons: ['nfts', 'content'], track: 'nfts' },
  { id: 'dao', name: 'DAO contributor / delegate', emoji: '🗳️', what: 'Works for an on-chain organisation, or votes on its decisions for others.', earn: 'Contributor pay, delegate stipends, grants.', start: 'Read a DAO\'s forum for a month, then write a useful proposal or summary.', watch: 'Pay can stop when the treasury shrinks.', lessons: ['daos'], track: 'daos' },
  { id: 'validator', name: 'Validator / node operator', emoji: '🖥️', what: 'Runs the computers that keep a blockchain going.', earn: 'Staking rewards and fees from delegators.', start: 'Learn Linux, run a testnet node, keep it online.', watch: 'Downtime or mistakes can cost stake ("slashing").', lessons: ['staking', 'chainBlocks'], track: 'infra' },
  { id: 'whale', name: 'Whale', emoji: '🐋', what: 'Someone who holds enough of a coin to move its price.', earn: 'Whatever their big positions do.', start: 'Not a job. Watch what whales do on-chain, but do not copy them blindly.', watch: 'Whales sell into the retail buyers they attract.', lessons: ['flowRead', 'marketCaps'] },
  { id: 'educator', name: 'Educator', emoji: '🎓', what: 'Teaches Web3 in plain words: courses, workshops, local meetups.', earn: 'Paid workshops, grants, sponsored courses, speaking.', start: 'Explain one topic to a friend, then to a room. Teaching is learning twice.', watch: 'Never teach a token pitch as a lesson.', lessons: ['community', 'content'], track: 'speaker' },
]

type Word = { w: string; mean: string; group: 'Everyday' | 'Trading' | 'NFTs' | 'DeFi & tech' }
export const SLANG: Word[] = [
  { w: 'GM / GN', mean: 'Good morning / good night. The friendliest hello on Crypto Twitter.', group: 'Everyday' },
  { w: 'WAGMI / NGMI', mean: '"We\'re all gonna make it" / "not gonna make it": optimism, or a warning about a bad idea.', group: 'Everyday' },
  { w: 'LFG', mean: '"Let\'s go!": excitement about a launch or a win.', group: 'Everyday' },
  { w: 'Ser / fren', mean: 'Playful "sir" and "friend".', group: 'Everyday' },
  { w: 'Anon', mean: 'Someone posting without their real name. Many respected builders are anon.', group: 'Everyday' },
  { w: 'CT', mean: 'Crypto Twitter: where news, memes and arguments happen first.', group: 'Everyday' },
  { w: 'Alpha', mean: 'Useful information most people don\'t have yet. Paid "alpha groups" are often scams.', group: 'Everyday' },
  { w: 'DYOR', mean: 'Do your own research. Said after a tip; it means "don\'t blame me".', group: 'Everyday' },
  { w: 'NFA', mean: 'Not financial advice.', group: 'Everyday' },
  { w: 'IYKYK', mean: 'If you know, you know: an inside joke.', group: 'Everyday' },
  { w: 'Wen', mean: 'When? Usually "wen token", "wen airdrop", "wen moon".', group: 'Everyday' },
  { w: 'Based', mean: 'Saying what you believe, even if unpopular. A compliment.', group: 'Everyday' },
  { w: 'Touch grass', mean: 'Log off and go outside. Good advice after a big loss.', group: 'Everyday' },
  { w: 'Larp', mean: 'Pretending to be something you are not, like faking trading wins.', group: 'Everyday' },
  { w: 'Cope', mean: 'Excuses after being wrong.', group: 'Everyday' },
  { w: 'HODL', mean: 'Hold on: keep a coin through ups and downs instead of selling. Started as a typo in 2013.', group: 'Trading' },
  { w: 'FOMO', mean: 'Fear of missing out: buying because it is going up.', group: 'Trading' },
  { w: 'FUD', mean: 'Fear, uncertainty and doubt: bad news, true or not.', group: 'Trading' },
  { w: 'Ape in', mean: 'Buy fast without research.', group: 'Trading' },
  { w: 'Rekt', mean: 'Wrecked: a big loss.', group: 'Trading' },
  { w: 'Bags / bagholder', mean: 'Coins you hold; a bagholder holds coins that fell and can\'t sell.', group: 'Trading' },
  { w: 'Moon', mean: 'A huge price rise.', group: 'Trading' },
  { w: 'Pump and dump', mean: 'Pushing a price up with hype, then selling on the buyers.', group: 'Trading' },
  { w: 'Exit liquidity', mean: 'The late buyers that early holders sell to.', group: 'Trading' },
  { w: 'Diamond / paper hands', mean: 'Holding through drops / selling at the first scare.', group: 'Trading' },
  { w: 'Long / short', mean: 'Betting the price goes up / down.', group: 'Trading' },
  { w: 'Liquidated (liq\'d)', mean: 'Force-closed by the exchange because a leveraged bet lost too much.', group: 'Trading' },
  { w: 'Rug / rug pull', mean: 'The team or a big holder pulls the money out and the token collapses.', group: 'Trading' },
  { w: 'ATH / ATL', mean: 'All-time high / all-time low.', group: 'Trading' },
  { w: 'BTFD', mean: 'Buy the dip: buying after a fall. Sometimes the dip keeps dipping.', group: 'Trading' },
  { w: 'Crab market', mean: 'Prices moving sideways for a long time.', group: 'Trading' },
  { w: 'Shill', mean: 'Promoting a coin, often because you hold it or were paid.', group: 'Trading' },
  { w: 'Degen', mean: 'Someone taking wild risks. Said with pride or worry.', group: 'Trading' },
  { w: 'Bull / bear', mean: 'Rising market / falling market.', group: 'Trading' },
  { w: 'Top signal', mean: 'A sign the market may be peaking, like everyone you know buying crypto.', group: 'Trading' },
  { w: 'Mint', mean: 'Create a new NFT or token on-chain, usually by paying the first price.', group: 'NFTs' },
  { w: 'Floor (price)', mean: 'The cheapest listed price in an NFT collection.', group: 'NFTs' },
  { w: 'PFP', mean: 'Profile picture: NFT collections used as avatars.', group: 'NFTs' },
  { w: '1/1', mean: 'A one-of-one artwork: a single unique piece.', group: 'NFTs' },
  { w: 'Generative', mean: 'Art made by code mixing traits, like thousands of different faces.', group: 'NFTs' },
  { w: 'Reveal', mean: 'When minted NFTs switch from a placeholder to their real art.', group: 'NFTs' },
  { w: 'Allowlist (WL)', mean: 'A list of wallets allowed to mint early. Fake WL forms are a common scam.', group: 'NFTs' },
  { w: 'Sweep the floor', mean: 'Buy many of the cheapest NFTs in a collection.', group: 'NFTs' },
  { w: 'Blue chip', mean: 'An established collection or coin that has lasted.', group: 'NFTs' },
  { w: 'Traits / rarity', mean: 'An NFT\'s features, and how rare they are in the collection.', group: 'NFTs' },
  { w: 'Royalties', mean: 'A cut of resales paid to the creator, where marketplaces honour it.', group: 'NFTs' },
  { w: 'Gas war', mean: 'Everyone paying higher fees at once to mint first.', group: 'NFTs' },
  { w: 'JPEG', mean: 'A joke name for an NFT.', group: 'NFTs' },
  { w: 'Inscriptions / Ordinals', mean: 'Art and tokens written onto Bitcoin itself.', group: 'NFTs' },
  { w: 'Gas', mean: 'The fee paid to the network to process a transaction.', group: 'DeFi & tech' },
  { w: 'TVL', mean: 'Total value locked: how much money sits in a protocol\'s contracts.', group: 'DeFi & tech' },
  { w: 'LP', mean: 'Liquidity provider: someone who puts two tokens in a pool so others can swap.', group: 'DeFi & tech' },
  { w: 'APY / APR', mean: 'Yearly yield with / without compounding. Very high numbers usually hide risk.', group: 'DeFi & tech' },
  { w: 'Bridge', mean: 'Moves tokens between chains. Bridges are a top target for hackers.', group: 'DeFi & tech' },
  { w: 'L1 / L2', mean: 'A base blockchain / a faster chain that settles on it.', group: 'DeFi & tech' },
  { w: 'Oracle', mean: 'A service that brings outside data, like prices, on-chain.', group: 'DeFi & tech' },
  { w: 'Airdrop / points', mean: 'Free tokens to early users / scores that might turn into an airdrop.', group: 'DeFi & tech' },
  { w: 'Staking / restaking', mean: 'Locking coins to help secure a chain for rewards / reusing that stake to secure more services.', group: 'DeFi & tech' },
  { w: 'MEV / sandwich', mean: 'Profit from reordering transactions / a bot buying before and selling after your swap.', group: 'DeFi & tech' },
  { w: 'Slippage', mean: 'The difference between the price you expect and the one you get.', group: 'DeFi & tech' },
  { w: 'Drainer', mean: 'A malicious site or approval that empties your wallet.', group: 'DeFi & tech' },
  { w: 'Seed phrase', mean: 'The 12 or 24 words that ARE your wallet. Never share them with anyone.', group: 'DeFi & tech' },
  { w: 'Multisig', mean: 'A wallet that needs several people to approve a transaction.', group: 'DeFi & tech' },
  { w: 'Tokenomics / unlock', mean: 'How a token is shared and released / when locked tokens become sellable.', group: 'DeFi & tech' },
  { w: 'FDV', mean: 'Fully diluted value: the price times every token that will ever exist.', group: 'DeFi & tech' },
  { w: 'Depeg', mean: 'When a stablecoin loses its $1 price.', group: 'DeFi & tech' },
]

// ---- Web2 to Web3 match
type Ans = string[]
/** `multi`: pick all that apply (owner, 3 Dec: people do more than one thing). Single questions move on at a tap. */
type Q = { q: string; multi?: boolean; a: Array<[string, Record<string, number>]> }
const QUIZ: Q[] = [
  { q: 'What do you do today (or studied)? Pick all that apply.', multi: true, a: [
    ['Software or IT', { builder: 3, bughunter: 2, validator: 1 }], ['Design, graphics or art', { designer: 3, builder: 1 }], ['Marketing or social media', { creator: 2, community: 2, shitposter: 1 }],
    ['Writing or journalism', { creator: 3, researcher: 1, replyguy: 1 }], ['Sales or partnerships', { bd: 3, community: 1 }], ['Finance, banking or accounting', { researcher: 2, trader: 1, dao: 1 }],
    ['Data or analytics', { researcher: 3, bughunter: 1 }], ['Teaching or training', { educator: 3, community: 1 }], ['Customer support', { community: 3, educator: 1 }],
    ['Law or compliance', { dao: 2, bd: 1, researcher: 1 }], ['Video or content creator', { creator: 3, shitposter: 1 }], ['Student, or no job yet', { grinder: 2, community: 1, farmer: 1 }] ] },
  { q: 'What do you enjoy? Pick all that apply.', multi: true, a: [
    ['Building things', { builder: 3, founder: 1 }], ['Talking to people', { community: 2, bd: 2, educator: 1 }], ['Writing and explaining', { creator: 2, educator: 2, researcher: 1 }],
    ['Numbers and charts', { researcher: 2, trader: 2 }], ['Art and design', { designer: 3 }], ['Finding flaws and solving puzzles', { bughunter: 3, researcher: 1 }],
    ['Organising people and projects', { dao: 2, founder: 2, community: 1 }], ['Memes and jokes', { shitposter: 3, creator: 1 }] ] },
  { q: 'How technical are you?', a: [['I code every day', { builder: 2, bughunter: 2, validator: 1 }], ['I can code a bit', { builder: 1, researcher: 1, grinder: 1 }], ['No code, but good with tech', { community: 1, researcher: 1, grinder: 1, farmer: 1 }], ['A complete beginner', { community: 1, creator: 1, educator: 1, grinder: 1 }]] },
  { q: 'How much time a week can you give?', a: [['Under 5 hours', { replyguy: 1, farmer: 1, creator: 1 }], ['5 to 15 hours', { grinder: 1, community: 1, creator: 1 }], ['15 to 30 hours', { builder: 1, researcher: 1, bughunter: 1, grinder: 1 }], ['Full time', { builder: 1, founder: 2, bd: 1, community: 1 }]] },
  { q: 'Money: what suits you?', a: [['A steady salary', { community: 2, builder: 1, bd: 1, educator: 1 }], ['Some risk is fine', { creator: 1, researcher: 1, grinder: 1, dao: 1 }], ['High risk, high reward', { founder: 2, trader: 1, bughunter: 1, farmer: 1 }]] },
  { q: 'How do you like to work? Pick all that apply.', multi: true, a: [['Alone, deep focus', { bughunter: 2, researcher: 2, builder: 1 }], ['In a small team', { builder: 1, dao: 1, founder: 1, designer: 1 }], ['In public, with people', { creator: 2, community: 2, educator: 1, shitposter: 1 }]] },
]
const CARRY: Record<string, string> = {
  'Software or IT': 'Coding, debugging and systems thinking transfer directly; learn Solidity or Rust.', 'Design, graphics or art': 'Visual design, UX and branding are in short supply in crypto.',
  'Marketing or social media': 'Growth, campaigns and audience-building are what every project needs.', 'Writing or journalism': 'Clear writing is rare in crypto: threads, docs and research pay.',
  'Sales or partnerships': 'Relationship-building and closing deals become BD.', 'Finance, banking or accounting': 'Valuation, risk and accounting read straight into DeFi and research.',
  'Data or analytics': 'SQL and dashboards become on-chain analytics.', 'Teaching or training': 'Explaining hard things simply is the core of crypto education.',
  'Customer support': 'Patience and fast answers are exactly what community roles need.', 'Law or compliance': 'Regulation knowledge is needed as tokenized assets grow.',
  'Video or content creator': 'Video and audience skills move straight to crypto media.', 'Student, or no job yet': 'Time and curiosity: the cheapest way in is to learn and help in public.',
}
const KEY = 'gd.w3match'
const KEY2 = 'gd.w3match.v2'

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, text = '', cls = ''): HTMLElementTagNameMap[K] => { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n }

export function matchRoles(answers: Array<Ans | string>): Array<{ role: Role; pct: number }> {
  const score: Record<string, number> = {}
  // Several picks on one question share its weight, so ticking everything does not drown the other answers.
  QUIZ.forEach((q, i) => {
    const picked = ([] as string[]).concat(answers[i] ?? [])
    const share = picked.length > 1 ? 1 / Math.sqrt(picked.length) : 1
    for (const p of picked) { const a = q.a.find(([label]) => label === p); if (a) for (const [k, v] of Object.entries(a[1])) score[k] = (score[k] ?? 0) + v * share }
  })
  const max = Math.max(1, ...Object.values(score))
  return ROLES.filter((r) => score[r.id]).map((r) => ({ role: r, pct: Math.round(55 + 45 * (score[r.id]! / max)) })).sort((a, b) => b.pct - a.pct).slice(0, 3)
}

function shell(title: string, kick: string): { body: HTMLElement } {
  const opener = document.activeElement
  document.getElementById('gd-modal')?.remove()
  const shade = el('div', '', 'gm-shade'); shade.id = 'gd-modal'
  shade.setAttribute('role', 'dialog'); shade.setAttribute('aria-modal', 'true'); shade.setAttribute('aria-label', title)
  const card = el('div', '', 'gm-card an-card bh-card')
  const close = () => {
    shade.remove()
    if (opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true })
  }
  shade.onclick = (e) => { if (e.target === shade) close() }
  const head = el('div', '', 'gm-head'), words = el('div'); words.append(el('p', kick, 'gm-kick'), el('h3', title, 'gm-title'))
  const x = el('button', 'Close', 'gm-key gm-ghost'); x.type = 'button'; x.onclick = close
  shade.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || event.defaultPrevented) return
    event.preventDefault(); event.stopPropagation(); close()
  })
  head.append(words, x)
  const body = el('div', '', 'an-body')
  card.append(head, createZahraGuide('builders', body).el, body); shade.append(card); document.body.append(shade)
  x.focus({ preventScroll: true })
  return { body }
}

const openRoleLesson = (id: SkillId) => {
  document.getElementById('gd-modal')?.remove()
  window.dispatchEvent(new CustomEvent('gd:course', { detail: id }))
}

/** Keep the private scratchpad out of player state and the quiz's save/share paths. */
export async function openCVRoleFinder(trigger?: HTMLElement): Promise<void> {
  const opener = trigger ?? document.activeElement
  const [{ openPrivateRoleFinder }, { SKILL_META }] = await Promise.all([import('./privateRoleFinder.ts'),import('./logic.ts')])
  if (opener instanceof HTMLElement && !opener.isConnected) return
  openPrivateRoleFinder({
    describe: id => {
      const role = ROLES.find(entry => entry.id === id)
      if (!role) return
      const lesson = role.lessons[0]
      return {name:role.name,what:role.what,lesson,lessonLabel:lesson && SKILL_META[lesson]?.title}
    },
    start: openRoleLesson,
    opener: opener instanceof HTMLElement ? opener : undefined,
  })
}
const lessonKey = (id: SkillId, label?: string) => { const b = el('button', label ?? 'Lesson', 'an-learn'); b.type = 'button'; b.onclick = () => openRoleLesson(id); void import('./logic.ts').then((m) => { if (!label) b.textContent = `Lesson: ${m.SKILL_META[id]?.title ?? id}` }); return b }

/** Optional navigation. The choice isn't a player attribute or saved state. */
function learningStart(): HTMLElement {
  const section = el('section', '', 'bh-start')
  section.setAttribute('aria-label','Where to start learning')
  // Choosing a route isn't a practice action for Zahra's desk safety checks.
  section.addEventListener('click', event => event.stopPropagation())
  const choices = el('div','','bh-start-choices')
  choices.setAttribute('role','group')
  choices.setAttribute('aria-label','Choose a starting point')
  const outcome = el('div','','bh-start-route')
  outcome.id = 'bh-start-route'
  outcome.hidden = true
  outcome.setAttribute('role','region')
  outcome.setAttribute('aria-label','Your starting point')
  const caption = el('p','','bh-start-note')
  caption.setAttribute('role','status')
  const actions = el('div','','bh-start-actions')
  outcome.append(caption, actions)
  const key = (name: string, cls = '') => { const b = el('button',name,cls); b.type = 'button'; return b }
  const first = key('New to Web3')
  const familiar = key('Know the basics')
  for (const b of [first,familiar]) {
    b.setAttribute('aria-pressed','false')
    b.setAttribute('aria-controls',outcome.id)
  }
  choices.append(first,familiar)
  first.onclick = event => {
    first.setAttribute('aria-pressed','true')
    familiar.setAttribute('aria-pressed','false')
    outcome.hidden = false
    caption.textContent = 'Start at Campus. See what happens when you open a website. Pass the lesson’s checks to add it to your game CV.'
    const open = key('Start “What the internet is”','bh-start-go')
    open.onclick = () => openRoleLesson('internet')
    actions.replaceChildren(open)
    if (event.detail > 0) outcome.scrollIntoView({block:'nearest'})
  }
  familiar.onclick = event => {
    first.setAttribute('aria-pressed','false')
    familiar.setAttribute('aria-pressed','true')
    outcome.hidden = false
    caption.textContent = 'Plan a portfolio work sample in the Earning Map. It’s rehearsal, so it won’t award a certificate or skip a lesson.'
    const lab = key('Try career practice','bh-start-go')
    lab.setAttribute('aria-haspopup','dialog')
    lab.onclick = async () => {
      if (lab.hasAttribute('aria-busy')) return
      lab.setAttribute('aria-busy','true')
      try {
        const { runLab } = await import('./practiceLab.ts')
        if (lab.isConnected) await runLab('builderPaths', true)
      } catch {
        if (lab.isConnected) caption.textContent = 'Practice didn’t open. Tap to try again.'
      } finally {
        lab.removeAttribute('aria-busy')
        if (lab.isConnected && !document.querySelector('dialog[open]')) lab.focus({preventScroll:true})
      }
    }
    const profile = key('Open Profile')
    profile.onclick = () => {
      document.getElementById('gd-modal')?.remove()
      window.dispatchEvent(new CustomEvent('gd:follow',{detail:'panel:profile'}))
    }
    actions.replaceChildren(lab,profile)
    if (event.detail > 0) outcome.scrollIntoView({block:'nearest'})
  }
  const cvHelp = el('details','','bh-start-cv')
  cvHelp.append(el('summary','Game CV or my existing CV?'),
    el('p','Your game CV builds as you pass Campus lessons and their required checks. Find it in Profile → CV & certificates. Guest records stay on this device. You can save a PDF.'),
    el('p','Already have a CV? Use the private role finder below with a few skill lines, a .txt excerpt, or a PDF with selectable text. The excerpt isn’t saved or uploaded. You can draft a separate private CV note if you choose.'))
  section.append(el('h4','Where do you want to start?'),el('p','Switch anytime. Age group and Playground mode stay the same.','bh-start-note'),
    choices,outcome,cvHelp)
  return section
}

/** The hub: three tabs (find your role, who's who, slang). */
export function openBuildersHub(tab: 'match' | 'roles' | 'slang' = 'match'): void {
  const { body } = shell('Builders Hub', 'Career studio')
  const tabs = el('div', '', 'bh-tabs'), pane = el('div', '', 'bh-pane')
  tabs.setAttribute('role','group')
  tabs.setAttribute('aria-label','Builders Hub sections')
  const show = (t: typeof tab) => {
    for (const b of tabs.children) b.setAttribute('aria-pressed', String((b as HTMLElement).dataset.t === t))
    pane.replaceChildren(t === 'match' ? matchPane() : t === 'roles' ? rolesPane() : slangPane())
  }
  for (const [t, label] of [['match', 'Find a role'], ['roles', 'Role directory'], ['slang', 'Glossary']] as const) { const b = el('button', label, 'bh-tab'); b.type = 'button'; b.dataset.t = t; b.onclick = () => show(t); tabs.append(b) }
  const learn = document.createElement('details')
  learn.className = 'linked-lessons'
  learn.append(el('summary','Explore Campus lessons'))
  learn.ontoggle=()=>{
    if(!learn.open || learn.childElementCount>1)return
    void import('./worlds.ts').then(({WORLDS})=>{
      for(const w of WORLDS){
        const group=document.createElement('details')
        group.append(el('summary',w.title))
        for(const id of [...w.missions,...(w.boss?[w.boss]:[]),...(w.extra?.missions??[])])group.append(lessonKey(id))
        learn.append(group)
      }
      learn.append(lessonKey('marketing'))
      void Promise.all([import('./lifeLessons.ts'),import('./lessonLinks.ts')]).then(([{LIFE},{sideLessonKey}])=>{
        const life=document.createElement('details')
        life.append(el('summary','Life skills'),...LIFE.map(x=>sideLessonKey(x.id,x.title)))
        learn.append(life,sideLessonKey('challenge','Campus Challenge'))
      })
    })
  }
  body.append(tabs, pane, learn)
  show(tab)
}

function matchPane(): HTMLElement {
  const box = el('div', '', 'bh-match')
  const start = learningStart()
  let answers: Ans[] = []
  try {
    const v2 = JSON.parse(localStorage.getItem(KEY2) ?? 'null') as unknown
    const v1 = JSON.parse(localStorage.getItem(KEY) ?? '[]') as unknown
    if (Array.isArray(v2) && v2.length === QUIZ.length) answers = v2.map((x) => ([] as unknown[]).concat(x).map(String))
    else if (Array.isArray(v1) && v1.length === QUIZ.length) answers = v1.map((x) => [String(x)])
  } catch { /* fresh */ }
  const next = (i: number) => { if (i + 1 < QUIZ.length) paintQ(i + 1); else { try { localStorage.setItem(KEY2, JSON.stringify(answers)) } catch { /* */ } paintResult() } }
  const paintQ = (i: number) => {
    const q = QUIZ[i]!
    const bar = el('div', '', 'od-steps'); QUIZ.forEach((_, k) => bar.append(el('i', '', k < i ? 'done' : k === i ? 'on' : '')))
    const picks = el('div', '', 'od-picks bh-picks')
    const chosen = new Set(answers[i] ?? [])
    const go = el('button', 'Next ›', 'gm-key gm-go'); go.type = 'button'
    const sync = () => { go.disabled = !chosen.size; go.textContent = chosen.size > 1 ? `Next · ${chosen.size} picked ›` : 'Next ›' }
    for (const [label] of q.a) {
      const b = el('button', label, 'od-pick'); b.type = 'button'
      if (q.multi) b.setAttribute('aria-pressed', String(chosen.has(label)))
      b.onclick = () => {
        if (!q.multi) { answers[i] = [label]; next(i); return }
        if (chosen.has(label)) chosen.delete(label); else chosen.add(label)
        b.setAttribute('aria-pressed', String(chosen.has(label)))
        answers[i] = [...chosen]; sync()
      }
      picks.append(b)
    }
    go.onclick = () => { if (chosen.size) next(i) }
    sync()
    const back = el('button', '‹ Back', 'gm-key gm-ghost'); back.type = 'button'; back.onclick = () => (i > 0 ? paintQ(i - 1) : paintIntro())
    const heading = el('h4', q.q, 'od-title')
    heading.tabIndex = -1
    box.replaceChildren(el('p', `Question ${i + 1} of ${QUIZ.length}`, 'gm-kick'), bar, heading, picks, ...(q.multi ? [go] : []), back)
    heading.focus({preventScroll:true})
  }
  const paintIntro = () => {
    const intro = el('div','','bh-intro')
    intro.append(el('h4','Find a Web3 role','od-title'),
      el('p','Take the quiz for suggestions, or compare roles in the directory. Coding is optional.','an-says'))
    const choices = el('div','','bh-pathways')
    const tile = (tag:string,title:string,sub:string) => {
      const card = el('button','','bh-pathway')
      card.type = 'button'
      card.append(el('small',tag),el('strong',title),el('span',sub))
      choices.append(card)
      return card
    }
    const go = tile('Start here · 6 questions','Take the role quiz','Get suggestions based on what you enjoy and already do.')
    go.onclick = () => { answers = []; paintQ(0) }
    const privateKey = tile('Optional · Device only','Compare your skills','Check a few skills or paste a short excerpt from your CV.')
    privateKey.onclick = () => {
      if (privateKey.getAttribute('aria-busy') === 'true') return
      privateKey.setAttribute('aria-busy','true')
      void openCVRoleFinder(privateKey).catch(() => { privateKey.querySelector('span')!.textContent = 'Couldn’t open the finder just now. Tap to retry.' })
        .finally(() => privateKey.removeAttribute('aria-busy'))
    }
    const notes = el('p','The role quiz saves its last answers on this device. The private finder never adds anything to your profile or CV.','an-says bh-fine')
    const learning = el('details', '', 'bh-learning-path')
    learning.append(el('summary','Need a lesson first?'), start)
    const nodes: HTMLElement[] = [intro,choices,learning,notes]
    if (answers.length === QUIZ.length) {
      const again = el('button', 'See my last quiz result', 'gm-key gm-ghost'); again.type = 'button'; again.onclick = paintResult; nodes.push(again)
    }
    box.replaceChildren(...nodes)
  }
  const paintResult = () => {
    const top = matchRoles(answers)
    const nodes: HTMLElement[] = [el('h4', 'Web3 roles to explore', 'od-title'),el('p','Based on your quiz choices. These are learning suggestions, not proof of skill or hiring recommendations.','an-says')]
    for (const [k, m] of top.entries()) {
      const c = el('div', '', `bh-fit${k === 0 ? ' best' : ''}`)
      const h = el('div', '', 'bh-fit-h'); h.append(el('span', m.role.emoji, 'bh-emoji'), el('b', m.role.name), el('em', k === 0 ? 'Explore first' : 'Another route', 'an-chip up'))
      c.append(h, el('p', m.role.what, 'an-says'), el('p', `How it pays: ${m.role.earn}`, 'an-says'), el('p', `First step: ${m.role.start}`, 'an-says'), el('p', `Watch out: ${m.role.watch}`, 'an-says bh-watch'))
      const keys = el('div', '', 'ch-keys'); for (const l of m.role.lessons.slice(0, 2)) keys.append(lessonKey(l)); c.append(keys)
      nodes.push(c)
    }
    const carry = (answers[0] ?? []).map((a) => CARRY[a]).filter(Boolean) as string[]
    nodes.push(el('h4', 'What carries over from your Web2 life', 'od-title bh-sub'))
    if (carry.length) for (const c of carry) nodes.push(el('p', c, 'an-says')); else nodes.push(el('p', 'Your curiosity and time.', 'an-says'))
    const path = el('ol', '', 'bh-path')
    const best = top[0]?.role
    for (const step of [
      'Pass How the internet and money work and Scams on Campus: how the internet and money work, and how not to get scammed.',
      best ? `Take the lessons above for ${best.name}, and open the career track in Learn.` : 'Open Learn and pick a track.',
      'Pick one ecosystem in the Chain Atlas and spend three months there: use it, help in its community, write about it.',
      best ? `Do the first step for ${best.name} in public, every week, and keep a log.` : 'Ship something small in public every week.',
      'Your Grind District CV records Campus completions. Keep your outside projects in your own portfolio.',
    ]) path.append(el('li', step))
    nodes.push(el('h4', 'Your path', 'od-title bh-sub'), path)
    const career = el('button', 'Open Learn', 'gm-key gm-go'); career.type = 'button'; career.onclick = () => { document.getElementById('gd-modal')?.remove(); window.dispatchEvent(new CustomEvent('gd:follow', { detail: 'career' })) }
    const atlas = el('button', 'Open the Chain Atlas', 'gm-key gm-ghost'); atlas.type = 'button'; atlas.onclick = () => void import('./chains.ts').then((m) => m.openChainAtlas())
    const again = el('button', 'Take the quiz again', 'gm-key gm-ghost'); again.type = 'button'; again.onclick = () => { answers = []; paintQ(0) }
    const share = el('button', 'Share my result', 'gm-key gm-go'); share.type = 'button'
    share.onclick = () => void shareResult(top.map((t) => ({ name: t.role.name, emoji: t.role.emoji })), (m) => { share.textContent = m })
    nodes.splice(1, 0, share)
    nodes.push(career, atlas, again)
    box.replaceChildren(...nodes)
    nodes[0]!.tabIndex = -1
    nodes[0]!.focus({preventScroll:true})
  }
  paintIntro()
  return box
}

function rolesPane(): HTMLElement {
  const box = el('div', '', 'bh-roles')
  box.append(el('p', 'Who you meet in Web3, what they actually do, and how each one earns. Tap a role.', 'an-says'))
  for (const r of ROLES) {
    const d = el('details', '', 'an-sec'), s = el('summary'); s.append(el('b', `${r.emoji}  ${r.name}`)); d.append(s)
    d.append(el('p', r.what, 'an-says'), el('p', `How it pays: ${r.earn}`, 'an-says'), el('p', `Start: ${r.start}`, 'an-says'), el('p', `Watch out: ${r.watch}`, 'an-says bh-watch'))
    const keys = el('div', '', 'ch-keys'); for (const l of r.lessons.slice(0, 2)) keys.append(lessonKey(l)); d.append(keys)
    box.append(d)
  }
  return box
}

function slangPane(): HTMLElement {
  const box = el('div', '', 'bh-slang')
  const find = el('input', '', 'ac-input od-input') as HTMLInputElement; find.type = 'search'; find.placeholder = 'Search a word: WAGMI, rug, floor, TVL…'
  const chips = el('div', '', 'bh-chips'), list = el('div', '', 'bh-words')
  let group: Word['group'] | 'All' = 'All'
  const paint = () => {
    const q = find.value.trim().toLowerCase()
    for (const c of chips.children) c.setAttribute('aria-selected', String((c as HTMLElement).dataset.g === group))
    list.replaceChildren(...SLANG.filter((w) => (group === 'All' || w.group === group) && (!q || w.w.toLowerCase().includes(q) || w.mean.toLowerCase().includes(q))).map((w) => { const r = el('div', '', 'bh-word'); r.append(el('b', w.w), el('p', w.mean)); return r }))
  }
  for (const g of ['All', 'Everyday', 'Trading', 'NFTs', 'DeFi & tech'] as const) { const b = el('button', g, 'bh-chip'); b.type = 'button'; b.dataset.g = g; b.onclick = () => { group = g; paint() }; chips.append(b) }
  find.oninput = paint
  const quiz = el('button', 'Quiz me · 5 words', 'gm-key gm-go'); quiz.type = 'button'; quiz.onclick = () => slangQuiz(box, () => { box.replaceChildren(slangPane()) })
  box.append(quiz, find, chips, list)
  paint()
  return box
}

function slangQuiz(box: HTMLElement, done: () => void): void {
  const pool = [...SLANG].sort(() => Math.random() - 0.5).slice(0, 5)
  let i = 0, right = 0
  const ask = () => {
    if (i >= pool.length) {
      const again = el('button', 'Back to the words', 'gm-key gm-go'); again.type = 'button'; again.onclick = done
      box.replaceChildren(el('h4', `${right} of ${pool.length} right`, 'od-title'), el('p', right >= 4 ? 'You speak fluent CT, ser.' : right >= 2 ? 'Getting there. A few more rounds and you\'re fluent.' : 'NGMI? No: WAGMI. Read the words and try again.', 'an-says'), again)
      return
    }
    const w = pool[i]!
    const wrong = SLANG.filter((x) => x !== w).sort(() => Math.random() - 0.5).slice(0, 3)
    const opts = [w, ...wrong].sort(() => Math.random() - 0.5)
    const picks = el('div', '', 'od-picks')
    for (const o of opts) {
      const b = el('button', o.mean, 'od-pick bh-qpick'); b.type = 'button'
      b.onclick = () => { const ok = o === w; if (ok) right++; b.classList.add(ok ? 'good' : 'bad'); for (const x of picks.children) (x as HTMLButtonElement).disabled = true; window.setTimeout(() => { i++; ask() }, ok ? 600 : 1300) }
      picks.append(b)
    }
    box.replaceChildren(el('p', `Word ${i + 1} of ${pool.length}`, 'gm-kick'), el('h4', `What does "${w.w}" mean?`, 'od-title'), picks)
  }
  ask()
}

/** Share only explicitly chosen quiz ideas, never private CV text or fit scores.
 *  Phones that can share files attach the picture; elsewhere it downloads and the post text opens on X. */
async function shareResult(top: Array<{ name: string; emoji: string }>, say: (m: string) => void): Promise<void> {
  const W = 1080, H = 1350
  const c = document.createElement('canvas'); c.width = W; c.height = H
  const g = c.getContext('2d')!
  const SANS = 'Outfit, system-ui, -apple-system, Segoe UI, sans-serif'
  const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#fbf7ee'); bg.addColorStop(1, '#eef6ef')
  g.fillStyle = bg; g.fillRect(0, 0, W, H)
  g.fillStyle = '#1f8f4e'; g.fillRect(0, 0, W, 14)
  g.fillStyle = '#1f8f4e'; g.font = `700 34px ${SANS}`; g.fillText('GRIND DISTRICT · BUILDERS HUB', 80, 120)
  g.fillStyle = '#14201a'; g.font = `800 76px ${SANS}`; g.fillText('Roles I’m exploring', 80, 220)
  g.fillStyle = '#4a5a50'; g.font = `500 34px ${SANS}`; g.fillText('Learning ideas from the Builders Hub quiz', 80, 276)
  const rr = (x: number, y: number, w: number, h: number, r: number) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath() }
  top.slice(0, 3).forEach((t, i) => {
    const y = 340 + i * 250
    rr(80, y, W - 160, 210, 34); g.fillStyle = i === 0 ? '#ffffff' : 'rgba(255,255,255,0.75)'; g.fill()
    g.lineWidth = i === 0 ? 5 : 2; g.strokeStyle = i === 0 ? '#1f8f4e' : 'rgba(31,143,78,0.35)'; g.stroke()
    g.font = `120px ${SANS}`; g.fillText(t.emoji, 120, y + 150)
    g.fillStyle = '#14201a'; g.font = `800 58px ${SANS}`; g.fillText(t.name, 290, y + 105, W - 420)
    g.fillStyle = '#4a5a50'; g.font = `600 36px ${SANS}`; g.fillText(i === 0 ? 'Explore first' : 'Another learning route', 290, y + 160)
    rr(290, y + 178, W - 450, 12, 6); g.fillStyle = 'rgba(31,143,78,0.15)'; g.fill()
  })
  g.fillStyle = '#14201a'; g.font = `700 40px ${SANS}`; g.fillText('Find yours free in a 3D city:', 80, 1180)
  g.fillStyle = '#1f8f4e'; g.font = `800 48px ${SANS}`; g.fillText('grinddistrict.app', 80, 1244)
  const best = top[0]
  const text = best ? 'Web3 roles I’m exploring: ' + top.map(t => t.name).join(', ') + '. Try the learning quiz in Grind District’s Builders Hub:' : 'Explore Web3 roles in Grind District:'
  const link = 'https://www.grinddistrict.app/?src=roles'
  const blob = await new Promise<Blob | null>((res) => c.toBlob(res, 'image/png'))
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean }
  if (blob) {
    const file = new File([blob], 'my-web3-roles.png', { type: 'image/png' })
    if (nav.canShare?.({ files: [file] })) {
      try { await nav.share({ files: [file], text: `${text} ${link}` }); say('Shared'); return } catch { /* cancelled: fall through */ }
    }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'my-web3-roles.png'; a.click()
    window.setTimeout(() => URL.revokeObjectURL(a.href), 4000)
  }
  window.open(`https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(link)}`, '_blank', 'noopener')
  say('Picture saved · post opened')
}
