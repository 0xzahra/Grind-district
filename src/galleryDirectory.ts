// Additional read-only catalog inside each gallery, independent of authored educational exhibits.
import './galleryDirectory.css'
const node=<K extends keyof HTMLElementTagNameMap>(tag:K,text='')=>{const n=document.createElement(tag);n.textContent=text;return n}
const valid=/^[a-z0-9_-]{1,100}$/
type Network={id:string;name:string;shortname:string;chainId:number|null;nativeCoinId:string|null}
type Meme={id:string;name:string;sym:string;price:number|null;rank:number|null}
const link=(text:string,href:string)=>{const a=node('a',text);a.href=href;a.target='_blank';a.rel='noopener noreferrer';return a}
const get=async(url:string)=>{const response=await fetch(url,{signal:AbortSignal.timeout(15000)});if(!response.ok)throw Error('Unavailable');return response.json()}
const button=(text:string,fn:()=>void)=>{const b=node('button',text);b.type='button';b.onclick=fn;return b}
export function galleryDirectory(kind:'networks'|'memes'):HTMLElement{
 const root=node('details');root.className='gd-gallery-directory';root.append(node('summary',kind==='networks'?'All indexed blockchain networks':'All indexed meme coins'))
 const intro=node('p',kind==='networks'?'Search the CoinGecko network catalog. A listing is not proof of current blockchain activity, security, or Grind District wallet support. The 3D exhibits contain the curated learning material.':'Browse CoinGecko’s meme category, including coins with no authored culture exhibit. Listings and reference prices do not imply safety, official affiliation, liquidity or a buy signal. No real trades.')
 const status=node('p','Open to load the directory.');status.setAttribute('role','status');const list=node('div');list.className='gd-gallery-directory-list'
 const controls=node('div');controls.className='gd-gallery-directory-controls';root.append(intro,controls,status,list,link('Data by CoinGecko API','https://www.coingecko.com/en/api'))
 let page=1,ready=false,loading=false,more=false,seq=0;let networks:Network[]=[]
 const filter=node('input');filter.type='search';filter.placeholder='Search network, ID or native coin';filter.setAttribute('aria-label','Search indexed blockchain networks')
 const renderNetworks=()=>{const q=filter.value.trim().toLowerCase(),found=networks.filter(c=>[c.name,c.id,c.shortname,c.nativeCoinId??'',String(c.chainId??'')].some(v=>v.toLowerCase().includes(q)));list.replaceChildren();status.textContent=`${found.length} matching networks · ${networks.length} indexed by CoinGecko`;for(const c of found.slice((page-1)*40,page*40)){const row=node('article');row.append(node('strong',c.name),node('small',`${c.id||'No provider ID'}${c.chainId!==null?' · Chain ID '+c.chainId:''}${c.nativeCoinId?' · Native coin: '+c.nativeCoinId:''}`));if(c.nativeCoinId&&valid.test(c.nativeCoinId))row.append(link('Research native coin ↗','https://www.coingecko.com/en/coins/'+c.nativeCoinId));list.append(row)};prev.disabled=page<=1;next.disabled=page*40>=found.length}
 const change=(delta:number)=>{page+=delta;if(kind==='networks')renderNetworks();else void load()}
 const prev=button('Previous',()=>change(-1)),next=button('Next',()=>change(1)),retry=button('Retry',()=>void load());prev.disabled=next.disabled=true;retry.hidden=true
 if(kind==='networks'){filter.oninput=()=>{page=1;renderNetworks()};controls.append(filter)}controls.append(prev,next,retry)
 async function load(){if(loading)return;loading=true;retry.hidden=true;prev.disabled=next.disabled=true;const token=++seq,requested=page;status.textContent='Loading CoinGecko catalog…';try{
  const data=await get(kind==='networks'?'/api/track?op=cg-chain-platforms':`/api/track?op=cg-meme-catalog&page=${page}`);if(token!==seq)return
  if(kind==='networks'){if(!Array.isArray(data.networks))throw Error('Missing networks');networks=data.networks.filter((x:Network)=>x&&typeof x.id==='string'&&/^[a-z0-9_ -]{0,100}$/i.test(x.id)&&typeof x.name==='string').sort((a:Network,b:Network)=>a.name.localeCompare(b.name));ready=true;renderNetworks()}
  else{if(!Array.isArray(data.coins))throw Error('Missing meme data');const coins:Meme[]=data.coins.filter((x:Meme)=>x&&valid.test(x.id)&&typeof x.name==='string'&&typeof x.sym==='string');list.replaceChildren();for(const c of coins){const row=node('article');row.append(node('strong',`${c.name} · ${c.sym}`),node('small',`${c.id}${c.rank?' · Market rank '+c.rank:''}${c.price?' · Reference $'+c.price.toPrecision(4):' · Price unavailable'}`),link('Research coin ↗','https://www.coingecko.com/en/coins/'+c.id));list.append(row)};more=!!data.more;status.textContent=coins.length?`Page ${requested} · ${coins.length} indexed meme coins`:'No further listed meme coins.';prev.disabled=page<=1;next.disabled=!more;ready=true}
 }catch{status.textContent='Current catalog unavailable. The original gallery exhibits are still available.';retry.hidden=false;prev.disabled=page<=1;next.disabled=true}finally{loading=false}}
 root.addEventListener('toggle',()=>{if(root.open&&!ready)void load()});return root
}
