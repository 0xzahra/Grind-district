import { beginStandalonePractice, finishStandalonePractice } from './track.ts'
import {
  CHEAT_CATEGORIES,
  CHEAT_SHEET_ITEMS,
  DRILL_PILLARS,
  TRADING_DRILLS,
  type CheatCategory,
  type DrillAction,
  type DrillCandle,
  type DrillPillar,
  type TradingDrill,
} from './tradingDrillsData.ts'
import { cyclePhases } from './marketCycleData.ts'
import './tradingStudyLab.css'

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, text = '', cls = '') => {
  const n = document.createElement(tag)
  if (text) n.textContent = text
  if (cls) n.className = cls
  return n
}

const btn = (text: string, onClick: () => void, cls = '') => {
  const b = el('button', text, cls)
  b.type = 'button'
  b.onclick = onClick
  return b
}

const SVG_NS = 'http://www.w3.org/2000/svg'
function svgEl(tag: string, attrs: Record<string, string | number> = {}, text?: string) {
  const s = document.createElementNS(SVG_NS, tag)
  for (const [k, v] of Object.entries(attrs)) s.setAttribute(k, String(v))
  if (text !== undefined) s.textContent = text
  return s
}

/** Renders a crisp light-mode OHLCV candlestick chart, hiding future candles until revealed. */
function renderDrillChart(drill: TradingDrill, revealed: boolean): SVGSVGElement {
  const all = revealed ? [...drill.visibleCandles, ...drill.futureCandles] : drill.visibleCandles
  const totalSlots = drill.visibleCandles.length + drill.futureCandles.length
  const W = 640
  const H = 260
  const padL = 12
  const padR = 54
  const padT = 18
  const padB = 48
  const chartW = W - padL - padR
  const chartH = H - padT - padB

  // Compute price range from visible candles (or all if revealed)
  const fullForScale = [...drill.visibleCandles, ...drill.futureCandles]
  let minP = Infinity
  let maxP = -Infinity
  let maxV = 1
  for (const c of (revealed ? fullForScale : drill.visibleCandles)) {
    if (c.l < minP) minP = c.l
    if (c.h > maxP) maxP = c.h
    if (c.v > maxV) maxV = c.v
  }
  for (const ov of drill.overlays) {
    if (ov.price !== undefined) {
      if (ov.price < minP) minP = ov.price
      if (ov.price > maxP) maxP = ov.price
    }
    if (ov.top !== undefined && ov.top > maxP) maxP = ov.top
    if (ov.bottom !== undefined && ov.bottom < minP) minP = ov.bottom
  }
  const span = Math.max(1, maxP - minP)
  minP -= span * 0.1
  maxP += span * 0.1
  const yOf = (p: number) => padT + ((maxP - p) / (maxP - minP)) * chartH
  const slotW = chartW / totalSlots

  const svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'tsl-chart-svg', role: 'img', 'aria-label': drill.title }) as SVGSVGElement
  svg.append(svgEl('rect', { x: 0, y: 0, width: W, height: H, fill: '#ffffff', rx: 8, class: 'tsl-svg-bg' }))

  // Subtle horizontal gridlines + price axis
  for (let i = 0; i <= 4; i++) {
    const p = minP + ((maxP - minP) * i) / 4
    const y = yOf(p)
    svg.append(svgEl('line', { x1: padL, y1: y, x2: W - padR, y2: y, stroke: '#e2e8f0', 'stroke-width': 1 }))
    svg.append(svgEl('text', { x: W - padR + 5, y: y + 4, fill: '#64748b', 'font-size': 10, 'font-weight': 600 }, p.toFixed(1)))
  }

  // Overlays (FVG/OB zones and key horizontal levels)
  for (const ov of drill.overlays) {
    if (ov.kind === 'zone' && ov.top !== undefined && ov.bottom !== undefined) {
      const yTop = yOf(ov.top)
      const yBot = yOf(ov.bottom)
      svg.append(svgEl('rect', { x: padL, y: yTop, width: chartW, height: Math.max(4, yBot - yTop), fill: ov.color, opacity: 0.14 }))
      svg.append(svgEl('text', { x: padL + 6, y: yTop + 12, fill: ov.color, 'font-size': 10, 'font-weight': 700 }, ov.label))
    } else if (ov.kind === 'hline' && ov.price !== undefined) {
      const y = yOf(ov.price)
      svg.append(svgEl('line', { x1: padL, y1: y, x2: W - padR, y2: y, stroke: ov.color, 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }))
      svg.append(svgEl('text', { x: padL + 6, y: Math.max(padT + 11, y - 4), fill: ov.color, 'font-size': 10, 'font-weight': 700 }, ov.label))
    }
  }

  // Hidden future curtain or reveal divider
  const splitX = padL + drill.visibleCandles.length * slotW
  if (!revealed) {
    svg.append(svgEl('rect', { x: splitX, y: padT, width: W - padR - splitX, height: chartH + 28, fill: '#f1f5f9', stroke: '#cbd5e1', 'stroke-dasharray': '4 4' }))
    svg.append(svgEl('text', {
      x: splitX + (W - padR - splitX) / 2,
      y: padT + chartH / 2,
      fill: '#475569',
      'font-size': 11,
      'font-weight': 700,
      'text-anchor': 'middle',
    }, 'Future candles hidden'))
  } else {
    svg.append(svgEl('line', { x1: splitX, y1: padT, x2: splitX, y2: H - 14, stroke: '#2563eb', 'stroke-width': 1.5, 'stroke-dasharray': '3 3' }))
    svg.append(svgEl('text', { x: splitX + 5, y: padT + 12, fill: '#2563eb', 'font-size': 10, 'font-weight': 700 }, 'Revealed'))
  }

  // Render candles & volume bars
  all.forEach((c: DrillCandle, idx: number) => {
    const cx = padL + idx * slotW + slotW / 2
    const bull = c.c >= c.o
    const color = bull ? '#16a34a' : '#dc2626'
    const yH = yOf(c.h)
    const yL = yOf(c.l)
    const yO = yOf(c.o)
    const yC = yOf(c.c)
    const bodyTop = Math.min(yO, yC)
    const bodyH = Math.max(2, Math.abs(yC - yO))
    const bw = Math.max(8, Math.min(26, slotW * 0.56))

    svg.append(svgEl('line', { x1: cx, y1: yH, x2: cx, y2: yL, stroke: color, 'stroke-width': 2 }))
    svg.append(svgEl('rect', { x: cx - bw / 2, y: bodyTop, width: bw, height: bodyH, fill: color, rx: 1.5 }))

    const vh = Math.max(3, (c.v / maxV) * 26)
    svg.append(svgEl('rect', { x: cx - bw / 2, y: H - 12 - vh, width: bw, height: vh, fill: color, opacity: 0.28, rx: 1 }))
  })

  return svg
}

/** Clean inline SVG schematic illustrations for the Visual Pattern Cheat Sheet. */
function renderSchematic(key: string): SVGSVGElement {
  const svg = svgEl('svg', { viewBox: '0 0 160 96', role: 'img', 'aria-label': key + ' schematic' }) as SVGSVGElement
  svg.append(svgEl('rect', { x: 0, y: 0, width: 160, height: 96, fill: '#ffffff', rx: 6 }))
  const candle = (x: number, o: number, c: number, h: number, l: number) => {
    const col = c <= o ? '#16a34a' : '#dc2626'
    svg.append(svgEl('line', { x1: x, y1: h, x2: x, y2: l, stroke: col, 'stroke-width': 2 }))
    svg.append(svgEl('rect', { x: x - 6, y: Math.min(o, c), width: 12, height: Math.max(3, Math.abs(c - o)), fill: col, rx: 1.5 }))
  }
  const poly = (pts: string, stroke: string, dash = '') =>
    svg.append(svgEl('polyline', { points: pts, fill: 'none', stroke, 'stroke-width': 2.2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', ...(dash ? { 'stroke-dasharray': dash } : {}) }))

  switch (key) {
    case 'hammer':
      candle(42, 22, 42, 18, 46)
      candle(72, 42, 60, 38, 64)
      candle(104, 58, 50, 48, 84)
      svg.append(svgEl('line', { x1: 18, y1: 82, x2: 142, y2: 82, stroke: '#16a34a', 'stroke-dasharray': '4 3', 'stroke-width': 1.5 }))
      break
    case 'engulfing':
      candle(56, 56, 42, 38, 60)
      candle(84, 34, 68, 30, 74)
      candle(114, 68, 80, 65, 86)
      break
    case 'star':
      candle(44, 20, 56, 16, 62)
      candle(80, 66, 64, 58, 76)
      candle(116, 62, 26, 22, 66)
      break
    case 'doji':
      candle(50, 48, 48, 22, 74)
      candle(85, 50, 49, 26, 72)
      candle(118, 48, 48, 24, 72)
      break
    case 'doubleTop':
      poly('16,78 46,24 76,56 106,24 136,80', '#0f172a')
      svg.append(svgEl('line', { x1: 16, y1: 56, x2: 144, y2: 56, stroke: '#2563eb', 'stroke-dasharray': '4 3', 'stroke-width': 1.5 }))
      break
    case 'headShoulders':
      poly('12,76 34,42 54,62 80,18 106,62 126,42 148,80', '#0f172a')
      svg.append(svgEl('line', { x1: 14, y1: 62, x2: 146, y2: 62, stroke: '#dc2626', 'stroke-dasharray': '4 3', 'stroke-width': 1.5 }))
      break
    case 'triangle':
      svg.append(svgEl('line', { x1: 18, y1: 28, x2: 138, y2: 28, stroke: '#2563eb', 'stroke-width': 1.8 }))
      svg.append(svgEl('line', { x1: 18, y1: 80, x2: 120, y2: 32, stroke: '#16a34a', 'stroke-width': 1.8 }))
      poly('22,76 48,30 70,58 96,30 112,40 142,16', '#0f172a')
      break
    case 'flag':
      poly('20,82 54,22 72,38 88,28 104,44 138,14', '#16a34a')
      svg.append(svgEl('line', { x1: 52, y1: 20, x2: 108, y2: 34, stroke: '#2563eb', 'stroke-dasharray': '3 3' }))
      svg.append(svgEl('line', { x1: 50, y1: 34, x2: 106, y2: 48, stroke: '#2563eb', 'stroke-dasharray': '3 3' }))
      break
    case 'bosChoch':
      poly('16,74 44,44 62,62 94,24 114,42 144,18', '#16a34a')
      svg.append(svgEl('line', { x1: 40, y1: 44, x2: 112, y2: 44, stroke: '#2563eb', 'stroke-dasharray': '4 3', 'stroke-width': 1.5 }))
      svg.append(svgEl('text', { x: 84, y: 40, fill: '#2563eb', 'font-size': 9, 'font-weight': 700 }, 'BOS'))
      break
    case 'fvg':
      candle(44, 78, 60, 56, 82)
      candle(80, 60, 26, 22, 64)
      candle(116, 28, 18, 14, 38)
      svg.append(svgEl('rect', { x: 52, y: 38, width: 96, height: 18, fill: '#16a34a', opacity: 0.22 }))
      svg.append(svgEl('text', { x: 98, y: 50, fill: '#15803d', 'font-size': 9, 'font-weight': 700 }, 'FVG'))
      break
    case 'orderBlock':
      svg.append(svgEl('rect', { x: 34, y: 54, width: 112, height: 20, fill: '#16a34a', opacity: 0.18 }))
      candle(46, 56, 72, 54, 76)
      candle(74, 70, 30, 26, 72)
      candle(104, 32, 58, 30, 62)
      candle(132, 58, 22, 18, 60)
      break
    case 'abcd':
      poly('20,24 62,68 92,42 136,80', '#2563eb')
      svg.append(svgEl('text', { x: 16, y: 18, fill: '#0f172a', 'font-size': 9, 'font-weight': 700 }, 'A'))
      svg.append(svgEl('text', { x: 58, y: 80, fill: '#0f172a', 'font-size': 9, 'font-weight': 700 }, 'B'))
      svg.append(svgEl('text', { x: 88, y: 36, fill: '#0f172a', 'font-size': 9, 'font-weight': 700 }, 'C'))
      svg.append(svgEl('text', { x: 132, y: 90, fill: '#16a34a', 'font-size': 9, 'font-weight': 700 }, 'D (PRZ)'))
      break
    case 'gartley':
      poly('16,80 46,20 74,56 102,32 134,70', '#7c3aed')
      svg.append(svgEl('text', { x: 12, y: 90, fill: '#0f172a', 'font-size': 9, 'font-weight': 700 }, 'X'))
      svg.append(svgEl('text', { x: 43, y: 15, fill: '#0f172a', 'font-size': 9, 'font-weight': 700 }, 'A'))
      svg.append(svgEl('text', { x: 70, y: 68, fill: '#0f172a', 'font-size': 9, 'font-weight': 700 }, 'B'))
      svg.append(svgEl('text', { x: 98, y: 27, fill: '#0f172a', 'font-size': 9, 'font-weight': 700 }, 'C'))
      svg.append(svgEl('text', { x: 126, y: 82, fill: '#16a34a', 'font-size': 9, 'font-weight': 700 }, 'D 0.786'))
      break
    case 'indicators':
      poly('16,72 44,58 72,62 100,40 128,34 146,22', '#2563eb')
      poly('16,78 44,68 72,64 100,52 128,44 146,36', '#f59e0b', '4 3')
      break
    default:
      svg.append(svgEl('rect', { x: 24, y: 18, width: 112, height: 34, fill: '#dcfce7', stroke: '#16a34a' }))
      svg.append(svgEl('rect', { x: 24, y: 52, width: 112, height: 22, fill: '#fee2e2', stroke: '#dc2626' }))
      svg.append(svgEl('text', { x: 80, y: 39, fill: '#166534', 'font-size': 10, 'font-weight': 700, 'text-anchor': 'middle' }, 'Reward (2R+)'))
      svg.append(svgEl('text', { x: 80, y: 67, fill: '#991b1b', 'font-size': 10, 'font-weight': 700, 'text-anchor': 'middle' }, 'Risk (1R = 1%)'))
      break
  }
  return svg
}

export type StudyTab = 'drills' | 'cheatsheet'

export function mountTradingStudyLab(host: HTMLElement, initialTab: StudyTab = 'drills', initialPillar: DrillPillar = 'All'): { setTab: (t: StudyTab) => void } {
  const root = el('div', '', 'tsl-root')
  host.append(root)

  let activeTab: StudyTab = initialTab
  if (activeTab === 'drills') beginStandalonePractice('chartDrills')
  let pillarFilter: DrillPillar = initialPillar
  let drillIdx = 0
  let pickedPattern = -1
  let pickedAction: DrillAction | null = null
  let pickedRisk = -1
  let revealed = false
  const scores = new Map<string, number>()

  let cheatCat: CheatCategory = 'Candlesticks'
  let searchTerm = ''

  // Position size calculator state
  let calcEquity = 1000
  let calcRiskPct = 1
  let calcEntry = TRADING_DRILLS[0]!.defaultEntry
  let calcStop = TRADING_DRILLS[0]!.defaultStop

  function filteredDrills(): TradingDrill[] {
    const list = pillarFilter === 'All' ? TRADING_DRILLS : TRADING_DRILLS.filter(d => d.pillar === pillarFilter)
    return list.length ? list : TRADING_DRILLS
  }

  function loadDrillDefaults(d: TradingDrill) {
    pickedPattern = -1
    pickedAction = null
    pickedRisk = -1
    revealed = false
    calcEntry = d.defaultEntry
    calcStop = d.defaultStop
  }

  function render() {
    root.replaceChildren()

    // Top switcher + session process score
    const nav = el('div', '', 'tsl-nav')
    const tabs = el('div', '', 'tsl-tabs')
    tabs.setAttribute('role', 'tablist')
    const makeTab = (id: StudyTab, label: string) => {
      const b = btn(label, () => { activeTab = id; render() }, 'tsl-tab')
      b.setAttribute('role', 'tab')
      b.setAttribute('aria-selected', String(activeTab === id))
      return b
    }
    tabs.append(makeTab('drills', 'Pattern & Process Drills'), makeTab('cheatsheet', 'Visual Cheat Sheet'))

    const done = scores.size
    const avg = done ? Math.round(Array.from(scores.values()).reduce((a, b) => a + b, 0) / done) : 0
    const stats = el('div', '', 'tsl-stats')
    stats.append(
      el('span', 'Drills: ' + done + '/' + TRADING_DRILLS.length),
      el('span', 'Process avg: ' + avg + '%', 'tsl-badge'),
    )
    nav.append(tabs, stats)
    root.append(nav)

    if (activeTab === 'drills') renderDrills()
    else renderCheatSheet()
  }

  function renderDrills() {
    const list = filteredDrills()
    const drill = list[drillIdx % list.length]!

    // Pillar filter strip
    const pills = el('div', '', 'tsl-pills')
    for (const p of DRILL_PILLARS) {
      const b = btn(p, () => {
        pillarFilter = p
        drillIdx = 0
        const next = filteredDrills()[0]!
        loadDrillDefaults(next)
        render()
      }, 'tsl-pill')
      b.setAttribute('aria-pressed', String(pillarFilter === p))
      pills.append(b)
    }
    root.append(pills)

    const card = el('section', '', 'tsl-card')
    const head = el('div', '', 'tsl-card-head')
    head.append(
      el('h3', drill.title, 'tsl-title'),
      el('span', drill.pillar + ' | ' + drill.timeframe + ' | ' + ((drillIdx % list.length) + 1) + '/' + list.length, 'tsl-badge'),
    )
    card.append(head, el('p', drill.context, 'tsl-context'))

    const chartWrap = el('div', '', 'tsl-chart-wrap')
    chartWrap.append(renderDrillChart(drill, revealed))
    card.append(chartWrap)

    // Step 1: Pattern ID & Step 2: Action
    const grid = el('div', '', 'tsl-grid-2')

    const col1 = el('div')
    col1.append(el('p', '1. Identify the pattern or structure:', 'tsl-q'))
    const pOpts = el('div', '', 'tsl-opts')
    drill.patternOptions.forEach((opt, i) => {
      let cls = 'tsl-opt'
      if (revealed) {
        if (i === drill.correctPattern) cls += ' ok'
        else if (i === pickedPattern) cls += ' bad'
      }
      const b = btn(opt, () => { if (!revealed) { pickedPattern = i; render() } }, cls)
      b.setAttribute('aria-pressed', String(pickedPattern === i))
      pOpts.append(b)
    })
    col1.append(pOpts)

    const col2 = el('div')
    col2.append(el('p', '2. Choose your decision (No Trade is often right):', 'tsl-q'))
    const aRow = el('div', '', 'tsl-action-row')
    const actions: DrillAction[] = ['Long', 'Short', 'No Trade']
    for (const act of actions) {
      let cls = 'tsl-act-btn'
      if (revealed) {
        if (act === drill.correctAction) cls += ' ok'
        else if (act === pickedAction) cls += ' bad'
      }
      const b = btn(act, () => { if (!revealed) { pickedAction = act; render() } }, cls)
      b.setAttribute('aria-pressed', String(pickedAction === act))
      aRow.append(b)
    }
    col2.append(aRow)

    col2.append(el('p', '3. Invalidation & risk discipline:', 'tsl-q'))
    const rOpts = el('div', '', 'tsl-opts')
    drill.riskOptions.forEach((opt, i) => {
      let cls = 'tsl-opt'
      if (revealed) {
        if (i === drill.correctRisk) cls += ' ok'
        else if (i === pickedRisk) cls += ' bad'
      }
      const b = btn(opt, () => { if (!revealed) { pickedRisk = i; render() } }, cls)
      b.setAttribute('aria-pressed', String(pickedRisk === i))
      rOpts.append(b)
    })
    col2.append(rOpts)

    grid.append(col1, col2)
    card.append(grid)

    // Interactive Position Size Calculator
    const calc = el('div', '', 'tsl-calc')
    calc.append(el('p', 'Position Size Calculator (Play money risk check)', 'tsl-q'))
    const cGrid = el('div', '', 'tsl-calc-grid')
    const outLine = el('div', '', 'tsl-calc-out')
    const updateCalc = () => {
      const riskCash = (calcEquity * calcRiskPct) / 100
      const stopDist = Math.abs(calcEntry - calcStop)
      const stopPct = calcEntry > 0 ? (stopDist / calcEntry) * 100 : 0
      const units = stopDist > 0 ? riskCash / stopDist : 0
      const notional = units * calcEntry
      outLine.replaceChildren(
        el('span', 'Max risk: $' + riskCash.toFixed(2)),
        el('span', 'Stop distance: ' + stopPct.toFixed(2) + '%'),
        el('span', 'Size: ' + units.toFixed(2) + ' units ($' + notional.toFixed(0) + ')'),
      )
    }
    const numField = (label: string, val: number, step: string, onChange: (v: number) => void) => {
      const wrap = el('label', '', 'tsl-field')
      wrap.append(document.createTextNode(label))
      const inp = document.createElement('input')
      inp.type = 'number'
      inp.step = step
      inp.value = String(val)
      inp.oninput = () => {
        const n = Number(inp.value)
        if (Number.isFinite(n) && n >= 0) { onChange(n); updateCalc() }
      }
      wrap.append(inp)
      return wrap
    }
    cGrid.append(
      numField('Account ($)', calcEquity, '50', v => { calcEquity = v }),
      numField('Risk (%)', calcRiskPct, '0.5', v => { calcRiskPct = v }),
      numField('Entry', calcEntry, '0.1', v => { calcEntry = v }),
      numField('Invalidation', calcStop, '0.1', v => { calcStop = v }),
    )
    updateCalc()
    calc.append(cGrid, outLine)
    card.append(calc)

    // Submit / Next controls
    const submitRow = el('div', '', 'tsl-submit-row')
    if (!revealed) {
      const sub = btn('Submit & Reveal Future Candles', () => {
        revealed = true
        const s1 = pickedPattern === drill.correctPattern ? 35 : 0
        const s2 = pickedAction === drill.correctAction ? 35 : 0
        const s3 = pickedRisk === drill.correctRisk ? 30 : 0
        scores.set(drill.id, s1 + s2 + s3)
        finishStandalonePractice('chartDrills')
        render()
      }, 'tsl-btn primary')
      sub.disabled = pickedPattern < 0 || !pickedAction || pickedRisk < 0
      submitRow.append(sub)
    } else {
      submitRow.append(
        btn('Next scenario', () => {
          drillIdx = (drillIdx + 1) % list.length
          loadDrillDefaults(list[drillIdx]!)
          render()
        }, 'tsl-btn primary'),
        btn('Retry scenario', () => {
          loadDrillDefaults(drill)
          render()
        }, 'tsl-btn'),
      )
    }
    card.append(submitRow)

    if (revealed) {
      const s1 = pickedPattern === drill.correctPattern ? 35 : 0
      const s2 = pickedAction === drill.correctAction ? 35 : 0
      const s3 = pickedRisk === drill.correctRisk ? 30 : 0
      const total = s1 + s2 + s3
      const res = el('section', '', 'tsl-result')
      res.append(el('strong', 'Process Grade: ' + total + '% (Graded on structure, context and risk discipline, not hindsight PnL)'))
      const bars = el('div', '', 'tsl-result-bars')
      const addBar = (label: string, val: string) => {
        const m = el('div', '', 'tsl-metric')
        m.append(el('span', label), el('strong', val))
        bars.append(m)
      }
      addBar('Structure ID', s1 + '/35')
      addBar('Action & Context', s2 + '/35')
      addBar('Risk Discipline', s3 + '/30')
      res.append(bars, el('p', 'What happened next: ' + drill.outcomeNote), el('p', 'Process takeaway: ' + drill.processTakeaway))
      card.append(res)
    }

    root.append(card)
  }

  function renderCheatSheet() {
    const search = document.createElement('input')
    search.type = 'search'
    search.className = 'tsl-search'
    search.placeholder = 'Search patterns, SMC (FVG, BOS, CHOCH, Order Block), Harmonics (Gartley, ABCD), Risk...'
    search.value = searchTerm
    search.oninput = () => { searchTerm = search.value; renderCheatList(listHost) }
    root.append(search)

    const pills = el('div', '', 'tsl-pills')
    for (const c of CHEAT_CATEGORIES) {
      const b = btn(c, () => { cheatCat = c; render() }, 'tsl-pill')
      b.setAttribute('aria-pressed', String(cheatCat === c))
      pills.append(b)
    }
    root.append(pills)

    const listHost = el('div', '', 'tsl-cheat-list')
    renderCheatList(listHost)
    root.append(listHost)
    if (cheatCat === 'Indicators & Risk' && !searchTerm.trim()) {
      const cyc = el('section', '', 'tsl-card')
      cyc.append(el('h3', 'Market Cycle Reference (Bull & Bear)', 'tsl-title'))
      for (const ph of cyclePhases) {
        cyc.append(el('p', ph.heading.replace(/\s*·\s*/g, ' - ') + ': ' + ph.detail, 'tsl-context'))
      }
      root.append(cyc)
    }

    root.append(el('p', 'Original trading visual reference by Zahrah (@0xarewah). Practice only, not financial advice.', 'tsl-credit'))
  }

  function renderCheatList(hostEl: HTMLElement) {
    hostEl.replaceChildren()
    const q = searchTerm.trim().toLowerCase()
    const items = CHEAT_SHEET_ITEMS.filter(it => {
      if (q) {
        return (it.name + ' ' + it.category + ' ' + it.identify + ' ' + it.confirm + ' ' + it.mistake).toLowerCase().includes(q)
      }
      return it.category === cheatCat
    })
    if (!items.length) {
      hostEl.append(el('p', 'No matching pattern found. Try FVG, Hammer, Gartley, Triangle, or Risk.', 'tsl-context'))
      return
    }
    for (const it of items) {
      const row = el('article', '', 'tsl-cheat-item')
      const schem = el('div', '', 'tsl-schem')
      schem.append(renderSchematic(it.svgKey))
      const body = el('div', '', 'tsl-cheat-body')
      const h = el('h4', it.name)
      h.append(el('span', it.bias, 'tsl-badge'))
      body.append(
        h,
        el('p', 'Identify: ' + it.identify),
        el('p', 'Confirm: ' + it.confirm),
        el('p', 'Invalidation: ' + it.invalidate),
        el('p', 'Common mistake: ' + it.mistake),
      )
      row.append(schem, body)
      hostEl.append(row)
    }
  }

  render()
  return {
    setTab(t: StudyTab) {
      activeTab = t
      if (t === 'drills') beginStandalonePractice('chartDrills')
      render()
    },
  }
}
