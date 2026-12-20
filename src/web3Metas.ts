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
    title: 'The bear-market reset', era: '2022–2023 · Trust and work',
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
    title: 'Attention rewards and patronage', era: 'Late 2024 onward · Social',
    happened: 'From late 2024, InfoFi campaigns brought the idea of rewarding attention and contributions into the spotlight. Kaito documented a leaderboard nomination process. Separately, communities on X sometimes use the nickname “BEG3FI” for people hoping a public tip or gesture to a prominent account will be reciprocated. That label is commentary, not a measured market.',
    next: 'A creator can move from chasing visibility to building something useful or taking paid work. Social reach measures visibility, not entitlement to rewards.',
    signal: 'Read scoring and payout rules. Ask who funds the rewards, whether activity survives the incentive and whether results can be verified. Do not send someone money expecting a return.',
    sources: [['Kaito · Yapper Launchpad explained', 'https://faq.launchpad.kaito.ai/']],
  },
  {
    title: 'On-chain agents and paid tools', era: '2025 onward · Paid services',
    happened: 'Projects had already experimented with agent tokens and wallets. In 2025 the focus widened to paid services for people and other agents. Coinbase announced x402 in May 2025 for payment requests over HTTP. A token, wallet address or busy social account by itself does not establish reliable services or revenues.',
    next: 'A practical question became whether agents could deliver useful work repeatedly: paying for a tool, delivering a service and covering the cost. That is distinct from trading the associated token.',
    signal: 'Look for completed jobs, repeat independent customers and verifiable payment records. Check whether reported costs and revenue have the same time period.',
    sources: [['Coinbase · Introducing x402', 'https://www.coinbase.com/developer-platform/discover/launches/x402'], ['Virtuals Protocol · Agent services', 'https://whitepaper.virtuals.io/']],
  },
  {
    title: 'AI-assisted building and hackathons', era: '2026 · AI-assisted hackathons',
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
  root.append(el('p', 'Grind District · Web3 history', 'meta-kicker'), head,
    el('p', 'A Web3 meta is a trend people rally around for a while. See what drove each one, what outlasted the hype, and which clues are worth checking next time.'))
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
  const answer = el('div', 'Choose two clues, then check your answer.', 'meta-feedback')
  answer.setAttribute('role', 'status')
  const choices = el('div', '', 'meta-choices')
  const selected = new Set<number>()
  const check = el('button', 'Check my clues', 'meta-check')
  check.type = 'button'
  check.disabled = true
  const options = signals.map((x, index) => {
    const choice = el('button', x.label)
    choice.type = 'button'
    choice.setAttribute('aria-pressed', 'false')
    choice.onclick = () => {
      if (selected.has(index)) selected.delete(index)
      else if (selected.size < 2) selected.add(index)
      check.disabled = selected.size !== 2
      options.forEach((button, i) => {
        button.setAttribute('aria-pressed', String(selected.has(i)))
        button.disabled = selected.size === 2 && !selected.has(i)
      })
      answer.textContent = selected.size === 2 ? 'Two clues selected. Ready to check.' : selected.size + ' of 2 clues selected.'
    }
    choices.append(choice)
    return choice
  })
  check.onclick = () => {
    if (selected.size !== 2) return
    const picked = [...selected].map(i => signals[i]!)
    answer.replaceChildren(el('strong', picked.every(x => x.useful) ? 'Two useful clues' : 'Take another look'))
    for (const x of picked) answer.append(el('span', (x.useful ? 'Useful: ' : 'Weak on its own: ') + x.why))
  }
  exercise.append(el('h4', 'Spot a trend that could last'), el('p', 'A new trend takes off. Which two clues suggest it could outlast the hype?'),
    choices, check, answer, el('p', 'Try it with two real examples: one from a rising market and one from a falling market. A pattern gives you something to check, not a forecast.', 'meta-takeaway'))
  root.append(basis, timeline, exercise)
  return { root, heading: head }
}

export function openWeb3Metas(previous = document.activeElement) {
  if (document.querySelector('.meta-exhibit[open]')) return
  const dialog = el('dialog', '', 'meta-exhibit')
  dialog.setAttribute('aria-label', 'Web3 Metas')
  const close = el('button', 'Close', 'meta-close')
  close.type = 'button'
  close.onclick = () => dialog.close()
  dialog.addEventListener('keydown', event => event.stopPropagation())
  dialog.onclose = () => {
    dialog.remove()
    requestAnimationFrame(() => {
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus({preventScroll:true})
    })
  }
  const {root, heading} = web3MetasPanel()
  const bar = el('header', '', 'meta-topbar')
  bar.append(el('strong', 'Web3 Metas'), close)
  dialog.append(bar, root)
  document.body.append(dialog)
  dialog.showModal()
  heading.focus({preventScroll:true})
}
