import { node } from './fieldExercise.ts'
import { borrowRoom, healthFactor, MARKET, VAULTS } from './defiCore.ts'
import type { PlaygroundCategoryId } from './playgroundWorkspaceData.ts'

export type PlaygroundCategoryMeta = {
  id: PlaygroundCategoryId
  label: string
  short: string
}

// 13 clean, separate Playground sections. InfoFi is hidden from this directory.
export const PLAYGROUND_CATEGORIES: readonly PlaygroundCategoryMeta[] = [
  { id: 'risk', label: 'Trading', short: 'Trading' },
  { id: 'wallet', label: 'Wallets', short: 'Wallets' },
  { id: 'marketplace', label: 'NFT Marketplace', short: 'NFT Marketplace' },
  { id: 'token', label: 'Token Launchpad', short: 'Token Launchpad' },
  { id: 'agents', label: 'AI Agents', short: 'AI Agents' },
  { id: 'vibeCoding', label: 'Vibe Coding', short: 'Vibe Coding' },
  { id: 'daos', label: 'DAO', short: 'DAO' },
  { id: 'brand', label: 'Profile & Social Media / Personal Brand', short: 'Personal Brand' },
  { id: 'scams', label: 'Bug Bounty', short: 'Bug Bounty' },
  { id: 'airdrops', label: 'Airdrop Farming', short: 'Airdrop Farming' },
  { id: 'p2p', label: 'P2P', short: 'P2P' },
  { id: 'arbitrage', label: 'Arbitrage', short: 'Arbitrage' },
  { id: 'contracts', label: 'Smart Contracts', short: 'Smart Contracts' },
] as const

export const PLAYGROUND_LABELS: Record<PlaygroundCategoryId, string> = Object.fromEntries(
  PLAYGROUND_CATEGORIES.map(c => [c.id, c.label])
) as Record<PlaygroundCategoryId, string>

function mkBtn(text: string, onClick: () => void, cls = ''): HTMLButtonElement {
  const b = node('button', text, cls)
  b.type = 'button'
  b.onclick = onClick
  return b
}

function mkExtLink(label: string, href: string, note: string): HTMLLIElement {
  const li = document.createElement('li')
  const a = document.createElement('a')
  a.href = href
  a.target = '_blank'
  a.rel = 'noopener noreferrer'
  a.textContent = label
  li.append(a, document.createTextNode(' — ' + note))
  return li
}

/**
 * Trading Hub inside the Trading Playground section.
 * Four clean internal views: Spot, Perps, Chart Lab, and DeFi.
 */
export function mountTradingHub(
  host: HTMLElement,
  opts: {
    pause: () => void
    openDesk: (desk: 'spot' | 'perps') => void
  }
) {
  const hub = node('section', '', 'gd-trading-hub')
  hub.setAttribute('aria-label', 'Trading sections')

  const tabBar = node('div', '', 'gd-trading-tabs')
  tabBar.setAttribute('role', 'tablist')
  tabBar.setAttribute('aria-label', 'Trading views')

  const panel = node('div', '', 'gd-trading-panel')

  // --- 1. SPOT VIEW ---
  const spotView = node('div', '', 'gd-trading-view')
  spotView.append(
    node('h4', 'Spot trading · own the asset'),
    node('p', 'In Spot, you buy or sell the actual token at the current market price. There is no expiry date, no funding fee, and no liquidation price — your downside is limited to what you paid.'),
  )
  const spotDiff = node('p', 'Difference vs Perps: Spot uses 1× capital (you hold the coin). Perps use margin and leverage on a price contract.', 'gd-trading-note')
  const spotActions = node('div', '', 'gd-trading-actions')
  const openSpotBtn = mkBtn('Open Spot desk', async () => {
    opts.pause()
    const { openSpotPerpsLab } = await import('./spotPerpsLab.ts')
    openSpotPerpsLab('spot', () => openSpotBtn.focus({ preventScroll: true }))
  }, 'gd-trading-primary')
  const venuesBtn = mkBtn('Order book vs pool', async () => {
    opts.pause()
    const { openMarketVenuesPractice } = await import('./marketVenuesPractice.ts')
    openMarketVenuesPractice(() => venuesBtn.focus({ preventScroll: true }))
  })
  const researchBtn = mkBtn('Research a token', async () => {
    opts.pause()
    const { openTokenResearchPractice } = await import('./tokenResearchPractice.ts')
    openTokenResearchPractice(() => researchBtn.focus({ preventScroll: true }))
  })
  spotActions.append(openSpotBtn, venuesBtn, researchBtn)
  spotView.append(spotDiff, spotActions)

  // --- 2. PERPS VIEW ---
  const perpsView = node('div', '', 'gd-trading-view')
  perpsView.hidden = true
  perpsView.append(
    node('h4', 'Perps · leveraged price contracts'),
    node('p', 'Perpetual futures track an asset price without an expiry date. You post margin and pick leverage, pay or receive periodic funding rates, and face liquidation if the price moves too far against your position.'),
  )
  const levRow = node('div', '', 'gd-trading-lev')
  let lev = 5
  const levOut = node('p', '', 'gd-trading-metric')
  const updateLev = () => {
    const liqMove = (100 / lev).toFixed(1)
    const notional = 100 * lev
    levOut.textContent = '$100 play margin at ' + lev + '× = $' + notional + ' position · approx. ' + liqMove + '% adverse move risks liquidation (before fees & funding).'
  }
  const levButtons = [2, 5, 10].map(x => {
    const b = mkBtn(x + '×', () => {
      lev = x
      levButtons.forEach((btn, i) => btn.setAttribute('aria-pressed', String([2, 5, 10][i] === x)))
      updateLev()
    })
    b.setAttribute('aria-pressed', String(x === lev))
    return b
  })
  levRow.append(node('span', 'Practice leverage:'), ...levButtons)
  updateLev()
  const perpsActions = node('div', '', 'gd-trading-actions')
  const openPerpsBtn = mkBtn('Open Perps desk', async () => {
    opts.pause()
    const { openSpotPerpsLab } = await import('./spotPerpsLab.ts')
    openSpotPerpsLab('perps', () => openPerpsBtn.focus({ preventScroll: true }))
  }, 'gd-trading-primary')
  perpsActions.append(openPerpsBtn)
  perpsView.append(levRow, levOut, perpsActions)

  // --- 3. CHART LAB VIEW ---
  const chartView = node('div', '', 'gd-trading-view')
  chartView.hidden = true
  chartView.append(
    node('h4', 'Chart Lab · candles, patterns & Bar Replay'),
    node('p', 'Read live-style OHLCV candles across 9 timeframes (1m to YTD), replay the full chart candle by candle, inspect 22+ candlestick & 18+ chart patterns, and toggle MA, BB, RSI, MACD, and volume.'),
  )
  const chartActions = node('div', '', 'gd-trading-actions')
  const chartBtn = mkBtn('Open Chart Lab', async () => {
    opts.pause()
    const { openChartLab } = await import('./chartLab.ts')
    openChartLab(() => chartBtn.focus({ preventScroll: true }))
  }, 'gd-trading-primary')
  chartActions.append(chartBtn)
  chartView.append(chartActions)

  // --- 4. DEFI VIEW (Liquidity Pools, Staking, Lending & Borrowing, Simple Tokenomics) ---
  const defiView = node('div', '', 'gd-trading-view')
  defiView.hidden = true
  defiView.append(
    node('h4', 'DeFi · pools, staking, lending & tokenomics'),
    node('p', 'Practice core decentralized finance mechanics with play money. No real wallet or chain transaction is sent.'),
  )

  const defiNav = node('div', '', 'gd-defi-subtabs')
  defiNav.setAttribute('role', 'tablist')
  defiNav.setAttribute('aria-label', 'DeFi practice topics')

  // 4a. Liquidity Pools (add/remove)
  const lpPanel = node('div', '', 'gd-defi-panel')
  let lpDeposited = 0
  const poolTotal = 10_000
  const lpStat = node('p', '', 'gd-trading-metric')
  const renderLp = () => {
    const share = lpDeposited > 0 ? ((lpDeposited / (poolTotal + lpDeposited)) * 100).toFixed(2) : '0.00'
    const estFee = (lpDeposited * 0.003 * 4).toFixed(2)
    lpStat.textContent = 'Your LP position: $' + lpDeposited + ' (50% USDC / 50% ETH) · Pool share: ' + share + '% · Est. sample fee earned: $' + estFee + '.'
  }
  renderLp()
  const lpBtns = node('div', '', 'gd-trading-actions')
  lpBtns.append(
    mkBtn('Add $200 liquidity', () => { lpDeposited += 200; renderLp() }),
    mkBtn('Remove $200', () => { lpDeposited = Math.max(0, lpDeposited - 200); renderLp() }),
    mkBtn('Compare swap vs pool', async () => {
      opts.pause()
      const { openMarketVenuesPractice } = await import('./marketVenuesPractice.ts')
      openMarketVenuesPractice()
    }),
  )
  lpPanel.append(
    node('p', 'Liquidity pools let traders swap without an order book. LPs earn a slice of swap fees (e.g. 0.3%), but if token prices diverge sharply, impermanent loss can leave you with less value than simply holding.'),
    lpStat,
    lpBtns,
  )

  // 4b. Staking
  const stakePanel = node('div', '', 'gd-defi-panel')
  stakePanel.hidden = true
  const stakeVaults = VAULTS.filter(v => v.id === 'eth-stake' || v.id === 'sol-stake' || v.id === 'near-stake')
  let stakeIdx = 0
  let stakedUsd = 0
  const stakeOut = node('p', '', 'gd-trading-metric')
  const stakeNote = node('p', '', 'gd-trading-note')
  const renderStake = () => {
    const v = stakeVaults[stakeIdx]
    const yearly = ((stakedUsd * v.apy) / 100).toFixed(2)
    stakeOut.textContent = v.name + ' (' + v.apy + '% APY · ' + v.risk + ' risk) · Staked: $' + stakedUsd + ' · Est. yearly yield: $' + yearly + '.'
    stakeNote.textContent = v.how
  }
  const stakePick = node('div', '', 'gd-trading-actions')
  const stakeTabBtns = stakeVaults.map((v, i) => {
    const b = mkBtn(v.tok + ' (' + v.apy + '%)', () => {
      stakeIdx = i
      stakeTabBtns.forEach((btn, idx) => btn.setAttribute('aria-pressed', String(idx === i)))
      renderStake()
    })
    b.setAttribute('aria-pressed', String(i === 0))
    return b
  })
  stakePick.append(...stakeTabBtns)
  const stakeOps = node('div', '', 'gd-trading-actions')
  stakeOps.append(
    mkBtn('Stake $100 play', () => { stakedUsd += 100; renderStake() }),
    mkBtn('Unstake $100', () => { stakedUsd = Math.max(0, stakedUsd - 100); renderStake() }),
  )
  renderStake()
  stakePanel.append(stakePick, stakeOut, stakeNote, stakeOps)

  // 4c. Lending & Borrowing
  const lendPanel = node('div', '', 'gd-defi-panel')
  lendPanel.hidden = true
  let collateralUsd = 1000
  let borrowedUsd = 300
  let dropSimulated = false
  const lendOut = node('p', '', 'gd-trading-metric')
  const lendWarn = node('p', '', 'gd-trading-note')
  const renderLend = () => {
    const effectiveColl = dropSimulated ? collateralUsd * 0.85 : collateralUsd
    const coll = [{ tok: 'ETH' as const, usd: effectiveColl }]
    const room = borrowRoom(coll, borrowedUsd)
    const hf = healthFactor(coll, borrowedUsd)
    const hfText = Number.isFinite(hf) ? hf.toFixed(2) : '∞'
    lendOut.textContent = 'Collateral: $' + effectiveColl.toFixed(0) + ' ETH (LTV ' + Math.round(MARKET.ETH.ltv * 100) + '%) · Borrowed: $' + borrowedUsd + ' USDC · Borrow room: $' + room.toFixed(0) + ' · Health factor: ' + hfText
    lendWarn.textContent = hf < 1
      ? 'Health factor is below 1.00 — this practice position would be liquidated.'
      : hf < 1.3
        ? 'Caution: close to liquidation threshold. Repay debt or add collateral.'
        : 'Healthy buffer. Keep health factor comfortably above 1.00 in case collateral drops.'
  }
  const lendOps = node('div', '', 'gd-trading-actions')
  lendOps.append(
    mkBtn('Borrow +$150', () => {
      const max = borrowRoom([{ tok: 'ETH', usd: collateralUsd }], borrowedUsd)
      if (max >= 150) borrowedUsd += 150
      renderLend()
    }),
    mkBtn('Repay $150', () => { borrowedUsd = Math.max(0, borrowedUsd - 150); renderLend() }),
    mkBtn('Simulate −15% ETH drop', () => { dropSimulated = !dropSimulated; renderLend() }),
  )
  renderLend()
  lendPanel.append(
    node('p', 'DeFi lending is over-collateralized: you lock ETH to borrow USDC up to the loan-to-value (LTV) cap. If collateral falls too far, the protocol sells it to cover the loan.'),
    lendOut,
    lendWarn,
    lendOps,
  )

  // 4d. Simple Tokenomics
  const tokPanel = node('div', '', 'gd-defi-panel')
  tokPanel.hidden = true
  let circulatingPct = 35
  const maxSupply = 1_000_000
  const price = 2
  const tokOut = node('p', '', 'gd-trading-metric')
  const tokNote = node('p', '', 'gd-trading-note')
  const renderTok = () => {
    const circ = Math.round((maxSupply * circulatingPct) / 100)
    const locked = maxSupply - circ
    const mcap = circ * price
    const fdv = maxSupply * price
    tokOut.textContent = 'Price: $' + price + ' · Circulating: ' + circulatingPct + '% (' + circ.toLocaleString() + ') · Locked/vesting: ' + locked.toLocaleString() + ' · Market Cap: $' + mcap.toLocaleString() + ' · FDV: $' + fdv.toLocaleString()
    tokNote.textContent = circulatingPct < 25
      ? 'Low float, high FDV: future token unlocks can add heavy sell pressure.'
      : circulatingPct > 70
        ? 'Most supply is already circulating, so unlock dilution is lower.'
        : 'Moderate float: check the vesting schedule to see when team and investor tokens unlock.'
  }
  const tokBtns = node('div', '', 'gd-trading-actions')
  const floatPicks = [15, 35, 80].map(pct => {
    const b = mkBtn(pct + '% circulating', () => {
      circulatingPct = pct
      floatPicks.forEach((btn, i) => btn.setAttribute('aria-pressed', String([15, 35, 80][i] === pct)))
      renderTok()
    })
    b.setAttribute('aria-pressed', String(pct === circulatingPct))
    return b
  })
  tokBtns.append(...floatPicks)
  renderTok()
  tokPanel.append(
    node('p', 'Tokenomics checks who holds the supply and when locked tokens unlock. Compare Market Cap (circulating × price) against FDV (max supply × price).'),
    tokBtns,
    tokOut,
    tokNote,
  )

  const defiTabs: [string, HTMLElement][] = [
    ['Liquidity pools', lpPanel],
    ['Staking', stakePanel],
    ['Lending & borrowing', lendPanel],
    ['Simple tokenomics', tokPanel],
  ]
  const defiTabBtns = defiTabs.map(([label], idx) => {
    const b = mkBtn(label, () => {
      defiTabs.forEach(([, v], i) => {
        v.hidden = i !== idx
        defiTabBtns[i].setAttribute('aria-selected', String(i === idx))
      })
    })
    b.setAttribute('role', 'tab')
    b.setAttribute('aria-selected', String(idx === 0))
    return b
  })
  defiNav.append(...defiTabBtns)
  defiView.append(defiNav, lpPanel, stakePanel, lendPanel, tokPanel)

  // Wire top-level Trading tabs: Spot | Perps | Chart Lab | DeFi
  const tradingViews: [string, HTMLElement][] = [
    ['Spot', spotView],
    ['Perps', perpsView],
    ['Chart Lab', chartView],
    ['DeFi', defiView],
  ]
  const tabBtns = tradingViews.map(([label], idx) => {
    const b = mkBtn(label, () => {
      tradingViews.forEach(([, v], i) => {
        v.hidden = i !== idx
        tabBtns[i].setAttribute('aria-selected', String(i === idx))
      })
    })
    b.setAttribute('role', 'tab')
    b.setAttribute('aria-selected', String(idx === 0))
    return b
  })
  tabBar.append(...tabBtns)
  panel.append(spotView, perpsView, chartView, defiView)
  hub.append(tabBar, panel)
  host.append(hub)
}

/**
 * Non-technical Smart Contracts overview + external Solidity/Rust learning sites.
 * Attached inside the Smart Contracts workspace so we do not build a full coding lab.
 */
export function buildSmartContractsLearnSection(): HTMLElement {
  const box = node('section', '', 'pws-learn-box')
  box.append(
    node('h3', 'Non-technical guide & external coding resources'),
    node('p', 'A smart contract is a program stored on a blockchain that runs automatically when a transaction calls one of its functions. You do not need to write code to understand transaction building: always verify the recipient contract address, the action being called, and the fee before confirming.', 'pws-help'),
    node('p', 'Want to learn Solidity (Ethereum/EVM) or Rust (Solana) later? Use these official external learning sites instead of a built-in coding lab:', 'pws-help'),
  )
  const list = document.createElement('ul')
  list.className = 'pws-ext-list'
  list.append(
    mkExtLink('Remix IDE — Deploy & Run Transactions', 'https://remix-ide.readthedocs.io/en/latest/run.html', 'Browser sandbox for testing Solidity contracts step by step.'),
    mkExtLink('OpenZeppelin Contracts Wizard', 'https://docs.openzeppelin.com/wizard', 'Standard audited ERC-20 & ERC-721 templates with plain toggles.'),
    mkExtLink('Solana Developers — Build Your First Program', 'https://solana.com/developers/docs/programs/build-first-program', 'Official starter guide for Solana programs in Rust.'),
  )
  box.append(list)
  return box
}

/**
 * Dedicated workspaces for the 4 newly separated Playground categories:
 * Vibe Coding, Profile & Social Media / Personal Brand, P2P, and Arbitrage.
 */
export function mountPlaygroundExtraWorkspace(
  kind: 'vibeCoding' | 'brand' | 'p2p' | 'arbitrage',
  content: HTMLElement,
  announce: (msg: string, cue?: string) => void,
  recap: (type: string) => void,
) {
  if (kind === 'vibeCoding') {
    const goalSelect = document.createElement('select')
    goalSelect.setAttribute('aria-label', 'Starter app goal')
    for (const g of [
      'Simple invoice tracker (local fake data)',
      'Event RSVP page (mobile-first)',
      'Study flashcard helper (no sign-in)',
    ]) goalSelect.add(new Option(g))
    const goalLabel = node('label', '1. Pick one small app goal')
    goalLabel.append(goalSelect)

    const checks: [string, boolean][] = [
      ['Build one tiny screen at a time instead of everything at once', true],
      ['Test with fake sample data before connecting real accounts', true],
      ['Never paste private keys, seed phrases, or API secrets into prompts', true],
      ['Check mobile layout (390px) before sharing publicly', false],
    ]
    const inputs = checks.map(([text, def]) => {
      const l = node('label', '', 'pws-check-row')
      const i = document.createElement('input')
      i.type = 'checkbox'
      i.checked = def
      l.append(i, node('span', text))
      return { l, i }
    })

    const preview = node('p', '', 'pws-help')
    const checkBtn = mkBtn('Review vibe-coding prompt plan', () => {
      const checkedCount = inputs.filter(x => x.i.checked).length
      if (checkedCount < 4) {
        announce('Check all 4 safety & scope rules — especially mobile check and keeping secrets out of prompts.', 'Small, tested prompts prevent messy apps.')
        return
      }
      preview.textContent = 'Ready prompt brief for “' + goalSelect.value + '”: single screen, fake data first, zero secrets, mobile verified.'
      announce('Prompt plan looks clean and safe to prototype in a tool like Cursor.', 'Review every generated screen on your phone before sharing.')
      recap('vibeCoding')
    })

    const links = document.createElement('ul')
    links.className = 'pws-ext-list'
    links.append(
      mkExtLink('Cursor CLI & AI coding docs', 'https://cursor.com/cli', 'Prompt-driven prototyping workflows.'),
    )

    content.append(
      node('strong', 'Build prototypes with plain English — separate from AI Agents'),
      node('p', 'Vibe coding means describing what you want in simple language and iterating in tiny steps. AI Agents run autonomous workflows; Vibe Coding is you directing an AI builder to create an app.', 'pws-help'),
      goalLabel,
      ...inputs.map(x => x.l),
      checkBtn,
      preview,
      links,
    )
    return
  }

  if (kind === 'brand') {
    const bioInput = document.createElement('input')
    bioInput.type = 'text'
    bioInput.value = 'Building Web3 learning tools · Sharing simple notes on crypto safety'
    bioInput.setAttribute('aria-label', 'Practice bio line')
    const bioLabel = node('label', 'Draft a clear one-line bio (no hype or private info)')
    bioLabel.append(bioInput)

    const featuredSelect = document.createElement('select')
    featuredSelect.setAttribute('aria-label', 'Pinned or Featured item')
    for (const item of [
      'Live product demo link',
      'Case study or helpful guide thread',
      'Portfolio showcase (no personal address or phone)',
    ]) featuredSelect.add(new Option(item))
    const featuredLabel = node('label', 'Choose your Featured / Pinned proof of work')
    featuredLabel.append(featuredSelect)

    const reviewBtn = mkBtn('Check profile clarity', () => {
      const bio = bioInput.value.trim()
      if (bio.length < 15) {
        announce('Add a bit more detail so visitors know what you build or share.', 'Clear bios say what you do in one plain sentence.')
        return
      }
      if (/guaranteed|100x|dm for alpha/i.test(bio)) {
        announce('Remove hype phrases like guaranteed or 100x — they look like spam.', 'Keep your profile honest and practical.')
        return
      }
      announce('Clean profile check passed · Featured item: ' + featuredSelect.value + '. Nothing was posted online.', 'Consistent proof of work beats noisy threads.')
      recap('brand')
    })

    const deskBtn = mkBtn('Open full Personal Brand studio', async () => {
      const { openBrandDesk } = await import('./brandPractice.ts')
      openBrandDesk(deskBtn)
    })

    const links = document.createElement('ul')
    links.className = 'pws-ext-list'
    links.append(
      mkExtLink('X — Customize your profile', 'https://help.x.com/en/managing-your-account/how-to-customize-your-profile', 'Bio, banner, pinned post basics.'),
      mkExtLink('LinkedIn — Featured section guide', 'https://www.linkedin.com/help/linkedin/answer/a552452/featured-section-on-your-profile-faqs', 'Pinning real work samples cleanly.'),
    )

    content.append(
      node('strong', 'Profile & Social Media / Personal Brand'),
      node('p', 'Practice writing a clear profile, picking proof-of-work links, and reviewing posts before anything goes live. No social account is connected.', 'pws-help'),
      bioLabel,
      featuredLabel,
      node('div', '', 'pws-row'),
    )
    content.lastElementChild?.append(reviewBtn, deskBtn)
    content.append(links)
    return
  }

  if (kind === 'p2p') {
    const merchants = [
      { name: 'KanoDesk_Verified', rate: '99.4% completion · 1,240 orders', spread: '$1.008 / USDT', safe: true },
      { name: 'FastCash_New99', rate: '61.0% completion · 4 orders · asks to move to WhatsApp', spread: '$0.970 / USDT', safe: false },
    ]
    let picked = 0
    let paidConfirmedInBank = false
    const merchantRow = node('div', '', 'pws-row')
    const info = node('p', '', 'pws-help')
    const renderMerchant = () => {
      const m = merchants[picked]
      info.textContent = m.name + ' · ' + m.rate + ' · Quote: ' + m.spread
    }
    const mBtns = merchants.map((m, idx) => {
      const b = mkBtn(m.name, () => {
        picked = idx
        paidConfirmedInBank = false
        mBtns.forEach((btn, i) => btn.setAttribute('aria-pressed', String(i === idx)))
        renderMerchant()
      })
      b.setAttribute('aria-pressed', String(idx === 0))
      return b
    })
    merchantRow.append(...mBtns)
    renderMerchant()

    const checkBank = mkBtn('Verify settled funds in your own bank app', () => {
      if (!merchants[picked].safe) {
        announce('Warning: this counterparty has low completion and asks to leave escrow. Pick a verified merchant and stay inside escrow.', 'Never trade off-platform or trust a screenshot.')
        return
      }
      paidConfirmedInBank = true
      announce('Bank app shows cleared funds matching the buyer’s verified name. Now you can safely release escrow.', 'Always confirm cleared balance directly in your own banking app.')
    })

    const releaseBtn = mkBtn('Release play-money escrow', () => {
      if (!merchants[picked].safe) {
        announce('Blocked: do not release to an unverified off-escrow counterparty.', 'Check completion rate and stay inside platform escrow.')
        return
      }
      if (!paidConfirmedInBank) {
        announce('Stop: a payment screenshot can be faked. Verify settled funds in your own bank app first.', 'Never release escrow based on a chat screenshot alone.')
        return
      }
      announce('Practice P2P trade completed safely inside escrow. No real money moved.', 'Good habit: verify payer name and cleared settlement before every release.')
      recap('p2p')
    })

    const links = document.createElement('ul')
    links.className = 'pws-ext-list'
    links.append(
      mkExtLink('Binance P2P marketplace reference', 'https://p2p.binance.com/en/trade/all-payments/USDT', 'See how escrow limits and completion rates look.'),
      mkExtLink('Bybit P2P safety guide', 'https://www.bybit.com/en/learn/bybit-p2p-guide/what-is-bybit-p2p', 'Step-by-step escrow and verification flow.'),
    )

    content.append(
      node('strong', 'P2P escrow & settlement safety'),
      node('p', 'Peer-to-peer trading connects buyers and sellers directly while the platform locks crypto in escrow. Compare completion rate, verify the payer name matches, and confirm settled funds in your own bank app before releasing.', 'pws-help'),
      merchantRow,
      info,
      node('div', '', 'pws-row'),
    )
    content.lastElementChild?.append(checkBank, releaseBtn)
    content.append(links)
    return
  }

  // kind === 'arbitrage' (broader than stablecoin only)
  const scenarios = [
    { name: 'CEX vs DEX · ETH', buy: 3000, sell: 3036, feePct: 0.4, gasUsd: 8, slipPct: 0.35, note: 'Ethereum L1 gas + DEX slippage can wipe out small gaps.' },
    { name: 'Cross-exchange Spot · BTC', buy: 92000, sell: 92450, feePct: 0.2, gasUsd: 12, slipPct: 0.15, note: 'Withdrawal confirmation delays can erase the spread before coins arrive.' },
    { name: 'DEX-to-DEX Pool · SOL', buy: 180, sell: 182.2, feePct: 0.5, gasUsd: 0.05, slipPct: 0.6, note: 'Thin pools move quickly — MEV bots often beat manual trades.' },
    { name: 'Stablecoin Peg · USDC / USDT', buy: 0.994, sell: 1.000, feePct: 0.15, gasUsd: 2, slipPct: 0.1, note: 'A stablecoin below $1 may reflect real depeg risk, not free profit.' },
  ]
  let scIdx = 0
  const sizeInput = document.createElement('input')
  sizeInput.type = 'number'
  sizeInput.min = '100'
  sizeInput.max = '10000'
  sizeInput.step = '100'
  sizeInput.value = '1000'
  sizeInput.setAttribute('aria-label', 'Practice trade size in USD')
  const sizeLabel = node('label', 'Practice trade size ($100–$10,000 play money)')
  sizeLabel.append(sizeInput)

  const out = node('p', '', 'pws-help')
  const scRow = node('div', '', 'pws-row')
  const calc = () => {
    const sc = scenarios[scIdx]
    const size = Math.max(100, Math.min(10000, Number(sizeInput.value) || 1000))
    const grossPct = ((sc.sell - sc.buy) / sc.buy) * 100
    const grossUsd = size * (grossPct / 100)
    const feesUsd = size * (sc.feePct / 100) + sc.gasUsd
    const slipUsd = size * (sc.slipPct / 100)
    const netUsd = grossUsd - feesUsd - slipUsd
    out.textContent = sc.name + ' · Gross spread: ' + grossPct.toFixed(2) + '% ($' + grossUsd.toFixed(2) + ') − Fees/gas: $' + feesUsd.toFixed(2) + ' − Slippage: $' + slipUsd.toFixed(2) + ' = Net est.: ' + (netUsd >= 0 ? '+$' : '−$') + Math.abs(netUsd).toFixed(2) + '. ' + sc.note
    return netUsd
  }
  const scBtns = scenarios.map((sc, idx) => {
    const b = mkBtn(sc.name, () => {
      scIdx = idx
      scBtns.forEach((btn, i) => btn.setAttribute('aria-pressed', String(i === idx)))
      calc()
    })
    b.setAttribute('aria-pressed', String(idx === 0))
    return b
  })
  scRow.append(...scBtns)
  sizeInput.oninput = () => { calc() }
  calc()

  const testArbBtn = mkBtn('Run net-spread check', () => {
    const net = calc()
    announce(
      net > 0
        ? 'Positive paper spread (+$' + net.toFixed(2) + '), but transfer delay or price movement can still flip it negative in live markets.'
        : 'Negative after costs (−$' + Math.abs(net).toFixed(2) + '). Gross price gaps often disappear once fees, gas, and slippage are counted.',
      'Always subtract fees, gas, slippage, and settlement delay before assuming an arbitrage profit.'
    )
    recap('arbitrage')
  })

  content.append(
    node('strong', 'Arbitrage · beyond stablecoins'),
    node('p', 'Arbitrage compares price gaps across exchanges, DEX pools, and pairs (ETH, BTC, SOL, and stablecoins). Real arbitrage must beat trading fees, network gas, slippage, and transfer time.', 'pws-help'),
    scRow,
    sizeLabel,
    out,
    testArbBtn,
  )
}
