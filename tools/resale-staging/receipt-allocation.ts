// Pure authority-side math; input amounts are integer cents and server-generated.
// Do not accept purchase price or funding split from an untrusted browser.
export type Funding = Readonly<{earned:number;toppedUp:number}>
const integer=(n:number)=>Number.isSafeInteger(n)&&n>=0
const valid=(x:Funding)=>integer(x.earned)&&integer(x.toppedUp)&&integer(x.earned+x.toppedUp)
export function paidFunding(balance:Funding,price:number):Funding {
 if(!valid(balance)||!integer(price)||price<=0||price>balance.earned+balance.toppedUp)throw Error('invalid ledger/insufficient credits')
 const earned=Math.min(balance.earned,price)
 return {earned,toppedUp:price-earned}
}
/** Half of the original verified total, retaining source proportions; no conversion to cash or transferable token. */
export function halfPriceReturn(paid:Funding):Funding{
 if(!valid(paid)||paid.earned+paid.toppedUp<=0)throw Error('invalid purchase funding')
 const total=Math.floor((paid.earned+paid.toppedUp)/2)
 const earned=Math.floor(paid.earned/2)
 // When there is a rounding cent, return it to restricted topped-up credit first.
 return {earned,toppedUp:total-earned}
}
/** Allocate the actual paid bundle price in cents across catalog items by relative list price.
 * Largest remainder with a stable SKU tie break: no component gets an invented list-price receipt.
 */
export function bundlePrice(total:number,components:readonly {sku:string;list:number}[]):ReadonlyArray<{sku:string;paid:number}>{
 if(!integer(total)||total<=0||!components.length||components.some(c=>!c.sku||!integer(c.list)||c.list<=0)||new Set(components.map(c=>c.sku)).size!==components.length)throw Error('invalid bundle')
 const sum=components.reduce((n,c)=>n+c.list,0)
 if(!integer(sum)||total>sum)throw Error('bundle total exceeds list prices')
 const denom=BigInt(sum),t=BigInt(total)
 const rows=components.map(c=>{const due=t*BigInt(c.list);return {sku:c.sku,paid:Number(due/denom),remainder:due%denom}})
 let rest=total-rows.reduce((n,r)=>n+r.paid,0)
 ;[...rows].sort((a,b)=>a.remainder===b.remainder?a.sku.localeCompare(b.sku):a.remainder>b.remainder?-1:1).forEach(r=>{if(rest>0){r.paid++;rest--}})
 if(rest!==0)throw Error('bundle allocation failed')
 return rows.map(({sku,paid})=>({sku,paid}))
}
/** Allocate funding to each component in stable receipt order, once only. */
export function bundleFunding(paid:Funding,items:readonly {sku:string;paid:number}[]):ReadonlyArray<{sku:string;paid:Funding}>{
 if(!valid(paid)||items.some(i=>!integer(i.paid))||paid.earned+paid.toppedUp!==items.reduce((s,i)=>s+i.paid,0))throw Error('invalid bundle funding')
 let earned=paid.earned
 return items.map(i=>{const used=Math.min(earned,i.paid);earned-=used;return {sku:i.sku,paid:{earned:used,toppedUp:i.paid-used}}})
}
