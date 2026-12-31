// Optional view for an authoritative resale integration. No legacy local-save
// fallback: the shelf stays absent until a verified coordinator is installed.
export type ResaleQuote={id:string;sku:string;credit:number}
export type ResaleShelf={
 quotes:()=>readonly ResaleQuote[]
 sell:(receipt:string)=>Promise<void>
 refresh:()=>Promise<void>
 label:(sku:string)=>string
}
let shelf:ResaleShelf|null=null
export function installResaleShelf(next:ResaleShelf|null):void {shelf=next}
export function removeResaleShelf(expected:ResaleShelf):void {if(shelf===expected)shelf=null}
export function hasResaleShelf():boolean {return shelf!==null}
const money=(cents:number)=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(cents/100)
export function resaleShelfView(reopen:()=>void,notify:(message:string)=>void=()=>{}):HTMLElement{
 const root=document.createElement('section')
 root.className='resale-shelf'
 const heading=document.createElement('h3');heading.textContent='Sell owned items'
 const intro=document.createElement('p');intro.textContent='Receive half of the original price paid in game credits. Free and unverified items cannot be sold.'
 root.append(heading,intro)
 const bound=shelf
 if(!bound){root.append('Resale is unavailable.');return root}
 const status=document.createElement('p');status.setAttribute('role','status');status.setAttribute('aria-live','polite')
 const reload=document.createElement('button');reload.type='button';reload.textContent='Refresh inventory'
 reload.onclick=()=>{reload.disabled=true;void bound.refresh().then(()=>reopen()).catch(()=>{reload.disabled=false;notify('Could not refresh inventory.')})}
 root.append(reload)
 const quotes=bound.quotes().filter(q=>q.id&&q.sku&&Number.isSafeInteger(q.credit)&&q.credit>=0)
 if(!quotes.length){root.append('No verified purchases are available to sell.',status);return root}
 const button=(text:string,action:()=>void)=>{
  const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=action;return b
 }
 let busy=false
 for(const q of quotes){
  const row=document.createElement('div');row.className='resale-item'
  const name=document.createElement('strong');name.textContent=bound.label(q.sku)
  const price=document.createElement('span');price.textContent=' · '+money(q.credit)+' in game credits'
  const controls=document.createElement('div')
  const offer=()=>controls.replaceChildren(button('Review sale',review))
  const review=()=>{
   if(busy)return
   const prompt=document.createElement('p');prompt.textContent='Sell '+bound.label(q.sku)+' for '+money(q.credit)+'? You will no longer own this item.'
   controls.replaceChildren(prompt,button('Cancel',offer),button('Confirm sale',()=>{
    if(busy||shelf!==bound)return
    busy=true
    for(const b of root.querySelectorAll('button'))b.disabled=true
    status.textContent='Checking your sale…'
    void bound.sell(q.id).then(()=>{status.textContent='Sale confirmed.';notify('Sale confirmed.');reopen()}).catch(()=>{
     status.textContent='Sale not confirmed. Refresh your inventory before trying again.'
     notify(status.textContent)
     // A lost response may have committed. Reopen from the refreshed server
     // snapshot rather than enabling the same quote again.
     reopen()
    })
   }))
  }
  offer();row.append(name,price,controls);root.append(row)
 }
 root.append(status)
 return root
}
