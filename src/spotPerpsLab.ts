import {marketSource} from './marketProviderUI.ts'
import { beginStandalonePractice, finishStandalonePractice } from './track.ts'
import { marketCatalogButton, marketPriceText } from './marketCatalog.ts'
// Grind District Spot & Perps Practice Lab
// Realistic Binance/Bybit-inspired practice exchange (no brand logos or names).
// Practice only · Play money. Zero real orders, zero prediction markets.
import { liveChange, livePrice } from './livePrices.ts'
import './spotPerpsLab.css'
import { bindTradingTheme } from './tradingTheme.ts'

export type ExchangeMode = 'spot' | 'perps'

type PairDef = {
  symbol: string
  base: string
  label?: string
  cgId?: string
  quote: 'USDT'
  anchor: number
  tick: number
  qtyStep: number
  fundingPct: number
}

const PAIRS: PairDef[] = [
  { symbol: 'BTC/USDT', base: 'BTC', quote: 'USDT', anchor: 88400, tick: 1, qtyStep: 0.0001, fundingPct: 0.01 },
  { symbol: 'ETH/USDT', base: 'ETH', quote: 'USDT', anchor: 3180, tick: 0.1, qtyStep: 0.001, fundingPct: 0.0085 },
  { symbol: 'SOL/USDT', base: 'SOL', quote: 'USDT', anchor: 192, tick: 0.01, qtyStep: 0.01, fundingPct: 0.012 },
  { symbol: 'BNB/USDT', base: 'BNB', quote: 'USDT', anchor: 645, tick: 0.05, qtyStep: 0.01, fundingPct: 0.009 },
  { symbol: 'LINK/USDT', base: 'LINK', quote: 'USDT', anchor: 19.4, tick: 0.005, qtyStep: 0.1, fundingPct: 0.011 },
]

const TAKER_FEE = 0.001 // 0.10% spot taker
const MAKER_FEE = 0.0005 // 0.05% spot maker & perp fee
const MMR = 0.005 // 0.5% isolated maintenance margin rate
const INITIAL_USDT = 10_000

type SpotOrder = {
  id: string
  symbol: string
  base: PairDef['base']
  side: 'buy' | 'sell'
  price: number
  qty: number
  reservedUsdt: number
  createdAt: string
}

type SpotFill = {
  id: string
  symbol: string
  side: 'buy' | 'sell'
  orderType: 'Market' | 'Limit'
  price: number
  qty: number
  feeUsdt: number
  status: 'Filled' | 'Cancelled'
  time: string
}

type Holding = {
  qty: number
  avgEntry: number
}

type PerpPosition = {
  id: string
  symbol: string
  base: PairDef['base']
  side: 'long' | 'short'
  leverage: number
  entryPrice: number
  margin: number
  notional: number
  qty: number
  liqPrice: number
  openedAt: string
}

type PerpLimitOrder = {
  id: string
  symbol: string
  base: PairDef['base']
  side: 'long' | 'short'
  leverage: number
  price: number
  margin: number
  createdAt: string
}

type PerpHistoryRow = {
  id: string
  symbol: string
  side: 'long' | 'short'
  leverage: number
  entryPrice: number
  exitPrice: number
  margin: number
  pnl: number
  status: 'Closed' | 'Liquidated' | 'Cancelled'
  time: string
}

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, text = '', cls = ''): HTMLElementTagNameMap[K] => {
  const n = document.createElement(tag)
  if (cls) n.className = cls
  if (text) n.textContent = text
  return n
}

function nowLabel(): string {
  const d = new Date()
  return d.toTimeString().slice(0, 8)
}

function fmtPrice(v: number, pair: PairDef): string {
  if (pair.cgId) return marketPriceText(v)
  const dec = pair.tick >= 1 ? 2 : pair.tick >= 0.05 ? 2 : 3
  return v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec })
}

function fmtUsd(v: number): string {
  return '$' + v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function fmtQty(v: number, pair: PairDef): string {
  const dec = pair.qtyStep <= 0.0001 ? 4 : pair.qtyStep <= 0.001 ? 3 : 2
  return v.toFixed(dec)
}

function calcLiqPrice(side: 'long' | 'short', entry: number, leverage: number): number {
  if (entry <= 0 || leverage <= 0) return 0
  if (side === 'long') {
    return Math.max(Number.MIN_VALUE, entry * (1 - (1 / leverage) + MMR))
  }
  return entry * (1 + (1 / leverage) - MMR)
}

function uid(prefix: string): string {
  return prefix + '-' + Math.random().toString(36).slice(2, 7).toUpperCase()
}

// Persistent session-level play state so switching between Spot, Perps & Chart Lab keeps balances & positions.
const state = {
  usdt: INITIAL_USDT,
  holdings: {
    BTC: { qty: 0, avgEntry: 0 },
    ETH: { qty: 0, avgEntry: 0 },
    SOL: { qty: 0, avgEntry: 0 },
    BNB: { qty: 0, avgEntry: 0 },
    LINK: { qty: 0, avgEntry: 0 },
  } as Record<PairDef['base'], Holding>,
  spotOrders: [] as SpotOrder[],
  spotHistory: [] as SpotFill[],
  perpPositions: [] as PerpPosition[],
  perpOrders: [] as PerpLimitOrder[],
  perpHistory: [] as PerpHistoryRow[],
  prices: Object.fromEntries(PAIRS.map(p => [p.base, livePrice(p.base) ?? p.anchor])) as Record<PairDef['base'], number>,
  prevPrices: Object.fromEntries(PAIRS.map(p => [p.base, livePrice(p.base) ?? p.anchor])) as Record<PairDef['base'], number>,
  changes: Object.fromEntries(PAIRS.map(p => [p.base, liveChange(p.base) ?? (p.base === 'BTC' ? 1.84 : p.base === 'ETH' ? -0.92 : 2.41)])) as Record<PairDef['base'], number>,
  cuesShown: new Set<string>(),
}

function resetPlayAccount() {
  state.usdt = INITIAL_USDT
  for (const p of PAIRS) state.holdings[p.base] = { qty: 0, avgEntry: 0 }
  state.spotOrders = []
  state.spotHistory = []
  state.perpPositions = []
  state.perpOrders = []
  state.perpHistory = []
}

async function refreshPairPrices(): Promise<void> {
  // Prefer already-loaded livePrices; otherwise pull from /api/track?op=prices (same edge cache as Chart Lab).
  let gotAny = false
  for (const p of PAIRS) {
    const lp = livePrice(p.base)
    if (lp && lp > 0) {
      state.prices[p.base] = lp
      const ch = liveChange(p.base)
      if (typeof ch === 'number' && Number.isFinite(ch)) state.changes[p.base] = ch
      gotAny = true
    }
  }
  if (gotAny) return
  try {
    const r = await fetch('/api/track?op=prices', { signal: AbortSignal.timeout(4500) })
    if (r.ok) {
      const data = (await r.json()) as { prices?: { s: string; last: number; open?: number }[] }
      for (const row of data.prices ?? []) {
        const match = PAIRS.find(p => p.base === row.s?.toUpperCase())
        if (match && row.last > 0) {
          state.prices[match.base] = row.last
          if (row.open && row.open > 0) state.changes[match.base] = (row.last / row.open - 1) * 100
        }
      }
    }
  } catch {
    // Clean fallback: keep realistic anchor prices
  }
}

export function openSpotPerpsLab(initialMode: ExchangeMode = 'spot', onClose?: () => void): void {
  document.querySelector('dialog.gd-sp-lab')?.remove()

  let mode: ExchangeMode = initialMode
  let pair: PairDef = PAIRS[0]
  let side: 'buy' | 'sell' = 'buy' // buy=Buy/Long, sell=Sell/Short
  let orderType: 'market' | 'limit' = 'market'
  let leverage = 5
  let bottomTab: string = mode === 'spot' ? 'openOrders' : 'positions'

  const dlg = document.createElement('dialog')
  dlg.className = 'gd-sp-lab'
  dlg.setAttribute('aria-label', 'Spot and Perps Practice Lab')

  // --- Header ---
  const head = el('div', '', 'sp-head')
  const headLeft = el('div', '', 'sp-head-left')

  const modeTabs = el('div', '', 'sp-mode-tabs')
  modeTabs.setAttribute('role', 'tablist')
  modeTabs.setAttribute('aria-label', 'Exchange practice mode')
  const spotModeBtn = el('button', 'Spot', 'sp-mode-tab')
  spotModeBtn.type = 'button'
  spotModeBtn.setAttribute('role', 'tab')
  const perpsModeBtn = el('button', 'Perps', 'sp-mode-tab')
  perpsModeBtn.type = 'button'
  perpsModeBtn.setAttribute('role', 'tab')
  modeTabs.append(spotModeBtn, perpsModeBtn)

  const chartJumpBtn = el('button', 'Chart Lab ↗', 'sp-chart-jump')
  chartJumpBtn.type = 'button'
  chartJumpBtn.onclick = async () => {
    dlg.close()
    const { openChartLab } = await import('./chartLab.ts')
    openChartLab(onClose)
  }

  const badge = el('span', 'Practice only · Play money', 'sp-practice-badge')
  headLeft.append(modeTabs, chartJumpBtn, badge)

  const headRight = el('div', '', 'sp-head-right')
  const themeCtrl = bindTradingTheme(dlg)
  dlg.addEventListener('close', () => themeCtrl.dispose(), { once: true })
  const balPill = el('div', '', 'sp-bal-pill')
  const resetBtn = el('button', 'Reset', 'sp-reset-btn')
  resetBtn.type = 'button'
  resetBtn.title = 'Reset play balance to $10,000 USDT'
  const closeBtn = el('button', '×', 'sp-close-btn')
  closeBtn.type = 'button'
  closeBtn.setAttribute('aria-label', 'Close trading lab')
  headRight.append(themeCtrl.toggle, balPill, resetBtn, closeBtn)
  head.append(headLeft, headRight)

  // --- Ticker Strip ---
  const ticker = el('section', '', 'sp-ticker')
  const tickerLeft = el('div', '', 'sp-ticker-left')
  const pairSel = el('select', '', 'sp-pair-select')
  pairSel.setAttribute('aria-label', 'Trading pair')
  for (const p of PAIRS) {
    const opt = document.createElement('option')
    opt.value = p.symbol
    opt.textContent = p.cgId ? (p.label??p.base)+' · '+p.cgId : p.symbol
    pairSel.append(opt)
  }
  const priceBlock = el('div', '', 'sp-price-block')
  const lastPriceEl = el('span', '', 'sp-last-price')
  const chgEl = el('span', '', 'sp-chg')
  priceBlock.append(lastPriceEl, chgEl)

  const metaStats = el('div', '', 'sp-meta-stats')
  const chooseMarket=marketCatalogButton('All coins',(asset,quote)=>{
    const key='cg:'+asset.id
    let found=PAIRS.find(p=>p.base===key)
    if(!found){
      found={symbol:asset.sym+'/USDT · '+asset.id,base:key,label:asset.sym,cgId:asset.id,quote:'USDT',anchor:quote.usd,tick:quote.usd*0.0001,qtyStep:0.0001,fundingPct:0.01}
      PAIRS.push(found)
      state.holdings[key]={qty:0,avgEntry:0}
      state.prices[key]=quote.usd;state.prevPrices[key]=quote.usd;state.changes[key]=quote.chg??0
    }else{
      state.prevPrices[key]=state.prices[key];state.prices[key]=quote.usd;state.changes[key]=quote.chg??0
    }
    if(![...pairSel.options].some(o=>o.value===found!.symbol))pairSel.add(new Option(asset.sym+' · '+asset.name,found.symbol))
    pairSel.value=found.symbol;pairSel.dispatchEvent(new Event('change'))
  })
  tickerLeft.append(pairSel, chooseMarket, priceBlock, metaStats)

  const simBar = el('div', '', 'sp-sim-bar')
  simBar.append(el('span', 'Sim tick:', 'sp-sim-lbl'))
  const nudgePcts = [-5, -1, 1, 5] as const
  for (const pct of nudgePcts) {
    const b = el('button', (pct > 0 ? '+' : '') + pct + '%', 'sp-nudge-btn ' + (pct > 0 ? 'up' : 'dn'))
    b.type = 'button'
    b.title = 'Simulate a ' + pct + '% price move in play mode'
    b.onclick = () => {
      nudgePrice(pair.base, pct / 100)
    }
    simBar.append(b)
  }
  ticker.append(tickerLeft, simBar)

  // --- Scrollable Main Body ---
  const scroll = el('div', '', 'sp-scroll')
  const grid = el('div', '', 'sp-grid')

  // Left Card: Order Book
  const bookCard = el('section', '', 'sp-card')
  const bookHead = el('div', '', 'sp-book-head')
  bookHead.append(el('span', 'Order Book', 'sp-book-title'), el('span', 'Tap price to set Limit', 'sp-book-hint'))
  const bookCols = el('div', '', 'sp-book-cols')
  const bookColPrice = el('span', 'Price (USDT)')
  const bookColSize = el('span', 'Size (BTC)')
  const bookColTotal = el('span', 'Total')
  bookCols.append(bookColPrice, bookColSize, bookColTotal)
  const asksBox = el('div', '', 'sp-book-rows')
  const spreadBox = el('div', '', 'sp-book-spread')
  const bidsBox = el('div', '', 'sp-book-rows')
  bookCard.append(bookHead, bookCols, asksBox, spreadBox, bidsBox)

  // Right Card: Order Ticket
  const ticketCard = el('section', '', 'sp-card sp-ticket')

  // Leverage block (Perps only)
  const levBox = el('div', '', 'sp-lev-box')
  const levTop = el('div', '', 'sp-lev-top')
  const levTag = el('span', 'Isolated Margin · Practice Leverage', 'sp-lev-tag')
  const levVal = el('span', '5×', 'sp-lev-val')
  levTop.append(levTag, levVal)
  const levSlider = document.createElement('input')
  levSlider.type = 'range'
  levSlider.min = '2'
  levSlider.max = '20'
  levSlider.step = '1'
  levSlider.value = String(leverage)
  levSlider.className = 'sp-lev-slider'
  levSlider.setAttribute('aria-label', 'Practice leverage')
  const levPresets = el('div', '', 'sp-lev-presets')
  const levPresetBtns = [2, 5, 10, 20].map(x => {
    const b = el('button', x + '×', 'sp-lev-preset')
    b.type = 'button'
    b.onclick = () => {
      setLeverage(x)
    }
    return b
  })
  levPresets.append(...levPresetBtns)
  levBox.append(levTop, levSlider, levPresets)

  // Side row (Buy/Sell or Long/Short)
  const sideRow = el('div', '', 'sp-side-row')
  const buySideBtn = el('button', 'Buy BTC', 'sp-side-btn buy')
  buySideBtn.type = 'button'
  const sellSideBtn = el('button', 'Sell BTC', 'sp-side-btn sell')
  sellSideBtn.type = 'button'
  sideRow.append(buySideBtn, sellSideBtn)

  // Order type & available row
  const typeRow = el('div', '', 'sp-type-row')
  const typePills = el('div', '', 'sp-type-pills')
  const marketTypeBtn = el('button', 'Market', 'sp-type-btn')
  marketTypeBtn.type = 'button'
  const limitTypeBtn = el('button', 'Limit', 'sp-type-btn')
  limitTypeBtn.type = 'button'
  typePills.append(marketTypeBtn, limitTypeBtn)
  const availEl = el('span', '', 'sp-avail')
  typeRow.append(typePills, availEl)

  // Price input
  const priceField = el('div', '', 'sp-field')
  const priceLabel = document.createElement('label')
  priceLabel.textContent = 'Price'
  const priceWrap = el('div', '', 'sp-input-wrap')
  const priceInput = document.createElement('input')
  priceInput.type = 'number'
  priceInput.step = 'any'
  priceInput.placeholder = 'Market price'
  priceInput.setAttribute('aria-label', 'Order price')
  const priceUnit = el('span', 'USDT', 'sp-unit')
  priceWrap.append(priceInput, priceUnit)
  priceField.append(priceLabel, priceWrap)

  // Size input
  const sizeField = el('div', '', 'sp-field')
  const sizeLabel = document.createElement('label')
  const sizeLabelText = el('span', 'Amount')
  const sizeLabelSub = el('span', '')
  sizeLabel.append(sizeLabelText, sizeLabelSub)
  const sizeWrap = el('div', '', 'sp-input-wrap')
  const sizeInput = document.createElement('input')
  sizeInput.type = 'number'
  sizeInput.step = 'any'
  sizeInput.min = '0'
  sizeInput.placeholder = '0.00'
  sizeInput.setAttribute('aria-label', 'Order size')
  const sizeUnit = el('span', 'BTC', 'sp-unit')
  sizeWrap.append(sizeInput, sizeUnit)
  sizeField.append(sizeLabel, sizeWrap)

  // Quick % pills
  const pctRow = el('div', '', 'sp-pct-row')
  for (const pct of [25, 50, 75, 100]) {
    const b = el('button', pct + '%', 'sp-pct-btn')
    b.type = 'button'
    b.onclick = () => applyPercent(pct / 100)
    pctRow.append(b)
  }

  // Summary / Risk Box
  const summaryBox = el('div', '', 'sp-summary')

  // Submit button + Feedback
  const submitBtn = el('button', 'Buy BTC (Play)', 'sp-submit-btn buy')
  submitBtn.type = 'button'
  const feedbackEl = el('div', '', 'sp-feedback')
  feedbackEl.setAttribute('aria-live', 'polite')

  ticketCard.append(levBox, sideRow, typeRow, priceField, sizeField, pctRow, summaryBox, submitBtn, feedbackEl)
  grid.append(bookCard, ticketCard)

  // --- Bottom Panel (Positions / Orders / Holdings / History) ---
  const bottom = el('section', '', 'sp-bottom')
  const btabs = el('div', '', 'sp-btabs')
  btabs.setAttribute('role', 'tablist')
  const blist = el('div', '', 'sp-list')
  bottom.append(btabs, blist)

  scroll.append(grid, bottom)

  // --- Zahra Mentor (Decision Points ONLY) ---
  const mentorBar = el('aside', '', 'sp-mentor')
  mentorBar.hidden = true
  const mentorLeft = el('div', '', 'sp-mentor-left')
  const mentorDot = el('span', 'Z', 'sp-mentor-dot')
  const mentorText = el('span', '')
  mentorLeft.append(mentorDot, mentorText)
  const mentorClose = el('button', '×', 'sp-mentor-close')
  mentorClose.type = 'button'
  mentorClose.setAttribute('aria-label', 'Dismiss Zahra note')
  mentorClose.onclick = () => { mentorBar.hidden = true }
  mentorBar.append(mentorLeft, mentorClose)

  dlg.append(head, ticker, scroll, mentorBar)
  document.body.append(dlg)

  // --- Decision-Point Mentor Helper ---
  function cueMentor(key: string, line: string, alwaysShow = false) {
    if (!alwaysShow && state.cuesShown.has(key)) return
    state.cuesShown.add(key)
    mentorText.textContent = 'Zahra: ' + line
    mentorBar.hidden = false
  }

  function setFeedback(msg: string, isErr = false) {
    feedbackEl.textContent = msg
    feedbackEl.className = 'sp-feedback' + (isErr ? ' err' : '')
  }

  function setLeverage(next: number) {
    leverage = Math.max(2, Math.min(20, Math.round(next)))
    levSlider.value = String(leverage)
    if (leverage >= 10) {
      cueMentor('high-lev', 'At ' + leverage + '× leverage, even a ~' + (100 / leverage).toFixed(1) + '% move against you triggers liquidation. Check the Est. Liq. Price before opening.')
    }
    renderTicket()
  }

  function applyPercent(frac: number) {
    const px = getActivePrice()
    if (px <= 0) return
    if (mode === 'spot') {
      if (side === 'buy') {
        const usable = state.usdt * frac / (1 + (orderType === 'market' ? TAKER_FEE : MAKER_FEE))
        const qty = Math.floor((usable / px) / pair.qtyStep) * pair.qtyStep
        sizeInput.value = qty > 0 ? fmtQty(qty, pair) : ''
      } else {
        const avail = state.holdings[pair.base].qty
        const qty = Math.floor((avail * frac) / pair.qtyStep) * pair.qtyStep
        sizeInput.value = qty > 0 ? fmtQty(qty, pair) : ''
      }
    } else {
      // Perps: sizeInput represents Play Margin (USDT)
      const margin = Math.floor(state.usdt * frac * 100) / 100
      sizeInput.value = margin > 0 ? margin.toFixed(2) : ''
    }
    renderSummary()
  }

  function getActivePrice(): number {
    const live = state.prices[pair.base]
    if (orderType === 'market') return live
    const parsed = Number(priceInput.value)
    return parsed > 0 ? parsed : live
  }

  function renderHeader() {
    spotModeBtn.setAttribute('aria-selected', String(mode === 'spot'))
    perpsModeBtn.setAttribute('aria-selected', String(mode === 'perps'))
    balPill.innerHTML = ''
    balPill.append(el('small', 'Play USDT'), document.createTextNode(fmtUsd(state.usdt)))
  }

  function renderTicker() {
    const p = state.prices[pair.base]
    const prev = state.prevPrices[pair.base]
    const ch = state.changes[pair.base]
    lastPriceEl.textContent = fmtPrice(p, pair)
    lastPriceEl.className = 'sp-last-price ' + (p >= prev ? 'up' : 'dn')
    chgEl.textContent = (ch >= 0 ? '+' : '') + ch.toFixed(2) + '%'
    chgEl.className = 'sp-chg ' + (ch >= 0 ? 'up' : 'dn')

    metaStats.innerHTML = ''
    if(pair.cgId)metaStats.append(el('span',marketSource+' starting quote · simulated prices, order book, fills & funding'))
    if (mode === 'perps') {
      const m1 = el('span')
      m1.append('Mark ', el('b', fmtPrice(p, pair)))
      const m2 = el('span')
      m2.append('8h Funding ', el('b', '+' + pair.fundingPct.toFixed(4) + '%'))
      metaStats.append(m1, m2)
    } else {
      const m1 = el('span')
      m1.append('Sim. high ', el('b', fmtPrice(p * 1.024, pair)))
      const m2 = el('span')
      m2.append('Sim. low ', el('b', fmtPrice(p * 0.976, pair)))
      metaStats.append(m1, m2)
    }
  }

  function renderOrderBook() {
    const mid = state.prices[pair.base]
    const step = Math.max(pair.tick, mid * 0.00045)
    bookColSize.textContent = 'Size (' + (pair.label??pair.base) + ')'

    const asks: { px: number; sz: number; tot: number }[] = []
    const bids: { px: number; sz: number; tot: number }[] = []
    let askCum = 0
    let bidCum = 0

    for (let i = 1; i <= 6; i++) {
      const seedA = Math.sin(mid * 0.03 + i * 1.7) * 0.5 + 0.5
      const szA = Number(((0.25 + seedA * 1.8) * (1000 / Math.max(10, mid))).toFixed(4))
      askCum += szA
      asks.push({ px: mid + step * i, sz: szA, tot: askCum })

      const seedB = Math.cos(mid * 0.03 + i * 2.1) * 0.5 + 0.5
      const szB = Number(((0.25 + seedB * 1.8) * (1000 / Math.max(10, mid))).toFixed(4))
      bidCum += szB
      bids.push({ px: Math.max(pair.tick, mid - step * i), sz: szB, tot: bidCum })
    }
    const maxTot = Math.max(askCum, bidCum, 0.0001)

    asksBox.innerHTML = ''
    for (const row of asks.reverse()) {
      const r = el('button', '', 'sp-book-row ask')
      r.type = 'button'
      const depth = el('div', '', 'sp-book-depth')
      depth.style.width = Math.min(100, Math.round((row.tot / maxTot) * 100)) + '%'
      r.append(depth, el('span', fmtPrice(row.px, pair)), el('span', fmtQty(row.sz, pair)), el('span', fmtQty(row.tot, pair)))
      r.onclick = () => {
        orderType = 'limit'
        priceInput.value = pair.cgId ? String(row.px) : row.px.toFixed(pair.tick >= 1 ? 2 : pair.tick >= 0.05 ? 2 : 3)
        renderTicket()
      }
      asksBox.append(r)
    }

    spreadBox.innerHTML = ''
    const spreadPct = ((step * 2) / mid * 100).toFixed(3)
    spreadBox.append(el('span', fmtPrice(mid, pair)), el('small', 'Spread ' + spreadPct + '%'))

    bidsBox.innerHTML = ''
    for (const row of bids) {
      const r = el('button', '', 'sp-book-row bid')
      r.type = 'button'
      const depth = el('div', '', 'sp-book-depth')
      depth.style.width = Math.min(100, Math.round((row.tot / maxTot) * 100)) + '%'
      r.append(depth, el('span', fmtPrice(row.px, pair)), el('span', fmtQty(row.sz, pair)), el('span', fmtQty(row.tot, pair)))
      r.onclick = () => {
        orderType = 'limit'
        priceInput.value = pair.cgId ? String(row.px) : row.px.toFixed(pair.tick >= 1 ? 2 : pair.tick >= 0.05 ? 2 : 3)
        renderTicket()
      }
      bidsBox.append(r)
    }
  }

  function renderSummary() {
    summaryBox.innerHTML = ''
    const px = getActivePrice()
    const rawVal = Number(sizeInput.value) || 0

    if (mode === 'spot') {
      const qty = Math.max(0, rawVal)
      const notional = qty * px
      const feeRate = orderType === 'market' ? TAKER_FEE : MAKER_FEE
      const fee = notional * feeRate
      const total = side === 'buy' ? notional + fee : Math.max(0, notional - fee)

      const addRow = (k: string, v: string, cls = '') => {
        const row = el('div', '', 'sp-sum-row ' + cls)
        row.append(el('span', k), el('b', v))
        summaryBox.append(row)
      }
      addRow('Est. Fee (' + (feeRate * 100).toFixed(2) + '%)', fmtUsd(fee))
      addRow(side === 'buy' ? 'Est. Total Cost' : 'Est. Receive', fmtUsd(total))
      addRow('Liquidation Price', 'None (1× Spot)')
    } else {
      const margin = Math.max(0, rawVal)
      const notional = margin * leverage
      const qty = px > 0 ? notional / px : 0
      const fee = notional * MAKER_FEE
      const perpSide = side === 'buy' ? 'long' : 'short'
      const liq = calcLiqPrice(perpSide, px, leverage)
      const liqDistPct = px > 0 ? Math.abs((liq - px) / px) * 100 : 0

      const addRow = (k: string, v: string, cls = '') => {
        const row = el('div', '', 'sp-sum-row ' + cls)
        row.append(el('span', k), el('b', v))
        summaryBox.append(row)
      }
      addRow('Required Margin', fmtUsd(margin))
      addRow('Position Size (' + leverage + '×)', fmtUsd(notional) + ' (' + fmtQty(qty, pair) + ' ' + (pair.label??pair.base) + ')')
      addRow('Est. Fee (0.05%)', fmtUsd(fee))
      addRow(
        'Est. Liq. Price',
        '$' + fmtPrice(liq, pair) + ' (' + (perpSide === 'long' ? '-' : '+') + liqDistPct.toFixed(1) + '%)',
        leverage >= 15 ? 'liq-high' : 'liq',
      )

      if (leverage >= 15) {
        summaryBox.append(el('div', 'High liquidation risk: a ' + liqDistPct.toFixed(1) + '% adverse move liquidates this isolated margin.', 'sp-risk-pill danger'))
      } else if (leverage >= 10) {
        summaryBox.append(el('div', 'Elevated leverage: ' + liqDistPct.toFixed(1) + '% buffer to estimated liquidation.', 'sp-risk-pill warn'))
      }
    }
  }

  function renderTicket() {
    levBox.hidden = mode !== 'perps'
    levVal.textContent = leverage + '×'
    levBox.className = 'sp-lev-box' + (leverage >= 15 ? ' danger' : leverage >= 10 ? ' warn' : '')
    levPresetBtns.forEach((b, i) => {
      b.setAttribute('aria-pressed', String([2, 5, 10, 20][i] === leverage))
    })

    if (mode === 'spot') {
      buySideBtn.textContent = 'Buy ' + (pair.label??pair.base)
      sellSideBtn.textContent = 'Sell ' + (pair.label??pair.base)
    } else {
      buySideBtn.textContent = 'Long ' + (pair.label??pair.base)
      sellSideBtn.textContent = 'Short ' + (pair.label??pair.base)
    }
    buySideBtn.setAttribute('aria-pressed', String(side === 'buy'))
    sellSideBtn.setAttribute('aria-pressed', String(side === 'sell'))

    marketTypeBtn.setAttribute('aria-pressed', String(orderType === 'market'))
    limitTypeBtn.setAttribute('aria-pressed', String(orderType === 'limit'))

    availEl.innerHTML = ''
    if (mode === 'spot' && side === 'sell') {
      availEl.append('Avail: ', el('b', fmtQty(state.holdings[pair.base].qty, pair) + ' ' + (pair.label??pair.base)))
    } else {
      availEl.append('Avail: ', el('b', fmtUsd(state.usdt)))
    }

    if (orderType === 'market') {
      priceInput.disabled = true
      priceInput.value = ''
      priceInput.placeholder = 'Market (' + fmtPrice(state.prices[pair.base], pair) + ')'
    } else {
      priceInput.disabled = false
      if (!priceInput.value) {
        priceInput.value = pair.cgId ? String(state.prices[pair.base]) : state.prices[pair.base].toFixed(pair.tick >= 1 ? 2 : pair.tick >= 0.05 ? 2 : 3)
      }
    }

    if (mode === 'spot') {
      sizeLabelText.textContent = 'Amount'
      sizeLabelSub.textContent = 'Base asset'
      sizeUnit.textContent = pair.label??pair.base
      submitBtn.textContent = (side === 'buy' ? 'Buy ' : 'Sell ') + (pair.label??pair.base) + ' (Play)'
    } else {
      sizeLabelText.textContent = 'Margin'
      sizeLabelSub.textContent = 'Isolated collateral'
      sizeUnit.textContent = 'USDT'
      submitBtn.textContent = (side === 'buy' ? 'Open Long ' : 'Open Short ') + leverage + '× (Play)'
    }
    submitBtn.className = 'sp-submit-btn ' + side
    renderSummary()
  }

  function renderBottom() {
    btabs.innerHTML = ''
    blist.innerHTML = ''

    const tabs = mode === 'spot'
      ? [
          { id: 'openOrders', label: 'Open Orders (' + state.spotOrders.length + ')' },
          { id: 'holdings', label: 'Holdings' },
          { id: 'history', label: 'Order History (' + state.spotHistory.length + ')' },
        ]
      : [
          { id: 'positions', label: 'Open Positions (' + state.perpPositions.length + ')' },
          { id: 'perpOrders', label: 'Open Orders (' + state.perpOrders.length + ')' },
          { id: 'perpHistory', label: 'Trade History (' + state.perpHistory.length + ')' },
        ]

    if (!tabs.some(t => t.id === bottomTab)) bottomTab = tabs[0].id

    for (const t of tabs) {
      const b = el('button', t.label, 'sp-btab')
      b.type = 'button'
      b.setAttribute('role', 'tab')
      b.setAttribute('aria-selected', String(t.id === bottomTab))
      b.onclick = () => {
        bottomTab = t.id
        renderBottom()
      }
      btabs.append(b)
    }

    if (bottomTab === 'openOrders') {
      if (!state.spotOrders.length) {
        blist.append(el('div', 'No open Spot limit orders. Tap any price in the Order Book to place a Limit order.', 'sp-empty'))
        return
      }
      for (const o of state.spotOrders) {
        const pDef = PAIRS.find(x => x.base === o.base) ?? pair
        const card = el('div', '', 'sp-item')
        const top = el('div', '', 'sp-item-top')
        const title = el('div', '', 'sp-item-title')
        title.append(document.createTextNode(o.symbol), el('span', o.side.toUpperCase() + ' LIMIT', 'sp-tag ' + o.side))
        const cancelBtn = el('button', 'Cancel', 'sp-act-btn danger')
        cancelBtn.type = 'button'
        cancelBtn.onclick = () => cancelSpotOrder(o.id)
        top.append(title, cancelBtn)

        const metrics = el('div', '', 'sp-item-metrics')
        metrics.append(
          metricEl('Limit Price', '$' + fmtPrice(o.price, pDef)),
          metricEl('Current Price', '$' + fmtPrice(state.prices[o.base], pDef)),
          metricEl('Amount', fmtQty(o.qty, pDef) + ' ' + (pDef.label??o.base)),
          metricEl('Est. Value', fmtUsd(o.price * o.qty)),
        )
        card.append(top, metrics)
        blist.append(card)
      }
    } else if (bottomTab === 'holdings') {
      const usdtCard = el('div', '', 'sp-item')
      const uTop = el('div', '', 'sp-item-top')
      uTop.append(el('div', 'USDT · Play Cash', 'sp-item-title'), el('span', fmtUsd(state.usdt), 'sp-tag muted'))
      usdtCard.append(uTop)
      blist.append(usdtCard)

      let anyCoin = false
      for (const pDef of PAIRS) {
        const h = state.holdings[pDef.base]
        if (h.qty <= 0) continue
        anyCoin = true
        const cur = state.prices[pDef.base]
        const val = h.qty * cur
        const pnl = (cur - h.avgEntry) * h.qty
        const pnlPct = h.avgEntry > 0 ? ((cur - h.avgEntry) / h.avgEntry) * 100 : 0
        const card = el('div', '', 'sp-item')
        const top = el('div', '', 'sp-item-top')
        top.append(el('div', ((pDef.cgId?pDef.symbol:pDef.base)) + ' · Spot Holding', 'sp-item-title'), el('span', fmtUsd(val), 'sp-tag muted'))
        const metrics = el('div', '', 'sp-item-metrics')
        metrics.append(
          metricEl('Quantity', fmtQty(h.qty, pDef) + ' ' + (pDef.label??pDef.base)),
          metricEl('Avg Entry', '$' + fmtPrice(h.avgEntry, pDef)),
          metricEl('Mark Price', '$' + fmtPrice(cur, pDef)),
          metricEl('Unrealized PnL', (pnl >= 0 ? '+' : '') + fmtUsd(pnl) + ' (' + (pnlPct >= 0 ? '+' : '') + pnlPct.toFixed(2) + '%)', pnl >= 0 ? 'up' : 'dn'),
        )
        card.append(top, metrics)
        blist.append(card)
      }
      if (!anyCoin) {
        blist.append(el('div', 'No Spot tokens held yet. Place a Buy order above to see holdings here.', 'sp-empty'))
      }
    } else if (bottomTab === 'history') {
      if (!state.spotHistory.length) {
        blist.append(el('div', 'No Spot fills yet.', 'sp-empty'))
        return
      }
      for (const f of state.spotHistory.slice(0, 20)) {
        const pDef = PAIRS.find(x => x.symbol === f.symbol) ?? pair
        const card = el('div', '', 'sp-item')
        const top = el('div', '', 'sp-item-top')
        const title = el('div', '', 'sp-item-title')
        title.append(document.createTextNode(f.symbol), el('span', f.side.toUpperCase() + ' ' + f.orderType, 'sp-tag ' + f.side), el('span', f.status, 'sp-tag muted'))
        top.append(title, el('span', f.time, 'sp-book-hint'))
        const metrics = el('div', '', 'sp-item-metrics')
        metrics.append(
          metricEl('Price', '$' + fmtPrice(f.price, pDef)),
          metricEl('Amount', fmtQty(f.qty, pDef) + ' ' + (pDef.label??pDef.base)),
          metricEl('Fee', fmtUsd(f.feeUsdt)),
        )
        card.append(top, metrics)
        blist.append(card)
      }
    } else if (bottomTab === 'positions') {
      if (!state.perpPositions.length) {
        blist.append(el('div', 'No open Perps positions. Pick a leverage, enter play margin, and open a Long or Short.', 'sp-empty'))
        return
      }
      for (const pos of state.perpPositions) {
        const pDef = PAIRS.find(x => x.base === pos.base) ?? pair
        const mark = state.prices[pos.base]
        const rawPnl = pos.side === 'long' ? (mark - pos.entryPrice) * pos.qty : (pos.entryPrice - mark) * pos.qty
        const pnlPct = pos.margin > 0 ? (rawPnl / pos.margin) * 100 : 0

        const card = el('div', '', 'sp-item')
        const top = el('div', '', 'sp-item-top')
        const title = el('div', '', 'sp-item-title')
        title.append(
          document.createTextNode(pos.symbol),
          el('span', pos.side.toUpperCase() + ' ' + pos.leverage + '×', 'sp-tag ' + (pos.side === 'long' ? 'buy' : 'sell')),
          el('span', 'Isolated', 'sp-tag muted'),
        )
        const closePosBtn = el('button', 'Close', 'sp-act-btn')
        closePosBtn.type = 'button'
        closePosBtn.onclick = () => closePerpPosition(pos.id)
        top.append(title, closePosBtn)

        const metrics = el('div', '', 'sp-item-metrics')
        metrics.append(
          metricEl('Entry Price', '$' + fmtPrice(pos.entryPrice, pDef)),
          metricEl('Mark Price', '$' + fmtPrice(mark, pDef)),
          metricEl('Margin', fmtUsd(pos.margin)),
          metricEl('Est. Liq. Price', '$' + fmtPrice(pos.liqPrice, pDef), 'liq'),
          metricEl('Unrealized PnL', (rawPnl >= 0 ? '+' : '') + fmtUsd(rawPnl) + ' (' + (pnlPct >= 0 ? '+' : '') + pnlPct.toFixed(1) + '%)', rawPnl >= 0 ? 'up' : 'dn'),
        )
        card.append(top, metrics)
        blist.append(card)
      }
    } else if (bottomTab === 'perpOrders') {
      if (!state.perpOrders.length) {
        blist.append(el('div', 'No open Perps limit orders.', 'sp-empty'))
        return
      }
      for (const o of state.perpOrders) {
        const pDef = PAIRS.find(x => x.base === o.base) ?? pair
        const card = el('div', '', 'sp-item')
        const top = el('div', '', 'sp-item-top')
        const title = el('div', '', 'sp-item-title')
        title.append(document.createTextNode(o.symbol), el('span', o.side.toUpperCase() + ' ' + o.leverage + '× LIMIT', 'sp-tag ' + (o.side === 'long' ? 'buy' : 'sell')))
        const cancelBtn = el('button', 'Cancel', 'sp-act-btn danger')
        cancelBtn.type = 'button'
        cancelBtn.onclick = () => cancelPerpOrder(o.id)
        top.append(title, cancelBtn)
        const metrics = el('div', '', 'sp-item-metrics')
        metrics.append(
          metricEl('Trigger Price', '$' + fmtPrice(o.price, pDef)),
          metricEl('Mark Price', '$' + fmtPrice(state.prices[o.base], pDef)),
          metricEl('Margin', fmtUsd(o.margin)),
        )
        card.append(top, metrics)
        blist.append(card)
      }
    } else if (bottomTab === 'perpHistory') {
      if (!state.perpHistory.length) {
        blist.append(el('div', 'No closed or liquidated Perps trades yet.', 'sp-empty'))
        return
      }
      for (const h of state.perpHistory.slice(0, 20)) {
        const pDef = PAIRS.find(x => x.symbol === h.symbol) ?? pair
        const card = el('div', '', 'sp-item')
        const top = el('div', '', 'sp-item-top')
        const title = el('div', '', 'sp-item-title')
        title.append(
          document.createTextNode(h.symbol),
          el('span', h.side.toUpperCase() + ' ' + h.leverage + '×', 'sp-tag ' + (h.side === 'long' ? 'buy' : 'sell')),
          el('span', h.status, 'sp-tag ' + (h.status === 'Liquidated' ? 'sell' : 'muted')),
        )
        top.append(title, el('span', h.time, 'sp-book-hint'))
        const metrics = el('div', '', 'sp-item-metrics')
        metrics.append(
          metricEl('Entry', '$' + fmtPrice(h.entryPrice, pDef)),
          metricEl('Exit', '$' + fmtPrice(h.exitPrice, pDef)),
          metricEl('Realized PnL', (h.pnl >= 0 ? '+' : '') + fmtUsd(h.pnl), h.pnl >= 0 ? 'up' : 'dn'),
        )
        card.append(top, metrics)
        blist.append(card)
      }
    }
  }

  function metricEl(label: string, val: string, cls = ''): HTMLElement {
    const m = el('div', '', 'sp-metric')
    m.append(el('span', label), el('b', val, cls))
    return m
  }

  // --- Execution Logic ---
  function executeSpotFill(pDef: PairDef, fillSide: 'buy' | 'sell', fillPrice: number, qty: number, oType: 'Market' | 'Limit', preReservedUsdt = 0) {
    const feeRate = oType === 'Market' ? TAKER_FEE : MAKER_FEE
    const notional = fillPrice * qty
    const fee = notional * feeRate
    const holding = state.holdings[pDef.base]

    if (fillSide === 'buy') {
      const cost = notional + fee
      if (preReservedUsdt > 0) {
        // Refund any unused reserve if filled better
        state.usdt += Math.max(0, preReservedUsdt - cost)
      } else {
        state.usdt = Math.max(0, state.usdt - cost)
      }
      const totalQty = holding.qty + qty
      holding.avgEntry = totalQty > 0 ? ((holding.qty * holding.avgEntry) + notional) / totalQty : fillPrice
      holding.qty = totalQty
    } else {
      if (preReservedUsdt === 0) {
        holding.qty = Math.max(0, holding.qty - qty)
      }
      if (holding.qty < 1e-8) { holding.qty = 0; holding.avgEntry = 0 }
      state.usdt += Math.max(0, notional - fee)
    }

    state.spotHistory.unshift({
      id: uid('SF'),
      symbol: pDef.symbol,
      side: fillSide,
      orderType: oType,
      price: fillPrice,
      qty,
      feeUsdt: fee,
      status: 'Filled',
      time: nowLabel(),
    })

    beginStandalonePractice('spot'); finishStandalonePractice('spot')
    cueMentor('first-spot-fill', 'Order filled in play money — in Spot you hold the actual token with no liquidation price. Check Holdings or try a Limit order from the Order Book.')
  }

  function cancelSpotOrder(id: string) {
    const idx = state.spotOrders.findIndex(o => o.id === id)
    if (idx < 0) return
    const [o] = state.spotOrders.splice(idx, 1)
    if (o.side === 'buy') {
      state.usdt += o.reservedUsdt
    } else {
      state.holdings[o.base].qty += o.qty
    }
    state.spotHistory.unshift({
      id: o.id,
      symbol: o.symbol,
      side: o.side,
      orderType: 'Limit',
      price: o.price,
      qty: o.qty,
      feeUsdt: 0,
      status: 'Cancelled',
      time: nowLabel(),
    })
    setFeedback('Cancelled ' + o.symbol + ' limit order and restored play funds.')
    renderAll()
  }

  function openPerpPosition(pDef: PairDef, pSide: 'long' | 'short', lev: number, entry: number, margin: number, fromReserve = false) {
    const notional = margin * lev
    const fee = notional * MAKER_FEE
    if (!fromReserve) {
      state.usdt = Math.max(0, state.usdt - margin - fee)
    }
    const qty = notional / entry
    const liq = calcLiqPrice(pSide, entry, lev)
    state.perpPositions.unshift({
      id: uid('PP'),
      symbol: pDef.symbol,
      base: pDef.base,
      side: pSide,
      leverage: lev,
      entryPrice: entry,
      margin,
      notional,
      qty,
      liqPrice: liq,
      openedAt: nowLabel(),
    })
    beginStandalonePractice('perps'); finishStandalonePractice('perps')
    cueMentor('first-perp-open', 'Position open — watch Unrealized PnL and how close Mark Price gets to Est. Liq. Price. You can close anytime or test a simulated tick.')
  }

  function closePerpPosition(id: string) {
    const idx = state.perpPositions.findIndex(p => p.id === id)
    if (idx < 0) return
    const [pos] = state.perpPositions.splice(idx, 1)
    const mark = state.prices[pos.base]
    const pnl = pos.side === 'long' ? (mark - pos.entryPrice) * pos.qty : (pos.entryPrice - mark) * pos.qty
    const fee = pos.notional * MAKER_FEE
    const netPnl = pnl - fee
    state.usdt += Math.max(0, pos.margin + netPnl)
    state.perpHistory.unshift({
      id: pos.id,
      symbol: pos.symbol,
      side: pos.side,
      leverage: pos.leverage,
      entryPrice: pos.entryPrice,
      exitPrice: mark,
      margin: pos.margin,
      pnl: netPnl,
      status: 'Closed',
      time: nowLabel(),
    })
    setFeedback('Closed ' + pos.symbol + ' ' + pos.side.toUpperCase() + ' (' + (netPnl >= 0 ? '+' : '') + fmtUsd(netPnl) + ' play PnL).')
    renderAll()
  }

  function cancelPerpOrder(id: string) {
    const idx = state.perpOrders.findIndex(o => o.id === id)
    if (idx < 0) return
    const [o] = state.perpOrders.splice(idx, 1)
    const fee = o.margin * o.leverage * MAKER_FEE
    state.usdt += o.margin + fee
    state.perpHistory.unshift({
      id: o.id,
      symbol: o.symbol,
      side: o.side,
      leverage: o.leverage,
      entryPrice: o.price,
      exitPrice: o.price,
      margin: o.margin,
      pnl: 0,
      status: 'Cancelled',
      time: nowLabel(),
    })
    setFeedback('Cancelled ' + o.symbol + ' Perps limit order.')
    renderAll()
  }

  function submitOrder() {
    const live = state.prices[pair.base]
    const px = getActivePrice()
    const val = Number(sizeInput.value)
    if (!Number.isFinite(val) || val <= 0) {
      setFeedback('Enter a valid amount greater than 0.', true)
      return
    }
    if (orderType === 'limit' && (!Number.isFinite(px) || px <= 0)) {
      setFeedback('Enter a valid limit price.', true)
      return
    }

    if (mode === 'spot') {
      const qty = val
      const feeRate = orderType === 'market' ? TAKER_FEE : MAKER_FEE
      if (side === 'buy') {
        const needed = px * qty * (1 + feeRate)
        if (needed > state.usdt + 0.01) {
          setFeedback('Insufficient play USDT. Lower size or tap 100%.', true)
          return
        }
        const fillsImmediately = orderType === 'market' || px >= live
        if (fillsImmediately) {
          executeSpotFill(pair, 'buy', orderType === 'market' ? live : Math.min(px, live), qty, orderType === 'market' ? 'Market' : 'Limit')
          setFeedback('Bought ' + fmtQty(qty, pair) + ' ' + (pair.label??pair.base) + ' at $' + fmtPrice(live, pair) + ' (play).')
          bottomTab = 'holdings'
        } else {
          state.usdt = Math.max(0, state.usdt - needed)
          state.spotOrders.unshift({
            id: uid('SO'),
            symbol: pair.symbol,
            base: pair.base,
            side: 'buy',
            price: px,
            qty,
            reservedUsdt: needed,
            createdAt: nowLabel(),
          })
          setFeedback('Buy Limit placed at $' + fmtPrice(px, pair) + '. Fills automatically if price drops to it.')
          bottomTab = 'openOrders'
        }
      } else {
        const avail = state.holdings[pair.base].qty
        if (qty > avail + 1e-8) {
          setFeedback('Not enough ' + (pair.label??pair.base) + ' held to sell. Buy some first in Spot.', true)
          return
        }
        const fillsImmediately = orderType === 'market' || px <= live
        if (fillsImmediately) {
          executeSpotFill(pair, 'sell', orderType === 'market' ? live : Math.max(px, live), qty, orderType === 'market' ? 'Market' : 'Limit')
          setFeedback('Sold ' + fmtQty(qty, pair) + ' ' + (pair.label??pair.base) + ' at $' + fmtPrice(live, pair) + ' (play).')
          bottomTab = 'history'
        } else {
          state.holdings[pair.base].qty = Math.max(0, state.holdings[pair.base].qty - qty)
          state.spotOrders.unshift({
            id: uid('SO'),
            symbol: pair.symbol,
            base: pair.base,
            side: 'sell',
            price: px,
            qty,
            reservedUsdt: 0,
            createdAt: nowLabel(),
          })
          setFeedback('Sell Limit placed at $' + fmtPrice(px, pair) + '. Fills automatically if price rises to it.')
          bottomTab = 'openOrders'
        }
      }
      sizeInput.value = ''
      renderAll()
    } else {
      // Perps mode: val = isolated margin in USDT
      const margin = val
      const fee = margin * leverage * MAKER_FEE
      if (margin + fee > state.usdt + 0.01) {
        setFeedback('Insufficient play USDT for margin + fee.', true)
        return
      }
      const pSide = side === 'buy' ? 'long' : 'short'
      const fillsImmediately = orderType === 'market' || (pSide === 'long' ? px >= live : px <= live)
      if (fillsImmediately) {
        openPerpPosition(pair, pSide, leverage, live, margin)
        setFeedback('Opened ' + pSide.toUpperCase() + ' ' + leverage + '× on ' + pair.symbol + ' at $' + fmtPrice(live, pair) + '.')
        bottomTab = 'positions'
      } else {
        state.usdt = Math.max(0, state.usdt - margin - fee)
        state.perpOrders.unshift({
          id: uid('PO'),
          symbol: pair.symbol,
          base: pair.base,
          side: pSide,
          leverage,
          price: px,
          margin,
          createdAt: nowLabel(),
        })
        setFeedback('Perps ' + pSide.toUpperCase() + ' Limit placed at $' + fmtPrice(px, pair) + '.')
        bottomTab = 'perpOrders'
      }
      sizeInput.value = ''
      renderAll()
    }
  }

  function processPriceUpdates() {
    // 1. Check Spot limit orders for automatic fills
    for (let i = state.spotOrders.length - 1; i >= 0; i--) {
      const o = state.spotOrders[i]
      const cur = state.prices[o.base]
      const triggered = o.side === 'buy' ? cur <= o.price : cur >= o.price
      if (triggered) {
        state.spotOrders.splice(i, 1)
        const pDef = PAIRS.find(x => x.base === o.base) ?? pair
        executeSpotFill(pDef, o.side, o.price, o.qty, 'Limit', o.side === 'buy' ? o.reservedUsdt : -1)
        setFeedback('Limit order filled: ' + o.side.toUpperCase() + ' ' + fmtQty(o.qty, pDef) + ' ' + (pDef.label??o.base) + ' @ $' + fmtPrice(o.price, pDef) + '.')
      }
    }

    // 2. Check Perps limit orders for automatic triggers
    for (let i = state.perpOrders.length - 1; i >= 0; i--) {
      const o = state.perpOrders[i]
      const cur = state.prices[o.base]
      const triggered = o.side === 'long' ? cur <= o.price : cur >= o.price
      if (triggered) {
        state.perpOrders.splice(i, 1)
        const pDef = PAIRS.find(x => x.base === o.base) ?? pair
        openPerpPosition(pDef, o.side, o.leverage, o.price, o.margin, true)
        setFeedback('Perps limit filled: ' + o.side.toUpperCase() + ' ' + o.leverage + '× ' + o.symbol + ' @ $' + fmtPrice(o.price, pDef) + '.')
      }
    }

    // 3. Check Perps open positions for play-money liquidation
    for (let i = state.perpPositions.length - 1; i >= 0; i--) {
      const pos = state.perpPositions[i]
      const mark = state.prices[pos.base]
      const liquidated = pos.side === 'long' ? mark <= pos.liqPrice : mark >= pos.liqPrice
      if (liquidated) {
        state.perpPositions.splice(i, 1)
        state.perpHistory.unshift({
          id: pos.id,
          symbol: pos.symbol,
          side: pos.side,
          leverage: pos.leverage,
          entryPrice: pos.entryPrice,
          exitPrice: pos.liqPrice,
          margin: pos.margin,
          pnl: -pos.margin,
          status: 'Liquidated',
          time: nowLabel(),
        })
        setFeedback('Liquidated: ' + pos.symbol + ' ' + pos.side.toUpperCase() + ' ' + pos.leverage + '× hit Est. Liq. Price ($' + fmtUsd(pos.margin) + ' play margin lost).', true)
        cueMentor('liquidated', 'Liquidated in play money — high leverage shrinks your safety buffer. Try 2×–5× so normal price swings do not wipe your margin.', true)
      }
    }
  }

  function nudgePrice(base: PairDef['base'], pctDelta: number) {
    state.prevPrices[base] = state.prices[base]
    state.prices[base] = Math.max(Number.MIN_VALUE, state.prices[base] * (1 + pctDelta))
    state.changes[base] = state.changes[base] + pctDelta * 100
    processPriceUpdates()
    renderAll()
  }

  function renderAll() {
    renderHeader()
    renderTicker()
    renderOrderBook()
    renderTicket()
    renderBottom()
  }

  // --- Event Wiring ---
  spotModeBtn.onclick = () => {
    if (mode === 'spot') return
    mode = 'spot'
    beginStandalonePractice('spot')
    bottomTab = 'openOrders'
    sizeInput.value = ''
    setFeedback('')
    renderAll()
  }

  perpsModeBtn.onclick = () => {
    if (mode === 'perps') return
    mode = 'perps'
    beginStandalonePractice('perps')
    bottomTab = 'positions'
    sizeInput.value = ''
    setFeedback('')
    cueMentor('perps-switch', 'Perps use isolated margin and leverage — pick your leverage and check the Estimated Liquidation Price before opening.')
    renderAll()
  }

  pairSel.onchange = () => {
    const next = PAIRS.find(p => p.symbol === pairSel.value)
    if (!next) return
    pair = next
    priceInput.value = orderType === 'limit' ? (pair.cgId ? String(state.prices[pair.base]) : state.prices[pair.base].toFixed(2)) : ''
    sizeInput.value = ''
    setFeedback('')
    renderAll()
  }

  buySideBtn.onclick = () => { side = 'buy'; renderTicket() }
  sellSideBtn.onclick = () => { side = 'sell'; renderTicket() }
  marketTypeBtn.onclick = () => { orderType = 'market'; renderTicket() }
  limitTypeBtn.onclick = () => { orderType = 'limit'; renderTicket() }
  levSlider.oninput = () => setLeverage(Number(levSlider.value))
  priceInput.oninput = () => renderSummary()
  sizeInput.oninput = () => renderSummary()
  submitBtn.onclick = submitOrder

  resetBtn.onclick = () => {
    resetPlayAccount()
    setFeedback('Reset play account to $10,000.00 USDT.')
    renderAll()
  }

  closeBtn.onclick = () => dlg.close()

  // Initial Perps cue if opened directly in Perps mode
  if (mode === 'perps') {
    cueMentor('perps-switch', 'Perps use isolated margin and leverage — pick your leverage and check the Estimated Liquidation Price before opening.')
  }

  // Smooth live micro-tick every 1.4s
  const tickTimer = window.setInterval(() => {
    for (const p of PAIRS) {
      if(p.cgId && p!==pair && !state.holdings[p.base].qty && !state.spotOrders.some(o=>o.base===p.base) && !state.perpOrders.some(o=>o.base===p.base) && !state.perpPositions.some(o=>o.base===p.base))continue
      const lp = p.cgId ? undefined : livePrice(p.base)
      state.prevPrices[p.base] = state.prices[p.base]
      const jitter = (Math.random() - 0.5) * 0.0012 // ±0.06% smooth tick
      const basePx = lp && Math.abs(state.prices[p.base] - lp) / lp < 0.01 ? lp : state.prices[p.base]
      state.prices[p.base] = Math.max(Number.MIN_VALUE, basePx * (1 + jitter))
    }
    processPriceUpdates()
    renderTicker()
    renderOrderBook()
    renderSummary()
    if (bottomTab === 'positions' || bottomTab === 'holdings' || bottomTab === 'openOrders' || bottomTab === 'perpOrders') {
      renderBottom()
    }
  }, 1400)

  dlg.onclose = () => {
    window.clearInterval(tickTimer)
    dlg.remove()
    onClose?.()
  }

  renderAll()
  dlg.showModal(); beginStandalonePractice(mode)
  void refreshPairPrices().then(() => {
    if (dlg.open) renderAll()
  })
}
