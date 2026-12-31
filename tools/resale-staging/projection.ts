// Pure server-authority projection of receipts onto the durable store shape. No localStorage or live database.
// Client-owned fields are only cosmetic preferences. Never use an arbitrary client snapshot to mint legacy entitlements.
export type Receipt = Readonly<{id:string;sku:string;parent:string|null;paid:number;earned:number;toppedUp:number;sold:boolean}>
export type Snapshot = Readonly<{player:string;revision:number;earned:number;toppedUp:number;receipts:readonly Receipt[];legacy?:readonly Preserved[]}>
export type Preserved = Readonly<{id:string;sku:string;parent:string|null}> // Immutable server-migrated legacy/free entitlements, not refundable.
export type Placement = Readonly<{x:number;z:number;r:number;tint?:number}>
export type Cosmetic = {drone?:string;vehicle?:string;wardrobe?:{look?:string;top?:string;bottom?:string;shoes?:string;acc?:string[]};home?:Record<string,{style?:string;floor?:string;finish?:string;roof?:string;colour?:number;lamp?:string}>;placements?:Record<string,Placement>}
type CatalogEntry={sku:string;attached:boolean;limit:number}
type Entry = {id:string;sku:string;parent:string|null;paid:number|null}
const cents=(n:number)=>Number.isSafeInteger(n)&&n>=0
const set=(a:string[])=>[...new Set(a)]
const finite=(n:unknown):n is number=>typeof n==='number'&&Number.isFinite(n)
export function projectResale(player:string,minimumRevision:number,snap:Snapshot,legacy:readonly Preserved[],catalog:readonly CatalogEntry[],cosmetic:Cosmetic={},freeWardrobe:readonly string[]=[]){
 if(!player||snap.player!==player||!cents(minimumRevision)||!cents(snap.revision)||snap.revision<minimumRevision||!cents(snap.earned)||!cents(snap.toppedUp)||!cents(snap.earned+snap.toppedUp))throw Error('wrong account or stale snapshot')
 const catalogBySku=new Map(catalog.map(c=>[c.sku,c])),allIds=new Set<string>()
 const owned:Entry[]=[]
 for(const l of legacy){if(!l.id||allIds.has(l.id))throw Error('invalid verified legacy identity');allIds.add(l.id);if(!catalogBySku.has(l.sku))throw Error('unknown legacy SKU');owned.push({...l,paid:null})}
 for(const r of snap.receipts){if(!r.id||allIds.has(r.id)||!catalogBySku.has(r.sku)||!cents(r.paid)||r.paid===0||!cents(r.earned)||!cents(r.toppedUp)||r.paid!==r.earned+r.toppedUp)throw Error('invalid authority receipt');allIds.add(r.id);if(!r.sold)owned.push({id:r.id,sku:r.sku,parent:r.parent,paid:r.paid})}
 const homes=owned.filter(e=>e.sku.startsWith('home:'));const homeIdByReceipt=new Map(homes.map(e=>[e.id,e.sku.slice(5)]))
 const counts=new Map<string,number>()
 for(const e of owned){const c=catalogBySku.get(e.sku)!;if(c.attached?!e.parent||!homeIdByReceipt.has(e.parent):e.parent!==null)throw Error('invalid attachment');const k=e.sku+'|'+(e.parent??'');const count=(counts.get(k)??0)+1;if(count>c.limit)throw Error('authority ownership limit exceeded');counts.set(k,count)}
 const ids=(prefix:string)=>set(owned.filter(e=>e.sku.startsWith(prefix+':')).map(e=>e.sku.slice(prefix.length+1)))
 const ownedVehicles=ids('vehicle'),ownedDrones=ids('drone'),wardrobeOwned=ids('boutique')
 const w=cosmetic.wardrobe??{};const kept=(id?:string)=>id&&(freeWardrobe.includes(id)||wardrobeOwned.includes(id))?id:undefined
 const styles=['classic',...ids('style')],floors=['oak',...ids('floor')],finishes=['plaster',...ids('finish')],roofs=['flat',...ids('roof')]
 const homeOwned=ids('home')
 const homeStore:{owned:string[];styles:string[];floors:string[];finishes:string[];roofs:string[];style:Record<string,string>;floor:Record<string,string>;lamp:Record<string,string>;out:Record<string,{finish:string;roof:string;colour:number;glass:boolean}>;luxe:Record<string,string[]>;furn:Record<string,string[]>;layout:Record<string,Record<string,[number,number,number]>>;tint:Record<string,Record<string,number>>}={owned:homeOwned,styles,floors,finishes,roofs,style:{},floor:{},lamp:{},out:{},luxe:{},furn:{},layout:{},tint:{}}
 const placementKeys:Record<string,{home:string;key:string}>={}
 for(const home of homeOwned){
  const h=cosmetic.home?.[home]??{};homeStore.style[home]=styles.includes(h.style??'')?h.style!:'classic';homeStore.floor[home]=floors.includes(h.floor??'')?h.floor!:'oak';if(h.lamp)homeStore.lamp[home]=h.lamp
  const pieces=owned.filter(x=>x.parent&&homeIdByReceipt.get(x.parent)===home),luxe=pieces.filter(x=>x.sku.startsWith('luxe:')),furn=pieces.filter(x=>x.sku.startsWith('furn:'))
  homeStore.luxe[home]=luxe.map(x=>x.sku.slice(5));homeStore.furn[home]=furn.map(x=>x.sku.slice(5));homeStore.out[home]={finish:finishes.includes(h.finish??'')?h.finish!:'plaster',roof:roofs.includes(h.roof??'')?h.roof!:'flat',colour:finite(h.colour)?h.colour:0xffffff,glass:pieces.some(x=>x.sku==='glass:wall')}
  homeStore.layout[home]={};homeStore.tint[home]={};const seen=new Map<string,number>()
  for(const e of [...luxe,...furn]){const type=e.sku.startsWith('luxe:')?'luxe':'furn',id=e.sku.slice(5);const n=seen.get(e.sku)??0;seen.set(e.sku,n+1);const key=type==='luxe'?'luxe-'+id:id+'-'+n;placementKeys[e.id]={home,key};const v=cosmetic.placements?.[e.id];if(v&&[v.x,v.z,v.r].every(finite)){homeStore.layout[home][key]=[v.x,v.z,v.r];if(finite(v.tint))homeStore.tint[home][key]=v.tint}}
 }
 return {player,revision:snap.revision,ledger:(snap.earned+snap.toppedUp)/100,toppedUp:snap.toppedUp/100,ownedVehicles,ownedDrones,drone:ownedDrones.includes(cosmetic.drone??'')?cosmetic.drone:'none',vehicle:ownedVehicles.includes(cosmetic.vehicle??'')?cosmetic.vehicle:undefined,luxury:ids('starter-chain').includes('gold'),wardrobe:{owned:wardrobeOwned,worn:{look:kept(w.look),top:kept(w.top),bottom:kept(w.bottom),shoes:kept(w.shoes),acc:(w.acc??[]).filter(x=>!!kept(x))}},makeupOwned:ids('makeup').includes('kit'),foundersPack:ids('collectible').includes('founders-pack'),homes:homeStore,placementKeys,
  refundable:owned.filter(e=>e.paid!==null).map(e=>({id:e.id,sku:e.sku,credit:Math.floor(e.paid!/2)}))}
}
