import './academyReference.css'
import type { SkillId } from './logic.ts'
import { structureCharts } from './academyStructureCharts.ts'

import { addedPatterns, type Entry, type PriceBar } from './academyPatterns.ts'
import { harmonicEntries, mirror } from './academyHarmonics.ts'
import { campusFxEvidence } from './academyHistorical.ts'

const e: Entry[] = [
  {
    title:'Hammer and hanging man', family:'Single candle', ideal:[108,104,102,98,101],idealBars:[[108,109,104,105],[105,106,100,101],[101,103,95,102]],
    bars:[[108,109,105,106],[106,107,102,103],[103,104,100,101],[101,103,96,102]],
    context:'Small body near the high and a long lower wick. Here it follows a decline. The same shape after an advance is called a hanging man.',
    verify:'A later bar closing above the figure’s high is one possible rule. A decisive break below its low can invalidate a bullish interpretation.',
    incorrect:'A lower wick does not prove a swing low, who bought, or why. A wick inside a sideways range can have little directional significance.',
    prompt:'What makes “hammer” the more useful label in this example?', options:['The prior decline as well as the candle’s shape','The colour of the candle alone'],answer:0,
    reveal:'If the next bar closes below 96, that would contradict this simple bullish hypothesis. A different market can print the same shape after a rally.',
  },{
    title:'Doji', family:'Single candle', ideal:[102,105,100,103,103],idealBars:[[100,105,99,104],[104,108,101,104]],
    bars:[[99,103,98,102],[102,107,101,105],[105,108,103,107],[107,110,103,107]],
    context:'A doji’s open and close are close together relative to its range. Here it follows an advance. The wicks can be unequal.',
    verify:'Check whether the range breaks and holds. A doji alone neither confirms nor invalidates a trend.',
    incorrect:'A small body can happen in a thin market or between news events. Do not call it a reversal without defining a further test.',
    prompt:'Does the doji alone establish that the uptrend has ended?',options:['Yes, because the close equals the open','No, the bar does not settle what happens next'],answer:1,
    reveal:'If the next bar closes at 111, price continues higher in this synthetic scenario. The doji still describes its own bar correctly.',
  },{
    title:'Bullish and bearish engulfing',family:'Two candles',ideal:[109,105,103,101,106],idealBars:[[107,108,101,102],[101,110,100,109]],
    bars:[[108,110,105,106],[106,107,103,104],[104,106,101,102],[101,108,100,107]],
    context:'Compare open and close. After a decline, the upward body covers the prior downward body. The bearish version reverses those directions.',
    verify:'Define whether exact boundary touches count and test whether the move follows through. A subsequent close below the two-bar low weakens this bullish example.',
    incorrect:'Engulfing the full wick is a different rule. Ignore partial bodies on open candles. A big bar after news may be hard to trade at the displayed price.',
    prompt:'Which bounds are compared under the body-based rule?',options:['High and low only','Open and close of each bar'],answer:1,
    reveal:'An open of 103 and close of 107 would not cover the earlier 102–104 body in full, even if the lower wick reached 100.',
  },{
    title:'Morning and evening star', family:'Three candles',ideal:[108,104,100,100,106],idealBars:[[109,110,101,102],[101,103,99,100],[101,108,100,107]],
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
    title:'Fibonacci: AB=CD starter',family:'Harmonics',ideal:[100,115,106,121],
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
const allPatterns = [...e.filter(x=>x.family!=='Harmonics'), ...addedPatterns, ...structureCharts, harmonicEntries[0], ...e.filter(x=>x.family==='Harmonics'), ...harmonicEntries.slice(1)]
const familyGroups = ['Single candle', 'Two candles', 'Three candles', 'Multi-candle', 'Classical chart', 'Advanced chart', 'Harmonics', 'Technical analysis', 'Smart Money Concepts']
const el = <K extends keyof HTMLElementTagNameMap>(tag: K, text='') => { const n=document.createElement(tag); n.textContent=text; return n }
const svg = (tag: string, attrs: Record<string, string | number>) => {
  const n=document.createElementNS('http://www.w3.org/2000/svg',tag)
  for(const [k,v] of Object.entries(attrs)) n.setAttribute(k,String(v))
  return n
}
function graph(entry: Entry, scheme: boolean, after: PriceBar[] = [], outcomeName = '') {
  const caption = scheme ? 'Idealised schematic' : ['Synthetic candlesticks · not historical', outcomeName].filter(Boolean).join(' · ')
  const candleBars = scheme ? entry.idealBars : [...entry.bars,...after]
  const marks = scheme ? [] : (entry.marks??[])
  const n = candleBars?.length ?? entry.ideal.length
  const figure=el('figure')
  const chart=svg('svg',{viewBox:'0 0 328 185',role:'img','aria-label':scheme?caption:(candleBars??[]).map(([o,h,l,c],i)=>`Bar ${i+1}: open ${o}, high ${h}, low ${l}, close ${c}`).join('. ')})
  const values=candleBars?.flat()??entry.ideal
  const lo=Math.min(...values,entry.level??Infinity)-1, hi=Math.max(...values,entry.level??-Infinity)+1
  const y=(v:number)=>143-(v-lo)*111/(hi-lo)
  const x=(i:number,n:number)=>45+i*220/Math.max(1,n-1)
  ;[lo,Math.round((lo+hi)/2),hi].forEach(p=>{
    chart.append(svg('line',{x1:35,x2:270,y1:y(p),y2:y(p),stroke:'#e1e7e3'}))
    const label=svg('text',{x:278,y:y(p)+4,fill:'#325548','font-size':13}); label.textContent=String(p); chart.append(label)
  })
  if(entry.level!==undefined){
    const yy=y(entry.level)
    chart.append(svg('line',{x1:35,x2:270,y1:yy,y2:yy,stroke:'#775000','stroke-width':2,'stroke-dasharray':'6 5'}))
    const label=svg('text',{x:35,y:Math.max(19,yy-6),'font-size':13,fill:'#775000'});label.textContent='Level '+entry.level;chart.append(label)
  }
  if(after.length){
    const cut=(x(entry.bars.length-1,n)+x(entry.bars.length,n))/2
    chart.append(svg('rect',{x:cut,y:22,width:273-cut,height:130,fill:'#e9f4ee'}),svg('line',{x1:cut,x2:cut,y1:22,y2:154,stroke:'#527263','stroke-dasharray':'3 3'}))
  }
  if(!candleBars){
    chart.append(svg('polyline',{points:entry.ideal.map((v,i)=>[x(i,entry.ideal.length),y(v)].join(',')).join(' '),fill:'none',stroke:'#145543','stroke-width':3}))
    entry.ideal.forEach((v,i)=>chart.append(svg('circle',{cx:x(i,entry.ideal.length),cy:y(v),r:4,fill:'#145543'})))
  }else candleBars.forEach(([o,h,l,c],i)=>{
    const bw=Math.min(18,130/Math.max(1,n-1));const xx=x(i,n), color=c>o?'#187952':c<o?'#ae333f':'#52675e'
    chart.append(svg('line',{x1:xx,x2:xx,y1:y(h),y2:y(l),stroke:color,'stroke-width':2}),svg('rect',{x:xx-bw/2,y:Math.min(y(o),y(c)),width:bw,height:Math.max(3,Math.abs(y(o)-y(c))),fill:color,rx:2}))
    const label=svg('text',{x:xx,y:163,'text-anchor':'middle','font-size':12,fill:'#325548'});label.textContent=String(i+1);chart.append(label)
  })
  marks.forEach(([i,price],m)=>{
    const px=x(i,n), py=y(price), tx=Math.min(265,Math.max(37,px+12)), ty=Math.min(146,Math.max(20,py-11))
    chart.append(svg('line',{x1:px,y1:py,x2:tx,y2:ty,stroke:'#604314','stroke-width':1.2}),svg('circle',{cx:tx,cy:ty,r:8,fill:'#fbedd0',stroke:'#604314'}))
    const t=svg('text',{x:tx,y:ty+3.5,'text-anchor':'middle','font-size':10,fill:'#4f330a','font-weight':700});t.textContent=String.fromCharCode(65+m);chart.append(t)
  })
  figure.append(chart,el('figcaption',caption))
  if(marks.length){
    const legend=el('ul');legend.className='academy-mark-key'
    marks.forEach(([bar,price,label],i)=>legend.append(el('li',String.fromCharCode(65+i)+'. '+label+' · bar '+(bar+1)+' · '+price)))
    figure.append(legend)
  }
  return figure
}
export function campusTradingReference(onCourse:(id:SkillId)=>void, onChartLab?:()=>void) {
  const root=el('details');root.className='academy-reference'
  root.append(el('summary','Trading chart reference'),el('p','A visual field guide. Identify the shape, check the price rule, then reveal what happened. Illustrations in this library are synthetic, not historical prices or recommendations.'))
  const actions=el('div');actions.className='academy-actions'
  const start=el('button','Start the candle lesson');start.type='button';start.onclick=()=>onCourse('tradeCandles');actions.append(start)
  if(onChartLab){const chart=el('button','Practise in Chart Lab');chart.type='button';chart.onclick=onChartLab;actions.append(chart)}
  root.append(actions)
  root.append(campusFxEvidence())
  const finder=el('div');finder.className='academy-finder'
  const label=el('label','Find a pattern')
  const search=el('input');search.type='search';search.placeholder='Try hammer, rectangle or retest';label.append(search)
  const famLabel=el('label','Pattern family');const family=el('select')
  const all=el('option','All families');all.value='';family.append(all)
  familyGroups.forEach(g=>{const o=el('option',g);o.value=g;family.append(o)});famLabel.append(family)
  const biasLabel=el('label','Typical role');const bias=el('select')
  const any=el('option','All roles');any.value='';bias.append(any)
  ;['Reversal candidate','Continuation candidate','Bilateral','Indecision','Context-dependent'].forEach(g=>{const o=el('option',g);o.value=g;bias.append(o)});biasLabel.append(bias)
  finder.append(label,famLabel,biasLabel);root.append(finder)
  const quick=el('details');quick.className='academy-quick'
  quick.append(el('summary','Candlestick cheat sheet'))
  const cards=el('div');cards.className='academy-cheat'
  quick.append(cards);root.append(quick)
  const results=el('div');const count=el('p');count.setAttribute('aria-live','polite');root.append(count,results)
  const defaults:Record<string,string>={
    'Hammer and hanging man':'Reversal candidate','Doji':'Indecision',
    'Bullish and bearish engulfing':'Reversal candidate','Morning and evening star':'Reversal candidate',
    'Double top and bottom':'Reversal candidate','Ascending triangle':'Bilateral',
  }
  const entries=allPatterns.map(entry=>{
    const role=entry.bias??defaults[entry.title]??'Context-dependent'
    const panel=el('details');panel.className='academy-pattern'
    const heading=el('summary',entry.title)
    const tags=el('p',entry.family+' · '+role);tags.className='academy-family'
    panel.append(heading,tags,el('p',entry.context))
    panel.addEventListener('toggle',()=>{if(panel.open&&!panel.querySelector(':scope > .academy-figures')) {
      const grid=el('div');grid.className='academy-figures';grid.append(graph(entry,true),graph(entry,false));panel.insertBefore(grid,tags)
      if(entry.mirror){
        const axis=entry.ideal[0]+entry.ideal[1]
        const flip=(o:number)=>mirror(axis,o)
        const bars:PriceBar[]=entry.bars.map(([o,h,l,c])=>[flip(o),flip(l),flip(h),flip(c)])
        const marks:Entry['marks']=entry.marks?.map(([i,v,label],j)=>[i,flip(v),entry.mirrorLabels?.[j]??label])
        const reflected={...entry,bars,marks,ideal:entry.ideal.map(flip)}
        const comparison=el('div');comparison.className='academy-figures'
        comparison.append(graph(reflected,true),graph(reflected,false,[],(entry.mirrorLabels?'Bearish mirror · same price rules':'Bearish mirror · same ratios')))
        panel.insertBefore(comparison,tags)
      }
    }})
    panel.append(el('p','Confirmation & invalidation: '+entry.verify),el('p','Common error: '+entry.incorrect))
    if(entry.volume)panel.append(el('p','Volume context: '+entry.volume))
    const task=el('fieldset'), out=el('p');out.setAttribute('role','status');task.append(el('legend',entry.prompt))
    const outcomes=el('div');outcomes.className='academy-figures'
    entry.options.forEach((option,i)=>{
      const b=el('button',option);b.type='button'
      b.addEventListener('click',()=>{
        out.textContent=(entry.answer===i?'That fits the rule. ':'Not under this rule. ')+entry.reveal
        if(entry.future&&entry.alternate&&!outcomes.childElementCount){
          outcomes.append(graph(entry,false,entry.future,'Outcome A'),graph(entry,false,entry.alternate,'Outcome B'))
        }
      })
      task.append(b)
    });task.append(out,outcomes);panel.append(task)
    if(entry.practice){
      panel.append(el('p','Chart Lab drill: '+entry.practice))
      if(onChartLab){const b=el('button','Open Chart Lab for this drill');b.type='button';b.onclick=onChartLab;panel.append(b)}
    }
    results.append(panel)
    if(entry.family.includes('candle')&&entry.idealBars){
      const card=el('button');card.type='button';card.className='academy-cheat-card'
      card.append(el('strong',entry.title),el('small',entry.family+' · '+role),graph(entry,true))
      card.onclick=()=>{search.value='';family.value='';bias.value='';filter();panel.open=true;heading.focus({preventScroll:true});panel.scrollIntoView({block:'start'})}
      cards.append(card)
    }
    return {panel,entry,role,hay:[entry.title,entry.family,entry.context,role].join(' ').toLowerCase()}
  })
  function filter(){let n=0;const terms=search.value.toLowerCase().trim().split(/\s+/).filter(Boolean)
    entries.forEach(({panel,entry,role,hay})=>{panel.hidden=!terms.every(t=>hay.includes(t))||(!!family.value&&entry.family!==family.value)||(!!bias.value&&role!==bias.value);if(!panel.hidden)n++})
    count.textContent=n===0?'No matches. Try a shorter term or clear a filter.':n+' reference '+(n===1?'entry':'entries')
  }
  search.addEventListener('input',filter);family.addEventListener('change',filter);bias.addEventListener('change',filter);filter()
  const credit=el('small','Original Campus illustrations © Zahrah · @0xarewah');root.append(credit)
  return root
}
