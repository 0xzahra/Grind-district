import {marketContinuity,marketSource} from './marketProviderUI.ts'
import { beginStandalonePractice, finishStandalonePractice } from './track.ts'
// Grind District Chart Lab — Realistic OHLCV candlestick chart, full step-by-step
// Bar Replay, candlestick & chart pattern labels, optional indicators, and paper positions.
// Practice only · Play money.
import { chartPairs } from './chartLabData.ts'
import {
  LAB_TIMEFRAMES, fetchMarketCandles, formingCandle, realisticFallbackSeries,
  isCatalogPair, type MarketChartPair, type LabTimeframe, type MarketSeries, type OHLCV, type ReplayStage,
} from './chartLabMarket.ts'
import { calcBollinger, calcEMA, calcMACD, calcRSI, calcSMA } from './chartIndicators.ts'
import { detectAllPatterns, type DetectedPattern } from './chartPatterns.ts'
import { mountTradingStudyLab, type StudyTab } from './tradingStudyLab.ts'
import type { Period } from './chartViewport.ts'
import './chartLab.css'
import { marketCatalogButton, marketPriceText } from './marketCatalog.ts'
import { bindTradingTheme } from './tradingTheme.ts'
import { mountDailyChartChallenge, type DailyChallengeController } from './dailyChartChallenge.ts'
import { dailyDoneToday } from './dailyChartData.ts'

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, text = '', cls = '') => {
  const n = document.createElement(tag)
  if (cls) n.className = cls
  if (text) n.textContent = text
  return n
}
const btn = (text: string, onClick: () => void, cls = '') => {
  const b = el('button', text, cls)
  b.type = 'button'
  b.onclick = onClick
  return b
}

const SVG_NS = 'http://www.w3.org/2000/svg'
function svgEl<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number> = {}) {
  const n = document.createElementNS(SVG_NS, tag)
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v))
  return n
}
function svgText(x: number, y: number, text: string, attrs: Record<string, string | number> = {}) {
  const n = svgEl('text', { x, y, ...attrs })
  n.textContent = text
  return n
}

function fmtPrice(v: number, compact = false): string {
  const abs = Math.abs(v)
  if(abs>0 && abs<0.01)return marketPriceText(v)
  const maxD = abs >= 1000 ? (compact ? 1 : 2) : abs >= 10 ? 2 : 4
  const minD = abs >= 1000 ? (compact ? 0 : 2) : 2
  return v.toLocaleString('en-US', { minimumFractionDigits: minD, maximumFractionDigits: maxD })
}

function fmtVol(v: number | null): string {
  if (v === null) return 'N/A'
  if (v >= 1_000_000) return (v / 1_000_000).toFixed(2) + 'M'
  if (v >= 1_000) return (v / 1_000).toFixed(1) + 'K'
  return v.toFixed(v >= 10 ? 1 : 2)
}

function fmtTime(sec: number, tf: LabTimeframe): string {
  const d = new Date(sec * 1000).toISOString()
  if (tf === '1m' || tf === '5m' || tf === '15m' || tf === '30m' || tf === '1h' || tf === '4h') {
    return d.slice(5, 10) + ' ' + d.slice(11, 16)
  }
  return d.slice(0, 10)
}

function fmtAxisTime(sec: number, tf: LabTimeframe): string {
  const d = new Date(sec * 1000).toISOString()
  if (tf === '1m' || tf === '5m' || tf === '15m' || tf === '30m') return d.slice(11, 16)
  if (tf === '1h' || tf === '4h') return d.slice(5, 10) + ' ' + d.slice(11, 13) + 'h'
  if (tf === '1M') return d.slice(0, 7)
  return d.slice(5, 10)
}

type PaperPosition = {
  id: number
  symbol: string
  side: 'long' | 'short'
  entry: number
  sizeUsd: number
  qty: number
}

const ZOOM_STEPS = [16, 26, 40, 60, 90, 130, 180] as const
const REPLAY_SPEEDS = [1, 2, 4, 8] as const

export function openChartLab(onClose?: () => void, initial?: { period?: Period; mode?: 'chart' | 'drills' | 'cheatsheet' | 'daily'; pillar?: import('./tradingDrillsData.ts').DrillPillar }): void {
  const returnTo = document.activeElement instanceof HTMLElement ? document.activeElement : null
  const dialog = el('dialog', '', 'gd-chart-lab')
  dialog.lang = 'en'
  dialog.dir = 'ltr'
  dialog.setAttribute('aria-label', 'Chart Lab')
  dialog.addEventListener('keydown', e => e.stopPropagation())

  // --- State ---
  let pair: MarketChartPair = chartPairs[0]
  let tf: LabTimeframe = initial?.period === 'YTD' ? 'YTD' : '1h'
  let series: MarketSeries = realisticFallbackSeries(pair, tf)
  let fetchSeq = 0

  // Viewport: visibleCount candles, panOffset bars from right edge (0 = latest)
  let visibleCount = 48
  let panOffset = 0
  let hoveredIdx: number | null = null // index inside activeCandles
  let pinnedIdx: number | null = null  // tapped candle index on mobile

  // Toggles (price action remains the main focus)
  let showVolume = true
  let showPatterns = true
  let showMA = false
  let showBB = false
  let showRSI = false
  let showMACD = false
  let activePatternNote: DetectedPattern | null = null

  // Full Bar Replay state (replays from bar 0 -> final bar, step-by-step open->high/low->close)
  let replayActive = false
  let replayPlaying = false
  let replayBarIdx = 0
  let replaySubStep: 0 | 1 | 2 | 3 = 0
  let replayStage: ReplayStage = 'open'
  let replaySpeedIdx = 1 // default 2x
  let replayTimer = 0

  // Paper positions state (play money only)
  let playBalance = 10000
  let nextPosId = 1
  let positions: PaperPosition[] = []
  let closedCount = 0
  let realizedPnl = 0
  let drawerOpen = false

  // View mode: 'chart' or 'study'
  let viewMode: 'chart' | 'study' | 'daily' = 'chart'
  let dailyController: DailyChallengeController | null = null
  let activeStudyTab: StudyTab = 'drills'
  let studyController: { setTab: (t: StudyTab) => void } | null = null

  // --- Slim Header ---
  const head = el('div', '', 'cl-head')
  const headLeft = el('div', '', 'cl-head-left')
  headLeft.append(el('h2', 'Chart Lab'), el('span', 'Practice only · Play money', 'cl-practice'))
  const headRight = el('div', '', 'cl-head-right')
  const themeCtrl = bindTradingTheme(dialog)
  const drillsModeBtn = btn('Drills', () => setMode(viewMode === 'study' && activeStudyTab === 'drills' ? 'chart' : 'study', 'drills'), 'cl-mode-btn')
  const cheatModeBtn = btn('Cheat Sheet', () => setMode(viewMode === 'study' && activeStudyTab === 'cheatsheet' ? 'chart' : 'study', 'cheatsheet'), 'cl-mode-btn')
  const dailyModeBtn = btn('Daily', () => setMode(viewMode === 'daily' ? 'chart' : 'daily'), 'cl-mode-btn cl-daily-btn')
  dailyModeBtn.setAttribute('aria-label', 'Daily Chart Challenge')
  const dailyDot = el('span', '', 'cl-daily-dot')
  dailyDot.setAttribute('aria-hidden', 'true')
  dailyModeBtn.append(dailyDot)
  const refreshDailyDot = () => { dailyDot.hidden = dailyDoneToday() }
  refreshDailyDot()
  const closeBtn = btn('×', () => dialog.close(), 'cl-close')
  closeBtn.setAttribute('aria-label', 'Close Chart Lab')
  headRight.append(themeCtrl.toggle, dailyModeBtn, drillsModeBtn, cheatModeBtn, closeBtn)
  head.append(headLeft, headRight)

  // --- Compact Market Bar ---
  const marketBar = el('div', '', 'cl-market-bar')
  const pairWrap = el('div', '', 'cl-pair-wrap')
  const pairSelect = el('select', '', 'cl-pair-select')
  pairSelect.setAttribute('aria-label', 'Asset pair')
  for (const p of chartPairs) pairSelect.add(new Option(p.symbol, p.symbol))
  const priceBox = el('div', '', 'cl-price-box')
  const livePriceEl = el('span', '', 'cl-live-price')
  const liveChgEl = el('span', '', 'cl-live-chg')
  priceBox.append(livePriceEl, liveChgEl)
  const catalogPairs = new Map<string,MarketChartPair>()
  const marketPick = marketCatalogButton('All coins', (asset,quote)=>{
    const symbol=asset.sym+'/USD · '+asset.id
    const key='cg:'+asset.id
    const entry:MarketChartPair={symbol,base:asset.sym,quote:'USD',cgId:asset.id,price:quote.usd}
    catalogPairs.set(key,entry)
    if(![...pairSelect.options].some(o=>o.value===key))pairSelect.add(new Option(asset.sym+' · '+asset.name,key))
    pairSelect.value=key;pair=entry;tf='4h';showVolume=false;loadPairAndTf()
  })
  pairWrap.append(pairSelect, marketPick, priceBox)
  const feedTag = el('span', '', 'cl-feed-tag')
  const marketRight = el('div', '', 'cl-market-right')
  marketRight.append(feedTag)
  marketBar.append(pairWrap, marketRight)

  // --- Horizontal-Scroll Timeframe Strip ---
  const tfBar = el('div', '', 'cl-tf-bar')
  tfBar.setAttribute('role', 'group')
  tfBar.setAttribute('aria-label', 'Chart timeframes')
  const tfButtons = new Map<LabTimeframe, HTMLButtonElement>()
  LAB_TIMEFRAMES.forEach((frame, idx) => {
    if (idx > 0) tfBar.append(el('span', '·', 'cl-tf-sep'))
    const b = btn(frame, () => selectTimeframe(frame), 'cl-tf-btn')
    tfButtons.set(frame, b)
    tfBar.append(b)
  })

  // --- Compact Tools Row (Bar Replay, Volume, Patterns, Indicators, Zoom) ---
  const toolsBar = el('div', '', 'cl-tools-bar')
  const replayTrigger = btn('Bar Replay', () => toggleReplayMode(), 'cl-pill cl-replay-trigger')
  const volBtn = btn('Vol', () => { showVolume = !showVolume; render() }, 'cl-pill')
  const patBtn = btn('Patterns', () => { showPatterns = !showPatterns; if (!showPatterns) activePatternNote = null; render() }, 'cl-pill')
  const maBtn = btn('MA', () => { showMA = !showMA; render() }, 'cl-pill')
  const bbBtn = btn('BB', () => { showBB = !showBB; render() }, 'cl-pill')
  const rsiBtn = btn('RSI', () => { showRSI = !showRSI; render() }, 'cl-pill')
  const macdBtn = btn('MACD', () => { showMACD = !showMACD; render() }, 'cl-pill')

  const zoomGroup = el('div', '', 'cl-zoom-group')
  const zoomOutBtn = btn('−', () => adjustZoom(false), 'cl-zoom-btn')
  zoomOutBtn.setAttribute('aria-label', 'Zoom out')
  const zoomInBtn = btn('+', () => adjustZoom(true), 'cl-zoom-btn')
  zoomInBtn.setAttribute('aria-label', 'Zoom in')
  zoomGroup.append(zoomOutBtn, zoomInBtn)
  marketRight.append(zoomGroup)
  const evidenceBtn = btn('Evidence', () => { pauseReplay(); void import('./chartContext.ts').then(m=>m.openChartEvidence(dialog,evidenceBtn)).catch(()=>{evidenceBtn.textContent='Retry Evidence'}) }, 'cl-pill')
  evidenceBtn.setAttribute('aria-label','Open fictional market evidence practice')
  toolsBar.append(replayTrigger, evidenceBtn, volBtn, patBtn, maBtn, bbBtn, rsiBtn, macdBtn)

  // --- Bar Replay Control Bar ---
  const replayBar = el('div', '', 'cl-replay-bar')
  replayBar.hidden = true
  const rbPlayBtn = btn('Play', () => (replayPlaying ? pauseReplay() : playReplay()), 'cl-rb-btn primary')
  const rbStepBtn = btn('Step', () => { pauseReplay(); advanceReplayTick() }, 'cl-rb-btn')
  const rbNextBarBtn = btn('+1 Bar', () => { pauseReplay(); advanceReplayBar() }, 'cl-rb-btn')
  const rbSpeedBtn = btn('2x', () => {
    replaySpeedIdx = (replaySpeedIdx + 1) % REPLAY_SPEEDS.length
    rbSpeedBtn.textContent = REPLAY_SPEEDS[replaySpeedIdx] + 'x'
    if (replayPlaying) { pauseReplay(); playReplay() }
  }, 'cl-rb-btn')
  const rbRestartBtn = btn('↺', () => restartReplay(), 'cl-rb-btn')
  rbRestartBtn.setAttribute('aria-label', 'Restart replay from first candle')
  const rbExitBtn = btn('Exit', () => exitReplay(), 'cl-rb-btn')
  const rbStatus = el('span', '', 'cl-rb-status')
  rbStatus.setAttribute('role', 'status')
  replayBar.append(rbPlayBtn, rbStepBtn, rbNextBarBtn, rbSpeedBtn, rbRestartBtn, rbExitBtn, rbStatus)

  // --- Main White Chart Stage ---
  const mainWrap = el('div', '', 'cl-main')
  const chartStage = el('div', '', 'cl-chart-stage')
  const ohlcHud = el('div', '', 'cl-ohlc-hud')
  const patPop = el('div', '', 'cl-pat-pop')
  patPop.hidden = true
  const svgMount = el('div', '', 'cl-svg-mount')
  svgMount.style.width = '100%'
  svgMount.style.height = '100%'
  chartStage.append(ohlcHud, svgMount, patPop)
  mainWrap.append(chartStage)

  // --- Collapsible Paper-Positions Drawer ---
  const drawer = el('div', '', 'cl-drawer')
  const drawerBar = btn('', () => { drawerOpen = !drawerOpen; renderDrawer() }, 'cl-drawer-bar')
  const drawerTitle = el('span', 'Paper Positions (0)')
  const drawerMeta = el('span', '', 'cl-drawer-bar-meta')
  drawerBar.append(drawerTitle, drawerMeta)
  const drawerBody = el('div', '', 'cl-drawer-body')
  drawerBody.hidden = true

  const paperActions = el('div', '', 'cl-paper-actions')
  const sizeSelect = el('select', '', 'cl-size-select')
  sizeSelect.setAttribute('aria-label', 'Paper trade size')
  for (const amt of [250, 500, 1000, 2500]) sizeSelect.add(new Option('$' + amt, String(amt)))
  sizeSelect.value = '500'
  const buyBtn = btn('Buy Long', () => openPaperPosition('long'), 'cl-buy-btn')
  const sellBtn = btn('Sell Short', () => openPaperPosition('short'), 'cl-sell-btn')
  const pnlSummary = el('span', '', 'cl-pos-empty')
  paperActions.append(sizeSelect, buyBtn, sellBtn, pnlSummary)
  const posList = el('div', '', 'cl-pos-list')
  drawerBody.append(paperActions, posList)
  drawer.append(drawerBar, drawerBody)

  // --- Secondary Study View (Pattern Quiz + Bull & Bear Cheat Sheet) ---
  const studyPanel = el('div', '', 'cl-study')
  studyPanel.hidden = true

  // Daily Chart Challenge panel (one shared chart per UTC day).
  const dailyPanel = el('div', '', 'dc-panel')
  dailyPanel.hidden = true

  dialog.append(head, marketBar, tfBar, toolsBar, replayBar, mainWrap, drawer, studyPanel, dailyPanel)
  document.body.append(dialog)

  // --- Helpers to compute active candle series ---
  function activeCandles(): OHLCV[] {
    const full = series.candles
    if (!full.length) return []
    if (!replayActive) return full
    const clampedBar = Math.max(0, Math.min(replayBarIdx, full.length - 1))
    const done = full.slice(0, clampedBar)
    const { candle, stage } = formingCandle(full[clampedBar]!, replaySubStep)
    replayStage = stage
    return [...done, candle]
  }

  function currentPrice(): number {
    const rows = activeCandles()
    return rows.at(-1)?.close ?? 0
  }

  // --- Data Loading ---
  function loadPairAndTf() {
    const seq = ++fetchSeq
    series = realisticFallbackSeries(pair, tf)
    panOffset = 0
    hoveredIdx = null
    pinnedIdx = null
    activePatternNote = null
    if (replayActive) {
      pauseReplay()
      replayBarIdx = 0
      replaySubStep = 0
    }
    render()
    void fetchMarketCandles(pair, tf).then(live => {
      if (seq !== fetchSeq || !dialog.open) return
      series = live
      if (replayActive && replayBarIdx >= series.candles.length) {
        replayBarIdx = Math.max(0, series.candles.length - 1)
      }
      render()
    })
  }

  function selectTimeframe(next: LabTimeframe) {
    if(isCatalogPair(pair)&&!(marketContinuity?['1D']:['4h','30m','1D']).includes(next))return
    tf = next
    loadPairAndTf()
  }

  pairSelect.onchange = () => {
    pair = catalogPairs.get(pairSelect.value) ?? chartPairs.find(p => p.symbol === pairSelect.value) ?? chartPairs[0]
    if(isCatalogPair(pair)){tf=marketContinuity?'1D':'4h';showVolume=marketContinuity}
    loadPairAndTf()
  }

  // --- Full TradingView-Style Bar Replay ---
  function toggleReplayMode() {
    if (replayActive) {
      exitReplay()
      return
    }
    replayActive = true
    replayBarIdx = 0
    replaySubStep = 0
    panOffset = 0
    hoveredIdx = null
    pinnedIdx = null
    activePatternNote = null
    render()
    playReplay()
  }

  function exitReplay() {
    pauseReplay()
    replayActive = false
    panOffset = 0
    render()
  }

  function restartReplay() {
    pauseReplay()
    replayBarIdx = 0
    replaySubStep = 0
    panOffset = 0
    hoveredIdx = null
    pinnedIdx = null
    render()
  }

  function pauseReplay() {
    replayPlaying = false
    if (replayTimer) {
      window.clearInterval(replayTimer)
      replayTimer = 0
    }
    rbPlayBtn.textContent = 'Play'
  }

  function advanceReplayTick(): boolean {
    const total = series.candles.length
    if (!total) return false
    if (replaySubStep < 3) {
      replaySubStep = (replaySubStep + 1) as 0 | 1 | 2 | 3
    } else if (replayBarIdx < total - 1) {
      replayBarIdx++
      replaySubStep = 0
    } else {
      pauseReplay()
      render()
      return false
    }
    if (replaySubStep === 3) finishStandalonePractice('chart')
    panOffset = 0
    render()
    return true
  }

  function advanceReplayBar() {
    const total = series.candles.length
    if (!total) return
    if (replaySubStep < 3) {
      replaySubStep = 3
    } else if (replayBarIdx < total - 1) {
      replayBarIdx++
      replaySubStep = 3
    }
    if (replaySubStep === 3) finishStandalonePractice('chart')
    panOffset = 0
    render()
  }

  function playReplay() {
    const total = series.candles.length
    if (!total) return
    if (replayBarIdx >= total - 1 && replaySubStep >= 3) {
      replayBarIdx = 0
      replaySubStep = 0
    }
    replayPlaying = true
    rbPlayBtn.textContent = 'Pause'
    const speed = REPLAY_SPEEDS[replaySpeedIdx] ?? 2
    const intervalMs = Math.max(45, Math.round(320 / speed))
    if (replayTimer) window.clearInterval(replayTimer)
    replayTimer = window.setInterval(() => {
      if (!replayPlaying || !dialog.open) {
        pauseReplay()
        return
      }
      if (!advanceReplayTick()) pauseReplay()
    }, intervalMs)
  }

  // --- Zoom & Pan ---
  function adjustZoom(zoomIn: boolean) {
    const total = activeCandles().length
    if (zoomIn) {
      const next = [...ZOOM_STEPS].reverse().find(n => n < visibleCount)
      if (next !== undefined) visibleCount = next
    } else {
      const next = ZOOM_STEPS.find(n => n > visibleCount)
      if (next !== undefined) visibleCount = Math.min(next, Math.max(16, total))
    }
    render()
  }

  function panByBars(deltaBars: number) {
    const total = activeCandles().length
    const maxOffset = Math.max(0, total - Math.min(visibleCount, total))
    panOffset = Math.max(0, Math.min(maxOffset, panOffset + deltaBars))
    render()
  }

  // --- Paper Positions ---
  function openPaperPosition(side: 'long' | 'short') {
    const price = currentPrice()
    const sizeUsd = Number(sizeSelect.value) || 500
    if (price <= 0 || sizeUsd > playBalance) return
    playBalance -= sizeUsd
    positions.push({
      id: nextPosId++,
      symbol: pair.symbol,
      side,
      entry: price,
      sizeUsd,
      qty: sizeUsd / price,
    })
    finishStandalonePractice('chart')
    renderDrawer()
  }

  function closePaperPosition(id: number) {
    const idx = positions.findIndex(p => p.id === id)
    if (idx < 0) return
    const pos = positions[idx]!
    const price = currentPrice()
    if(pos.symbol!==pair.symbol || !(price>0))return
    const pnl = pos.side === 'long'
      ? (price - pos.entry) * pos.qty
      : (pos.entry - price) * pos.qty
    playBalance += pos.sizeUsd + pnl
    realizedPnl += pnl
    closedCount++
    positions.splice(idx, 1)
    renderDrawer()
  }

  function renderDrawer() {
    const price = currentPrice()
    let openPnl = 0
    for (const p of positions) {
      if (p.symbol === pair.symbol && price > 0) {
        openPnl += p.side === 'long' ? (price - p.entry) * p.qty : (p.entry - price) * p.qty
      }
    }
    drawerTitle.textContent = `Paper Positions (${positions.length})`
    const pnlText = openPnl === 0 ? '' : ` · ${openPnl >= 0 ? '+' : ''}$${openPnl.toFixed(2)}`
    drawerMeta.textContent = `$${playBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}${pnlText} ${drawerOpen ? '▼' : '▲'}`
    drawerBar.setAttribute('aria-expanded', String(drawerOpen))
    drawerBody.hidden = !drawerOpen
    if (!drawerOpen) return

    pnlSummary.textContent = closedCount > 0
      ? `Closed: ${closedCount} (${realizedPnl >= 0 ? '+' : ''}$${realizedPnl.toFixed(2)})`
      : 'Play money · zero real orders'

    posList.replaceChildren()
    if (!positions.length) {
      posList.append(el('p', 'No open paper positions yet. Tap Buy Long or Sell Short to practice.', 'cl-pos-empty'))
      return
    }
    for (const p of positions) {
      const mark = p.symbol === pair.symbol && price > 0 ? price : p.entry
      const pnl = p.side === 'long' ? (mark - p.entry) * p.qty : (p.entry - mark) * p.qty
      const pct = (pnl / p.sizeUsd) * 100
      const row = el('div', '', 'cl-pos-row')
      const left = el('span', `${p.side.toUpperCase()} ${p.symbol} · $${p.sizeUsd} @ ${fmtPrice(p.entry)}`)
      const right = el('span', `${pnl >= 0 ? '+' : ''}$${pnl.toFixed(2)} (${pct >= 0 ? '+' : ''}${pct.toFixed(1)}%)`)
      right.style.color = pnl >= 0 ? '#16a34a' : '#dc2626'
      right.style.fontWeight = '700'
      const closePos = btn('Close', () => closePaperPosition(p.id), 'cl-pos-close')
      closePos.disabled=p.symbol!==pair.symbol||!(price>0);closePos.title=closePos.disabled?'Select the position’s asset first':''
      row.append(left, right, closePos)
      posList.append(row)
    }
  }

  // --- Secondary Study Panel (Hidden-Future-Candle Pattern Drills & Visual Cheat Sheet) ---
  function renderStudy() {
    if (!studyController) {
      studyPanel.replaceChildren()
      studyController = mountTradingStudyLab(studyPanel, activeStudyTab)
    } else {
      studyController.setTab(activeStudyTab)
    }
  }

  function setMode(mode: 'chart' | 'study' | 'daily', tab?: StudyTab) {
    viewMode = mode
    dailyModeBtn.setAttribute('aria-pressed', String(mode === 'daily'))
    dailyModeBtn.childNodes[0]!.nodeValue = mode === 'daily' ? '← Chart' : 'Daily'
    refreshDailyDot()
    dailyPanel.hidden = mode !== 'daily'
    if (mode === 'daily') {
      marketBar.hidden = true
      tfBar.hidden = true
      toolsBar.hidden = true
      replayBar.hidden = true
      mainWrap.hidden = true
      drawer.hidden = true
      studyPanel.hidden = true
      pauseReplay()
      if (!dailyController) dailyController = mountDailyChartChallenge(dailyPanel, refreshDailyDot)
      else dailyController.refresh()
      dailyPanel.scrollTop = 0
      return
    }
    if (tab) activeStudyTab = tab
    drillsModeBtn.setAttribute('aria-pressed', String(mode === 'study' && activeStudyTab === 'drills'))
    cheatModeBtn.setAttribute('aria-pressed', String(mode === 'study' && activeStudyTab === 'cheatsheet'))
    drillsModeBtn.textContent = mode === 'study' && activeStudyTab === 'drills' ? '← Chart' : 'Drills'
    cheatModeBtn.textContent = mode === 'study' && activeStudyTab === 'cheatsheet' ? '← Chart' : 'Cheat Sheet'
    const isChart = mode === 'chart'
    marketBar.hidden = !isChart
    tfBar.hidden = !isChart
    toolsBar.hidden = !isChart
    replayBar.hidden = !isChart || !replayActive
    mainWrap.hidden = !isChart
    drawer.hidden = !isChart
    studyPanel.hidden = isChart
    if (!isChart) {
      pauseReplay()
      renderStudy()
    } else {
      render()
    }
  }

  // --- Pointer / Touch Interaction (Hover, Tap, Drag-to-Pan, Pinch-to-Zoom, Wheel Zoom) ---
  let lastSliceStart = 0
  let lastSliceLen = 1
  let lastPlotLeft = 6
  let lastPlotRight = 300

  const pointers = new Map<number, { x: number; y: number }>()
  let dragStart: { x: number; y: number; startPan: number; moved: boolean } | null = null
  let pinchStartDist = 0
  let pinchStartCount = visibleCount

  function indexFromClientX(clientX: number): number | null {
    const rect = chartStage.getBoundingClientRect()
    const x = clientX - rect.left
    if (x < lastPlotLeft || x > lastPlotRight || lastSliceLen <= 0) return null
    const rel = (x - lastPlotLeft) / Math.max(1, lastPlotRight - lastPlotLeft)
    const local = Math.max(0, Math.min(lastSliceLen - 1, Math.floor(rel * lastSliceLen)))
    return lastSliceStart + local
  }

  chartStage.addEventListener('pointerdown', e => {
    if ((e.target as HTMLElement)?.closest('.cl-pat-badge, .cl-pat-pop')) return
    if (e.pointerType === 'mouse' && e.button !== 0) return
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (pointers.size === 1) {
      dragStart = { x: e.clientX, y: e.clientY, startPan: panOffset, moved: false }
      pinchStartDist = 0
    } else if (pointers.size === 2) {
      const [a, b] = [...pointers.values()]
      pinchStartDist = Math.hypot(a!.x - b!.x, a!.y - b!.y)
      pinchStartCount = visibleCount
      dragStart = null
    }
  })

  chartStage.addEventListener('pointermove', e => {
    if (pointers.has(e.pointerId)) {
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
      if (pointers.size === 2 && pinchStartDist > 0) {
        const [a, b] = [...pointers.values()]
        const dist = Math.hypot(a!.x - b!.x, a!.y - b!.y)
        const ratio = dist / pinchStartDist
        const total = activeCandles().length
        const nextCount = Math.round(pinchStartCount / Math.max(0.4, Math.min(2.5, ratio)))
        visibleCount = Math.max(16, Math.min(Math.max(16, total), nextCount))
        render()
        return
      }
      if (dragStart && pointers.size === 1) {
        const dx = e.clientX - dragStart.x
        const dy = e.clientY - dragStart.y
        if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy) * 1.1) {
          dragStart.moved = true
          const pxPerBar = Math.max(4, (lastPlotRight - lastPlotLeft) / Math.max(1, lastSliceLen))
          const barDelta = Math.round(dx / pxPerBar)
          const total = activeCandles().length
          const maxOffset = Math.max(0, total - Math.min(visibleCount, total))
          panOffset = Math.max(0, Math.min(maxOffset, dragStart.startPan + barDelta))
          render()
          return
        }
      }
    } else if (e.pointerType === 'mouse') {
      const idx = indexFromClientX(e.clientX)
      if (idx !== hoveredIdx) {
        hoveredIdx = idx
        render()
      }
    }
  })

  chartStage.addEventListener('pointerup', e => {
    if (!pointers.has(e.pointerId)) return
    pointers.delete(e.pointerId)
    if (dragStart && !dragStart.moved) {
      const idx = indexFromClientX(e.clientX)
      if (idx !== null) {
        pinnedIdx = idx
        hoveredIdx = idx
        render()
      }
    }
    if (pointers.size < 2) pinchStartDist = 0
    if (pointers.size === 0) dragStart = null
  })

  chartStage.addEventListener('pointerleave', e => {
    if (e.pointerType === 'mouse') {
      pointers.delete(e.pointerId)
      dragStart = null
      if (hoveredIdx !== null) {
        hoveredIdx = null
        render()
      }
    }
  })

  chartStage.addEventListener('pointercancel', e => {
    pointers.delete(e.pointerId)
    dragStart = null
    pinchStartDist = 0
  })

  chartStage.addEventListener('wheel', e => {
    e.preventDefault()
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
      panByBars(e.deltaX > 0 ? -3 : 3)
    } else {
      adjustZoom(e.deltaY < 0)
    }
  }, { passive: false })

  // --- Main Render ---
  function renderOhlcHud(bar: OHLCV | undefined) {
    if (!bar) {
      ohlcHud.replaceChildren()
      return
    }
    const diff = bar.close - bar.open
    const bodyAbs = Math.abs(diff)
    const bodyPct = bar.open > 0 ? (bodyAbs / bar.open) * 100 : 0
    const dir = diff > 0 ? 'Bullish' : diff < 0 ? 'Bearish' : 'Neutral'
    const dirCls = diff > 0 ? 'up' : diff < 0 ? 'down' : 'flat'
    ohlcHud.innerHTML =
      `<span><strong>${fmtTime(bar.time, tf)}</strong></span>` +
      `<span>O <strong>${fmtPrice(bar.open)}</strong></span>` +
      `<span>H <strong>${fmtPrice(bar.high)}</strong></span>` +
      `<span>L <strong>${fmtPrice(bar.low)}</strong></span>` +
      `<span>C <strong class="${dirCls}">${fmtPrice(bar.close)}</strong></span>` +
      `<span>Vol <strong>${isCatalogPair(pair)&&!marketContinuity?'N/A':fmtVol(bar.volume)}</strong></span>` +
      `<span class="${dirCls}">${dir}</span>` +
      `<span>Body <strong>${fmtPrice(bodyAbs)} (${bodyPct.toFixed(2)}%)</strong></span>`
  }

  function renderPatternPopover() {
    if (!activePatternNote) {
      patPop.hidden = true
      return
    }
    patPop.hidden = false
    patPop.replaceChildren()
    const h = el('div', '', 'cl-pat-pop-head')
    const badge = activePatternNote.bias === 'bullish' ? 'Bullish' : activePatternNote.bias === 'bearish' ? 'Bearish' : 'Neutral'
    h.append(
      el('strong', `${activePatternNote.name} (${badge} · ${activePatternNote.kind === 'chart' ? 'Chart pattern' : 'Candlestick'})`),
      btn('×', () => { activePatternNote = null; renderPatternPopover() }, 'cl-pat-pop-close'),
    )
    patPop.append(h, el('div', activePatternNote.why))
  }

  function render() {
    // Update button states
    for (const [frame, b] of tfButtons) b.setAttribute('aria-pressed', String(frame === tf))
    replayTrigger.setAttribute('aria-pressed', String(replayActive))
    volBtn.setAttribute('aria-pressed', String(showVolume))
    patBtn.setAttribute('aria-pressed', String(showPatterns))
    maBtn.setAttribute('aria-pressed', String(showMA))
    bbBtn.setAttribute('aria-pressed', String(showBB))
    rsiBtn.setAttribute('aria-pressed', String(showRSI))
    macdBtn.setAttribute('aria-pressed', String(showMACD))
    replayBar.hidden = viewMode !== 'chart' || !replayActive

    const all = activeCandles()
    dialog.classList.toggle('cl-market-catalog-active',isCatalogPair(pair))
    for(const [frame,b] of tfButtons) b.disabled=isCatalogPair(pair)&&!(marketContinuity?['1D']:['4h','30m','1D']).includes(frame)
    const hasVolume = all.some(c=>c.volume !== null)
    if(isCatalogPair(pair)&&!marketContinuity)showVolume=false
    volBtn.setAttribute('aria-pressed',String(showVolume))
    volBtn.disabled=!hasVolume
    if (!all.length) { ohlcHud.replaceChildren();patPop.hidden=true;livePriceEl.textContent='—';liveChgEl.textContent='';feedTag.textContent=series.venue;svgMount.replaceChildren(el('p','No candle data available. '+marketSource+' catalog assets use its supported OHLC intervals.','cl-pos-empty'));renderDrawer();return }

    // Update top market bar
    const latest = all.at(-1)!
    const firstBar = all[0]!
    const chgPct = firstBar.open > 0 ? ((latest.close - firstBar.open) / firstBar.open) * 100 : 0
    livePriceEl.textContent = fmtPrice(latest.close)
    liveChgEl.textContent = `${chgPct >= 0 ? '+' : ''}${chgPct.toFixed(2)}%`
    liveChgEl.className = 'cl-live-chg ' + (chgPct >= 0 ? 'up' : 'down')
    const alternateQuote = !isCatalogPair(pair) && series.source==='live' && !series.venue.endsWith(pair.symbol)
    feedTag.textContent = series.venue + (alternateQuote ? ' (alternate quote)' : '') + (series.source==='live' ? ' · Candle '+new Date(latest.time*1000).toISOString().slice(0,16).replace('T',' ')+' UTC' : '')

    if (replayActive) {
      rbStatus.textContent = `Bar ${replayBarIdx + 1}/${series.candles.length} · ${replayStage}`
    }

    // Determine visible slice
    const count = Math.min(visibleCount, all.length)
    const maxOffset = Math.max(0, all.length - count)
    panOffset = Math.max(0, Math.min(maxOffset, panOffset))
    const end = all.length - panOffset
    const start = Math.max(0, end - count)
    const slice = all.slice(start, end)
    lastSliceStart = start
    lastSliceLen = slice.length

    zoomInBtn.disabled = visibleCount <= ZOOM_STEPS[0]
    zoomOutBtn.disabled = visibleCount >= Math.max(ZOOM_STEPS[0], all.length)

    // Inspected candle HUD
    const inspectIdx = hoveredIdx !== null && hoveredIdx >= start && hoveredIdx < end
      ? hoveredIdx
      : pinnedIdx !== null && pinnedIdx >= start && pinnedIdx < end
        ? pinnedIdx
        : end - 1
    renderOhlcHud(all[inspectIdx])

    // Dimensions for crisp SVG rendering
    const W = Math.max(300, Math.floor(chartStage.clientWidth || 390))
    const H = Math.max(280, Math.floor(chartStage.clientHeight || 460))
    const rightAxisW = 66
    const leftPad = 6
    const topPad = 42
    const timeAxisH = 22
    const rsiH = showRSI ? 64 : 0
    const macdH = showMACD ? 68 : 0
    const subGap = (showRSI ? 6 : 0) + (showMACD ? 6 : 0)
    const mainBottom = H - timeAxisH - rsiH - macdH - subGap
    const mainHeight = Math.max(140, mainBottom - topPad)
    const volHeight = showVolume ? Math.min(54, Math.floor(mainHeight * 0.2)) : 0
    const priceBottom = mainBottom - (showVolume ? volHeight + 6 : 4)
    const priceHeight = Math.max(110, priceBottom - topPad)

    const plotLeft = leftPad
    const plotRight = W - rightAxisW
    const plotW = Math.max(80, plotRight - plotLeft)
    lastPlotLeft = plotLeft
    lastPlotRight = plotRight

    // Indicators computed on the full active series so moving averages/RSI/MACD stay accurate at left edge
    const allCloses = all.map(c => c.close)
    const sma20 = showMA ? calcSMA(allCloses, 20) : []
    const ema9 = showMA ? calcEMA(allCloses, 9) : []
    const bb = showBB ? calcBollinger(allCloses, 20, 2) : []
    const rsi = showRSI ? calcRSI(allCloses, 14) : []
    const macd = showMACD ? calcMACD(allCloses, 12, 26, 9) : []

    // Price range across visible slice (+ Bollinger Bands if active)
    let lo = Infinity, hi = -Infinity, maxVol = 0
    for (let k = 0; k < slice.length; k++) {
      const c = slice[k]!
      if (c.low < lo) lo = c.low
      if (c.high > hi) hi = c.high
      if (c.volume !== null && c.volume > maxVol) maxVol = c.volume
      if (showBB) {
        const b = bb[start + k]
        if (b) {
          if (b.lower < lo) lo = b.lower
          if (b.upper > hi) hi = b.upper
        }
      }
    }
    if (!Number.isFinite(lo) || !Number.isFinite(hi)) return
    const pad = Math.max((hi - lo) * 0.08, hi * 0.002)
    lo -= pad
    hi += pad
    const yPrice = (p: number) => topPad + ((hi - p) / Math.max(Number.MIN_VALUE, hi - lo)) * priceHeight
    const stepX = plotW / Math.max(1, slice.length)
    const xAt = (localIdx: number) => plotLeft + (localIdx + 0.5) * stepX
    const candleW = Math.max(2, Math.min(18, stepX * 0.68))

    const svg = svgEl('svg', {
      viewBox: `0 0 ${W} ${H}`,
      role: 'img',
      'aria-label': `${pair.symbol} ${tf} candlestick chart`,
    })
    svg.append(svgEl('rect', { x: 0, y: 0, width: W, height: H, fill: '#ffffff', class: 'cl-chart-bg' }))

    // Horizontal price grid + right axis ticks
    const gridRows = 5
    for (let g = 0; g <= gridRows; g++) {
      const ratio = g / gridRows
      const p = hi - ratio * (hi - lo)
      const y = topPad + ratio * priceHeight
      svg.append(svgEl('line', { x1: plotLeft, y1: y, x2: plotRight, y2: y, class: 'cl-grid' }))
      svg.append(svgText(plotRight + 6, y + 3, fmtPrice(p, true), { class: 'cl-axis-text', 'text-anchor': 'start' }))
    }
    svg.append(svgEl('line', { x1: plotRight, y1: 0, x2: plotRight, y2: H - timeAxisH, class: 'cl-axis-line' }))
    svg.append(svgEl('line', { x1: plotLeft, y1: mainBottom, x2: W, y2: mainBottom, class: 'cl-axis-line' }))

    // Vertical time grid + bottom labels
    const timeTicks = W < 440 ? 4 : 6
    for (let t = 0; t < timeTicks; t++) {
      const localIdx = Math.min(slice.length - 1, Math.round((t / Math.max(1, timeTicks - 1)) * (slice.length - 1)))
      const x = xAt(localIdx)
      const isFirst = t === 0
      const isLast = t === timeTicks - 1
      const labelX = isFirst ? plotLeft + 2 : isLast ? plotRight - 2 : x
      const anchor = isFirst ? 'start' : isLast ? 'end' : 'middle'
      svg.append(svgEl('line', { x1: x, y1: topPad, x2: x, y2: mainBottom, class: 'cl-grid' }))
      svg.append(svgText(labelX, H - 6, fmtAxisTime(slice[localIdx]!.time, tf), { class: 'cl-axis-text', 'text-anchor': anchor }))
    }

    // Bollinger Bands overlay (behind candles)
    if (showBB) {
      const upperPts: string[] = []
      const lowerPts: string[] = []
      const midPts: string[] = []
      for (let k = 0; k < slice.length; k++) {
        const b = bb[start + k]
        if (!b) continue
        const x = xAt(k).toFixed(1)
        upperPts.push(`${x},${yPrice(b.upper).toFixed(1)}`)
        lowerPts.push(`${x},${yPrice(b.lower).toFixed(1)}`)
        midPts.push(`${x},${yPrice(b.middle).toFixed(1)}`)
      }
      if (upperPts.length >= 2) {
        const poly = [...upperPts, ...lowerPts.reverse()].join(' ')
        svg.append(svgEl('polygon', { points: poly, class: 'cl-ind-bb-band' }))
        svg.append(svgEl('polyline', { points: upperPts.join(' '), class: 'cl-ind-bb-line' }))
        svg.append(svgEl('polyline', { points: lowerPts.reverse().join(' '), class: 'cl-ind-bb-line' }))
        svg.append(svgEl('polyline', { points: midPts.join(' '), class: 'cl-ind-bb-line' }))
      }
    }

    // Volume histogram bars
    if (showVolume && maxVol > 0) {
      const volBase = mainBottom - 1
      for (let k = 0; k < slice.length; k++) {
        const c = slice[k]!
        if (c.volume === null || c.volume === 0) continue
        const vh = (c.volume / maxVol) * volHeight
        const up = c.close >= c.open
        svg.append(svgEl('rect', {
          x: xAt(k) - candleW / 2,
          y: volBase - vh,
          width: candleW,
          height: vh,
          class: up ? 'cl-vol-up' : 'cl-vol-down',
        }))
      }
    }

    // Candlesticks
    for (let k = 0; k < slice.length; k++) {
      const c = slice[k]!
      const x = xAt(k)
      const up = c.close >= c.open
      const yH = yPrice(c.high)
      const yL = yPrice(c.low)
      const yO = yPrice(c.open)
      const yC = yPrice(c.close)
      const bodyTop = Math.min(yO, yC)
      const bodyH = Math.max(1.5, Math.abs(yC - yO))
      svg.append(svgEl('line', { x1: x, y1: yH, x2: x, y2: yL, class: up ? 'cl-wick-up' : 'cl-wick-down' }))
      svg.append(svgEl('rect', {
        x: x - candleW / 2,
        y: bodyTop,
        width: candleW,
        height: bodyH,
        rx: 0.7,
        class: up ? 'cl-body-up' : 'cl-body-down',
      }))
    }

    // Moving Averages overlay (SMA 20 + EMA 9)
    if (showMA) {
      const drawLine = (vals: (number | null)[], cls: string) => {
        const pts: string[] = []
        for (let k = 0; k < slice.length; k++) {
          const v = vals[start + k]
          if (v != null) pts.push(`${xAt(k).toFixed(1)},${yPrice(v).toFixed(1)}`)
        }
        if (pts.length >= 2) svg.append(svgEl('polyline', { points: pts.join(' '), class: cls }))
      }
      drawLine(sma20, 'cl-ind-sma')
      drawLine(ema9, 'cl-ind-ema')
    }

    // On-chart Candlestick & Chart Pattern Labels (with collision avoidance)
    if (showPatterns) {
      const allDetected = detectAllPatterns(all)
      const inView = allDetected.filter(p => p.index >= start && p.index < end)

      // Draw structural trendlines/necklines for visible chart patterns
      for (const p of inView) {
        if (p.kind === 'chart' && p.lines) {
          for (const ln of p.lines) {
            const lx1 = xAt(Math.max(0, ln.x1 - start))
            const lx2 = xAt(Math.min(slice.length - 1, ln.x2 - start))
            svg.append(svgEl('line', {
              x1: lx1, y1: yPrice(ln.y1), x2: lx2, y2: yPrice(ln.y2),
              class: 'cl-pat-line',
            }))
          }
        }
      }

      // Prioritize chart patterns + distinct candlestick patterns, avoiding label overlap
      const sorted = [...inView].sort((a, b) => {
        if (a.kind !== b.kind) return a.kind === 'chart' ? -1 : 1
        return b.index - a.index
      })
      const placedBoxes: { x1: number; y1: number; x2: number; y2: number }[] = []
      const maxBadges = W < 440 ? 6 : 10

      for (const p of sorted) {
        if (placedBoxes.length >= maxBadges) break
        const localIdx = p.index - start
        const bar = slice[localIdx]!
        const cx = xAt(localIdx)
        const textW = p.shortLabel.length * 5.6 + 10
        const boxH = 16
        const clampedX = Math.max(plotLeft + 2, Math.min(plotRight - textW - 2, cx - textW / 2))
        const preferAbove = p.bias === 'bearish' || p.bias === 'neutral'
        let by = preferAbove ? yPrice(bar.high) - boxH - 6 : yPrice(bar.low) + 6
        if (by < topPad + 2) by = yPrice(bar.low) + 6
        if (by + boxH > priceBottom - 2) by = yPrice(bar.high) - boxH - 6
        by = Math.max(topPad + 2, Math.min(priceBottom - boxH - 2, by))

        const box = { x1: clampedX - 3, y1: by - 2, x2: clampedX + textW + 3, y2: by + boxH + 2 }
        const overlaps = placedBoxes.some(b => !(box.x2 < b.x1 || box.x1 > b.x2 || box.y2 < b.y1 || box.y1 > b.y2))
        if (overlaps) continue
        placedBoxes.push(box)

        const g = svgEl('g', { class: `cl-pat-badge ${p.bias}`, 'data-pattern': p.name })
        g.append(
          svgEl('rect', { x: clampedX, y: by, width: textW, height: boxH, rx: 4 }),
          svgText(clampedX + textW / 2, by + 11.5, p.shortLabel, { 'text-anchor': 'middle' }),
        )
        g.addEventListener('click', ev => {
          ev.stopPropagation()
          activePatternNote = p
          renderPatternPopover()
        })
        svg.append(g)
      }
    }

    // Crosshair for hovered/tapped candle
    if (inspectIdx >= start && inspectIdx < end && (hoveredIdx !== null || pinnedIdx !== null)) {
      const local = inspectIdx - start
      const cx = xAt(local)
      const cy = yPrice(slice[local]!.close)
      svg.append(svgEl('line', { x1: cx, y1: topPad, x2: cx, y2: mainBottom, class: 'cl-crosshair' }))
      svg.append(svgEl('line', { x1: plotLeft, y1: cy, x2: plotRight, y2: cy, class: 'cl-crosshair' }))
    }

    // Latest price dashed line & right-axis pill
    const lastBar = slice.at(-1)!
    const lastY = Math.max(topPad + 8, Math.min(priceBottom - 8, yPrice(lastBar.close)))
    const lastUp = lastBar.close >= lastBar.open
    svg.append(svgEl('line', { x1: plotLeft, y1: lastY, x2: plotRight, y2: lastY, class: 'cl-last-line' }))
    const pill = svgEl('g', { class: `cl-last-pill ${lastUp ? 'up' : 'down'}` })
    pill.append(
      svgEl('rect', { x: plotRight + 2, y: lastY - 9, width: rightAxisW - 4, height: 18, rx: 4 }),
      svgText(plotRight + rightAxisW / 2, lastY + 3.5, fmtPrice(lastBar.close, true), { 'text-anchor': 'middle' }),
    )
    svg.append(pill)

    // --- Optional RSI Sub-Pane ---
    let subTop = mainBottom + 6
    if (showRSI) {
      const rsiBottom = subTop + rsiH
      const yRsi = (v: number) => subTop + ((100 - v) / 100) * rsiH
      svg.append(svgEl('rect', { x: plotLeft, y: subTop, width: plotW, height: rsiH, fill: '#fafafa' }))
      svg.append(svgEl('line', { x1: plotLeft, y1: yRsi(70), x2: plotRight, y2: yRsi(70), class: 'cl-axis-line', 'stroke-dasharray': '3 3' }))
      svg.append(svgEl('line', { x1: plotLeft, y1: yRsi(30), x2: plotRight, y2: yRsi(30), class: 'cl-axis-line', 'stroke-dasharray': '3 3' }))
      svg.append(svgText(plotLeft + 4, subTop + 10, 'RSI (14)', { class: 'cl-axis-text', 'text-anchor': 'start' }))
      svg.append(svgText(plotRight + 6, yRsi(70) + 3, '70', { class: 'cl-axis-text', 'text-anchor': 'start' }))
      svg.append(svgText(plotRight + 6, yRsi(30) + 3, '30', { class: 'cl-axis-text', 'text-anchor': 'start' }))
      const pts: string[] = []
      for (let k = 0; k < slice.length; k++) {
        const v = rsi[start + k]
        if (v != null) pts.push(`${xAt(k).toFixed(1)},${yRsi(v).toFixed(1)}`)
      }
      if (pts.length >= 2) svg.append(svgEl('polyline', { points: pts.join(' '), class: 'cl-ind-rsi' }))
      svg.append(svgEl('line', { x1: plotLeft, y1: rsiBottom, x2: W, y2: rsiBottom, class: 'cl-axis-line' }))
      subTop = rsiBottom + 6
    }

    // --- Optional MACD Sub-Pane ---
    if (showMACD) {
      const macdBottom = subTop + macdH
      let maxAbs = 1e-6
      for (let k = 0; k < slice.length; k++) {
        const m = macd[start + k]
        if (!m) continue
        maxAbs = Math.max(maxAbs, Math.abs(m.macd), Math.abs(m.signal ?? 0), Math.abs(m.hist ?? 0))
      }
      const midY = subTop + macdH / 2
      const yMacd = (v: number) => midY - (v / (maxAbs * 1.15)) * (macdH / 2 - 4)
      svg.append(svgEl('rect', { x: plotLeft, y: subTop, width: plotW, height: macdH, fill: '#fafafa' }))
      svg.append(svgEl('line', { x1: plotLeft, y1: midY, x2: plotRight, y2: midY, class: 'cl-axis-line' }))
      svg.append(svgText(plotLeft + 4, subTop + 10, 'MACD (12,26,9)', { class: 'cl-axis-text', 'text-anchor': 'start' }))
      const mPts: string[] = []
      const sPts: string[] = []
      for (let k = 0; k < slice.length; k++) {
        const m = macd[start + k]
        if (!m) continue
        const x = xAt(k)
        if (m.hist != null) {
          const hy = yMacd(m.hist)
          svg.append(svgEl('rect', {
            x: x - candleW / 2,
            y: Math.min(midY, hy),
            width: candleW,
            height: Math.max(1, Math.abs(hy - midY)),
            class: m.hist >= 0 ? 'cl-vol-up' : 'cl-vol-down',
          }))
        }
        mPts.push(`${x.toFixed(1)},${yMacd(m.macd).toFixed(1)}`)
        if (m.signal != null) sPts.push(`${x.toFixed(1)},${yMacd(m.signal).toFixed(1)}`)
      }
      if (mPts.length >= 2) svg.append(svgEl('polyline', { points: mPts.join(' '), class: 'cl-ind-macd' }))
      if (sPts.length >= 2) svg.append(svgEl('polyline', { points: sPts.join(' '), class: 'cl-ind-sig' }))
      svg.append(svgEl('line', { x1: plotLeft, y1: macdBottom, x2: W, y2: macdBottom, class: 'cl-axis-line' }))
    }

    svgMount.replaceChildren(svg)
    renderPatternPopover()
    renderDrawer()
  }

  // --- Resize observer ---
  let rafId = 0
  const ro = new ResizeObserver(() => {
    if (rafId) return
    rafId = requestAnimationFrame(() => {
      rafId = 0
      if (dialog.open && viewMode === 'chart') render()
    })
  })
  ro.observe(chartStage)

  dialog.onclose = () => {
    themeCtrl.dispose()
    dailyController?.dispose()
    ro.disconnect()
    cancelAnimationFrame(rafId)
    pauseReplay()
    dialog.remove()
    if (returnTo?.isConnected && !returnTo.closest('dialog:not([open])')) returnTo.focus({ preventScroll: true })
    onClose?.()
  }

  if (initial?.mode === 'drills' || initial?.mode === 'cheatsheet') setMode('study', initial.mode)
  else if (initial?.mode === 'daily') setMode('daily')
  else setMode('chart')
  dialog.showModal(); beginStandalonePractice('chart')
  closeBtn.focus({ preventScroll: true })
  loadPairAndTf()
}
