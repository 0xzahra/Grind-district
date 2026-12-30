import {marketSource,marketCredit,marketCreditUrl} from './marketProviderUI.ts'
// Shared read-only CoinGecko catalog. No wallet, keys, orders or transactions.
import './marketCatalog.css'
import { ID, parseCatalog, searchCatalog, type MarketAsset, type MarketQuote } from './marketCatalogData.ts'
let catalog: { at: number; coins: MarketAsset[] } | undefined
let pending: Promise<MarketAsset[]> | undefined
export async function loadMarketCatalog(): Promise<MarketAsset[]> {
  if (catalog && Date.now()-catalog.at < 6*3600000) return catalog.coins
  if (!pending) pending = (async () => {
    const r = await fetch('/api/track?op=cg-catalog', {signal:AbortSignal.timeout(15000)})
    if (!r.ok) throw new Error('Market catalog unavailable')
    const coins = parseCatalog(await r.json())
    if (!coins.length) throw new Error('Empty market catalog')
    catalog={at:Date.now(),coins}; return coins
  })().finally(()=>{pending=undefined})
  return pending
}
const quotes = new Map<string,{at:number,value:MarketQuote}>()
const inflight = new Map<string,Promise<MarketQuote|null>>()
export async function marketQuote(id:string):Promise<MarketQuote|null>{
  if (!ID.test(id)) return null
  const hit=quotes.get(id); if(hit && Date.now()-hit.at<30000)return hit.value
  const active=inflight.get(id); if(active)return active
  const req=(async()=>{
    try {
      const r=await fetch('/api/track?op=cg-coin&id='+encodeURIComponent(id),{signal:AbortSignal.timeout(8000)})
      if(!r.ok)return null
      const j=await r.json() as {usd?:unknown;chg?:unknown;at?:unknown}
      if(typeof j.usd!=='number'||!Number.isFinite(j.usd)||j.usd<=0)return null
      const value={usd:j.usd,chg:typeof j.chg==='number'&&Number.isFinite(j.chg)?j.chg:null,at:typeof j.at==='string'?j.at:''}
      if(quotes.size>=300)quotes.delete(quotes.keys().next().value!)
      quotes.set(id,{at:Date.now(),value});return value
    }catch{return null}
  })().finally(()=>inflight.delete(id))
  inflight.set(id,req);return req
}
export const marketPriceText=(n:number)=>n>=1?n.toLocaleString('en-US',{maximumFractionDigits:4,minimumFractionDigits:2}):n.toPrecision(5)
const el=<K extends keyof HTMLElementTagNameMap>(tag:K,text='')=>{const n=document.createElement(tag);n.textContent=text;return n}
export function marketCatalogButton(label='All coins', onPick?:(asset:MarketAsset,quote:MarketQuote)=>void): HTMLButtonElement {
  const b=el('button',label);b.type='button';b.className='gd-market-picker-button';b.onclick=()=>openMarketCatalog(onPick);return b
}
export function openMarketCatalog(onPick?:(asset:MarketAsset,quote:MarketQuote)=>void) {
  const focus=document.activeElement instanceof HTMLElement?document.activeElement:null
  const dlg=el('dialog');dlg.className='gd-market-catalog';dlg.setAttribute('aria-label',marketSource+' market catalog')
  dlg.addEventListener('keydown',e=>e.stopPropagation())
  const head=el('header'),title=el('h2','Market catalog'),close=el('button','Close');close.type='button';close.onclick=()=>dlg.close();head.append(title,close)
  const description=el('p','Browse '+marketSource+'-listed coins and tokens. All game balances and trades are practice only.')
  const input=el('input');input.type='search';input.placeholder='Search name, symbol or provider ID';input.setAttribute('aria-label','Search coins and tokens')
  const info=el('p','Loading market catalog…');info.setAttribute('role','status')
  const list=el('div');list.className='gd-market-list'
  const detail=el('section');detail.hidden=true
  const credit=el('a',marketCredit);credit.href=marketCreditUrl;credit.target='_blank';credit.rel='noopener noreferrer'
  dlg.append(head,description,input,info,list,detail,credit)
  let coins:MarketAsset[]=[],page=0,seq=0
  const paint=()=>{
    const found=searchCatalog(coins,input.value);list.replaceChildren();detail.hidden=true;list.hidden=false
    info.textContent=coins.length?found.length.toLocaleString()+' matching assets · '+coins.length.toLocaleString()+' listed':'No catalog data'
    for(const asset of found.slice(page*40,page*40+40)){
      const b=el('button');b.type='button';const s=el('strong',asset.sym+' · '+asset.name),id=el('small',asset.id);b.append(s,id);b.onclick=()=>void select(asset);list.append(b)
    }
    if(found.length>40){
      const nav=el('div');nav.className='gd-market-pages'
      const prev=el('button','Previous'),next=el('button','Next');prev.disabled=page===0;next.disabled=(page+1)*40>=found.length
      prev.onclick=()=>{page--;paint()};next.onclick=()=>{page++;paint()};nav.append(prev,el('span',`${page+1} / ${Math.ceil(found.length/40)}`),next);list.append(nav)
    }
  }
  async function select(asset:MarketAsset){
    const turn=++seq;list.hidden=true;detail.hidden=false;detail.replaceChildren(el('h3',asset.name+' · '+asset.sym),el('p',asset.id),el('p','Getting reference price…'))
    const back=el('button','Back to coins');back.onclick=()=>{seq++;paint()};detail.append(back)
    const quote=await marketQuote(asset.id)
    if(turn!==seq||!dlg.open)return
    detail.replaceChildren(el('h3',asset.name+' · '+asset.sym),el('p',asset.id),el('strong',quote?'$'+marketPriceText(quote.usd):'Price unavailable'))
    if(quote){detail.append(el('p',(quote.chg===null?'24h change unavailable':quote.chg.toFixed(2)+'% · 24h change')+(quote.at?' · retrieved '+new Date(quote.at).toLocaleTimeString():'')))
      if(onPick){const use=el('button','Use in practice');use.type='button';use.onclick=()=>{dlg.close();onPick(asset,quote)};detail.append(use)}
    }else detail.append(el('p','This asset is listed, but a valid USD quote is unavailable. No fake price is used.'))
    detail.append(back)
  }
  input.oninput=()=>{seq++;page=0;paint()}
  dlg.onclose=()=>{seq++;dlg.remove();focus?.focus({preventScroll:true})}
  document.body.append(dlg);dlg.showModal();input.focus()
  void loadMarketCatalog().then(v=>{if(dlg.open){coins=v;paint()}}).catch(()=>{if(dlg.open){info.textContent='Market catalog unavailable. Please reopen to retry.'}})
}
