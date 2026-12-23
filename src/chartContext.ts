// Optional independent fictional evidence exercise, not a second live chart or a signal service.
import {chartPairs,classroomTape,replayEnd,type ChartTrade} from './chartLabData.ts'
import {liquidationBands,sampledChange} from './chartContextData.ts'
import './chartContext.css'
const el=<K extends keyof HTMLElementTagNameMap>(tag:K,text='',cls='')=>{const x=document.createElement(tag);if(text)x.textContent=text;if(cls)x.className=cls;return x}
const key=(label:string,onClick:()=>void)=>{const b=el('button',label);b.type='button';b.onclick=onClick;return b}
const amount=(v:number)=>v.toLocaleString('en-US',{maximumFractionDigits:2})
export function openChartEvidence(parent:HTMLDialogElement,opener:HTMLElement){
 if(!parent.open||document.querySelector('.gd-chart-evidence'))return
 const d=el('dialog','','gd-chart-evidence')
 d.setAttribute('aria-label','Market Evidence practice')
 d.dataset.theme=parent.dataset.tradingTheme??'light'
 const head=el('div','','ce-head');const title=el('h2','Market Evidence');const close=key('Close',()=>d.close());head.append(title,close)
 const label=el('p','Fictional classroom scenarios · no live quotes, orders or predictions','ce-label')
 const tabs=el('nav');tabs.setAttribute('aria-label','Evidence exercises')
 const body=el('section')
 const tapes=new Map<string,ChartTrade[]>()
 let mode:'activity'|'risk'|'news'='activity',rate=.005,cutoff=replayEnd
 const render=()=>{
  tabs.replaceChildren();body.replaceChildren()
  for(const [k,v] of [['activity','Heat map'],['risk','Liquidation bands'],['news','Sentiment & macro']] as const){
   const b=key(v,()=>{mode=k;render()});b.setAttribute('aria-pressed',String(mode===k));tabs.append(b)
  }
  if(mode==='activity'){
   body.append(el('h3','Compare price change and executed volume'),el('p','The eight sample pairs share a fictional clock. Change compares the first and last sample trade in each selected window. These are not today’s prices or historical exchange data.'))
   const time=el('label','Sample snapshot '),select=el('select');select.setAttribute('aria-label','Fictional snapshot')
   for(const [hours,label] of [[4,'Four hours earlier'],[1,'One hour earlier'],[0,'Latest sample']] as const)select.add(new Option(label,String(replayEnd-hours*3600)))
   select.value=String(cutoff);select.onchange=()=>{cutoff=Number(select.value);render()};time.append(select);body.append(time,el('small','Fictional UTC: '+new Date(cutoff*1000).toISOString().replace('T',' ').slice(0,16)))
   const table=el('table');table.setAttribute('aria-label','Synthetic price heat map')
   const h=el('tr');for(const name of ['Pair','1h','4h','24h','24h volume']){const th=el('th',name);th.scope='col';h.append(th)}
   const head=el('thead');head.append(h);const rows=el('tbody');table.append(head,rows)
   for(const pair of chartPairs){
    let trades=tapes.get(pair.symbol);if(!trades){trades=classroomTape(pair,false).trades;tapes.set(pair.symbol,trades)}
    const r=el('tr'),th=el('th',pair.symbol);th.scope='row';r.append(th);let volume:number|null=null
    for(const hours of [1,4,24]){const p=sampledChange(trades,cutoff,hours);const td=el('td',p?(p.percent>0?'+':'')+amount(p.percent)+'%':'—');if(p)td.className=p.percent>0?'ce-up':p.percent<0?'ce-down':'';volume=p?.volume??null;r.append(td)}
    r.append(el('td',volume===null?'—':amount(volume)+' '+pair.base));rows.append(r)
   }
   const sc=el('div','','ce-table');sc.append(table);body.append(sc,el('p','Volume is executed quantity, not liquidity. A green cell alone is not a buy signal. Compare the size of the move and the sample window.'))
  }else if(mode==='risk'){
   body.append(el('h3','See where forced closes could cluster'),el('p','Six fictional isolated positions on a separate $100 example market. Change maintenance margin and compare modeled price bands. Nothing represents real accounts or real exchange liquidations.'))
   const controls=el('div','','ce-choice');for(const m of [.005,.02]){const b=key(m===.005?'0.5% maintenance':'2% maintenance',()=>{rate=m;render()});b.setAttribute('aria-pressed',String(rate===m));controls.append(b)}body.append(controls)
   const table=el('table');table.setAttribute('aria-label','Sample liquidation price bands');const head=el('thead'),h=el('tr');for(const name of ['Price band','Positions','Demo units']){const th=el('th',name);th.scope='col';h.append(th)}head.append(h);const rows=el('tbody');table.append(head,rows)
   for(const b of liquidationBands(rate)){const r=el('tr');const th=el('th','$'+b.floor+' to <$'+(b.floor+5));th.scope='row';const v=el('td',String(b.units),b.units?'ce-band':'');if(b.units)v.style.setProperty('--ce-band',Math.min(100,100*b.units/15)+'%');r.append(th,el('td',String(b.count)),v);rows.append(r)}
   const sc=el('div','','ce-table');sc.append(table);body.append(sc,el('p','Model: equity equals maintenance margin on marked notional. Actual venues have fees, funding, mark prices and margin rules. A cluster is neither a target nor proof of an upcoming move.'))
  }else{
   body.append(el('h3','Separate observations from forecasts'))
   const dl=el('dl');for(const [term,desc] of [['Survey','In a fictional poll, 14 of 20 respondents expect a rise. That is optimism among respondents, not a market-wide fear and greed index.'],['News calendar','A sample central bank briefing starts at 14:00 UTC. Its statement and outcome are unknown.'],['Market depth','Bids within 1% of the quote fall from 140 demo units to 40. A small sale may move the price more even if the last quote has not changed.']])dl.append(el('dt',term),el('dd',desc));body.append(dl,el('strong','Which claim is supported right now?'))
   const answer=el('p','','ce-answer');answer.setAttribute('role','status');body.append(key('The briefing will lift prices',()=>{answer.textContent='Not supported. The event has not happened. Sentiment cannot predict the statement.'}),key('Buy-side depth has fallen',()=>{answer.textContent='Correct. The sizes are observed in this fictional scenario. The direction of the next move is unknown.'}),answer)
  }
 }
 d.append(head,label,tabs,body);d.addEventListener('keydown',e=>e.stopPropagation());d.addEventListener('keyup',e=>e.stopPropagation())
 d.addEventListener('close',()=>{observer.disconnect();d.remove();if(opener.isConnected)opener.focus({preventScroll:true})},{once:true})
 const observer=new MutationObserver(()=>{if(!parent.isConnected||!parent.open){if(d.open)d.close()}})
 observer.observe(document.body,{childList:true,subtree:true});observer.observe(parent,{attributes:true,attributeFilter:['open']})
 document.body.append(d);render();d.showModal()
}
