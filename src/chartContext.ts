import {chartPairs,classroomTape,type ChartTrade} from './chartLabData.ts'
import {liquidationBands,sampledChange} from './chartContextData.ts'
const n=<K extends keyof HTMLElementTagNameMap>(tag:K,text='',cls='')=>{const el=document.createElement(tag);if(text)el.textContent=text;if(cls)el.className=cls;return el}
const btn=(text:string,doit:()=>void)=>{const b=n('button',text);b.type='button';b.onclick=doit;return b}
const unit=(v:number)=>v.toLocaleString('en-US',{maximumFractionDigits:2})
// Hidden by default. Build and cache other pairs' small tapes only when opened.
export function chartContext(current:()=>number) {
 const shell=n('details','','cl-secondary')
 shell.append(n('summary','Market context · heat maps, sentiment & news'))
 const body=n('div','','cl-secondary-body');shell.append(body)
 const tapes=new Map<string,ChartTrade[]>()
 let mode:'activity'|'risk'|'news'='activity', rate=.005
 function paint(){
  if(!shell.open)return
  const heading=n('h4','Read the evidence'),nav=n('div','','cl-context-tabs')
  nav.setAttribute('role','group');nav.setAttribute('aria-label','Evidence source')
  for(const [key,label] of [['activity','Market heat map'],['risk','Liquidation heat map'],['news','Sentiment & macro']] as const){
    const b=btn(label,()=>{mode=key;paint()});b.setAttribute('aria-pressed',String(mode===key));nav.append(b)
  }
  body.replaceChildren(heading,nav)
  if(mode==='activity'){
    body.append(n('p','Same fictional replay clock across all three pairs. Cells show the change from first to last observed trade in each window. They do not forecast the next one.'))
    const table=n('table');table.setAttribute('aria-label','Synthetic price heat map')
    const h=n('tr');for(const label of ['Pair','1h','4h','24h','24h volume']){const th=n('th',label);th.scope='col';h.append(th)}const thead=n('thead');thead.append(h);const rows=n('tbody');table.append(thead,rows)
    for(const pair of chartPairs){
      let obs=tapes.get(pair.symbol);if(!obs){obs=classroomTape(pair).trades;tapes.set(pair.symbol,obs)}
      const r=n('tr'),th=n('th',pair.symbol);th.scope='row';r.append(th)
      let volume:number|null=null
      for(const hours of [1,4,24]){const point=sampledChange(obs,current(),hours)
        const td=n('td',point?(point.percent>0?'+':'')+unit(point.percent)+'%':'—')
        if(point)td.className=point.percent>=0?'cl-gain':'cl-loss'
        volume=point?.volume??null;r.append(td)}
      r.append(n('td',volume===null?'—':unit(volume)+' '+pair.base));rows.append(r)
    }
    body.append(table,n('small','Volume counts executed sample units. Liquidity means how much can trade near a price; the two are not interchangeable.'))
  }else if(mode==='risk'){
    body.append(n('p','Six fictional isolated positions on a separate $100 sample market. Pick a maintenance margin to see where their modelled liquidation prices cluster. No account or exchange data is used.'))
    const row=n('div','','cl-context-tabs');for(const m of [.005,.02]){const b=btn(m===.005?'0.5% maintenance':'2% maintenance',()=>{rate=m;paint()});b.setAttribute('aria-pressed',String(rate===m));row.append(b)}body.append(row)
    const table=n('table');table.setAttribute('aria-label','Sample liquidation price bands')
    const h=n('tr');for(const label of ['Modelled price band','Positions','Size (demo units)']){const th=n('th',label);th.scope='col';h.append(th)}
    const head=n('thead'),rows=n('tbody');head.append(h);table.append(head,rows)
    for(const band of liquidationBands(rate)){const r=n('tr'),th=n('th','$'+band.floor+' to <$'+(band.floor+5));th.scope='row'
      const size=n('td',String(band.units));size.classList.toggle('cl-gain',band.units>0);r.append(th,n('td',String(band.count)),size);rows.append(r)}
    body.append(table,n('small','Here liquidation starts when equity equals maintenance margin on the marked position. Real venues have their own rules, fees, funding and mark prices. A cluster is not a target or evidence of anyone’s actual trades.'))
  }else{
    const facts=n('dl','','cl-context-facts')
    for(const [term,detail] of [['Survey','In a fictional poll, 14 of 20 respondents expect a rise. That shows optimism among respondents, not a market-wide fear & greed index.'],['News calendar','A sample central bank briefing starts at 14:00 UTC. Its statement and outcome are not available yet.'],['Market depth','Bids within 1% of the quote fall from 140 demo units to 40. A small market sale may move the price more even if the last quote has not changed.']]){facts.append(n('dt',term),n('dd',detail))}
    const ask=n('strong','Which claim is supported right now?'),out=n('p');out.setAttribute('role','status')
    body.append(facts,ask,btn('The briefing will lift prices',()=>{out.textContent='Not supported. The event has not happened. Poll sentiment cannot tell you what the statement will say.'}),btn('Buy-side depth has fallen',()=>{out.textContent='Correct. The sizes are observations in this scenario. The direction of the next price move is still unknown.'}),out)
  }
 }
 shell.ontoggle=paint
 return {shell,refresh:paint}
}
