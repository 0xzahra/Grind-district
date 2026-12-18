// The optional Chart Lab runs on an explicitly fictional tape. This module
// has no exchange, wallet, reward, account or networking dependencies.
import {
  candlePatterns, chartCandles, primaryChartFrames, monthFrame, chartPairs, classroomTape, exampleCandles,
  frameLabel, replayEnd, replayStart, type ChartCandle, type ChartFrame,
} from './chartLabData.ts'
import { describeCandle, patternAt, periodStart, rangePresets, sliceView, zoomCounts, type Period } from './chartViewport.ts'
import { chartContext } from './chartContext.ts'
import { chartPracticeExamples, practiceExampleBars, type FormationMark } from './chartFormations.ts'
import { measureFor, measureValue, type ChartDenomination, type ChartMeasure, type PracticeScale } from './chartMeasures.ts'
import { cycleCandles, cycleFrame, cyclePhases, cycleReadout, type CyclePhase } from './marketCycleData.ts'
import './chartLab.css'

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, text = '', cls = '') => {
  const n = document.createElement(tag)
  if (cls) n.className = cls
  if (text) n.textContent = text
  return n
}
const key = (text: string, act: () => void, cls = '') => {
  const b = el('button',text,cls)
  b.type = 'button'
  b.onclick = act
  return b
}
const ico = (b: HTMLButtonElement, title: string) => {
  b.setAttribute('aria-label',title)
  b.title = title
  return b
}
const UTC = (t: number) => new Date(t*1000).toISOString()
const day = (t: number) => UTC(t).slice(5,10)
const clock = (t: number, second = false) => UTC(t).slice(11,second ? 19 : 16)
const tapeTime = (t: number) => day(t) + ' ' + clock(t)
const px = (x: number, abbreviated = false): string => x.toLocaleString('en-US', {
  minimumFractionDigits:abbreviated ? 0 : 2, maximumFractionDigits:abbreviated ? 1 : 2,
})
const vol = (milli: number) => (milli/1000).toLocaleString('en-US',{maximumFractionDigits:3})

const svgNS = 'http://www.w3.org/2000/svg'
function graphic<K extends keyof SVGElementTagNameMap>(tag: K, config: Record<string, string|number> = {}) {
  const n = document.createElementNS(svgNS,tag)
  for (const [k,v] of Object.entries(config)) n.setAttribute(k,String(v))
  return n
}
const seg = (x1: number,y1: number,x2: number,y2: number,cls: string) => graphic('line',{x1,y1,x2,y2,class:cls})
const svgText = (x: number,y: number,text: string,anchor = 'middle') => {
  const n = graphic('text',{x,y,'text-anchor':anchor})
  n.textContent = text
  return n
}

/** One picture, one metric scale. Buttons outside the plot let keyboard and
 * screen-reader users inspect every drawn candle. No change is made to prices. */
type PlotOptions = {
  width?: number; samplePattern?: boolean; volume?: boolean; markers?: ReadonlyMap<number,string>; rangeStart?: number;
  cycle?: CyclePhase; scale?:PracticeScale; formation?:FormationMark; compact?:boolean;
}
function plot(rows: ChartCandle[], selected: ChartCandle | null, frame: ChartFrame, opts: PlotOptions = {}) {
  const w=opts.width ?? 360, h=opts.cycle!==undefined ? 210 : opts.samplePattern ? 256 : opts.compact ? 294 : w<430 ? 402 : 440
  const sample=!!opts.samplePattern, volume=!!opts.volume&&!sample, markers=opts.markers ?? new Map<number,string>()
  const svg=graphic('svg',{viewBox:'0 0 '+w+' '+h,role:'img','aria-label':opts.cycle!==undefined ? 'Illustrative weekly candles in the cycle replay. Phase price range and direction are below.' : sample
    ? 'Fictional candle pattern diagram. The price table gives the same information.'
    : 'Fictional candlestick chart'+(opts.scale?' in '+opts.scale.currency:'')+'. Tap a candle, or use previous and next to read exact values.'})
  if(!rows.length)return svg
  const count=rows.length, latest=rows.at(-1)!
  const max=Math.max(...rows.map(c=>c.high)),min=Math.min(...rows.map(c=>c.low))
  const pad=Math.max((max-min)*.075,.01),upper=max+pad,lower=min-pad
  const marks=Array.from({length:5},(_,i)=>measureValue(upper-(upper-lower)*i/4,opts.scale,true))
  const label=measureValue(latest.close,opts.scale,true)
  const gutter=Math.max(48,Math.max(label.length,...marks.map(v=>v.length))*7.2+14)
  const left=8,right=w-gutter,highY=opts.cycle!==undefined?24:44,lowY=h-(volume?63:27),axisY=h-7
  const distance=(right-left)/count
  const y=(v:number)=>lowY-((v-lower)/(upper-lower))*(lowY-highY)
  const centre=(i:number)=>left+(i+.5)*distance
  const maxVolume=Math.max(...rows.map(c=>c.milliVolume),1)
  if(opts.cycle!==undefined){
    for(let phase=0;phase<=opts.cycle;phase++){
      const slab=graphic('rect',{x:left+phase*6*distance,y:12,width:6*distance,height:lowY-4,rx:3,class:'cl-cycle-band', 'data-phase':phase})
      svg.append(slab)
    }
  }
  const guide=!sample&&opts.cycle===undefined
  const latestY=y(latest.close)
  for(let i=0;i<=4;i++){
    const line=Math.round(highY+(lowY-highY)*i/4)
    svg.append(seg(left,line,right,line,'cl-grid'))
    if(!guide||Math.abs(line-latestY)>=15){
      const tick=svgText(w-5,line+4,marks[i]!, 'end')
      tick.setAttribute('class','cl-price-tick');svg.append(tick)
    }
  }
  if(guide)svg.append(seg(left,latestY,right,latestY,'cl-last-line'))
  if(opts.scale){
    const unit=svgText(w-5,20,opts.scale.measure==='cap'?opts.scale.currency+' cap':opts.scale.currency,'end')
    unit.setAttribute('class','cl-axis-unit');svg.append(unit)
  }
  if(opts.formation){
    const f=opts.formation, from=rows.findIndex(b=>b.start>=f.from)
    if(from>=0){
      const g=graphic('g',{'data-pattern-guide':f.label,class:'cl-formation-guide'})
      g.append(seg(centre(from),y(f.level),right,y(f.level),'cl-formation-line'))
      if(f.rise){
        const [first,initial,second,next]=f.rise,i1=rows.findIndex(b=>b.start===first),i2=rows.findIndex(b=>b.start===second)
        if(i1>=0&&i2>i1)g.append(seg(centre(i1),y(initial),centre(i2),y(next),'cl-formation-line'))
      }
      svg.append(g)
    }
  }
  if(volume)svg.append(seg(left,h-55,right,h-55,'cl-grid'))
  const callouts: { bar: ChartCandle; x: number; centre: number; width: number; text: string }[]=[]
  const sorted=rows.map((bar,i)=>({bar,i})).filter(({bar})=>markers.has(bar.start))
    .sort((a,b)=>Number(b.bar.start===selected?.start)-Number(a.bar.start===selected?.start))
  for(const {bar,i} of sorted){
    const text=markers.get(bar.start)!,width=text.length*6.1+18,x=centre(i)
    const mid=Math.min(right-width/2,Math.max(left+width/2,x))
    if(callouts.some(c=>Math.abs(mid-c.centre)<(width+c.width)/2+7))continue
    callouts.push({bar,x,centre:mid,width,text})
    if(callouts.length>=2)break
  }
  for(let i=0;i<count;i++){
    const bar=rows[i]!,x=centre(i),width=Math.max(.72,Math.min(distance*.67,26))
    const middle=Math.min(y(bar.open),y(bar.close)),height=Math.max(1.8,Math.abs(y(bar.open)-y(bar.close)))
    const direction=bar.close>bar.open?'up':bar.close<bar.open?'down':'even'
    const active=selected?.start===bar.start
    const g=graphic('g',{class:'cl-'+direction+(bar.complete?'':' cl-forming'),'data-candle':i})
    if(active){
      g.setAttribute('data-selected','true')
      g.append(graphic('rect',{ x:x-distance/2,y:39,width:distance,height:h-63,rx:3,class:'cl-picked'}),seg(x,43,x,h-24,'cl-cross'))
    }
    if(volume){
      const v=28*bar.milliVolume/maxVolume
      g.append(graphic('rect',{x:x-width/2,y:h-27-v,width,height:v,rx:1,class:'cl-volume'}))
    }
    g.append(seg(x,y(bar.high),x,y(bar.low),'cl-wick'),
      graphic('rect',{x:x-width/2,y:middle-(height<1.9?.9:0),width,height,rx:.5,class:'cl-body'}))
    if(!sample)g.append(graphic('rect',{x:left+i*distance,y:36,width:distance,height:h-59,class:'cl-hit'}))
    svg.append(g)
    if(sample||i===0||i===Math.floor((count-1)/2)||i===count-1){
      const stamp=Math.max(bar.start,opts.rangeStart??bar.start)
      const label=sample?String(i+1):frame===monthFrame?UTC(stamp).slice(2,7):frame>=1440?day(stamp):clock(stamp)
      const anchor=sample?'middle':i===0?'start':i===count-1?'end':'middle'
      svg.append(svgText(i===0&&!sample?left:i===count-1&&!sample?right:x,axisY,label,anchor))
    }
  }
  for(const c of callouts){
    const group=graphic('g',{'data-pattern-callout':c.text,class:'cl-callout cl-pattern-mark'})
    const wick=Math.max(52,y(c.bar.high)-5)
    group.append(seg(c.centre,32,c.x,wick,'cl-callout-line'),
      graphic('circle',{cx:c.x,cy:wick,r:2.6,class:'cl-callout-pin'}),
      graphic('rect',{x:c.centre-c.width/2,y:7,width:c.width,height:24,rx:6,class:'cl-callout-box'}),
      svgText(c.centre,23,c.text))
    svg.append(group)
  }
  if(guide){
    const tag=graphic('g',{class:'cl-axis-current','data-price-label':label})
    tag.append(graphic('rect',{x:right+3,y:latestY-9,width:gutter-6,height:18,rx:4}),
      svgText(w-6,latestY+4,label,'end'))
    svg.append(tag)
  }
  return svg
}

function cards(items: [string,string][], cls = 'cl-oh') {
  const dl = el('dl','',cls)
  for (const [name,value] of items) {
    const group = el('div')
    group.append(el('dt',name),el('dd',value))
    dl.append(group)
  }
  return dl
}

function disclosure(title: string, ...nodes: Node[]) {
  const details = el('details')
  details.append(el('summary',title),...nodes)
  return details
}

/** Optional modal, separate from assessment and existing exchange. */
export function openChartLab(onClose?: () => void, initial?: { period: Period }): void {
  const returnTo = document.activeElement instanceof HTMLElement ? document.activeElement : null
  const dialog = el('dialog','','gd-chart-lab')
  dialog.lang = 'en'
  dialog.dir = 'ltr'
  dialog.setAttribute('aria-label','Chart Lab')
  dialog.addEventListener('keydown',e=>e.stopPropagation())
  const head = el('div','','cl-head')
  const title = el('div')
  title.append(el('small','TRADING & DEFI','cl-label'),el('h2','Chart Lab'))
  const close = ico(key('×',()=>dialog.close(),'cl-close'),'Close Chart Lab')
  head.append(title,el('span','Practice only · Play money','cl-practice'),close)
  const tabs = el('div','','cl-tabs')
  tabs.setAttribute('role','group')
  tabs.setAttribute('aria-label','Chart Lab activity')
  type Tab = 'replay' | 'quiz' | 'tagged' | 'cycle'
  const replayTab=ico(key('Replay',()=>setTab('replay')),'Candle replay')
  const patternTab=ico(key('Patterns',()=>setTab('quiz')),'Pattern practice')
  const taggedTab=ico(key('Tagged',()=>setTab('tagged')),'Tagged replay')
  const cycleTab=ico(key('Bull & bear',()=>setTab('cycle')),'Bull & bear cheat sheet')
  tabs.append(replayTab,patternTab,taggedTab,cycleTab)
  const body = el('div','','cl-scroll')
  const replayPanel = el('section','','cl-replay')
  const patternPanel = el('section','','cl-pattern')
  const taggedPanel=el('section','','cl-tagged')
  const cyclePanel=el('section','','cl-cycle')
  body.append(replayPanel,patternPanel,taggedPanel,cyclePanel)
  dialog.append(head,tabs,body)
  document.body.append(dialog)

  const market = el('select')
  market.setAttribute('aria-label','Asset pair')
  const usdGroup=el('optgroup');usdGroup.label='USD and USDC'
  const usdtGroup=el('optgroup');usdtGroup.label='USDT'
  for(const p of chartPairs)(p.quote==='USDT'?usdtGroup:usdGroup).append(new Option(p.symbol))
  market.append(usdGroup,usdtGroup)
  let pair = chartPairs[0] as typeof chartPairs[number]
  let tape = classroomTape(pair)
  let observations = [...tape.archive,...tape.trades]
  let measure: ChartMeasure='price', denomination:ChartDenomination='quote'
  let frame: ChartFrame = 5
  let period: Period | '' = '', visibleCount: number = 13, offset = 0
  let clockCache = -1
  const aggregates = new Map<ChartFrame,ChartCandle[]>()
  function aggregate(unit: ChartFrame,t: number) {
    if (clockCache!==t) { clockCache=t; aggregates.clear() }
    let rows=aggregates.get(unit)
    if (!rows) { rows=chartCandles(observations,unit,t); aggregates.set(unit,rows) }
    return rows
  }
  let selected: number | null = null
  let position = 0, playing = false, timer = 0
  const through = () => position === 0 ? replayStart : position > tape.replay.length ? replayEnd : tape.replay[position-1].t
  const lastStep = tape.replay.length + 1
  const markets = el('label','','cl-market')
  markets.append(el('span','Pair'),market)
  const frames = el('div','','cl-frames')
  frames.setAttribute('role','group')
  frames.setAttribute('aria-label','Candle timeframes and YTD range')
  const selectFrame=(nextFrame: ChartFrame)=>{
    frame=nextFrame;period='';range.value='';offset=0;selected=null;visibleCount=13;draw()
  }
  const frameKeys = primaryChartFrames.map(f=>{
    const name=f===1440?'1D':f===10080?'1W':frameLabel(f)
    const b = key(name,()=>selectFrame(f))
    b.title = f === monthFrame ? 'One calendar month per candle (UTC)' : f === 10080 ? 'One week per candle, starting Monday UTC'
      : f < 60 ? f+' minutes per candle' : f === 1440 ? 'One UTC day per candle' : f/60+' hours per candle'
    frames.append(b)
    return b
  })
  const ytd=key('YTD',()=>{
    range.value='YTD';applyRange()
  })
  ytd.title='Date range: from January 1 of the replay year, using weekly candles'
  frames.append(ytd)

  const settings=el('div','','cl-view-settings'),rangeBox=el('label'),range=el('select')
  range.setAttribute('aria-label','Chart date range')
  range.add(new Option('Latest',''))
  for (const [name] of rangePresets) range.add(new Option(name,name))
  rangeBox.append(el('span','Date range'),range)
  const applyRange=()=>{
    period=range.value as Period|''
    if (period) frame=rangePresets.find(p=>p[0]===period)![1]
    offset=0;selected=null
    const cutoff=period?periodStart(period,through()):-Infinity
    const available=aggregate(frame,through()).filter(b=>b.end>cutoff).length
    visibleCount=period ? Math.max(1,available) : 13
    draw()
  }
  range.onchange=applyRange
  const viewTools=el('div','','cl-view-tools')
  const wider=ico(key('−',()=>setZoom(false),'cl-square'),'Zoom out: more candles')
  const nearer=ico(key('+',()=>setZoom(true),'cl-square'),'Zoom in: larger candles')
  const earlier=ico(key('←',()=>pan(1),'cl-square'),'Pan to earlier candles')
  const later=ico(key('→',()=>pan(-1),'cl-square'),'Pan to later candles')
  let showVolume=false
  const volumeToggle=key('Volume',()=>{showVolume=!showVolume;draw()})
  volumeToggle.setAttribute('aria-label','Show volume bars')
  viewTools.append(earlier,later,volumeToggle)
  const metricBar=el('div','','cl-metric-bar')
  metricBar.setAttribute('role','group');metricBar.setAttribute('aria-label','Chart measure')
  const priceKey=key('Price',()=>{measure='price';draw()})
  const capKey=key('Market cap',()=>{measure='cap';draw()})
  const currency=el('select');currency.setAttribute('aria-label','Display currency')
  currency.add(new Option('Pair quote','quote'));currency.add(new Option('USD','usd'))
  currency.onchange=()=>{denomination=currency.value==='usd'?'usd':'quote';draw()}
  metricBar.append(priceKey,capKey,currency)
  const chartTop=el('div','','cl-plot-toolbar'), liveMeasure=el('div','','cl-live-measure')
  const number=el('strong','','cl-reading-value'), unit=el('small','','cl-reading-unit')
  const source=el('p','','cl-measure-source')
  liveMeasure.append(number,unit)
  const zoomBar=el('div','','cl-zoom')
  zoomBar.setAttribute('role','group');zoomBar.setAttribute('aria-label','Chart zoom')
  zoomBar.append(el('span','Zoom'),wider,nearer)
  chartTop.append(liveMeasure,zoomBar)
  const extraInterval=disclosure('More chart controls',key('30m',()=>selectFrame(30)))
  const extraFrame=extraInterval.querySelector('button')!
  settings.append(viewTools)
  const viewportReadout=el('p','','cl-window'),patternReadout=el('p','','cl-shape')
  const setZoom=(inward:boolean)=>{
    const sizes=inward ? [...zoomCounts].reverse() : [...zoomCounts]
    const n=sizes.find(k=>inward ? k<Math.min(visibleCount,availableRows.length) : k>visibleCount)
    if(n===undefined)return
    // Zoom is independent of the calendar range. Never leave YTD just because someone zoomed.
    visibleCount=inward?n:Math.min(n,availableRows.length);selected=null;draw()
  }
  const pan=(direction:number)=>{offset+=direction*Math.max(1,Math.floor(visibleCount*.7)); selected=null; draw()}
  const figure = el('div','','cl-chart')
  // A stationary tap still inspects a candle. Horizontal drags pan; a two-finger
  // pinch changes visible density. Vertical one-finger motion remains page scroll.
  const fingers = new Map<number,{x:number;y:number}>()
  let chartDrag: {x:number;y:number} | null=null, pinchBaseline=0, pinchRatio=1, suppressTapUntil=0
  const spread=()=>{
    const [a,b]=[...fingers.values()]
    return a&&b?Math.hypot(a.x-b.x,a.y-b.y):0
  }
  figure.addEventListener('pointerdown',e=>{
    if (e.pointerType==='mouse'&&e.button!==0)return
    const point={x:e.clientX,y:e.clientY}
    fingers.set(e.pointerId,point)
    if(fingers.size===1){chartDrag=point;pinchBaseline=0;pinchRatio=1}
    else if(fingers.size===2){pinchBaseline=spread();chartDrag=null}
  })
  figure.addEventListener('pointermove',e=>{
    if(!fingers.has(e.pointerId))return
    fingers.set(e.pointerId,{x:e.clientX,y:e.clientY})
    if(pinchBaseline>0&&fingers.size===2)pinchRatio=spread()/pinchBaseline
  })
  figure.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'){fingers.delete(e.pointerId);chartDrag=null}})
  figure.addEventListener('pointercancel',e=>{fingers.delete(e.pointerId);chartDrag=null;pinchBaseline=0;pinchRatio=1})
  figure.addEventListener('pointerup',e=>{
    if(!fingers.has(e.pointerId))return
    fingers.delete(e.pointerId)
    if(pinchBaseline){
      if (pinchRatio>=1.22 || pinchRatio<=.82) { suppressTapUntil=performance.now()+400;setZoom(pinchRatio>1) }
      pinchBaseline=0;pinchRatio=1;chartDrag=null
    } else if(chartDrag){
      const dx=e.clientX-chartDrag.x, dy=e.clientY-chartDrag.y
      chartDrag=null
      if(Math.abs(dx)>28&&Math.abs(dx)>Math.abs(dy)*1.4){suppressTapUntil=performance.now()+400;pan(dx>0?1:-1)}
    }
  })
  const widthFor=(chart: HTMLElement)=>Math.max(270,Math.min(740,chart.clientWidth||360))
  const values = el('div','','cl-values')
  const inspect = el('div','','cl-inspect')
  const prev = ico(key('‹',()=>browse(-1),'cl-square'),'Inspect previous candle')
  const next = ico(key('›',()=>browse(1),'cl-square'),'Inspect next candle')
  const candleLabel = el('p','','cl-candle-label')
  candleLabel.setAttribute('role','status')
  inspect.append(prev,candleLabel,next)
  const replayHead = el('div','','cl-replay-head')
  const replayCopy = el('p')
  replayCopy.setAttribute('role','status')
  replayCopy.setAttribute('aria-atomic','true')
  replayHead.append(replayCopy)
  const controls = el('div','','cl-replay-controls')
  const restart = ico(key('↺',reset,'cl-square'),'Restart replay')
  const advance = key('Reveal next trade',()=>{ pause(); step() },'cl-primary')
  const auto = key('Play',()=>playing ? pause() : play())
  auto.setAttribute('aria-label','Play replay')
  controls.append(restart,advance,auto)
  const ordered = el('ol','','cl-tape')
  const trades = disclosure('Trade timestamps',ordered)
  const context = el('div','','cl-context')
  const topdown = disclosure('Compare 1d and 4h context',el('p','Start with the longer view, then narrow your question. A rising short candle and a falling daily candle can both be true.'),context)
  const explain = disclosure('What a candle does and doesn’t tell you',
    el('p','The replay ends in December 2026 on a fictional tape. The latest seven days have six trades per five minutes; older history has four per four hours. Empty intervals stay empty. Periods use the replay date, not today.'),
    el('p','Open is the first observed price in the interval. Close is the last. The wick marks high and low. An unfinished candle can still change.'),
    el('p','OHLC alone does not tell you whether high or low came first. Here, each revealed trade is a separate timestamped observation in a sample tape. Between observations nothing is assumed.'),
    el('p','Volume here is the sum of sample trade quantities in the pair’s base asset, not the number of trades and not exchange volume.'))
  const secondary=chartContext(through)
  const pickerPair=el('div','','cl-picker-pair')
  pickerPair.append(markets,rangeBox)
  const tryTag=key('See a tagged example',()=>setTab('tagged'),'cl-example-link')
  const notes=disclosure('Why this candle?',patternReadout)
  const navigation=el('div','','cl-navigation')
  navigation.append(settings)
  replayPanel.append(el('p','Synthetic prices · No trades placed','cl-source'),pickerPair,frames,
    metricBar,chartTop,source,figure,inspect,values,viewportReadout,navigation,controls,replayHead,notes,tryTag,extraInterval,trades,topdown,explain,secondary.shell)

  function reset() {
    pause()
    position=0
    selected=null
    draw()
  }
  market.onchange=()=>{
    pair=chartPairs.find(p=>p.symbol===market.value) ?? chartPairs[0]
    tape=classroomTape(pair)
    observations=[...tape.archive,...tape.trades]; aggregates.clear(); offset=0
    reset()
  }
  function step() {
    if (position < lastStep) {
      position++
      selected=null
      draw()
    }
    if (position >= lastStep) pause()
  }
  function play() {
    if (position >= lastStep) reset()
    playing=true
    auto.textContent='Pause'
    auto.setAttribute('aria-label','Pause replay')
    const tick=()=>{
      if (!playing || !dialog.open) return
      step()
      if (playing) timer=window.setTimeout(tick,950)
    }
    tick()
  }
  function pause() {
    window.clearTimeout(timer)
    playing=false
    auto.textContent='Play'
    auto.setAttribute('aria-label','Play replay')
  }
  let visible: ChartCandle[] = [], availableRows: ChartCandle[] = []
  function browse(n: number) {
    const i = selected === null ? visible.length-1 : visible.findIndex(r=>r.start===selected)
    const pick=visible[i+n]
    if (!pick) return
    selected = pick.start
    draw()
  }
  function describe(shape: ChartCandle) {
    return shape.close > shape.open ? 'Up close' : shape.close < shape.open ? 'Down close' : 'Even close'
  }
  function draw() {
    const t=through()
    secondary.refresh()
    volumeToggle.setAttribute('aria-pressed',String(showVolume))
    const rows=aggregate(frame,t)
    const cutoff=period ? periodStart(period,t) : -Infinity
    availableRows=rows.filter(row=>row.end>cutoff)
    const projection=sliceView(availableRows,visibleCount,offset)
    visible=projection.rows; offset=projection.offset
    wider.disabled=visibleCount>=zoomCounts.at(-1)! || visible.length>=availableRows.length
    nearer.disabled=visible.length<=zoomCounts[0]
    earlier.disabled=offset+visible.length>=availableRows.length
    later.disabled=offset===0
    const focus=(selected === null ? null : visible.find(c=>c.start===selected)) ?? visible[visible.length-1]
    const i=visible.indexOf(focus)
    frameKeys.forEach((b,j)=>b.setAttribute('aria-pressed',String(period!=='YTD'&&primaryChartFrames[j]===frame)))
    ytd.setAttribute('aria-pressed',String(period==='YTD'))
    extraFrame.setAttribute('aria-pressed',String(frame===30))
    const markers=new Map<number,string>()
    let lastMark=-1000
    for (const [j,bar] of visible.entries()) {
      const mark=patternAt(rows,rows.indexOf(bar))
      if (mark && j-lastMark>=Math.max(4,visible.length/4)) { markers.set(bar.start,mark.label);lastMark=j }
    }
    const focusIndex=rows.indexOf(focus), pickedPattern=patternAt(rows,focusIndex)
    const shape=describeCandle(focus,rows.slice(Math.max(0,focusIndex-3),focusIndex))
    if(pickedPattern)markers.set(focus.start,pickedPattern.label)
    else if(focus.complete&&['Dragonfly doji','Gravestone doji','Doji','Hammer','Hanging man','Inverted hammer','Shooting star'].includes(shape.label))
      markers.set(focus.start,shape.label)
    const scale=measureFor(pair,measure,denomination)
    priceKey.setAttribute('aria-pressed',String(measure==='price'));capKey.setAttribute('aria-pressed',String(measure==='cap'))
    number.textContent=measureValue(focus.close,scale,measure==='cap')
    number.title=measureValue(focus.close,scale)+' '+scale.currency
    unit.textContent=scale.unitLabel+' · UTC'
    source.textContent=(measure==='cap'?'Fixed fictional supply: '+scale.supply.toLocaleString('en-US')+' '+pair.base+' × unit price. ':'')+
      (scale.converted?scale.currencyNote:'')
    source.hidden=!source.textContent
    const graph=plot(visible,focus,frame,{width:widthFor(figure),volume:showVolume,markers,rangeStart:cutoff,scale,formation:pickedPattern?.formation})
    tryTag.hidden=!!pickedPattern
    viewportReadout.textContent=(period==='YTD'?'YTD from 1 Jan '+new Date(t*1000).getUTCFullYear()+' · ':'')+visible.length+' candles · '+frameLabel(frame)+' each · '+tapeTime(Math.max(cutoff,visible[0].start))+' to '+tapeTime(Math.min(t,visible.at(-1)!.end))+' UTC'
    const signal=pickedPattern
    patternReadout.replaceChildren(el('strong',(focus.complete?'':'Forming · ')+shape.label),document.createTextNode(' · '+shape.why))
    if (signal) patternReadout.append(el('span','Pattern: '+signal.label+'. '+signal.why))
    if (!focus.complete) patternReadout.append(el('span','Pattern labels wait for the candle to close.'))
    const pickAt=(e: Event)=>{
      const target=e.target instanceof Element?e.target.closest('[data-candle]'):null
      const pick=target?visible[Number(target.getAttribute('data-candle'))]:null
      if(pick&&selected!==pick.start){selected=pick.start;draw()}
    }
    graph.addEventListener('click',e=>{if(performance.now()>=suppressTapUntil)pickAt(e)})
    graph.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&e.buttons===0)pickAt(e)})
    const legend=el('div','','cl-legend')
    legend.append(el('span','↑ Up'),el('span','↓ Down'),el('span','Tap a candle'))
    if(showVolume)legend.append(el('span',vol(focus.milliVolume)+' '+pair.base+' volume'))
    figure.replaceChildren(graph,legend)
    prev.disabled=i<=0
    next.disabled=i>=visible.length-1
    const during = focus.complete ? 'Closed' : 'Forming'
    candleLabel.replaceChildren(el('strong',(frame>=1440?day(focus.start):tapeTime(focus.start))+' UTC'),
      el('small',during+' · '+describe(focus)+' · '+shape.label))
    const value=cards([['Open',focus.open],['High',focus.high],['Low',focus.low],['Close',focus.close]].map(([name,v])=>
      [String(name),measureValue(Number(v),scale,measure==='cap')]))
    value.setAttribute('aria-label',pair.symbol+' '+scale.unitLabel)
    ;[...value.querySelectorAll('dd')].forEach((cell,j)=>cell.title=measureValue([focus.open,focus.high,focus.low,focus.close][j]!,scale)+' '+scale.currency)
    values.replaceChildren(value)
    const n=Math.min(position,tape.replay.length)
    if (!n) {
      replayCopy.textContent='Ready. The first trade opens the 23:55 UTC candle.'
    } else if (position >= lastStep) {
      const high = Math.max(...tape.replay.map(trade=>trade.price)), low = Math.min(...tape.replay.map(trade=>trade.price))
      const hiAt = tape.replay.find(trade=>trade.price===high)!.t, loAt=tape.replay.find(trade=>trade.price===low)!.t
      replayCopy.textContent='Closed at 00:00 UTC. In this tape the '+(hiAt<loAt?'high':'low')+' came first. OHLC alone would not show that.'
    } else {
      const trade=tape.replay[n-1], prior=tape.replay.slice(0,n-1)
      const kind=!prior.length ? 'Open' : trade.price>Math.max(...prior.map(k=>k.price)) ? 'New high' : trade.price<Math.min(...prior.map(k=>k.price)) ? 'New low' : 'Trade'
      replayCopy.textContent=kind+' · '+clock(trade.t,true)+' UTC · '+px(trade.price)+' '+pair.quote+' · '+n+'/'+tape.replay.length
    }
    ordered.replaceChildren(...tape.replay.slice(0,n).map(trade=>el('li',clock(trade.t,true)+' UTC · '+px(trade.price)+' '+pair.quote+' · '+vol(trade.milliUnits)+' '+pair.base)))
    if (!n) ordered.append(el('li','Reveal the first trade to see its time and size.'))
    advance.textContent=n<tape.replay.length?'Reveal next trade':position>=lastStep?'Replay complete':'Close interval'
    advance.disabled=position>=lastStep
    restart.disabled=position===0
    const daily=aggregate(1440,t).at(-1)!
    const four=aggregate(240,t).at(-1)!
    context.replaceChildren(cards([
      ['1d · '+(daily.complete?'closed':'forming'),describe(daily)+' ('+px(daily.open)+' → '+px(daily.close)+')'],
      ['4h · '+(four.complete?'closed':'forming'),describe(four)+' ('+px(four.open)+' → '+px(four.close)+')'],
    ],'cl-compare'),el('p','Same pair and replay clock. The daily candle starts at 00:00 UTC. The four-hour candle starts at '+clock(four.start)+' UTC.'))
  }

  let caseIndex=0, choice:number|null=null
  function pattern() {
    const p=candlePatterns[caseIndex]!, rows=exampleCandles(p)
    patternPanel.replaceChildren(el('p','Illustrated examples · '+(caseIndex+1)+' of '+candlePatterns.length,'cl-label'),
      el('h3',p.question),el('p','Fictional prices. Read the shape, not a forecast.'))
    const board=el('div','','cl-chart')
    board.append(plot(rows,null,5,{samplePattern:true}))
    patternPanel.append(board)
    const table=el('table','','cl-pattern-values'), caption=el('caption','Example candles · prices'), header=el('tr')
    for (const name of ['Bar','Open','High','Low','Close']) header.append(el('th',name))
    table.append(caption,header)
    rows.forEach((r,i)=>{
      const line=el('tr')
      for (const text of [i+1,r.open,r.high,r.low,r.close].map(String)) line.append(el('td',text))
      table.append(line)
    })
    patternPanel.append(disclosure('Read exact prices',table))
    const choices=el('div','','cl-choices')
    choices.setAttribute('role','group')
    choices.setAttribute('aria-label','Choose the description')
    const feedback=el('div','','cl-feedback')
    feedback.setAttribute('role','status')
    feedback.setAttribute('aria-atomic','true')
    const buttons=p.choices.map((name,i)=>key(name,()=>{ choice=i; reveal() }))
    function reveal() {
      buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(choice===i)))
      feedback.replaceChildren()
      if (choice===null) return
      if (choice!==p.right) {
        feedback.append(el('strong','Try again'),el('p',p.hint))
        return
      }
      feedback.append(el('strong','Correct · '+p.title),el('p',p.why))
    }
    choices.append(...buttons)
    reveal()
    const move=(n: number)=>{
      caseIndex=(caseIndex+n+candlePatterns.length)%candlePatterns.length
      choice=null
      pattern()
      const h=patternPanel.querySelector('h3')!
      h.tabIndex=-1
      h.focus({preventScroll:true})
      body.scrollTop=0
    }
    const nav=el('div','','cl-pattern-nav')
    nav.append(key('Previous example',()=>move(-1)),key(caseIndex === candlePatterns.length-1?'Back to first example':'Next example',()=>move(1),'cl-primary'))
    patternPanel.append(choices,feedback,nav)
  }

  const taggedChart=el('div','','cl-chart')
  const taggedStatus=el('p','','cl-shape');taggedStatus.setAttribute('role','status')
  const taggedValues=el('div','','cl-values')
  const tagControls=el('div','','cl-tag-controls')
  const tagChoose=el('select');tagChoose.setAttribute('aria-label','Tagged pattern example')
  chartPracticeExamples.forEach((example,i)=>tagChoose.add(new Option(example.label,String(i))))
  let tagExample=chartPracticeExamples[0]!,tagStep=tagExample.steps.length-1,tagSelected:number|null=null
  tagChoose.onchange=()=>{
    tagExample=chartPracticeExamples[Number(tagChoose.value)]??chartPracticeExamples[0]!
    tagStep=tagExample.steps.length-1;tagSelected=null;paintTagged()
  }
  const tagRestart=key('Replay example',()=>{tagStep=0;tagSelected=null;paintTagged()})
  const tagNext=key('Next step',()=>{if(tagStep<tagExample.steps.length-1){tagStep++;tagSelected=null;paintTagged()}})
  const tagField=el('label','','cl-tag-select');tagField.append(el('span','Example'),tagChoose)
  tagControls.append(tagRestart,tagNext)
  taggedPanel.append(el('p','Tagged examples · Fictional prices','cl-source'),tagField,taggedChart,taggedValues,taggedStatus,tagControls)

  function paintTagged(){
    const rows=practiceExampleBars(tagExample,tagStep)
    const last=rows.at(-1)!,focus=rows.find(x=>x.start===tagSelected)??last
    const focusIndex=rows.indexOf(focus)
    const shape=describeCandle(focus,rows.slice(Math.max(0,focusIndex-3),focusIndex))
    const guess=patternAt(rows,rows.length-1)
    const mark=guess?.label===tagExample.label?guess:null
    const graph=plot(rows,focus,5,{width:widthFor(taggedChart),markers:mark?new Map([[last.start,mark.label]]):undefined,formation:mark?.formation,compact:true})
    graph.addEventListener('click',e=>{
      const hit=e.target instanceof Element?e.target.closest('[data-candle]'):null
      const row=hit?rows[Number(hit.getAttribute('data-candle'))]:null
      if(row){tagSelected=row.start;paintTagged()}
    })
    taggedChart.replaceChildren(graph)
    taggedValues.replaceChildren(cards([['Open',px(focus.open)],['High',px(focus.high)],['Low',px(focus.low)],['Close',px(focus.close)]], 'cl-oh'))
    taggedStatus.replaceChildren(el('strong',(focus.complete?'Closed':'Forming')+' · '+shape.label),document.createTextNode(' · '+shape.why))
    if(mark)taggedStatus.append(el('span',mark.label+' · '+mark.why))
    else taggedStatus.append(el('span',!last.complete?'The last candle is still forming. Wait for the close before applying a pattern label.':'Reveal another candle. Compare its shape and the earlier swings.'))
    tagNext.disabled=tagStep>=tagExample.steps.length-1
    tagNext.textContent=tagNext.disabled?'Example complete':!last.complete?'Close example candle':'Reveal next candle'
  }

  const cycleChart=el('div','','cl-chart cl-cycle-chart')
  const titleCycle=el('h3','Bull & bear cheat sheet')
  const phaseRow=el('div','','cl-cycle-phases')
  phaseRow.setAttribute('role','group');phaseRow.setAttribute('aria-label','Market cycle phase')
  const phaseText=el('div','','cl-cycle-phase-card');phaseText.setAttribute('aria-live','polite')
  const status=el('p','','cl-cycle-feedback');status.setAttribute('role','status')
  let phase:CyclePhase=0
  const phaseKeys=cyclePhases.map((p,i)=>key(p.label,()=>{phase=i as CyclePhase;status.textContent='';paintCycle()}))
  phaseRow.append(...phaseKeys)
  const nextPhase=key('Next phase',()=>{
    phase=((phase+1)%cyclePhases.length) as CyclePhase;status.textContent='';paintCycle()
  },'cl-primary')
  const question=el('div','','cl-cycle-check')
  question.append(el('p','Does one bounce prove a new bull market?'),
    key('Yes',()=>{status.textContent='Not enough evidence. The rebound has not cleared the prior peak.'}),
    key('No',()=>{status.textContent='Right. A rebound can fade. It does not establish a wider uptrend.'}),status)
  cyclePanel.append(titleCycle,el('p','One fictional replay. Markets can skip or repeat phases. Sentiment is a clue, not a forecast.','cl-source'),
    phaseRow,cycleChart,phaseText,nextPhase,question)
  function paintCycle(){
    const marketPhase=cyclePhases[phase], range=cycleReadout(phase)
    phaseKeys.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===phase)))
    nextPhase.textContent=phase===cyclePhases.length-1?'Restart cycle replay':'Next phase'
    cycleChart.replaceChildren(plot(cycleCandles(phase),null,cycleFrame,{width:widthFor(cycleChart),cycle:phase}))
    phaseText.replaceChildren(el('strong',marketPhase.heading),el('p',marketPhase.detail),
      el('small',marketPhase.lens+' · '+range.first+' to '+range.last+' (range '+range.low+'–'+range.high+')'))
    question.hidden=phase!==3
  }

  let active:Tab='replay'
  function setTab(tab: Tab) {
    active=tab
    if(tab!=='replay')pause()
    replayPanel.hidden=tab!=='replay';patternPanel.hidden=tab!=='quiz';taggedPanel.hidden=tab!=='tagged';cyclePanel.hidden=tab!=='cycle'
    replayTab.setAttribute('aria-pressed',String(tab==='replay'));patternTab.setAttribute('aria-pressed',String(tab==='quiz'));taggedTab.setAttribute('aria-pressed',String(tab==='tagged'));cycleTab.setAttribute('aria-pressed',String(tab==='cycle'))
    if(tab==='tagged')paintTagged()
    else if(tab==='cycle')paintCycle()
    else if(tab==='replay'){figureWidth=widthFor(figure);draw()}
    body.scrollTop=0
  }
  let figureWidth=0,taggedWidth=0,cycleWidth=0,resizeFrame=0
  const vv=new ResizeObserver(()=>{
    if(resizeFrame)return
    resizeFrame=requestAnimationFrame(()=>{
      resizeFrame=0
      if(!dialog.open)return
      if(active==='replay'&&figureWidth!==widthFor(figure)){figureWidth=widthFor(figure);draw()}
      if(active==='tagged'&&taggedWidth!==widthFor(taggedChart)){taggedWidth=widthFor(taggedChart);paintTagged()}
      if(active==='cycle'&&cycleWidth!==widthFor(cycleChart)){cycleWidth=widthFor(cycleChart);paintCycle()}
    })
  })
  vv.observe(figure);vv.observe(taggedChart);vv.observe(cycleChart)
  pattern()
  if(initial){range.value=initial.period;applyRange()}
  setTab('replay')
  dialog.onclose=()=>{
    vv.disconnect()
    cancelAnimationFrame(resizeFrame)
    pause()
    dialog.remove()
    if(returnTo?.isConnected&&!returnTo.closest('dialog:not([open])'))returnTo.focus({preventScroll:true})
    onClose?.()
  }
  dialog.showModal()
  close.focus({preventScroll:true})
  if(initial?.period==='YTD') frames.scrollLeft=frames.scrollWidth
}
