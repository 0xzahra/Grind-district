import './web3Metas.css'

type Era = { title: string; era: string; happened: string; next: string; signal: string; sources: readonly (readonly [string, string])[] }
export const web3Metas: readonly Era[] = [
  {
    title: 'ICO fundraising', era: '2016–2018 · Funding',
    happened: 'Project teams sold tokens to fund ideas before a product was ready. In July 2017 the U.S. SEC published its report on The DAO. It was one documented warning that calling an offer a token sale did not settle its legal status.',
    next: 'New standards made tokens useful for more than funding. NFTs let projects distinguish one item from another, while on-chain exchanges made it possible to trade without opening a conventional exchange account.',
    signal: 'Check working software, custody and published terms. A large fundraise measures capital collected, not a working product.',
    sources: [['SEC · The DAO investigation', 'https://www.sec.gov/newsroom/speeches-statements/corpfin-enforcement-statement-report-investigation-dao'], ['Ethereum · ERC-721 standard', 'https://eips.ethereum.org/EIPS/eip-721']],
  },
  {
    title: 'DeFi summer and liquidity rewards', era: '2020 · Incentives',
    happened: 'Protocols rewarded users for bringing liquidity. In September 2020 Uniswap announced UNI for past users and a separate liquidity mining program. The two rewards illustrate the difference between an airdrop for prior activity and an ongoing incentive.',
    next: 'Some products kept processing swaps after rewards changed. Others depended heavily on incentives. NFT communities grew alongside DeFi rather than replacing it.',
    signal: 'Compare fees paid by real users and liquidity after rewards end. Total deposits alone can be temporary.',
    sources: [['Uniswap · Introducing UNI', 'https://blog.uniswap.org/uni']],
  },
  {
    title: 'NFT mints, collectibles and identity', era: '2018 onward · Ownership',
    happened: 'ERC-721 gave Ethereum apps a common way to handle unique tokens. Artists and communities used NFT mints for collectibles and access. Domain projects used names as identities rather than pictures. A token does not automatically transfer copyright.',
    next: 'Mint waves returned in different forms, including collections with a low or zero mint price. That is not the same as a free trade: network fees, other costs and thin resale markets can matter.',
    signal: 'Check repeat collectors, actual sales and what the token grants. Quoted prices and rare standout resales do not tell you the typical result.',
    sources: [['Ethereum · ERC-721 standard', 'https://eips.ethereum.org/EIPS/eip-721'], ['ENS · Introduction', 'https://docs.ens.domains/learn/protocol/']],
  },
  {
    title: 'The bear-market reset', era: '2022 onward · Trust and work',
    happened: 'The FTX collapse made custody and transparency visible questions during the 2022 downturn. Grants, bounties and jobs offered a different route from speculating, but none of them guaranteed income or access.',
    next: 'There was no single replacement for the market that had just fallen. Communities continued building tools while some newcomers pursued lower-effort campaigns and rewards.',
    signal: 'Compare completed work, independently verifiable records and funding terms. Falling prices alone do not prove builders left.',
    sources: [['U.S. Department of Justice · FTX case', 'https://www.justice.gov/usao-sdny/pr/samuel-bankman-fried-sentenced-25-years-prison']],
  },
  {
    title: 'Ordinals, Runes and meme trading', era: '2023–2024 · New markets',
    happened: 'Ordinals inscriptions let people attach content to individual satoshis; Runes introduced fungible units on Bitcoin. Separately, Solana token-launch tools lowered the barrier to starting a memecoin. These are different mechanisms that drew attention to creating and trading assets.',
    next: 'Some communities persisted while launches multiplied and competed for the same attention. New listings are not the same as sustained demand or usable liquidity.',
    signal: 'Separate launch counts, returning participants and actual liquidity. Look for independently verifiable activity rather than a trending ticker.',
    sources: [['Ordinal Theory Handbook · Inscriptions', 'https://docs.ordinals.com/inscriptions.html'], ['Ordinal Theory Handbook · Runes', 'https://docs.ordinals.com/runes.html'], ['Pump · Bonding curve explained', 'https://solana.pump.fun/docs/bonding-curve']],
  },
  {
    title: 'Tap-to-earn', era: '2023–2024 · Distribution',
    happened: 'Telegram games such as Notcoin made participation as simple as opening a mini app and tapping. Points, when offered, were not automatically cash and rules could differ by campaign.',
    next: 'Mini apps gave builders a way to reach people quickly. Low-effort rewards also raised the harder question of whether people returned after a campaign finished.',
    signal: 'Check how many users return voluntarily, not just total sign-ups. Rules and eligibility matter more than screenshots of points.',
    sources: [['Notcoin · Project site and campaign timeline', 'https://notco.in/']],
  },
  {
    title: 'Attention rewards and patronage', era: 'Mid-2020s · Social',
    happened: 'InfoFi campaigns used things like leaderboards to reward attention and contributions. Kaito documented a leaderboard nomination process. Separately, communities on X sometimes use the nickname “BEG3FI” for people hoping a public tip or gesture to a prominent account will be reciprocated. That label is commentary, not a measured market.',
    next: 'A creator can move from chasing visibility to building something useful or taking paid work. Social reach measures visibility, not entitlement to rewards.',
    signal: 'Read scoring and payout rules. Ask who funds the rewards, whether activity survives the incentive and whether results can be verified. Do not send someone money expecting a return.',
    sources: [['Kaito · Yapper Launchpad explained', 'https://faq.launchpad.kaito.ai/']],
  },
  {
    title: 'On-chain agents and paid tools', era: '2024 onward · Automation',
    happened: 'AI agent projects explored wallets, tokens, and services for people or other agents. Coinbase announced x402 in May 2025 for payment requests over HTTP. A token, wallet address or busy social account by itself does not establish reliable services or revenues.',
    next: 'A practical question became whether agents could deliver useful work repeatedly: paying for a tool, delivering a service and covering the cost. That is distinct from trading the associated token.',
    signal: 'Look for completed jobs, repeat independent customers and verifiable payment records. Check whether reported costs and revenue have the same time period.',
    sources: [['Coinbase · Introducing x402', 'https://www.coinbase.com/developer-platform/discover/launches/x402'], ['Virtuals Protocol · Agent services', 'https://whitepaper.virtuals.io/']],
  },
  {
    title: 'AI-assisted building and hackathons', era: '2025 onward · Building',
    happened: 'Coding tools lowered some barriers to prototyping. In 2026 Colosseum announced an agent hackathon on Solana and later published results for a competition open across ecosystems. Hackathons existed before coding agents; the newer story is who can build and how they work.',
    next: 'A useful next question is what happens after demo day. Working links, maintained projects and people returning to use them matter more than submission volume alone.',
    signal: 'Track whether entries are testable and still maintained a month later. Faster building and a prize pool do not guarantee good products or paid work.',
    sources: [['Colosseum · Agent Hackathon', 'https://blog.colosseum.com/announcing-colosseums-agent-hackathon/'], ['Colosseum · Cross-chain World’s Fair results', 'https://blog.colosseum.com/announcing-the-winners-of-crypto-worlds-fair/']],
  },
]

type Step = { label: string; useful: boolean; why: string }
const signals: readonly Step[] = [
  { label: 'People return after the rewards end.', useful: true, why: 'Repeat use is stronger evidence than rewards-driven sign-ups. Compare against a similar project.' },
  { label: 'Several accounts repeat the same forecast.', useful: false, why: 'Repeated posts may all come from one source. Check original data and independent observers.' },
  { label: 'Independent users can try several working tools.', useful: true, why: 'Usable tools show that access is changing. Check that people still use them in different market conditions.' },
  { label: 'One winner says everyone can make the same return.', useful: false, why: 'You are hearing from a survivor. Look for the base rate: all participants, costs and failures.' },
]

function el<K extends keyof HTMLElementTagNameMap>(tag: K, text = '', cls = '') {
  const n = document.createElement(tag)
  n.textContent = text
  if (cls) n.className = cls
  return n
}

export function web3MetasPanel() {
  const root = el('section', '', 'meta-desk')
  root.setAttribute('aria-label', 'Web3 meta timeline')
  const head = el('h3', 'How Web3 trends evolve')
  head.tabIndex = -1
  root.append(head, el('p', 'Web1, Web2 and Web3 describe broad changes in how people use the web. Blockchains also change as their tools and uses change. A meta is shorter: a story or activity that attracts attention for a while. These examples overlapped. A resemblance is a clue, not a forecast.'))
  const basis = el('a', 'Read: how the web evolved')
  basis.href = 'https://ethereum.org/web3/'; basis.target = '_blank'; basis.rel = 'noopener noreferrer'
  const timeline = el('div', '', 'meta-timeline')
  for (const meta of web3Metas) {
    const card = el('details')
    const title = el('summary')
    title.append(el('small', meta.era), el('strong', meta.title))
    const item = el('dl')
    for (const [label, text] of [['What happened', meta.happened], ['What followed or overlapped', meta.next], ['What to check next time', meta.signal]]) {
      item.append(el('dt', label), el('dd', text))
    }
    const reads = el('ul', '', 'meta-reads')
    for (const [name, url] of meta.sources) {
      const read = el('a', name); read.href = url; read.target = '_blank'; read.rel = 'noopener noreferrer'
      const line = el('li'); line.append(read); reads.append(line)
    }
    card.append(title, item, reads); timeline.append(card)
  }
  const exercise = el('section', '', 'meta-exercise')
  const answer = el('p', 'Pick a clue to compare it with the others.')
  answer.setAttribute('role', 'status')
  const choices = el('div', '', 'meta-choices')
  for (const x of signals) {
    const choice = el('button', x.label); choice.type = 'button'
    choice.onclick = () => { answer.textContent = (x.useful ? 'Useful clue. ' : 'Weak on its own. ') + x.why }
    choices.append(choice)
  }
  exercise.append(el('h4', 'Test your pattern recognition'), el('p', 'If a new trend appears in a bull or bear market, which clues would you check before deciding it could last?'), choices, answer, el('p', 'Make two explanations for the same evidence, write what would change your mind, and compare one bull period with one bear period. No single calendar tells you what comes next.'))
  root.append(basis, timeline, exercise)
  return { root, heading: head }
}
