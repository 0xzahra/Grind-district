import data from './data/ecbFxStudy.json'

// Data derived from the ECB eurofxref-hist.csv file; do not substitute exchange quotes.
// Values are integer 0.0001 USD increments, not intraday or exchange-level OHLC.
export const fxStudy = data
const text = <K extends keyof HTMLElementTagNameMap>(tag:K, label='') => {
  const node=document.createElement(tag);node.textContent=label;return node
}
const graphic = (tag:string,attrs:Record<string,string|number>) => {
  const node=document.createElementNS('http://www.w3.org/2000/svg',tag)
  Object.entries(attrs).forEach(([k,v])=>node.setAttribute(k,String(v)));return node
}
const dollars=(p:number)=>(p/10000).toFixed(4)
const before=9
export function campusFxEvidence(){
  const panel=text('details')
  panel.className='academy-evidence'
  panel.append(text('summary','Historical study: EUR/USD weekly reference rates'))
  panel.append(text('p','European Central Bank · 2 September–20 December 2024 · USD per EUR. Each weekly bar is made from five daily reference observations. First and last are not exchange open and close. There are no intraday highs, lows or volume in this data.'))
  const link=text('a','Official ECB source and free historical download');link.href=data.sourcePage;link.target='_blank';link.rel='noopener noreferrer';panel.append(link)
  const visual=text('figure')
  visual.className='academy-evidence-chart';panel.append(visual)
  const rule=10900
  const quiz=text('fieldset');quiz.append(text('legend','Your rule: reversal evidence requires a last weekly observation at or above 1.0900. At the end of the week of 28 October, does the bounce meet that rule?'))
  const out=text('p');out.setAttribute('role','status')
  const later=text('p');later.hidden=true
  const dates=text('details')
  dates.append(text('summary','Read values by week'))
  const table=text('div');table.className='academy-fx-values';dates.append(table)
  let revealed=false
  function draw(){
    const weeks=data.weeks.slice(0,revealed?data.weeks.length:before)
    const top=Math.max(...weeks.flatMap(w=>w.firstMaxMinLast_1e4),rule)+25
    const bottom=Math.min(...weeks.flatMap(w=>w.firstMaxMinLast_1e4),rule)-25
    const x=(i:number)=>32+(i+.5)*240/data.weeks.length
    const y=(n:number)=>157-(n-bottom)*120/(top-bottom)
    const svg=graphic('svg',{viewBox:'0 0 338 198',role:'img','aria-label':'EUR/USD weekly ECB reference observations. Exact values appear in the table. Shading after the answer marks later observations.'})
    if(revealed)svg.append(graphic('rect',{x:32+before*240/data.weeks.length,y:25,width:240*(data.weeks.length-before)/data.weeks.length,height:137,fill:'#152e23'}))
    ;[bottom,rule,top].forEach((n,i)=>{
      const yy=y(n)
      svg.append(graphic('line',{x1:32,x2:272,y1:yy,y2:yy,stroke:i===1?'#f3bf65':'#294137','stroke-dasharray':i===1?'4 3':'0'}))
      const t=graphic('text',{x:277,y:yy+4,'font-size':13,fill:i===1?'#f3bf65':'#b3cdc1'})
      t.textContent=dollars(n);svg.append(t)
    })
    weeks.forEach(({firstMaxMinLast_1e4:[first,high,low,last]},i)=>{
      const px=x(i),colour=last>=first?'#38e29e':'#ff6178'
      svg.append(graphic('line',{x1:px,x2:px,y1:y(high),y2:y(low),stroke:colour,'stroke-width':1.8}),
        graphic('rect',{x:px-4,y:Math.min(y(first),y(last)),width:8,height:Math.max(2,Math.abs(y(first)-y(last))),fill:colour,rx:1}))
      if([0,4,8,12,15].includes(i)){
        const t=graphic('text',{x:px,y:177,fill:'#b3cdc1','font-size':10,'text-anchor':'middle'});t.textContent=data.weeks[i].weekOf.slice(5);svg.append(t)
      }
    })
    const cap=text('figcaption',revealed?'Shaded area: later ECB observations revealed after your answer.':'Later observations are hidden until you answer.')
    visual.replaceChildren(svg,cap)
    table.replaceChildren(...weeks.map(w=>{
      const [o,h,l,c]=w.firstMaxMinLast_1e4
      return text('p',w.weekOf+' · first '+dollars(o)+' · high '+dollars(h)+' · low '+dollars(l)+' · last '+dollars(c))
    }))
  }
  ;['No. The last fixing remains below 1.0900.','Yes. A bounce is enough to meet the rule.'].forEach((label,i)=>{
    const b=text('button',label);b.type='button'
    b.onclick=()=>{
      if(!revealed){revealed=true;draw();later.hidden=false}
      out.textContent=(i===0?'Correct. ':'Not under this rule. ')+'The 28 October week ended at 1.0885.'
    }
    quiz.append(b)
  })
  quiz.append(out);panel.append(quiz)
  later.textContent='The next week’s highest daily fixing was 1.0904, but its last fixing was 1.0772. A level being observed during the week is not the same as the last fixing staying above it. The data cannot tell us how an intraday order would have filled.'
  panel.append(later,dates)
  panel.addEventListener('toggle',()=>{if(panel.open&&!visual.children.length)draw()})
  return panel
}
