// Original public API adapter. The CoinLore commercial permission and requested
// attribution are documented at https://www.coinlore.com/cryptocurrency-data-api.
// Preserve old asset IDs only when we can verify the particular asset; never search
// by ticker for saved positions, never invent a price or intraday OHLC candle.
import { LORE_CREDIT, LORE_URL } from './_marketProvider.js'
import { networks } from './_evmRegistry.js'
type Req={query?:Record<string,string|string[]|undefined>;method?:string}
type Res={status(n:number):{json(b:unknown):void};setHeader?:(k:string,v:string)=>void}
type Obj=Record<string,unknown>
const root='https://api.coinlore.net/api/v2/'
const ID=/^[a-z0-9_-]{1,100}$/
const N=/^\d{1,12}$/
const num=(x:unknown):number|null=>((typeof x==='number'||typeof x==='string'&&x.trim()!=='')&&Number.isFinite(Number(x)))?Number(x):null
const positive=(x:unknown)=>{const n=num(x);return n!==null&&n>0?n:null}
const str=(x:unknown,n=100)=>typeof x==='string'?x.slice(0,n):''
const obj=(x:unknown):Obj=>x&&typeof x==='object'&&!Array.isArray(x)?x as Obj:{}
const rows=(x:unknown):Obj[]=>Array.isArray(x)?x.map(obj):[]
const one=(x:unknown)=>String(Array.isArray(x)?x[0]:x??'')
const asTime=(x:unknown)=>typeof x==='string'&&Number.isFinite(Date.parse(x))?x:null
// Explicit curated identity matches verified against CoinLore asset directory.
// POL's CoinLore ticker resolves to a different token; ICP listed as an IOU. Neither is mapped.
export const legacyLore:Readonly<Record<string,string>>={
 bitcoin:'90',ethereum:'80',solana:'48543',ripple:'58',chainlink:'2751',near:'48563',sui:'93845','avalanche-2':'44883',polkadot:'45219',dogecoin:'2','shiba-inu':'45088',pepe:'93841',dogwifcoin:'121613',bonk:'82537',cardano:'257',litecoin:'1','bitcoin-cash':'2321',uniswap:'47305',aave:'46018',cosmos:'33830',arbitrum:'93847',optimism:'70497',aptos:'111341',filecoin:'32607',stellar:'89','hedera-hashgraph':'48555','ethereum-classic':'118','injective-protocol':'46183',monero:'28',binancecoin:'2710',tether:'518','usd-coin':'33285',
}
export function loreId(id:string){return /^cl-\d{1,12}$/.test(id)?id.slice(3):legacyLore[id]??null}
const reverse=new Map(Object.entries(legacyLore).map(([k,v])=>[v,k]))
export const gameId=(id:string)=>reverse.get(id)??(N.test(id)?'cl-'+id:'')
const memo=new Map<string,{at:number;body:Obj}>(), pending=new Map<string,Promise<Obj|null>>()
let nextStart=0
// A small per-instance throttle; edge TTL and request coalescing reduce bursts.
// If the public service throttles, do not retry around limits or invent results.
async function get(path:string,params:Record<string,string>,ttl:number):Promise<Obj|null>{
 const key=path+'?'+new URLSearchParams(params);const old=memo.get(key)
 if(old&&Date.now()-old.at<ttl)return old.body
 const existing=pending.get(key);if(existing)return existing
 const task=(async()=>{
 const wait=Math.max(0,nextStart-Date.now());if(wait>4500)return null
 nextStart=Math.max(Date.now(),nextStart)+1100
 if(wait)await new Promise(r=>setTimeout(r,wait))
 try{const r=await fetch(root+key,{signal:AbortSignal.timeout(8000),headers:{accept:'application/json','user-agent':'GrindDistrict/1.0'}});if(!r.ok)return null;const body=obj(await r.json());if(!('data' in body))return null;memo.set(key,{at:Date.now(),body});if(memo.size>300)memo.delete(memo.keys().next().value!);return body}catch{return null}
 })().finally(()=>pending.delete(key));pending.set(key,task);return task
}
const credit={credit:LORE_CREDIT,creditUrl:LORE_URL,provider:'coinlore'}
function loreLogo(x:unknown){if(typeof x!=='string')return '';try{const u=new URL(x);return u.protocol==='https:'&&u.hostname==='c2.coinlore.com'&&!u.username&&!u.password&&!u.port&&/^\/img\/25x25\/[a-z0-9_-]+\.png$/i.test(u.pathname)?u.href:''}catch{return ''}}
function asset(x:Obj){const id=gameId(str(x.id));return id&&str(x.name)&&str(x.symbol)?{id,name:str(x.name),sym:str(x.symbol,32),rank:positive(x.rank),thumb:loreLogo(x.logo)}:null}
function quote(x:Obj){const usd=positive(obj(x.prices).USD);const chg=num(x.percent_change_24h), cap=positive(obj(x.market_cap).USD);return usd===null?null:{usd,chg,cap}}
export async function lorePrices(ids:string[]){
 const resolved=ids.map(id=>[id,loreId(id)] as const).filter((x):x is readonly [string,string]=>!!x[1]);if(!resolved.length)return null
 const j=await get('price/',{ids:[...new Set(resolved.map(x=>x[1]))].sort().join(','),include:'market_cap,change_24h'},60_000);if(!j)return null
 const data=obj(j.data),at=asTime(obj(j.meta).synced_at)
 // Never mark a stale or undated price live for practice trades.
 if(!at||Date.now()-Date.parse(at)>180_000||Date.parse(at)>Date.now()+60_000)return null
 const prices:Record<string,NonNullable<ReturnType<typeof quote>>>={}
 for(const [id,sourceId] of resolved){const row=obj(data[sourceId]);if(str(row.id)!==sourceId)continue;const value=quote(row);if(value)prices[id]=value}
 return {prices,at}
}
export async function loreUsdPrice(id:string){return (await lorePrices([id]))?.prices[id]?.usd??null}
function daily(x:Obj){return rows(x.data).flatMap(r=>{const t=asTime(r.time),o=positive(r.open),h=positive(r.high),l=positive(r.low),c=positive(r.close),v=num(r.volume);if(!t||o===null||h===null||l===null||c===null||h<Math.max(o,c)||l>Math.min(o,c)||h<l)return [];return [{time:Date.parse(t),o,h,l,c,v}]}).sort((a,b)=>a.time-b.time)}
export async function coinLoreHandler(req:Req,res:Res){
 const q=req.query??{},op=one(q.op)
 const ok=(data:Obj,ttl=300)=>{res.setHeader?.('cache-control',`public, max-age=30, s-maxage=${ttl}`);return res.status(200).json({...data,...credit})}
 const unavailable=(reason:string,status=503)=>{res.setHeader?.('cache-control','no-store');return res.status(status).json({error:reason,...credit})}
 if(op==='cg-catalog'){const j=await get('assets/',{},6*3600_000);if(!j)return unavailable('Market directory temporarily unavailable');const coins=rows(j.data).map(asset).filter(Boolean);return coins.length?ok({coins},21600):unavailable('Market directory empty')}
 if(op==='cg-search'){const term=one(q.q).replace(/[^\p{L}\p{N} .$_-]/gu,'').trim().slice(0,40);if(term.length<2)return unavailable('Type at least 2 letters',400);const j=await get('search/',{q:term},600000);return j?ok({coins:rows(j.data).map(asset).filter(Boolean).slice(0,12)},600):unavailable('Search temporarily unavailable')}
 if(op==='cg-prices'){const ids=[...new Set(one(q.ids).split(',').filter(x=>ID.test(x)))].slice(0,30);if(!ids.length)return unavailable('No coins',400);const j=await lorePrices(ids);return j&&Object.keys(j.prices).length?ok(j,60):unavailable('No current verified prices')}
 if(op==='cg-global'){
  const [j,p]=await Promise.all([get('global/',{},300000),lorePrices(['tether','usd-coin'])]);const m=obj(j?.data);const total=positive(m.total_mcap),btcD=num(m.btc_d),ethD=num(m.eth_d),vol=positive(m.total_volume),chg24=num(m.mcap_change)
  if(total===null||btcD===null||ethD===null||vol===null||chg24===null||btcD<0||ethD<0||btcD+ethD>100)return unavailable('Global market temporarily unavailable')
  const a=p?.prices.tether?.cap,b=p?.prices['usd-coin']?.cap;const stableD=a&&b?100*(a+b)/total:null
  return ok({total,total2:total*(1-btcD/100),total3:total*(1-(btcD+ethD)/100),btcD,ethD,stableD,vol,chg24,coins:num(m.coins_count),fng:null,at:null},300)
 }
 if(op==='cg-meme-catalog'){const page=Number(one(q.page)||'1');if(!Number.isInteger(page)||page<1||page>100)return unavailable('Invalid page',400);const j=await get('screener/',{category:'meme-tokens',sort:'market_cap',order:'desc',start:String((page-1)*100),limit:'100'},600000);if(!j)return unavailable('Meme catalog unavailable');const coins=rows(j.data).flatMap(r=>{const a=asset(r);return a?[{...a,price:positive(r.price_usd)}]:[]});return ok({coins,page,more:obj(j.meta).next_start!=null},600)}
 if(op==='cg-chain-platforms'){res.setHeader?.('cache-control','public, max-age=3600, s-maxage=21600');return res.status(200).json({networks,credit:'Ethereum Lists (MIT) · curated non-EVM learning entries',creditUrl:'https://github.com/ethereum-lists/chains',provider:'registry',asOf:'2026-12-30',note:'Registry entries include test networks; listing is not proof of activity.'})}
 if(op==='cg-nft-catalog'||op==='cg-nft-thumbnails')return unavailable('Full collection index unavailable; direct Ethereum educational exhibits remain available')
 const id=one(q.id).toLowerCase();if(!ID.test(id))return unavailable('Unknown coin',400);const n=loreId(id);if(!n)return unavailable('This saved asset is not independently mapped; trade is paused until verified',404)
 if(op==='cg-coin'){const v=await lorePrices([id]);const p=v?.prices[id];return p?ok({id,...p,at:v!.at},60):unavailable('Current verified reference price unavailable')}
 if(op==='cg-chart'){const j=await get('sparklines/',{ids:n,period:'7d'},600000);const d=Object.values(obj(j?.data)).map(obj).find(x=>str(x.id)===n)??{};const closes=(Array.isArray(d.prices)?d.prices:[]).map(positive).filter((x):x is number=>x!==null).slice(-48);return closes.length>=2?ok({id,closes},600):unavailable('Hourly chart unavailable')}
 if(op==='cg-ohlc'){
  if(one(q.days)==='1'||one(q.interval)!=='1D')return unavailable('Intraday OHLC unavailable from current source; request native 1D bars')
  const j=await get('coin/ohlcv/',{coin:n,limit:'30'},3600000);const d=j?daily(j):[];return d.length?ok({id,interval:'1D',timeBasis:'open',rows:d.map(x=>[x.time,x.o,x.h,x.l,x.c,x.v])},600):unavailable('Daily candles unavailable')
 }
 if(op==='cg-analysis'){
  const [t,i,h]=await Promise.all([get('ticker/',{id:n},60000),get('coin/info/',{id:n},86400000),get('coin/ohlcv/',{coin:n,limit:'200'},3600000)])
  const tick=rows(t?.data)[0]??{},info=obj(i?.data),price=positive(tick.price_usd);if(price===null||str(tick.id)!==n)return unavailable('Analysis temporarily unavailable')
  const hist=h?daily(h):[],closes=hist.map(x=>x.c),vols=hist.map(x=>x.v??0),ath=positive(info.ath),p30=hist.length>=30?hist.at(-30)!.c:null
  const platforms=rows(info.contracts).flatMap(x=>str(x.chain)&&str(x.address)?[{chain:str(x.chain,40),addr:str(x.address,80)}]:[]).slice(0,8)
  return ok({id,name:str(tick.name),sym:str(tick.symbol,16),image:loreLogo(info.logo),rank:positive(tick.rank),price,cap:positive(tick.market_cap_usd)??0,fdv:0,vol24:positive(tick.volume_24h_usd)??0,circ:positive(tick.circulating_supply)??0,supply:positive(tick.total_supply)??0,max:positive(tick.max_supply)??0,ath:ath??0,athPct:ath?(price/ath-1)*100:null,athDate:str(info.ath_date,10),atl:0,chg:{d1:num(tick.percent_change_24h),d7:num(tick.percent_change_7d),d30:p30?(price/p30-1)*100:null,y1:null},votesUp:0,cats:Array.isArray(info.sector_ids)?info.sector_ids.filter(x=>typeof x==='string').slice(0,4):[],genesis:str(info.startdate,10),algo:'',platforms,home:/^https:\/\//.test(str(info.website))?str(info.website,120):'',closes,vols,at:asTime(obj(t?.meta).synced_at)},300)
 }
 return unavailable('Unknown operation',404)
}
