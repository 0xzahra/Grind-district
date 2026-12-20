import { mountScamInbox } from './scamInboxPractice.ts'
// Standalone Playground home: a clear launcher of practice spaces with short,
// tap-through practice cards. The old slider lab stays in practiceLab.ts for Campus.
import { openZahraPeep, setZahraPeepLine } from './zahraPeep.ts'
import { practiceBadge } from './practiceBadge.ts'
import { createMentor, type MentorKind } from './zahraMentor.ts'
import { SKILL_META, type SkillId } from './logic.ts'

import { playgroundSpaces as spaces } from './playgroundCatalogue.ts'
import './playgroundHome.css'

type Attempt = { units: number; control: boolean }

const node = <K extends keyof HTMLElementTagNameMap>(tag: K, text = '', cls = '') => {
  const el = document.createElement(tag)
  el.textContent = text
  if (cls) el.className = cls
  return el
}
const button = (text: string, cls = '') => {
  const b = node('button', text, cls)
  b.type = 'button'
  return b
}

const icons: Record<string, string> = {
  chart: 'M4 4v16h16M8 14V9m0-2V6m0 10v2m5-6V8m0-2V5m0 9v3m5-5v-3m0-2V5m0 9v2',
  wallet: 'M3 7a2 2 0 0 1 2-2h13v4M3 7v11a2 2 0 0 0 2 2h15V9H5a2 2 0 0 1-2-2Zm12 7h2',
  trading: 'M4 18l5-6 4 3 7-9M15 6h5v5',
  nft: 'M4 5h16v14H4zM4 15l5-5 4 4 3-3 4 4M15 9h.01',
  launch: 'M12 3c3 2 5 6 5 10l-2 3H9l-2-3c0-4 2-8 5-10Zm0 7h.01M9 19l-2 2m8-2 2 2',
  agents: 'M6 8h12v10H6zM12 4v4M9 12h.01M15 12h.01M9 15h6',
  vibe: 'M8 7l-5 5 5 5m8-10 5 5-5 5m-3-12-2 14',
  dao: 'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm6 0a3 3 0 1 0 0-6M3 20c0-3 3-5 6-5s6 2 6 5m1-5c3 0 5 2 5 5',
  brand: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 8c0-4 3-6 7-6s7 2 7 6',
  bounty: 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6l8-3Zm-3 9 2 2 4-4',
  airdrop: 'M12 3v10m0 0 6-3m-6 3-6-3M5 10a7 7 0 0 0 14 0M9 21h6',
  p2p: 'M4 8h13l-3-3m3 3-3 3M20 16H7l3-3m-3 3 3 3',
  arb: 'M4 7h10l-2-2m2 2-2 2M20 17H10l2-2m-2 2 2 2M12 12h.01',
  contract: 'M6 3h9l4 4v14H6zM14 3v5h5M9 12h6M9 16h6',
}
const svg = (key: string) => {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  s.setAttribute('viewBox', '0 0 24 24')
  s.setAttribute('aria-hidden', 'true')
  s.setAttribute('fill', 'none')
  s.setAttribute('stroke', 'currentColor')
  s.setAttribute('stroke-width', '1.8')
  s.setAttribute('stroke-linecap', 'round')
  s.setAttribute('stroke-linejoin', 'round')
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  p.setAttribute('d', icons[key] ?? icons.trading)
  s.append(p)
  return s
}

// Matching Campus lesson for each practice space.
const lessons: Record<string, SkillId> = {
  chart: 'spot', trading: 'spot', spot: 'spot', perps: 'risk', defi: 'defi',
  scamInbox: 'w2Boss', wallets: 'wallets', nft: 'nfts', launchpad: 'scams', agents: 'agents', vibe: 'building',
  dao: 'daos', brand: 'content', bounty: 'scams', airdrop: 'airdrops', p2p: 'p2pSharks',
  arbitrage: 'stables', contracts: 'chainBlocks',
}
const lessonTitle = (id: SkillId) => SKILL_META[id]?.title ?? id

export type PlaygroundStart = {
  space?: string
  lesson?: SkillId
  tab?: 'spot' | 'perps' | 'defi'
  chartMode?: 'chart' | 'drills' | 'cheatsheet'
  drillPillar?: import('./tradingDrillsData.ts').DrillPillar
  aiMode?: import('./aiEvalData.ts').EvalMode | 'all'
}

export type PlaygroundTarget = {
  space: string
  tab?: 'spot' | 'perps' | 'defi'
  chartMode?: 'chart' | 'drills' | 'cheatsheet'
  drillPillar?: import('./tradingDrillsData.ts').DrillPillar
  aiMode?: import('./aiEvalData.ts').EvalMode | 'all'
}
const labSpaces: Record<string, string> = {
  risk: 'trading', nfts: 'nft', daos: 'dao', agents: 'agents', airdrops: 'airdrop',
  p2pSharks: 'p2p', community: 'brand', scams: 'bounty', builderPaths: 'brand',
  tradeFoundations: 'trading', tradeCandles: 'chart', tradeLabRisk: 'chart',
  tradeAdvancedPatterns: 'chart', tradeSmcStructure: 'chart', tradeSmcZones: 'chart',
  aiReview: 'agents', aiEvidence: 'agents', aiAgentReview: 'agents',
}
export const spaceForLab = (id: string) => labSpaces[id] ?? 'trading'

// Every Campus lesson points at the practice space closest to it.
const courseSpaces: Record<string, PlaygroundTarget> = {
  spot: { space: 'trading', tab: 'spot' }, flowRead: { space: 'chart' }, topDown: { space: 'chart' }, marketCaps: { space: 'chart' },
  risk: { space: 'trading', tab: 'perps' }, cycleRisk: { space: 'trading', tab: 'perps' }, moneyPaths: { space: 'trading', tab: 'perps' },
  defi: { space: 'trading', tab: 'defi' }, liquidity: { space: 'trading', tab: 'defi' }, staking: { space: 'trading', tab: 'defi' },
  apps: { space: 'trading', tab: 'defi' }, swapFees: { space: 'trading', tab: 'defi' },
  wallets: { space: 'wallets' }, custody: { space: 'wallets' }, quantumKeys: { space: 'wallets' }, records: { space: 'wallets' }, explorer: { space: 'wallets' },
  nfts: { space: 'nft' }, stockTokens: { space: 'launchpad' },
  agents: { space: 'agents' }, building: { space: 'vibe' }, daos: { space: 'dao' },
  content: { space: 'brand' }, marketing: { space: 'brand' }, community: { space: 'brand' },
  scams: { space: 'scamInbox' }, w2Boss: { space: 'scamInbox' }, redFlags: { space: 'scamInbox' }, solCheck: { space: 'bounty' },
  airdrops: { space: 'airdrop' }, memes: { space: 'airdrop' },
  p2pSharks: { space: 'p2p' }, stables: { space: 'arbitrage' },
  chainBlocks: { space: 'contracts' }, chainTraits: { space: 'contracts' }, chainTypes: { space: 'contracts' },
  // Live main: Campus trading and AI lessons open the matching practice drills.
  tradeFoundations: { space: 'trading', tab: 'spot' },
  tradeCandles: { space: 'chart', chartMode: 'drills', drillPillar: 'Candlesticks' },
  tradeLabRisk: { space: 'chart', chartMode: 'drills', drillPillar: 'Risk & No-Trade' },
  tradeAdvancedPatterns: { space: 'chart', chartMode: 'drills', drillPillar: 'Chart Patterns' },
  tradeSmcStructure: { space: 'chart', chartMode: 'drills', drillPillar: 'SMC' },
  tradeSmcZones: { space: 'chart', chartMode: 'drills', drillPillar: 'SMC' },
  aiReview: { space: 'agents', aiMode: 'ranking' },
  aiEvidence: { space: 'agents', aiMode: 'hallucination' },
  aiAgentReview: { space: 'agents', aiMode: 'trajectory' },
  internet: { space: 'wallets' }, money: { space: 'wallets' }, webEras: { space: 'wallets' },
  chainHistory: { space: 'contracts' }, trilemma: { space: 'contracts' }, layers: { space: 'contracts' }, useCases: { space: 'contracts' }, w4Boss: { space: 'contracts' },
  carbon: { space: 'dao' },
  earnWays: { space: 'brand' }, web2Skill: { space: 'brand' }, timePaths: { space: 'brand' },
  w5Boss: { space: 'brand' }, growth: { space: 'brand' }, challenge: { space: 'scamInbox' },
}
export const spaceForCourse = (id: string): PlaygroundTarget => courseSpaces[id] ?? { space: 'home' }

export function runPlaygroundHome(start: PlaygroundStart = {}, openExtra?: (space: string, from: HTMLButtonElement) => Promise<void>): Promise<Attempt | null> {
  const dlg = node('dialog', '', 'gd-lab gd-pg')
  dlg.setAttribute('aria-label', 'Playground')
  dlg.addEventListener('keydown', e => e.stopPropagation())

  const mentor = createMentor()
  // Zahra Mentor stays a silent peeping avatar on the middle-right edge.
  // Her lines are kept for the tap-to-open mentor card and never shown on screen by themselves.
  let mentorLine = ''
  const releasePeep = openZahraPeep({ hint: () => { mentorLine = mentor.line('hint'); return mentorLine } })

  let idleTimer = 0
  let closed = false
  let lessonFrom: SkillId | undefined = start.lesson
  const say = (kind: MentorKind, space?: string) => {
    if (closed) return
    mentorLine = mentor.line(kind, space)
    setZahraPeepLine(mentorLine, space ?? mentor.space)
  }
  const mentorSay = (text: string) => {
    if (closed) return
    mentorLine = text
    setZahraPeepLine(text)
  }
  const armIdle = () => {
    clearTimeout(idleTimer)
    idleTimer = window.setTimeout(() => {
      if (!closed && dlg.open && !document.hidden) { say('idle'); armIdle() }
    }, 12000)
  }

  // Header
  const header = node('div', '', 'gd-lab-head gd-pg-head')
  const title = node('div', '', 'gd-pg-title')
  title.append(node('small', 'Playground'), practiceBadge())
  const leave = button('', 'gd-lab-close')
  leave.title = 'Close'
  leave.setAttribute('aria-label', 'Close')
  leave.onclick = () => dlg.close()
  header.append(title, leave)

  const board = node('section', '', 'gd-lab-body gd-pg-body')
  dlg.append(header, board)
  document.body.append(dlg)

  // Friendly explainer
  const explainer = () => {
    const wrap = node('div', '', 'gd-pg-explain')
    const chip = button('New to Web3? Non-technical vs Technical', 'gd-pg-chip')
    chip.setAttribute('aria-expanded', 'false')
    const card = node('div', '', 'gd-pg-explain-card')
    card.hidden = true
    const row = (k: string, v: string) => {
      const r = node('p')
      r.append(node('b', k + ': '), v)
      return r
    }
    card.append(
      row('Non-technical', 'Click-through practice with buttons and real-style screens. No coding needed.'),
      row('Technical', 'How the code, formulas or smart contracts work behind the scenes.'),
    )
    chip.onclick = () => {
      card.hidden = !card.hidden
      chip.setAttribute('aria-expanded', String(!card.hidden))
      armIdle()
    }
    wrap.append(chip, card)
    return wrap
  }

  const topbar = (name: string) => {
    const bar = node('div', '', 'gd-pg-topbar')
    const back = button('← All spaces', 'gd-pg-back')
    back.onclick = () => showHome()
    bar.append(back, node('h2', name))
    return bar
  }

  const result = (text = '') => {
    const p = node('p', text, 'gd-pg-result')
    p.setAttribute('role', 'status')
    return p
  }

  // A row of choice buttons; each choice reports whether it was the safe/right one.
  const choices = (out: HTMLElement, items: { label: string; ok?: boolean; reply: string }[], space: string) => {
    const row = node('div', '', 'gd-pg-actions')
    for (const it of items) {
      const b = button(it.label, 'gd-pg-action')
      b.onclick = () => {
        out.textContent = it.reply
        out.dataset.tone = it.ok === false ? 'miss' : 'win'
        say(it.ok === false ? 'miss' : it.ok ? 'win' : 'action', space)
        armIdle()
      }
      row.append(b)
    }
    return row
  }

  const closeAll = () => {
    document.querySelectorAll<HTMLDialogElement>('dialog.gd-chart-lab[open], dialog.wallet-training[open], dialog.nft-marketplace-training[open]').forEach(d => d.close())
    if (dlg.open) dlg.close()
  }
  const lessonButton = (space: string) => {
    const id = lessons[space] ?? 'spot'
    const b = button('', 'gd-pg-lesson')
    b.dataset.lesson = id
    b.append(node('span', 'Read the lesson'), node('b', lessonTitle(id)), node('i', '›'))
    b.onclick = () => {
      closeAll()
      document.getElementById('gd-modal')?.remove()
      window.dispatchEvent(new CustomEvent('gd:course', { detail: id }))
    }
    return b
  }
  const backToLesson = () => {
    if (!lessonFrom) return null
    const id = lessonFrom
    const b = button('← Back to lesson: ' + lessonTitle(id), 'gd-pg-back gd-pg-backlesson')
    b.onclick = () => { lessonFrom = undefined; closeAll() }
    return b
  }

  const extraPractice = (label: string, space: string) => {
    if (!openExtra) return null
    const b = button(label, 'gd-pg-back')
    b.setAttribute('aria-haspopup', 'dialog')
    b.onclick = async () => {
      if (b.disabled || !dlg.open) return
      b.disabled = true
      try { await openExtra(space, b) }
      catch { mentorSay('This practice could not open. Try again in a moment.') }
      finally { b.disabled = false }
    }
    return b
  }

  function showHome() {
    mentor.setSpace('home')
    board.replaceChildren()
    const back = backToLesson()
    if (back) board.append(back)
    const head = node('div', '', 'gd-pg-home-head')
    head.append(node('h2', 'Pick a practice space'), node('p', 'Tap a card to start. Everything uses play money.'))
    const featured = node('div', '', 'gd-pg-featured')
    const feat = (icon: string, name: string, line: string, run: (b: HTMLButtonElement) => void) => {
      const b = button('', 'gd-pg-feature')
      const copy = node('span', '', 'gd-pg-feature-copy')
      copy.append(node('b', name), node('span', line))
      b.append(svg(icon), copy, node('i', '›'))
      b.onclick = () => run(b)
      featured.append(b)
    }
    feat('chart', 'Chart Lab', 'Read live red and green candles, patterns and bar replay.', openChart)
    feat('wallet', 'Wallets', 'Practice sending, receiving and checking app approvals.', b => openWallets(b))
    feat('trading', 'Trading', 'Spot, Perps and DeFi in quick play-money cards.', () => showSpace('trading'))

    const grid = node('div', '', 'gd-pg-grid')
    grid.setAttribute('aria-label', 'All practice spaces')
    for (const s of spaces) {
      const b = button('', 'gd-pg-tile')
      b.dataset.space = s.id
      b.append(svg(s.icon), node('b', s.name), node('span', s.line))
      b.onclick = () => s.id === 'wallets' ? openWallets(b) : s.id === 'nft' ? openNft(b) : showSpace(s.id)
      grid.append(b)
    }
    board.append(head, explainer(), featured, lessonButton('chart'), node('h3', 'All practice spaces', 'gd-pg-sub'), grid)
    board.scrollTop = 0
    say('enter', 'home')
    armIdle()
  }

  const floatLesson = (space: string, selector: string) => {
    document.querySelector('.gd-pg-float')?.remove()
    const host = document.querySelector(selector)
    if (!host) return
    const bar = node('div', '', 'gd-pg-float')
    bar.append(lessonButton(space))
    bar.classList.add('gd-pg-inline')
    const head = host.querySelector(space === 'chart' ? '.cl-head' : ':scope > header')
    if (head) {
      const back = backToLesson()
      if (back) bar.prepend(back)
      head.after(bar)
      return
    }
    bar.classList.remove('gd-pg-inline')
    bar.append(practiceBadge())
    const back = backToLesson()
    if (back) { back.onclick = () => { lessonFrom = undefined; bar.remove(); closeAll() }; bar.append(back) }
    host.append(bar)
  }

  async function openNft(from?: HTMLButtonElement) {
    mentor.setSpace('nft')
    say('enter', 'nft')
    armIdle()
    try {
      const { openNftMarketplacePractice } = await import('./nftMarketplaceEntry.ts')
      if (dlg.open) {
        openNftMarketplacePractice(() => { document.querySelector('.gd-pg-float')?.remove(); from?.focus({ preventScroll: true }) })
        floatLesson('nft', 'dialog.nft-marketplace-training[open]')
      }
    } catch { mentorSay('NFT Marketplace could not open. Try again in a moment.') }
  }

  async function openChart(from?: HTMLButtonElement, mode?: 'chart' | 'drills' | 'cheatsheet', pillar?: import('./tradingDrillsData.ts').DrillPillar) {
    mentor.setSpace('chart')
    say('enter', 'chart')
    armIdle()
    try {
      const { openChartLab } = await import('./chartLab.ts')
      if (dlg.open) {
        openChartLab(() => { document.querySelector('.gd-pg-float')?.remove(); from?.focus({ preventScroll: true }) }, mode && mode !== 'chart' ? { mode, pillar } : undefined)
        floatLesson('chart', 'dialog.gd-chart-lab[open]')
      }
    } catch { mentorSay('Chart Lab could not open. Try again in a moment.') }
  }
  async function openWallets(from?: HTMLButtonElement) {
    mentor.setSpace('wallets')
    say('enter', 'wallets')
    armIdle()
    try {
      const { openWalletTraining } = await import('./walletTrainingEntry.ts')
      if (dlg.open) {
        openWalletTraining('hot', () => { document.querySelector('.gd-pg-float')?.remove(); from?.focus({ preventScroll: true }) })
        floatLesson('wallets', 'dialog.wallet-training[open]')
      }
    } catch { mentorSay('Wallets could not open. Try again in a moment.') }
  }

  // Real-time hooks into Chart Lab and Wallets while they are open above the Playground.
  const onDocClick = (e: Event) => {
    const t = e.target
    if (!(t instanceof Element) || closed) return
    const chart = t.closest('dialog.gd-chart-lab')
    const nftMarket = t.closest('dialog.nft-marketplace-training')
    const wallet = nftMarket ? null : t.closest('dialog.wallet-training')
    const host = chart ?? wallet ?? nftMarket
    if (!host) return
    const ctl = t.closest('button, [role=tab], [role=option]')
    if (!ctl) return
    const label = ((ctl.getAttribute('aria-label') || ctl.textContent || '') as string).trim()
    const space = chart ? 'chart' : nftMarket ? 'nft' : 'wallets'
    mentor.setSpace(space)
    armIdle()
    if (/close|back/i.test(label)) return
    let line = ''
    if (chart) {
      if (/^(1m|5m|15m|1h|4h|1D|1W|1M|YTD)$/.test(label)) line = 'You switched to ' + label + '. Each candle now covers ' + ({ '1m': 'one minute', '5m': 'five minutes', '15m': 'fifteen minutes', '1h': 'one hour', '4h': 'four hours', '1D': 'one day', '1W': 'one week', '1M': 'one month', YTD: 'this year' } as Record<string, string>)[label] + '.'
      else if (/replay/i.test(label) || /^(Play|Pause|Step|\+1 Bar)$/i.test(label)) line = 'Replay shows each candle forming from open to close, one at a time.'
      else if (/volume/i.test(label)) line = 'Volume shows how much traded during each candle.'
      else if (/^(MA|Moving average|BB|Bollinger.*|RSI|MACD)$/i.test(label)) line = 'Indicators are extra guides. The candles themselves still come first.'
      else if (/zoom/i.test(label)) line = 'Zoom changes how many candles fit on screen.'
      else if (/position|drawer/i.test(label)) line = 'Paper positions are your practice trades, with play money only.'
    } else if (nftMarket) {
      if (/buy/i.test(label)) line = 'Buying gives you the item at its listed price. Check the price first.'
      else if (/offer/i.test(label)) line = 'An offer lets you name your price. The seller can accept or decline.'
      else if (/list/i.test(label)) line = 'Listing puts your item up for sale at the price you choose.'
      else if (/collection|create/i.test(label)) line = 'A collection groups your items. Pick a clear name and artwork.'
      else if (/profile/i.test(label)) line = 'Your profile shows your name and picture to other collectors.'
    } else {
      if (/^Send$/i.test(label)) line = 'On Send, fill in who gets it and how much, then check the fee.'
      else if (/^Receive$/.test(label)) line = 'Receive shows your practice address. Sharing it is safe, sharing keys is not.'
      else if (/Connected apps|^Apps$/i.test(label)) line = 'Here you can see which apps have access and practise removing it.'
      else if (/revoke/i.test(label)) line = 'Revoking removes an app\'s permission to spend. Disconnecting only ends the session.'
      else if (/disconnect/i.test(label)) line = 'Disconnecting ends the session, but old spending approvals can stay.'
      else if (/confirm|review/i.test(label)) line = 'Before confirming, check the recipient, the amount and the fee.'
      else if (/cold|device|hot|match/i.test(label)) line = 'Only approve on a cold device if its screen matches your phone.'
      else if (/Activity/i.test(label)) line = 'Activity lists your past practice transfers.'
    }
    if (line && line !== mentorLine) mentorSay(line)
    else say('action', space)
  }
  document.addEventListener('click', onDocClick, true)

  function showSpace(id: string) {
    const s = spaces.find(x => x.id === id)!
    mentor.setSpace(id)
    board.replaceChildren()
    const back = backToLesson()
    if (back) board.append(back)
    board.append(topbar(s.name))
    const strip = node('div', '', 'gd-pg-strip')
    strip.setAttribute('aria-label', 'Switch practice space')
    for (const o of spaces) {
      const p = button(o.name, 'gd-pg-pill')
      if (o.id === id) p.setAttribute('aria-current', 'true')
      p.onclick = () => o.id === 'wallets' ? openWallets(p) : o.id === 'nft' ? openNft(p) : o.id !== id && showSpace(o.id)
      strip.append(p)
    }
    board.append(strip)
    const card = node('div', '', 'gd-pg-card')
    card.dataset.space = id
    renderSpace(id, card)
    board.append(card, lessonButton(id))
    const extras: Record<string, string> = {
      trading: 'More trading exercises', agents: 'AI evaluation and workflow practice', vibe: 'Open the full Vibe Coding workspace',
      dao: 'More governance practice', brand: 'Practise formatting a post', bounty: 'More safe-reporting practice',
      airdrop: 'More airdrop practice', p2p: 'Open the P2P workshop', arbitrage: 'Open the arbitrage workshop',
      contracts: 'Build and inspect a practice transaction',
    }
    const more = extras[id] && extraPractice(extras[id], id)
    if (more) board.append(more)
    board.append(explainer())
    board.scrollTop = 0
    requestAnimationFrame(() => strip.querySelector('[aria-current]')?.scrollIntoView({ inline: 'center', block: 'nearest' }))
    say('enter', id === 'trading' ? 'trading' : id)
    armIdle()
  }

  function renderSpace(id: string, card: HTMLElement) {
    const out = result()
    const lead = (t: string) => card.append(node('p', t, 'gd-pg-lead'))
    switch (id) {
      case 'trading': {
        const tabs = node('div', '', 'gd-pg-tabs')
        tabs.setAttribute('role', 'tablist')
        const body = node('div', '', 'gd-pg-tabbody')
        const names = [['spot', 'Spot'], ['perps', 'Perps'], ['defi', 'DeFi']] as const
        const show = (k: typeof names[number][0]) => {
          tabs.querySelectorAll('button').forEach(b => b.setAttribute('aria-selected', String(b.dataset.k === k)))
          body.replaceChildren()
          mentor.setSpace(k)
          tradingTab(k, body)
          const old = card.parentElement?.querySelector(':scope > .gd-pg-lesson')
          old?.replaceWith(lessonButton(k))
        }
        for (const [k, n] of names) {
          const b = button(n, 'gd-pg-tab')
          b.dataset.k = k
          b.setAttribute('role', 'tab')
          b.onclick = () => { show(k); say('action', k); armIdle() }
          tabs.append(b)
        }
        // Live main: Pattern Drills and Visual Pattern Cheat Sheet.
        const drillsBar = node('div', '', 'gd-pg-actions')
        const openDrills = button('Pattern Drills (Hidden Candles)', 'gd-pg-action')
        openDrills.onclick = () => openChart(openDrills, 'drills')
        const openCheat = button('Visual Pattern Cheat Sheet', 'gd-pg-action')
        openCheat.onclick = () => openChart(openCheat, 'cheatsheet')
        drillsBar.append(openDrills, openCheat)
        card.append(tabs, body, drillsBar)
        show('spot')
        return
      }
      case 'nft': {
        lead('Tap an item to open it.')
        const grid = node('div', '', 'gd-pg-nfts')
        const detail = node('div', '', 'gd-pg-detail')
        const items = [['Sunset Blocks', 12, '#f59e0b'], ['City Cat', 8, '#22c55e'], ['Night Train', 20, '#6366f1'], ['Palm Key', 5, '#ec4899']] as const
        for (const [n, p, c] of items) {
          const b = button('', 'gd-pg-nft')
          const art = node('span', '', 'gd-pg-art')
          art.style.background = c
          b.append(art, node('b', n), node('span', p + ' play'))
          b.onclick = () => {
            detail.replaceChildren(node('b', n), node('span', 'Price ' + p + ' play'))
            const o = result()
            detail.append(choices(o, [
              { label: 'Buy now', reply: 'Bought ' + n + ' for ' + p + ' play. Practice only.' },
              { label: 'Make offer', reply: 'Offer sent. The seller can accept or decline.' },
              { label: 'List mine', reply: 'Listed at ' + p + ' play. You can cancel anytime.' },
            ], 'nft'), o)
            mentor.setSpace('nft')
            say('action', 'nft')
            armIdle()
          }
          grid.append(b)
        }
        card.append(grid, detail)
        return
      }
      case 'launchpad': {
        lead('Create a practice token, set its tokenomics and test a launch with play money.')
        const row = node('div', '', 'gd-pg-actions')
        const open = (tab: 'builder' | 'code' | 'launch') => {
          const desk = button(tab === 'builder' ? 'Open Token Studio' : tab === 'code' ? 'Short coding path' : 'Practice launchpad', 'gd-pg-action' + (tab === 'builder' ? ' gd-pg-primary' : ''))
          desk.dataset.tokenTab = tab
          desk.onclick = () => openTokenStudio(desk, tab)
          row.append(desk)
        }
        open('builder'); open('code'); open('launch')
        card.append(row)
        return
      }
      case 'agents': {
        // Live main: AI Evaluation Lab drills, beside the lesson-art agent approval exercise.
        const tabs = node('div', '', 'gd-pg-tabs')
        tabs.setAttribute('role', 'tablist')
        const body = node('div', '', 'gd-pg-tabbody')
        const names = [['eval', 'AI Evaluation Lab'], ['approval', 'Agent Approval']] as const
        const showAgentTab = (k: typeof names[number][0]) => {
          tabs.querySelectorAll('button').forEach(b => b.setAttribute('aria-selected', String(b.dataset.k === k)))
          body.replaceChildren()
          if (k === 'eval') {
            body.append(node('p', 'Practice judgment-based AI training tasks: response ranking, hallucination checks, factuality math, summarization QA, safety labeling and agent trajectory review.', 'gd-pg-lead'))
            void import('./aiEvalLab.ts').then(({ mountAiEvalLab }) => {
              if (!body.isConnected || tabs.querySelector('[data-k="eval"]')?.getAttribute('aria-selected') !== 'true') return
              mountAiEvalLab(body, {
                onScore: (summary, passed) => {
                  out.textContent = summary
                  out.dataset.tone = passed ? 'win' : 'miss'
                  say(passed ? 'win' : 'action', 'agents')
                  armIdle()
                },
              }, start.aiMode ?? 'all')
              body.append(out)
            }).catch(() => { body.append(node('p', 'The AI Evaluation Lab could not open. Try again in a moment.', 'gd-pg-lead')) })
          } else {
            body.append(node('p', 'The agent drafted a reply to a buyer. What should happen next?', 'gd-pg-lead'))
            body.append(node('p', 'Draft: "Sure, I will send the refund now."', 'gd-pg-quote'))
            body.append(choices(out, [
              { label: 'Ask me before sending', ok: true, reply: 'Good. A person approves before anything is sent.' },
              { label: 'Let it send on its own', ok: false, reply: 'Risky. It could send the wrong thing with no check.' },
              { label: 'Give it my wallet key', ok: false, reply: 'Never share a wallet key with an agent.' },
            ], 'agents'), out)
          }
        }
        for (const [k, n] of names) {
          const b = button(n, 'gd-pg-tab')
          b.dataset.k = k
          b.setAttribute('role', 'tab')
          b.onclick = () => { showAgentTab(k); armIdle() }
          tabs.append(b)
        }
        card.append(tabs, body)
        showAgentTab(start.aiMode ? 'eval' : 'approval')
        return
      }
      case 'vibe': {
        lead('Describe a small app and see a draft plan.')
        const idea = node('input')
        idea.placeholder = 'e.g. a tip jar page'
        idea.maxLength = 60
        idea.setAttribute('aria-label', 'App idea')
        const go = button('Draft it', 'gd-pg-action gd-pg-primary')
        go.onclick = () => {
          const t = idea.value.trim() || 'a tip jar page'
          out.textContent = 'Draft for ' + t + ': one page, one button, a thank-you message. Now test it before sharing.'
          say('action', 'vibe')
          armIdle()
        }
        card.append(idea, go, out)
        return
      }
      case 'dao': {
        lead('Proposal: spend 500 play on a community event.')
        let yes = 42, no = 30
        const tally = node('p', '', 'gd-pg-tally')
        const paint = () => { tally.textContent = 'Yes ' + yes + '   No ' + no }
        paint()
        const row = node('div', '', 'gd-pg-actions')
        const vote = (label: string, f: () => void) => {
          const b = button(label, 'gd-pg-action')
          b.onclick = () => { f(); paint(); out.textContent = 'Your practice vote was counted.'; say('action', 'dao'); armIdle(); b.disabled = true }
          row.append(b)
        }
        vote('Vote yes', () => yes++)
        vote('Vote no', () => no++)
        card.append(tally, row, out)
        return
      }
      case 'brand': {
        lead('Pick a bio for your profile.')
        card.append(choices(out, [
          { label: '"gm 🚀🚀 LFG"', ok: false, reply: 'Fun, but a new person cannot tell what you do.' },
          { label: '"Community manager, I help Web3 teams onboard users"', ok: true, reply: 'Clear. It says what you do and who you help.' },
          { label: '"..."', ok: false, reply: 'An empty bio gives people nothing to remember.' },
        ], 'brand'), out)
        // Live main: Personal Brand and InfoFi lab.
        const pbBar = node('div', '', 'gd-pg-actions')
        for (const [label, tab] of [['Open Profile Lab', 'profile'], ['Open Post Formats Lab', 'posts']] as const) {
          const b = button(label, 'gd-pg-action')
          b.onclick = () => void openBrandLab(b, tab)
          pbBar.append(b)
        }
        card.append(pbBar)
        return
      }
      case 'scamInbox': { mountScamInbox(card); return }
      case 'bounty': {
        lead('You found a bug that exposes user emails. Where do you report it?')
        card.append(choices(out, [
          { label: 'Private report to the team', ok: true, reply: 'Right. Report privately and leave user data out.' },
          { label: 'Public chat', ok: false, reply: 'No. Public posts can help attackers find the bug.' },
          { label: 'Sell it to a stranger', ok: false, reply: 'Risky and often against the rules.' },
        ], 'bounty'), out)
        return
      }
      case 'airdrop': {
        lead('Which claim page is safe to use?')
        const a = node('div', '', 'gd-pg-claim')
        a.append(node('b', 'Page A'), node('span', 'Asks for your recovery phrase to unlock tokens.'))
        const b = node('div', '', 'gd-pg-claim')
        b.append(node('b', 'Page B'), node('span', 'Official link from the project, no fees, no phrase.'))
        card.append(a, b, choices(out, [
          { label: 'Page A', ok: false, reply: 'Page A is a scam. Never type your recovery phrase.' },
          { label: 'Page B', ok: true, reply: 'Yes. Page B matches the official link and asks for nothing secret.' },
        ], 'airdrop'), out)
        return
      }
      case 'p2p': {
        lead('The buyer sends a payment screenshot. What do you do?')
        card.append(choices(out, [
          { label: 'Check my own bank account', ok: true, reply: 'Right. Release escrow only after the money shows in your account.' },
          { label: 'Release after the screenshot', ok: false, reply: 'Screenshots can be edited. Check your account first.' },
          { label: 'Move to private chat', ok: false, reply: 'Stay on the platform so escrow protects you.' },
        ], 'p2p'), out)
        return
      }
      case 'arbitrage': {
        lead('Market A sells at 100 play. Market B buys at 104 play. Fees are 3 play.')
        card.append(choices(out, [
          { label: 'Check the profit', reply: 'Gap is 4, fees are 3, so profit is 1 play before delays.' },
          { label: 'Raise fees to 5', reply: 'With 5 in fees the trade loses 1 play. Fees decide it.' },
        ], 'arbitrage'), out)
        return
      }
      case 'contracts': {
        lead('A smart contract is a program on a blockchain that follows its rules automatically.')
        const steps = node('ol', '', 'gd-pg-steps')
        for (const t of ['An app builds a transaction for you.', 'Your wallet shows what it will do.', 'You approve or reject it.']) steps.append(node('li', t))
        const links = node('p', '', 'gd-pg-links')
        links.append('Want to learn the code? ')
        for (const [n, u] of [['Remix IDE', 'https://remix-ide.readthedocs.io/en/latest/run.html'], ['OpenZeppelin Wizard', 'https://docs.openzeppelin.com/wizard'], ['Solana Developers', 'https://solana.com/developers/docs/programs/build-first-program']]) {
          const a = node('a', n)
          a.href = u
          a.target = '_blank'
          a.rel = 'noopener noreferrer'
          links.append(a, ' ')
        }
        card.append(steps, choices(out, [
          { label: 'Review a practice transaction', reply: 'Swap 10 play USDC for play ETH. Network fee about 0.2 play. Approve only if this matches.' },
        ], 'contracts'), out, links)
        // Live main: Smart Contracts and Transaction Builder lab.
        const scBar = node('div', '', 'gd-pg-actions')
        for (const [label, tab] of [['Open Contract Explorer', 'explorer'], ['Open Transaction Builder', 'builder']] as const) {
          const b = button(label, 'gd-pg-action')
          b.onclick = () => void openContractsLab(b, tab)
          scBar.append(b)
        }
        card.append(scBar)
        return
      }
    }
  }

  async function openDesk(mode: 'spot' | 'perps', from: HTMLButtonElement) {
    mentor.setSpace(mode)
    say('enter', mode)
    armIdle()
    try {
      const { openSpotPerpsLab } = await import('./spotPerpsLab.ts')
      if (dlg.open) openSpotPerpsLab(mode, () => from.focus({ preventScroll: true }))
    } catch { mentorSay((mode === 'spot' ? 'Spot' : 'Perps') + ' desk could not open. Try again in a moment.') }
  }

  function tradingTab(k: 'spot' | 'perps' | 'defi', body: HTMLElement) {
    const out = result()
    if (k === 'spot') {
      body.append(node('p', 'Spot means you buy or sell the coin itself.', 'gd-pg-lead'))
      let coins = 0, cash = 1000
      const bal = node('p', '', 'gd-pg-tally')
      const paint = () => { bal.textContent = cash + ' play cash   ' + coins + ' play BTC' }
      paint()
      const row = node('div', '', 'gd-pg-actions')
      const buy = button('Buy 1 BTC at 100', 'gd-pg-action')
      buy.onclick = () => { if (cash >= 100) { cash -= 100; coins++ } paint(); out.textContent = 'Bought 1 play BTC. You own it now.'; say('action', 'spot'); armIdle() }
      const sell = button('Sell 1 BTC at 100', 'gd-pg-action')
      sell.onclick = () => { if (coins > 0) { coins--; cash += 100; out.textContent = 'Sold 1 play BTC.' } else out.textContent = 'You have no play BTC to sell yet.'; paint(); say('action', 'spot'); armIdle() }
      row.append(buy, sell)
      body.append(bal, row)
      const desk = button('Open Spot desk', 'gd-pg-action gd-pg-primary')
      desk.onclick = () => openDesk('spot', desk)
      body.append(desk, out)
    } else if (k === 'perps') {
      body.append(node('p', 'Perps follow the price without owning the coin.', 'gd-pg-lead'))
      const row = node('div', '', 'gd-pg-actions')
      for (const lev of [2, 5, 10]) {
        const b = button(lev + 'x leverage', 'gd-pg-action')
        b.onclick = () => {
          const drop = Math.round(100 / lev)
          out.textContent = 'At ' + lev + 'x, a ' + drop + '% move against you can wipe out the position.'
          say(lev >= 10 ? 'miss' : 'action', 'perps')
          armIdle()
        }
        row.append(b)
      }
      body.append(row)
      const desk = button('Open Perps desk', 'gd-pg-action gd-pg-primary')
      desk.onclick = () => openDesk('perps', desk)
      body.append(desk, out)
    } else {
      body.append(node('p', 'DeFi apps let you swap, add to pools, stake or lend.', 'gd-pg-lead'))
      let pooled = false
      const row = node('div', '', 'gd-pg-actions')
      const add = button('Add to pool', 'gd-pg-action')
      add.onclick = () => { pooled = true; out.textContent = 'You added 50 play to the pool and earn a share of fees.'; say('action', 'defi'); armIdle() }
      const rem = button('Remove from pool', 'gd-pg-action')
      rem.onclick = () => { out.textContent = pooled ? 'Removed. You got back 50 play plus a small fee share.' : 'Add to the pool first.'; say('action', 'defi'); pooled = false; armIdle() }
      const stake = button('Stake 20 play', 'gd-pg-action')
      stake.onclick = () => { out.textContent = 'Staked 20 play. It unlocks after a short wait.'; say('action', 'defi'); armIdle() }
      const lend = button('Lend 30 play', 'gd-pg-action')
      lend.onclick = () => { out.textContent = 'Lent 30 play. Borrowers pay interest, but check the risk.'; say('action', 'defi'); armIdle() }
      row.append(add, rem, stake, lend)
      body.append(row)
      const desk = button('Open DeFi desk', 'gd-pg-action gd-pg-primary')
      desk.onclick = () => openDefiDesk(desk)
      body.append(desk, out)
    }
  }

  async function openDefiDesk(from: HTMLButtonElement) {
    armIdle()
    try {
      const { openDefiLab } = await import('./defiLab.ts')
      if (dlg.open) openDefiLab('liquidity', () => from.focus({ preventScroll: true }))
    } catch { mentorSay('DeFi desk could not open. Try again in a moment.') }
  }

  async function openTokenStudio(from: HTMLButtonElement, tab: 'builder' | 'code' | 'launch') {
    mentor.setSpace('launchpad')
    armIdle()
    try {
      const { openTokenLab } = await import('./tokenLab.ts')
      if (dlg.open) openTokenLab(tab, () => from.focus({ preventScroll: true }))
    } catch { mentorSay('Token Studio could not open. Try again in a moment.') }
  }

  async function openContractsLab(from: HTMLButtonElement, tab: 'explorer' | 'builder') {
    mentor.setSpace('contracts')
    armIdle()
    try {
      const { openSmartContractsLab } = await import('./smartContractsLab.ts')
      if (dlg.open) openSmartContractsLab(tab, () => from.focus({ preventScroll: true }))
    } catch { mentorSay('Smart Contracts lab could not open. Try again in a moment.') }
  }

  async function openBrandLab(from: HTMLButtonElement, tab: 'profile' | 'posts') {
    mentor.setSpace('brand')
    armIdle()
    try {
      const { openPersonalBrandLab } = await import('./personalBrandLab.ts')
      if (dlg.open) openPersonalBrandLab(tab, () => from.focus({ preventScroll: true }))
    } catch { mentorSay('Personal Brand lab could not open. Try again in a moment.') }
  }

  dlg.showModal()
  if (start.space === 'chart') { showHome(); void openChart(undefined, start.chartMode, start.drillPillar) }
  else if (start.space === 'wallets') { showHome(); void openWallets() }
  else if (start.space === 'nft') { showHome(); void openNft() }
  else if (start.space && spaces.some(x => x.id === start.space)) {
    showSpace(start.space)
    if (start.tab && start.space === 'trading') board.querySelector<HTMLButtonElement>('.gd-pg-tab[data-k="' + start.tab + '"]')?.click()
  } else showHome()

  return new Promise(resolve => {
    dlg.onclose = () => {
      closed = true
      clearTimeout(idleTimer)
      document.removeEventListener('click', onDocClick, true)
      releasePeep()
      dlg.remove()
      resolve(null)
    }
  })
}
