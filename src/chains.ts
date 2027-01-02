import {marketCredit} from './marketProviderUI.ts'
// The Chain Atlas: the big blockchains in one place, in plain words. For each: what it is, how it works (consensus,
// speed, fees), what people build and do there, how people earn there, the risks, and a live demo: its newest block
// number ticking up as blocks arrive (api/_chains.ts), so a player sees ten-minute Bitcoin blocks next to a fast chain's
// sub-second slots. Prices from CoinGecko, value locked from DefiLlama. Education, not advice.
import { attendChurch } from './state.ts'
import { createZahraGuide } from './zahraGuide.ts'
import type { SkillId } from './logic.ts'
import './chainAtlasDesktop.css'
import { galleryDirectory } from './galleryDirectory.ts'

type Chain = {
  id: string; name: string; kind: string; born: string; coin: string; cg: string; logo: string; llama: string
  one: string; works: string[]; speed: string; secs: number; fees: string; does: string[]; earn: string[]; risks: string[]
  site: string; lessons: SkillId[]; desk?: 'sol' | 'base'; unit?: string
}

export const CHAINS: Chain[] = [
  { id: 'bitcoin', name: 'Bitcoin', kind: 'Layer 1', born: '2009', coin: 'BTC', cg: 'bitcoin', logo: '/coins/btc.png', llama: 'bitcoin', secs: 600,
    one: 'The first blockchain: digital money with a fixed supply of 21 million coins.',
    works: ['Proof of work: miners race to solve a puzzle with electricity and special machines; the winner adds the next block and earns new bitcoin plus fees.', 'Every 210,000 blocks (about four years) the new-coin reward halves: "the halving".'],
    speed: 'A new block about every 10 minutes', fees: 'From cents to several dollars, depending on how busy it is',
    does: ['Saving and sending value without a bank', 'Fast small payments on the Lightning Network', 'Spot Bitcoin ETFs, so funds and pensions can hold it', 'Inscriptions and runes: tokens and art written onto Bitcoin'],
    earn: ['Building wallets and Lightning apps', 'Content and education', 'Running a node (for the network, not for profit)', 'Mining is industrial now: big machines, cheap power'],
    risks: ['Big price swings', 'Lose your keys and the coins are gone', 'Scams that promise to "double your bitcoin"'], site: 'https://bitcoin.org', lessons: ['money', 'chainBlocks', 'custody'] },
  { id: 'ethereum', name: 'Ethereum', kind: 'Layer 1', born: '2015', coin: 'ETH', cg: 'ethereum', logo: '/coins/eth.png', llama: 'ethereum', secs: 12,
    one: 'The programmable blockchain: smart contracts run apps that nobody can switch off.',
    works: ['Proof of stake since 2022 ("the Merge"): validators lock up 32 ETH and take turns proposing blocks; cheaters lose part of their stake.', 'Layer 2 networks (Base, Arbitrum, OP Mainnet) batch many transactions and settle them on Ethereum to make them cheaper.'],
    speed: 'A new block every 12 seconds', fees: 'Usually under a dollar now; more when it is very busy',
    does: ['DeFi: lending, swapping and earning without a bank', 'Stablecoins such as USDC and USDT', 'NFTs, DAOs and on-chain identity (ENS names like alice.eth)'],
    earn: ['Smart-contract development (Solidity)', 'Security: audits and bug bounties', 'Staking ETH (alone with 32 ETH, or through liquid staking)', 'DAO work, grants and hackathons'],
    risks: ['Smart-contract bugs and hacks', 'Phishing approvals that drain wallets', 'Fees can jump at busy times'], site: 'https://ethereum.org', lessons: ['chainTraits', 'defi', 'layers'] },
  { id: 'solana', name: 'Solana', kind: 'Layer 1', born: '2020', coin: 'SOL', cg: 'solana', logo: '/coins/sol.png', llama: 'solana', secs: 0.4, unit: 'slot', desk: 'sol',
    one: 'A very fast, very cheap blockchain where trading, payments and memecoins live.',
    works: ['Proof of stake, with a built-in clock (Proof of History) so validators agree on the order of events quickly.', 'Programs are written in Rust; transactions run in parallel.'],
    speed: 'A new slot about every 0.4 seconds', fees: 'A fraction of a cent',
    does: ['Trading on DEXs and aggregators', 'Memecoins launched in minutes (most fail fast)', 'Payments and stablecoins', 'DePIN: networks of real-world devices'],
    earn: ['Rust development and hackathons', 'Community, content and design roles for projects', 'Reading tokens before others buy them blind (see Trade > Solana)'],
    risks: ['Rug pulls and honeypots among new tokens', 'The network had outages in its early years', 'Hype moves faster than research'], site: 'https://solana.com', lessons: ['solCheck', 'liquidity', 'scams'] },
  { id: 'base', name: 'Base', kind: 'Layer 2 on Ethereum', born: '2023', coin: 'ETH (gas)', cg: 'ethereum', logo: '/coins/base.svg', llama: 'base', secs: 2, desk: 'base',
    one: 'Coinbase\'s Layer 2: cheap, fast Ethereum apps with easy sign-in for millions of Coinbase users.',
    works: ['An optimistic rollup on the OP Stack: it runs transactions cheaply, then posts them to Ethereum for security.', 'Fees are paid in ETH; it has no coin of its own.'],
    speed: 'A new block every 2 seconds', fees: 'Usually under a cent',
    does: ['Onchain social and mini apps', 'Tokenized stocks issued by Coinbase', 'Payments in USDC', 'New tokens and memecoins'],
    earn: ['Building consumer apps and mini apps', 'Builder grants and hackathons', 'Community and content roles'],
    risks: ['One company runs the sequencer that orders transactions', 'Bridges are a common target for hacks', 'Copycat tokens with famous names'], site: 'https://base.org', lessons: ['layers', 'stockTokens', 'swapFees'] },
  { id: 'arbitrum', name: 'Arbitrum', kind: 'Layer 2 on Ethereum', born: '2021', coin: 'ARB', cg: 'arbitrum', logo: '/coins/arb.png', llama: 'arbitrum', secs: 0.25,
    one: 'One of the largest Ethereum Layer 2s, home to a lot of DeFi.',
    works: ['An optimistic rollup: transactions run off Ethereum and are posted back; anyone can challenge a wrong result.', 'ARB is its governance token; gas is paid in ETH. "Orbit" lets others launch their own chains with the same technology.'],
    speed: 'A new block about every quarter second', fees: 'A few cents or less',
    does: ['DeFi: perpetuals, lending and swaps', 'Gaming chains built with its technology', 'Governance through the Arbitrum DAO'],
    earn: ['Solidity development', 'DAO delegate and governance work', 'Grants for builders'], risks: ['A central sequencer', 'Bridge risk', 'Smart-contract risk'], site: 'https://arbitrum.io', lessons: ['layers', 'daos', 'defi'] },
  { id: 'optimism', name: 'OP Mainnet', kind: 'Layer 2 on Ethereum', born: '2021', coin: 'OP', cg: 'optimism', logo: '/coins/op.png', llama: 'op mainnet', secs: 2,
    one: 'Optimism\'s Layer 2, and the OP Stack that powers a family of chains (the Superchain), Base included.',
    works: ['An optimistic rollup on Ethereum; OP is the governance token.', 'It funds public goods by paying builders after their work proved useful ("retro funding").'],
    speed: 'A new block every 2 seconds', fees: 'A few cents or less',
    does: ['DeFi and apps on OP Mainnet', 'A shared standard many chains build on', 'Funding open-source public goods'],
    earn: ['Building public goods that may earn retro funding', 'Governance roles', 'Developer tooling'], risks: ['A central sequencer', 'Bridge risk'], site: 'https://optimism.io', lessons: ['layers', 'daos'] },
  { id: 'bnb', name: 'BNB Chain', kind: 'Layer 1', born: '2020', coin: 'BNB', cg: 'binancecoin', logo: '/coins/bnb.png', llama: 'bsc', secs: 0.75,
    one: 'A fast, low-fee chain from the Binance ecosystem, compatible with Ethereum apps.',
    works: ['A small set of validators who stake BNB take turns making blocks: fast, but less spread out than Ethereum.', 'Runs the same smart contracts as Ethereum (EVM).'],
    speed: 'Blocks in under a second', fees: 'A few cents or less',
    does: ['Trading and memecoins', 'DeFi with low fees', 'Games and apps for exchange users'],
    earn: ['Solidity development', 'Community roles in big Asian and African communities', 'Hackathons'], risks: ['A small validator set', 'Many low-quality and scam tokens'], site: 'https://www.bnbchain.org', lessons: ['scams', 'memes'] },
  { id: 'hyperliquid', name: 'Hyperliquid', kind: 'Layer 1', born: '2023', coin: 'HYPE', cg: 'hyperliquid', logo: '/coins/hype.png', llama: 'hyperliquid l1', secs: 1,
    one: 'A blockchain built for trading: full order books for perpetual futures, on-chain.',
    works: ['Its own proof-of-stake consensus (HyperBFT) runs fast order books (HyperCore), next to an Ethereum-style smart-contract layer (HyperEVM).', 'HYPE was airdropped to early users in 2024 and secures the chain through staking; liquid staking (for example Kinetiq) lets stakers keep a token they can use.'],
    speed: 'About a block a second on HyperEVM', fees: 'Low trading fees; no gas to place an order',
    does: ['Perpetual futures with leverage', 'Spot trading', 'Vaults that copy a trader\'s strategy', 'Apps on HyperEVM'],
    earn: ['Building on HyperEVM', 'Market-making and vault strategies (professional, risky)', 'Analytics and content about its markets'],
    risks: ['Leverage: a small move can liquidate you', 'Thin markets can be pushed around', 'A young validator set'], site: 'https://hyperliquid.xyz', lessons: ['cycleRisk', 'flowRead', 'risk'] },
  { id: 'robinhood', name: 'Robinhood Chain', kind: 'Layer 2 on Ethereum', born: '2025', coin: 'ETH (gas)', cg: '', logo: '/coins/robinhood.svg', llama: '', secs: 0,
    one: 'Robinhood\'s own Layer 2, built with Arbitrum\'s technology, for tokenized stocks and other real-world assets.',
    works: ['Announced by Robinhood in 2025 as an Ethereum Layer 2 on Arbitrum\'s technology.', 'It aims to put assets like stocks on-chain, so they can be held and moved around the clock. Check robinhood.com for what is live today.'],
    speed: 'Layer 2 speed (seconds)', fees: 'Layer 2 fees (cents or less)',
    does: ['Tokenized stocks and funds', 'Self-custody of real-world assets', 'Apps that use those assets in DeFi'],
    earn: ['Building apps for tokenized assets', 'Research and education on real-world assets'], risks: ['Young and still being rolled out', 'Rules for tokenized stocks differ by country'], site: 'https://robinhood.com', lessons: ['stockTokens', 'layers'] },
  { id: 'hedera', name: 'Hedera', kind: 'Public network (hashgraph)', born: '2018', coin: 'HBAR', cg: 'hedera-hashgraph', logo: '/coins/hbar.png', llama: 'hedera', secs: 2, unit: 'record block',
    one: 'A fast, low-fee public network governed by a council of large organisations.',
    works: ['Hashgraph consensus: nodes gossip about gossip, reaching agreement in seconds with final results.', 'Fees are fixed in US dollars and tiny. Services: tokens (HTS), timestamped messages (HCS), and smart contracts.'],
    speed: 'Final in a few seconds', fees: 'Fixed, often a fraction of a cent',
    does: ['Tokenizing real-world assets', 'Audit trails and records for companies', 'AI agents that pay and trade (the Hedera Agent Kit)'],
    earn: ['Building with the Hedera SDKs and agent kit', 'Hackathons with Hedera prizes', 'Enterprise integration work'], risks: ['A council of companies runs the network', 'Fewer everyday apps than the largest chains'], site: 'https://hedera.com', lessons: ['chainTypes', 'agents'] },
  { id: 'midnight', name: 'Midnight', kind: 'Privacy chain', born: '2025', coin: 'NIGHT', cg: 'midnight-3', logo: '/coins/midnight.png', llama: '', secs: 0,
    one: 'A privacy-first blockchain from the team behind Cardano: prove something is true without showing your private data.',
    works: ['Zero-knowledge proofs let an app check, for example, that you are over 18 or allowed to trade, without revealing who you are.', 'NIGHT is its token; it produces DUST, a resource used to pay for transactions. Check midnight.network for its current stage.'],
    speed: 'Seconds', fees: 'Paid with DUST, generated by holding NIGHT',
    does: ['Private payments and identity', 'Apps that must follow data-protection rules', 'Selective disclosure to regulators'],
    earn: ['Building zero-knowledge apps (its Compact language)', 'Research and education on privacy'], risks: ['Young network', 'Privacy tech is complex: more room for mistakes'], site: 'https://midnight.network', lessons: ['chainTypes', 'records'] },
  { id: 'near', name: 'NEAR', kind: 'Layer 1', born: '2020', coin: 'NEAR', cg: 'near', logo: '/coins/near.png', llama: 'near', secs: 1,
    one: 'An easy-to-use blockchain with human-readable names (alice.near) and a focus on AI.',
    works: ['Proof of stake with sharding (Nightshade): the chain is split into parts that run side by side, so it scales.', '"Chain abstraction": one NEAR account can sign for other chains.'],
    speed: 'About a block a second', fees: 'A fraction of a cent',
    does: ['Apps with simple sign-in', 'Private AI (NEAR AI)', 'Cross-chain intents'], earn: ['Rust and JavaScript development', 'AI agent builders', 'Grants and hackathons'],
    risks: ['Stiff competition from bigger chains'], site: 'https://near.org', lessons: ['agents', 'chainTraits'] },
  { id: 'sui', name: 'Sui', kind: 'Layer 1', born: '2023', coin: 'SUI', cg: 'sui', logo: '/coins/sui.png', llama: 'sui', secs: 0.4, unit: 'checkpoint',
    one: 'A fast blockchain where everything is an object you own, built by former Meta engineers (Mysten Labs).',
    works: ['Written in the Move language, designed to make whole classes of bugs impossible.', 'Transactions that touch different objects run in parallel; finality in under a second.'],
    speed: 'Under a second', fees: 'A fraction of a cent', does: ['Games and collectibles', 'DeFi', 'Social and consumer apps'],
    earn: ['Move development', 'Game studios', 'Hackathons'], risks: ['A young ecosystem', 'Token unlocks'], site: 'https://sui.io', lessons: ['chainTraits', 'nfts'] },
  { id: 'ton', name: 'TON', kind: 'Layer 1', born: '2021', coin: 'GRAM (was TON)', cg: 'the-open-network', logo: '/coins/ton.png', llama: 'ton', secs: 5,
    one: 'The Open Network, tied to Telegram: wallets and mini-app games inside a chat app.',
    works: ['Proof of stake with a main chain and many work chains.', 'First designed by Telegram\'s founders, now run by an independent community. On CoinGecko its coin now shows as Gram (formerly Toncoin).'],
    speed: 'A few seconds', fees: 'A fraction of a cent', does: ['Wallets inside Telegram', 'Tap-to-earn and mini-app games', 'Payments between chat users'],
    earn: ['Mini-app development', 'Community roles in Telegram groups'], risks: ['Fake bots and scam mini apps in Telegram', 'Airdrop games that pay little'], site: 'https://ton.org', lessons: ['scams', 'airdrops'] },
  { id: 'avalanche', name: 'Avalanche', kind: 'Layer 1', born: '2020', coin: 'AVAX', cg: 'avalanche-2', logo: '/coins/avax.png', llama: 'avalanche', secs: 1.5,
    one: 'A fast chain where companies and games can launch their own connected blockchains.',
    works: ['Avalanche consensus: validators repeatedly sample each other until they agree, within about a second or two.', 'The C-Chain runs Ethereum apps; "Avalanche L1s" are custom chains for one game or company.'],
    speed: 'Final in about 1 to 2 seconds', fees: 'A few cents or less', does: ['DeFi', 'Gaming chains', 'Tokenized funds from institutions'],
    earn: ['Solidity development', 'Launching chains for games and companies'], risks: ['Liquidity spread across many small chains'], site: 'https://www.avax.network', lessons: ['chainTypes', 'useCases'] },
  { id: 'cardano', name: 'Cardano', kind: 'Layer 1', born: '2017', coin: 'ADA', cg: 'cardano', logo: '/coins/ada.png', llama: 'cardano', secs: 20,
    one: 'A proof-of-stake blockchain built step by step on peer-reviewed research.',
    works: ['Ouroboros proof of stake: anyone can stake ADA through a pool without locking it.', 'An "extended UTXO" model, like Bitcoin\'s, with smart contracts added.'],
    speed: 'A new block about every 20 seconds', fees: 'Well under a dollar', does: ['Staking without lock-ups', 'DeFi and identity projects', 'On-chain governance'],
    earn: ['Smart-contract development (Aiken, Plutus)', 'Running a stake pool', 'Governance roles'], risks: ['A smaller DeFi ecosystem than the largest chains'], site: 'https://cardano.org', lessons: ['staking', 'chainHistory'] },
  { id: 'polygon', name: 'Polygon', kind: 'Layer 1 (Ethereum sidechain)', born: '2020', coin: 'POL', cg: 'polygon-ecosystem-token', logo: '/coins/pol.png', llama: 'polygon', secs: 2,
    one: 'A low-fee network that runs Ethereum apps, popular for payments, games and brand projects.',
    works: ['Polygon PoS is a proof-of-stake chain that runs the same smart contracts as Ethereum (EVM) and checkpoints its state to Ethereum.', 'POL is its token, used for fees and staking; it replaced MATIC in 2024. "AggLayer" is Polygon\'s way of linking separate chains together.'],
    speed: 'A new block about every 2 seconds', fees: 'A fraction of a cent',
    does: ['Cheap payments and stablecoin transfers', 'Games, collectibles and loyalty programs for big brands', 'DeFi with low fees', 'Identity, ticketing and credentials'],
    earn: ['Solidity development', 'Building consumer and brand apps', 'Grants and hackathons'],
    risks: ['It is a separate chain from Ethereum, so it has its own security and bridge risk', 'Many low-quality tokens use cheap fees to spam', 'Bridges are a common target for hacks'], site: 'https://polygon.technology', lessons: ['layers', 'chainTypes', 'nfts'] },
]

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, text = '', cls = ''): HTMLElementTagNameMap[K] => { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n }
async function get<T>(q: string): Promise<T | null> { try { const r = await fetch(`/api/track?${q}`, { signal: AbortSignal.timeout(9000) }); return r.ok ? await r.json() as T : null } catch { return null } }
const usd = (v: number) => (v >= 1e9 ? `$${(v / 1e9).toFixed(1)}B` : v >= 1e6 ? `$${(v / 1e6).toFixed(0)}M` : v >= 1000 ? `$${v.toLocaleString('en-US', { maximumFractionDigits: 0 })}` : v >= 1 ? `$${v.toFixed(2)}` : v > 0 ? `$${v.toPrecision(3)}` : '—')
const logoOf = (c: Chain, big = false) => {
  if (c.logo) { const i = el('img', '', `ch-logo${big ? ' big' : ''}`); i.src = c.logo; i.alt = ''; return i }
  return el('span', c.name[0] ?? '?', `ch-logo ch-letter${big ? ' big' : ''}`)
}
const LIVE = new Set(['bitcoin', 'ethereum', 'solana', 'base', 'arbitrum', 'optimism', 'bnb', 'hyperliquid', 'polygon', 'hedera', 'near', 'sui', 'ton', 'avalanche', 'cardano'])

function shell(title: string, kick: string, back?: () => void): { body: HTMLElement; alive: () => boolean } {
  document.getElementById('gd-modal')?.remove()
  const shade = el('div', '', 'gm-shade'); shade.id = 'gd-modal'
  shade.setAttribute('role', 'dialog'); shade.setAttribute('aria-modal', 'true'); shade.setAttribute('aria-label', title)
  const card = el('div', '', 'gm-card an-card ch-card')
  const close = () => shade.remove()
  shade.onclick = (e) => { if (e.target === shade) close() }
  const head = el('div', '', 'gm-head'), words = el('div'); words.append(el('p', kick, 'gm-kick'), el('h3', title, 'gm-title'))
  const keys = el('div', '', 'an-keys')
  if (back) { const b = el('button', '‹ Atlas', 'gm-key gm-ghost'); b.type = 'button'; b.onclick = () => { close(); back() }; keys.append(b) }
  const x = el('button', 'Close', 'gm-key gm-ghost'); x.type = 'button'; x.onclick = close; keys.append(x)
  head.append(words, keys)
  const body = el('div', '', 'an-body')
  const guide = createZahraGuide('atlas', body, __STUDIO_TITLE__).el
  if (__STUDIO_TITLE__) {
    guide.classList.add('gd-atlas-bubble')
    keys.append(guide)
  }
  card.append(head, ...(__STUDIO_TITLE__ ? [] : [guide]), body); shade.append(card); document.body.append(shade)
  return { body, alive: () => shade.isConnected }
}

/** The atlas: every chain as a card with its live price and the value locked in its apps. */
export function openChainAtlas(): void {
  try { attendChurch() } catch { /* the daily visit; never blocks the atlas */ }
  const { body } = shell('Chain Atlas', 'Every big blockchain, live')
  body.append(el('p', 'Each blockchain is a city with its own rules: how fast it runs, what it costs, what people build there and how they earn. Tap one to watch its blocks arrive live.', 'an-says ch-lead'))
  const grid = el('div', '', 'ch-grid')
  const cells = new Map<string, { price: HTMLElement; tvl: HTMLElement }>()
  for (const c of CHAINS.filter((x) => x.id !== 'solana')) { // Solana tile hidden: Base only
    const b = el('button', '', 'ch-cell'); b.type = 'button'
    const top = el('span', '', 'ch-top'); top.append(logoOf(c), el('b', c.name))
    const price = el('small', c.cg ? `${c.coin} …` : c.coin, 'ch-price'), tvl = el('small', '', 'ch-tvl')
    const kind = el('span', c.kind, 'ch-kind')
    b.append(top, kind, el('span', c.one, 'ch-one'), price, tvl)
    b.onclick = () => openChain(c.id)
    grid.append(b); cells.set(c.id, { price, tvl })
  }
  body.append(galleryDirectory('networks'), grid, el('p', 'Prices: '+marketCredit+' · value locked in apps (TVL): DefiLlama · blocks read live from each chain. Education, not financial advice.', 'an-foot'))
  const ids = [...new Set(CHAINS.map((c) => c.cg).filter(Boolean))]
  void get<{ prices?: Record<string, { usd: number; chg: number }> }>(`op=cg-prices&ids=${ids.join(',')}`).then((j) => {
    for (const c of CHAINS) { if (c.id === 'solana') continue; const p = j?.prices?.[c.cg]; const cell = cells.get(c.id); if (p && cell) { cell.price.textContent = `${c.coin.split(' ')[0]} ${usd(p.usd)} · ${p.chg >= 0 ? '+' : ''}${p.chg.toFixed(1)}%`; cell.price.dataset.dir = p.chg < 0 ? 'down' : 'up' } }
  })
  void get<{ tvl?: Record<string, number> }>('op=chain-tvl').then((j) => {
    for (const c of CHAINS) { if (c.id === 'solana') continue; const v = c.llama ? j?.tvl?.[c.llama] : 0; const cell = cells.get(c.id); if (cell && v) cell.tvl.textContent = `${usd(v)} locked in apps` }
  })
}

/** One chain: plain-words explainer and its blocks arriving live. */
export function openChain(id: string): void {
  if (id === 'solana') id = 'base' // Solana page hidden: Base only
  const c = CHAINS.find((x) => x.id === id); if (!c) return
  const { body, alive } = shell(c.name, `${c.kind} · since ${c.born}`, () => openChainAtlas())
  const hero = el('div', '', 'an-hero'); const hw = el('div'); hw.append(el('b', c.coin, 'an-price'), el('small', c.one)); hero.append(logoOf(c, true), hw)
  body.append(hero)
  // The live demo: the newest block number, a strip of arrivals, and how long since the last one.
  if (LIVE.has(c.id)) {
    const box = el('div', '', 'ch-livebox')
    const n = el('b', '…', 'ch-height'), since = el('small', 'Reading the chain…'), strip = el('div', '', 'ch-strip')
    box.append(el('p', `Live · newest ${c.unit ?? 'block'}`, 'gm-kick'), n, strip, since)
    body.append(box)
    let last = 0, lastAt = 0, seen = 0
    const poll = async () => {
      if (!alive()) return
      const j = await get<{ height?: number; at?: number }>(`op=chain-live&c=${c.id}`)
      if (!alive()) return
      if (j?.height) {
        if (last && j.height > last) {
          const k = Math.min(6, j.height - last)
          for (let i = 0; i < k; i++) { const sq = el('i', '', 'ch-block'); strip.append(sq); if (strip.children.length > 18) strip.firstElementChild?.remove() }
          lastAt = Date.now(); seen += j.height - last
        }
        if (!last) lastAt = Date.now()
        last = j.height
        n.textContent = `#${j.height.toLocaleString('en-US')}`
      }
      window.setTimeout(() => void poll(), Math.max(1500, Math.min(30_000, c.secs * 500)))
    }
    const tick = () => { if (!alive()) return; if (lastAt) since.textContent = `${c.speed}. ${seen ? `${seen.toLocaleString('en-US')} new since you opened this · ` : ''}last seen ${Math.round((Date.now() - lastAt) / 1000)} s ago`; window.setTimeout(tick, 1000) }
    void poll(); tick()
  }
  const sec = (title: string, lines: string[], open = false) => { const d = el('details', '', 'an-sec'); d.open = open; const s = el('summary'); s.append(el('b', title)); d.append(s); for (const l of lines) d.append(el('p', l, 'an-says')); return d }
  const facts = el('div', '', 'an-grid ch-facts'); for (const [k, v] of [['Speed', c.speed], ['Fees', c.fees], ['Coin', c.coin], ['Since', c.born]] as const) { const d = el('div'); d.append(el('small', k), el('b', v)); facts.append(d) }
  body.append(facts)
  body.append(sec('How it works', c.works, true), sec('What people do there', c.does.map((x) => `• ${x}`)), sec('How people earn there', c.earn.map((x) => `• ${x}`)), sec('Risks to know', c.risks.map((x) => `• ${x}`)))
  const keys = el('div', '', 'ch-keys')
  if (c.desk) { const t = el('button', `Practise on ${c.name} (Trade)`, 'gm-key gm-go'); t.type = 'button'; t.onclick = () => { document.getElementById('gd-modal')?.remove(); window.dispatchEvent(new CustomEvent('gd:follow', { detail: 'panel:trade' })) }; keys.append(t) }
  // The Campus lessons for this chain: one clear gold button each, not a small pill.
  const learn = el('div', '', 'ch-learn'); learn.append(el('p', `Learn ${c.name} on Campus`, 'gm-kick'))
  for (const l of c.lessons) { const b = el('button', 'Start the lesson', 'gm-key gm-go ch-lesson'); b.type = 'button'; b.dataset.lesson = l; b.onclick = () => { document.getElementById('gd-modal')?.remove(); window.dispatchEvent(new CustomEvent('gd:course', { detail: l })) }; learn.append(b) }
  const site = el('a', `Official site: ${c.site.replace(/^https:\/\/(www\.)?/, '')}`, 'ch-site'); site.href = c.site; site.target = '_blank'; site.rel = 'noopener'
  hero.after(learn)
  if (keys.childElementCount) hero.after(keys)
  body.append(site, el('p', 'Blocks read live from the chain · prices: '+marketCredit+' · TVL: DefiLlama. Education, not financial advice.', 'an-foot'))
  // Lesson keys show the lesson's title.
  void import('./logic.ts').then((m) => { for (const b of learn.querySelectorAll<HTMLButtonElement>("[data-lesson]")) { const meta = m.SKILL_META[b.dataset.lesson as SkillId]; if (meta) b.textContent = `Learn: ${meta.title}  ›` } })
}
