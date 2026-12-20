import './academyReference.css'
import type { SkillId } from './logic.ts'

type PriceBar = readonly [open: number, high: number, low: number, close: number]
type Entry = {
  title: string, family: string, ideal: number[], bars: PriceBar[], level?: number,
  context: string, verify: string, incorrect: string, prompt: string, options: [string, string], answer: 0 | 1, reveal: string,
}
const e: Entry[] = [
  {
    title:'Hammer and hanging man', family:'Single candle', ideal:[108,104,102,98,101],
    bars:[[108,109,105,106],[106,107,102,103],[103,104,100,101],[101,103,96,102]],
    context:'Small body near the high and a long lower wick. Here it follows a decline. The same shape after an advance is called a hanging man.',
    verify:'A later bar closing above the figure’s high is one possible rule. A decisive break below its low can invalidate a bullish interpretation.',
    incorrect:'A lower wick does not prove a swing low, who bought, or why. A wick inside a sideways range can have little directional significance.',
    prompt:'What makes “hammer” the more useful label in this example?', options:['The prior decline as well as the candle’s shape','The colour of the candle alone'],answer:0,
    reveal:'If the next bar closes below 96, that would contradict this simple bullish hypothesis. A different market can print the same shape after a rally.',
  },{
    title:'Doji', family:'Single candle', ideal:[102,105,100,103,103],
    bars:[[99,103,98,102],[102,107,101,105],[105,108,103,107],[107,110,103,107]],
    context:'A doji’s open and close are close together relative to its range. Here it follows an advance. The wicks can be unequal.',
    verify:'Check whether the range breaks and holds. A doji alone neither confirms nor invalidates a trend.',
    incorrect:'A small body can happen in a thin market or between news events. Do not call it a reversal without defining a further test.',
    prompt:'Does the doji alone establish that the uptrend has ended?',options:['Yes, because the close equals the open','No, the bar does not settle what happens next'],answer:1,
    reveal:'If the next bar closes at 111, price continues higher in this synthetic scenario. The doji still describes its own bar correctly.',
  },{
    title:'Bullish and bearish engulfing',family:'Two candles',ideal:[109,105,103,101,106],
    bars:[[108,110,105,106],[106,107,103,104],[104,106,101,102],[101,108,100,107]],
    context:'Compare open and close. After a decline, the upward body covers the prior downward body. The bearish version reverses those directions.',
    verify:'Define whether exact boundary touches count and test whether the move follows through. A subsequent close below the two-bar low weakens this bullish example.',
    incorrect:'Engulfing the full wick is a different rule. Ignore partial bodies on open candles. A big bar after news may be hard to trade at the displayed price.',
    prompt:'Which bounds are compared under the body-based rule?',options:['High and low only','Open and close of each bar'],answer:1,
    reveal:'An open of 103 and close of 107 would not cover the earlier 102–104 body in full, even if the lower wick reached 100.',
  },{
    title:'Morning and evening star', family:'Three candles',ideal:[108,104,100,100,106],
    bars:[[111,112,108,109],[109,110,101,102],[101,103,99,100],[101,108,100,107]],
    context:'In a morning star, a strong down body is followed by a small body and then a recovery into the first body. Evening star mirrors it. Gap requirements vary.',
    verify:'Here 107 is above the midpoint of 102 and 109 (105.5). One test is whether later bars hold the recovery; a fresh close beneath 99 is a bearish counterexample.',
    incorrect:'Label relaxed gap rules explicitly in continuous markets. Three bars are a description, not a reason to buy blindly.',
    prompt:'The third candle closes at 104. Does it satisfy a halfway recovery rule?',options:['No: the first body midpoint is 105.5','Yes: all green closes qualify'],answer:0,
    reveal:'A close at 104 would still be a bounce, but it would fail the chosen rule. Do not change the rule after seeing the results.',
  },{
    title:'Double top and bottom', family:'Classical chart', ideal:[95,102,108,100,107,100,94], level:100,
    bars:[[95,103,94,102],[102,109,101,107],[107,108,99,101],[101,109,100,106],[106,107,99,101]],
    context:'Two similar highs separated by a pullback form a possible double top; two similar lows make a candidate double bottom. Define how close the extremes must be.',
    verify:'Use the intervening low or high as a neckline. Under a close-based rule, a close through it is the confirmation; a close straight back through it can negate the attempt. A measured move is a scenario, not a promise.',
    incorrect:'Two peaks alone do not confirm the pattern. Neither a retest nor sufficient exit liquidity is guaranteed.',
    prompt:'The last candle wicks under 100 and closes at 101. Is the close-based breakdown confirmed?',options:['Yes, the wick crossed','No, the close is still above 100'],answer:1,
    reveal:'A later 98 close would satisfy this simple rule; a return above 100 after it would demonstrate how even a confirmed attempt can fail.',
  },{
    title:'Ascending triangle', family:'Classical chart', ideal:[94,104,97,104,100,104,106], level:104,
    bars:[[95,104,94,102],[102,103,96,98],[98,104,97,103],[103,104,99,101],[101,106,100,103]],
    context:'A roughly flat ceiling and rising lows mark compression. Descending and symmetrical triangles have different boundaries. None has universal directional odds.',
    verify:'Mark the boundary and whether you need a close, a retest or relative volume. Here the wick above 104 is not a confirming close. For a hypothetical entry after confirmation, estimate size and costs before any target.',
    incorrect:'Volume at one venue is not the whole market. Repeated touches need an explicit tolerance, not conveniently redrawn lines.',
    prompt:'You require a close over 104. The last bar traded at 106 but closed at 103. What now?',options:['No confirmation under this rule','A confirmed breakout because of the high'],answer:0,
    reveal:'A move back down through the rising lows would invalidate the original compression. Skipping an ambiguous setup is a valid answer.',
  },{
    title:'Fibonacci: AB=CD starter',family:'Harmonics starter',ideal:[100,115,106,121],
    bars:[[100,109,99,108],[108,115,107,114],[114,114,106,107],[107,117,106,116],[116,121,113,120]],
    context:'A to B moves from 100 to 115. B to C retraces nine of those 15 points (60%). Project the same 15 points from C at 106 to 121. The mirrored version projects downward.',
    verify:'Use the same pivot definition throughout. Compare retracement and extension conventions with the method you study. A potential completion zone is where a reaction might be checked, not a trade.',
    incorrect:'Moving pivots after the outcome creates hindsight bias. Slippage, gaps and differing data may make readings disagree.',
    prompt:'If C were 108 with the same 15-point first leg, what is the equal-length upward projection?',options:['123','121'],answer:0,
    reveal:'108 + 15 = 123. Keeping 121 would use the old pivot. A hypothetical run beyond the zone challenges a reversal thesis.',
  },{
    title:'Support, resistance and failed retests',family:'Technical analysis',ideal:[100,108,102,108,111,108,114],level:108,
    bars:[[100,106,99,105],[105,109,104,107],[107,108,102,103],[103,112,103,110],[110,111,106,107]],
    context:'Treat support and resistance as areas where price previously stalled, not exact barriers. An old ceiling can act as support after a break, but it does not have to.',
    verify:'A retest with a close below the area can cast doubt on the breakout. Write the width of the area and the evidence that would make you stand aside.',
    incorrect:'A retest that fails is not proof of manipulation. OHLC alone cannot show motives. Entry stops may fill beyond their trigger.',
    prompt:'Your retest rule requires a close at or above 108. The last bar closes 107. What does your rule say?',options:['It held','It failed our test'],answer:1,
    reveal:'If the later bars recover, it may be a fresh setup under your rules. It does not retroactively make this retest pass.',
  },
]
const el = <K extends keyof HTMLElementTagNameMap>(tag: K, text='') => { const n=document.createElement(tag); n.textContent=text; return n }
const svg = (tag: string, attrs: Record<string, string | number>) => {
  const n=document.createElementNS('http://www.w3.org/2000/svg',tag)
  for(const [k,v] of Object.entries(attrs)) n.setAttribute(k,String(v))
  return n
}
function graph(entry: Entry, scheme: boolean) {
  const caption = scheme ? 'Idealised schematic' : 'Synthetic candlesticks · not historical'
  const figure=el('figure')
  const chart=svg('svg',{viewBox:'0 0 328 185',role:'img','aria-label':scheme?caption:entry.bars.map(([o,h,l,c],i)=>`Bar ${i+1}: open ${o}, high ${h}, low ${l}, close ${c}`).join('. ')})
  const values=scheme?entry.ideal:entry.bars.flat()
  const lo=Math.min(...values,entry.level??Infinity)-1, hi=Math.max(...values,entry.level??-Infinity)+1
  const y=(v:number)=>143-(v-lo)*111/(hi-lo)
  const x=(i:number,n:number)=>46+i*211/Math.max(1,n-1)
  ;[lo,Math.round((lo+hi)/2),hi].forEach(p=>{
    chart.append(svg('line',{x1:35,x2:270,y1:y(p),y2:y(p),stroke:'#e1e7e3'}))
    const label=svg('text',{x:278,y:y(p)+4,fill:'#325548','font-size':13}); label.textContent=String(p); chart.append(label)
  })
  if(entry.level!==undefined){
    const yy=y(entry.level)
    chart.append(svg('line',{x1:35,x2:270,y1:yy,y2:yy,stroke:'#775000','stroke-width':2,'stroke-dasharray':'6 5'}))
    const label=svg('text',{x:35,y:yy-6,'font-size':13,fill:'#775000'});label.textContent='Level '+entry.level;chart.append(label)
  }
  if(scheme){
    chart.append(svg('polyline',{points:entry.ideal.map((v,i)=>[x(i,entry.ideal.length),y(v)].join(',')).join(' '),fill:'none',stroke:'#145543','stroke-width':3}))
    entry.ideal.forEach((v,i)=>chart.append(svg('circle',{cx:x(i,entry.ideal.length),cy:y(v),r:4,fill:'#145543'})))
  }else entry.bars.forEach(([o,h,l,c],i)=>{
    const xx=x(i,entry.bars.length), color=c>o?'#187952':c<o?'#ae333f':'#52675e'
    chart.append(svg('line',{x1:xx,x2:xx,y1:y(h),y2:y(l),stroke:color,'stroke-width':2}),svg('rect',{x:xx-9,y:Math.min(y(o),y(c)),width:18,height:Math.max(3,Math.abs(y(o)-y(c))),fill:color,rx:2}))
    const label=svg('text',{x:xx,y:163,'text-anchor':'middle','font-size':12,fill:'#325548'});label.textContent=String(i+1);chart.append(label)
  })
  figure.append(chart,el('figcaption',caption))
  return figure
}
export function campusTradingReference(onCourse:(id:SkillId)=>void, onChartLab?:()=>void) {
  const root=el('details');root.className='academy-reference'
  root.append(el('summary','Trading chart reference'),el('p','Start here for candle shapes, market context and failed examples. Every chart below is original and synthetic; none is a recommendation or a historical price.'))
  const start=el('button','Start the candle lesson');start.type='button';start.onclick=()=>onCourse('tradeCandles');root.append(start)
  if(onChartLab){const chart=el('button','Practise in Chart Lab');chart.type='button';chart.onclick=onChartLab;root.append(chart)}
  const label=el('label','Find a pattern')
  const search=el('input');search.type='search';search.placeholder='Try hammer, triangle or retest';label.append(search);root.append(label)
  const results=el('div');const count=el('p');count.setAttribute('aria-live','polite');root.append(count,results)
  const entries=e.map(entry=>{
    const panel=el('details');panel.className='academy-pattern'
    panel.append(el('summary',entry.title),el('p',entry.family+' · '+entry.context))
    panel.addEventListener('toggle',()=>{if(panel.open&&!panel.querySelector('figure')) {
      const grid=el('div');grid.className='academy-figures';grid.append(graph(entry,true),graph(entry,false));panel.insertBefore(grid,panel.children[2]??null)
    }})
    panel.append(el('p','Confirmation & invalidation: '+entry.verify),el('p','Common error: '+entry.incorrect))
    const task=el('fieldset'), out=el('p');out.setAttribute('role','status');task.append(el('legend',entry.prompt))
    entry.options.forEach((option,i)=>{
      const b=el('button',option);b.type='button'
      b.addEventListener('click',()=>{out.textContent=(entry.answer===i?'That fits the rule. ':'Not under this rule. ')+entry.reveal})
      task.append(b)
    });task.append(out);panel.append(task);results.append(panel)
    return {panel, hay:[entry.title,entry.family,entry.context].join(' ').toLowerCase()}
  })
  function filter(){let n=0;const needle=search.value.toLowerCase().trim()
    entries.forEach(({panel,hay})=>{panel.hidden=!!needle&&!hay.includes(needle);if(!panel.hidden)n++})
    count.textContent=n===0?'No matches. Try a shorter term.':n+' reference '+(n===1?'entry':'entries')
  }
  search.addEventListener('input',filter);filter()
  const credit=el('small','Original Campus illustrations © Zahrah · @0xarewah');root.append(credit)
  return root
}
