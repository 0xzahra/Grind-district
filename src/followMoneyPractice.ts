import { walletCase, linkedShare, walletQuestions } from './followMoneyFacts.ts'
import { beginStandalonePractice,finishStandalonePractice } from './track.ts'
import { bindTradingTheme } from './tradingTheme.ts'
import './tokenResearchPractice.css'
import './followMoneyPractice.css'
const el=<K extends keyof HTMLElementTagNameMap>(tag:K,text='',cls='')=>{const n=document.createElement(tag);n.textContent=text;if(cls)n.className=cls;if(n instanceof HTMLButtonElement)n.type='button';return n}
const usd=(n:number)=>new Intl.NumberFormat('en',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(n)
export function openFollowMoneyPractice(){
 if(document.querySelector('dialog.gd-follow-money[open]'))return
 const opener=document.activeElement
 const dlg=el('dialog','','gd-token-research gd-follow-money');dlg.lang='en';dlg.dir='ltr';dlg.setAttribute('aria-label','Follow the Money')
 dlg.addEventListener('keydown',e=>e.stopPropagation())
 const head=el('div','','tr-head'),brand=el('div');brand.append(el('small','Playground · Wallet investigation'),el('strong','Follow the Money'))
 const close=el('button','Close','tr-close');close.onclick=()=>dlg.close()
 const theme=bindTradingTheme(dlg),actions=el('div','','tr-actions');actions.append(theme.toggle,close);head.append(brand,actions)
 const main=el('div','','tr-main'),nav=el('nav','','tr-nav')
 const pages=['Wallet map','Market evidence','Investigation'] as const;let current=0,round=0,selected=-1
 const tabs=pages.map((label,i)=>{const b=el('button',label);b.onclick=()=>render(i);nav.append(b);return b})
 const intro=(title:string,copy:string)=>{const h=el('h2',title);h.tabIndex=-1;main.append(h,el('p',copy,'tr-brief'));return h}
 const next=(label:string,fn:()=>void)=>{const b=el('button',label,'tr-primary');b.onclick=fn;return b}
 function map(){const h=intro(walletCase.name,'Fictional training case. Trace public records and look for corroboration; a connected address does not identify a person. No real wallet or funds.')
  const graph=el('div','','fm-graph'); graph.setAttribute('role','img');graph.setAttribute('aria-label','Treasury funded A B C D, which sent proceeds to a related destination. Exchange funded E and F, whose destinations are unknown.')
  const branch=(a:string,ids:string[],b:string,cls:string)=>{const box=el('div','','fm-branch '+cls);box.append(el('span',a,'fm-node'),el('span','→','fm-arrow'));const cluster=el('span','','fm-cluster');ids.forEach(i=>cluster.append(el('b',i)));box.append(cluster,el('span','→','fm-arrow'),el('span',b,'fm-node'));return box}
  graph.append(branch('Project treasury',['A','B','C','D'],'Linked destination','linked'),branch('Public exchange',['E','F'],'Unknown','unverified'))
  const table=el('table'),head=el('thead'),hr=el('tr');['Address','Units','Funding / timing','Later flow'].forEach(x=>hr.append(el('th',x)));head.append(hr);table.append(head)
  const body=el('tbody');walletCase.wallets.forEach(w=>{const row=el('tr');[w.id,w.holding.toLocaleString('en'),w.source+' / '+w.first,w.flows].forEach(x=>row.append(el('td',x)));body.append(row)});table.append(body)
  main.append(graph,el('p','Total supply: '+walletCase.supply.toLocaleString('en')+' units. The combined share must be calculated; exchange funding alone is not an ownership claim.','tr-rule'),table,next('Inspect market evidence',()=>render(1)));return h}
 function market(){const h=intro('Follow the evidence, not the hype','All amounts below are invented snapshots. Compare volume, holder addresses, and the ability to exit.')
  const chart=el('div','','fm-chart');chart.setAttribute('aria-label','Increasing trade volume with only modest growth in holder addresses')
  walletCase.snapshots.forEach(w=>{const row=el('div','','fm-chart-row');const bar=el('div','','fm-bar');bar.style.width=(w.volume/620000*100)+'%';row.append(el('strong',w.time),el('span',usd(w.volume)+' traded'),bar,el('span',w.holders+' holder addresses'));chart.append(row)})
  main.append(chart,el('h3','Pool and activity'),el('p',walletCase.liquidity),el('p',walletCase.trading),el('p','Even a locked pool cannot establish token permission safety, deep liquidity or genuine ownership.','tr-rule'))
  const cite=el('a','Chainalysis: 2025 market manipulation research');cite.href='https://www.chainalysis.com/blog/crypto-market-manipulation-wash-trading-pump-and-dump-2025/';cite.target='_blank';cite.rel='noopener noreferrer';main.append(cite,next('Write your findings',()=>render(2)));return h}
 function findings(){const q=walletQuestions[round];if(!q){const h=intro('Investigation complete','You distinguished concentration, uncertain identity, activity and liquidity risk. You avoided an unsupported accusation or risky purchase.')
   main.append(el('p','Evidence note: the treasury-linked cluster holds '+Math.round(linkedShare*100)+'% of this simulated supply; the shared-exchange addresses remain inconclusive. Trading volume and holder growth diverge; the creator retains unlocked liquidity. Avoid the purchase while material risks remain.','tr-rule'),next('Practice again',()=>{round=0;selected=-1;render(0)}));return h}
  const h=intro('Finding '+(round+1)+' / '+walletQuestions.length+': '+q.title,q.prompt)
  const picks=el('div','','tr-picks'),status=el('p','','tr-feedback');status.setAttribute('role','status')
  const n=next(round===walletQuestions.length-1?'Finish investigation':'Next finding',()=>{if(!q.choices[selected]?.correct)return;round++;selected=-1;if(round===walletQuestions.length)finishStandalonePractice('followMoney');render(2)});n.disabled=true
  const keys=q.choices.map((c,i)=>{const b=el('button',c.text);b.setAttribute('aria-pressed',String(i===selected));b.onclick=()=>{selected=i;keys.forEach((k,j)=>k.setAttribute('aria-pressed',String(i===j)));status.textContent=c.reason;n.disabled=!c.correct;status.classList.toggle('tr-correct',c.correct)};picks.append(b);return b})
  main.append(next('Review wallet map',()=>render(0)),next('Review market evidence',()=>render(1)),picks,status,n);return h}
 function render(i:number){current=i;tabs.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));main.replaceChildren();const h=i===0?map():i===1?market():findings();main.scrollTop=0;h.focus({preventScroll:true})}
 dlg.append(head,nav,main);dlg.onclose=()=>{theme.dispose();dlg.remove();if(opener instanceof HTMLElement&&opener.isConnected)opener.focus({preventScroll:true})};document.body.append(dlg);dlg.showModal();beginStandalonePractice('followMoney');render(current)
}
