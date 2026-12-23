import { node } from './fieldExercise.ts'
import { bookSpread,depthRows,makerQuotes,practiceBook,previewPracticeOrder,quoteSizes,quoteWidths,runMakerReplay,type Book,type MakerReplay,type ReplayKind,type Ticket,type VenueSide } from './orderBookPractice.ts'
import './orderBookPractice.css'

const money = (cents: number):string => (cents / 100).toFixed(2)
const signed=(n:number)=>n===0?'0':(n>0?'+':'−')+Math.abs(n)
const signedMoney=(n:number)=>n===0?'0.00':(n>0?'+':'−')+money(Math.abs(n))
const btn=(copy:string,cls='')=>{const b=node('button',copy,cls);b.type='button';return b}
const field=(name:string,control:HTMLElement)=>{const label=node('label','','gd-ob-field');control.setAttribute('aria-label',name);label.append(node('span',name),control);return label}
const pick = <S extends string>(options: readonly (readonly [S,string])[])=>{
  const select=node('select')
  for(const [key,label] of options){const opt=node('option',label);opt.value=key;select.append(opt)}
  return select
}
const dataRows=(rows:readonly (readonly [string,string])[])=>{
  const d=node('dl','','gd-ob-data')
  for(const [label,value] of rows)d.append(node('dt',label),node('dd',value))
  return d
}
const chartNs='http://www.w3.org/2000/svg'
function drawing<K extends keyof SVGElementTagNameMap>(tag:K,attrs:Record<string,string>){
  const x=document.createElementNS(chartNs,tag)
  for(const [k,v] of Object.entries(attrs))x.setAttribute(k,v)
  return x
}
function putDepth(target:HTMLElement,book:Book){
  const spread=bookSpread(book)
  if(!spread){target.replaceChildren(node('p','One side has no quotes left. Reset the book to compare both sides.'));return}
  const asks=depthRows(book.asks),bids=depthRows(book.bids)
  const bottom=117,top=12,left=15,right=305,mid=spread.mid
  const max=Math.max(1,asks.at(-1)?.total??0,bids.at(-1)?.total??0)
  const bound=Math.max(mid-bids.at(-1)!.price,asks.at(-1)!.price-mid)+4
  const x=(p:number)=>160+(p-mid)*(145/bound)
  const y=(n:number)=>bottom-(bottom-top)*(n/max)
  const svg=drawing('svg',{viewBox:'0 0 320 135',role:'img','aria-label':'Cumulative demand and supply by price; bid depth increases farther below the spread and ask depth increases farther above it.'})
  svg.append(drawing('line',{x1:String(left),x2:String(right),y1:String(bottom),y2:String(bottom),stroke:'#b9c9c0'}))
  svg.append(drawing('line',{x1:'160',x2:'160',y1:String(top),y2:String(bottom),stroke:'#a6b4a9','stroke-dasharray':'3 3'}))
  for(const [levels,edge,ink,shade] of [[bids,left,'#156948','#caeedc'],[asks,right,'#ad3c43','#f7d6d7']] as const){
    let prev=bottom,path='M '+x(levels[0]!.price)+' '+prev
    for(const level of levels){
      const px=x(level.price)
      path+=' L '+px+' '+prev
      prev=y(level.total)
      path+=' L '+px+' '+prev
    }
    path+=' L '+edge+' '+prev
    svg.append(drawing('path',{d:path+' L '+edge+' '+bottom+' Z',fill:shade}))
    svg.append(drawing('path',{d:path,fill:'none',stroke:ink,'stroke-width':'1.7'}))
  }
  target.replaceChildren(svg,node('small','Price goes left to right. The height is cumulative units, not liquidations.'))
}

export function makeOrderBookPractice(){
  let kind:ReplayKind='normal', book=practiceBook(kind), side:VenueSide='buy',type='market', clippedPrice:number|undefined
  let pending:ReturnType<typeof previewPracticeOrder>=null
  const root=node('section','','gd-ob')
  root.setAttribute('aria-label','Synthetic order book')
  const header=node('div','','gd-ob-head')
  const scenario=pick([['normal','Normal depth'],['thin','Thin depth']] as const)
  const reset=btn('Reset book','gd-ob-quiet')
  const controls=node('div','','gd-ob-controls')
  controls.append(field('Book replay',scenario),reset)
  header.append(node('h3','DIST / play credits'),node('p','Synthetic order book. Tap a price to fill a limit ticket.'),controls)
  const ladder=node('div','','gd-ob-ladder')
  const columns=(className='')=>{
    const row=node('div','','gd-ob-line gd-ob-cols '+className)
    const depth=node('span','Depth');depth.setAttribute('aria-label','Cumulative depth in units')
    row.append(node('span','Price'),node('span','Size'),depth)
    return row
  }
  const asks=node('div','','gd-ob-stack gd-ob-asks');asks.setAttribute('aria-label','Ask prices')
  const bids=node('div','','gd-ob-stack gd-ob-bids');bids.setAttribute('aria-label','Bid prices')
  const band=node('div','','gd-ob-spread')
  const chart=node('details','','gd-ob-chart'), diagram=node('div')
  chart.append(node('summary','Depth chart'),diagram)
  ladder.append(columns('gd-ob-ask-cols'),node('p','ASKS · SELL ORDERS','gd-ob-side gd-ob-sell'),asks,band,node('p','BIDS · BUY ORDERS','gd-ob-side gd-ob-buy'),columns('gd-ob-bid-cols'),bids,chart)
  const form=node('form','','gd-ob-ticket')
  const orderSide=pick([['buy','Buy'],['sell','Sell']] as const)
  const orderType=pick([['market','Market'],['limit','Limit']] as const)
  const size=node('input');size.type='number';size.inputMode='numeric';size.min='1';size.max='500';size.step='1';size.value='24'
  const limit=node('input');limit.type='number';limit.inputMode='decimal';limit.min='0.01';limit.max='1000';limit.step='0.01'
  const limitField=field('Limit price',limit);limitField.hidden=true
  const fillStatus=node('div','','gd-ob-status');fillStatus.setAttribute('role','status')
  const check=btn('Preview fills','gd-ob-main');check.type='submit'
  const execute=btn('Run practice fill','gd-ob-main');execute.hidden=true
  const out=node('div','','gd-ob-receipt')
  form.append(node('h4','Order ticket'),field('Side',orderSide),field('Order type',orderType),field('Size · units',size),limitField,check,execute,fillStatus,out)

  function invalidate(copy=''){
    pending=null;execute.hidden=true;out.replaceChildren();fillStatus.textContent=copy
  }
  function readControls(){
    side=orderSide.value==='sell'?'sell':'buy';type=orderType.value
    limitField.hidden=type!=='limit'
    clippedPrice=type==='limit'&&limit.value?Math.round(Number(limit.value)*100):undefined
    invalidate()
  }
  const fromRow=(which:VenueSide,price:number,button:HTMLButtonElement)=>{
    orderSide.value=which;orderType.value='limit';limit.value=money(price);readControls()
    for(const b of ladder.querySelectorAll('button[aria-pressed]'))b.setAttribute('aria-pressed',String(b===button))
    fillStatus.textContent=(which==='buy'?'Buy':'Sell')+' limit set to '+money(price)+'.'
  }

  function paintBook(){
    const askRows=depthRows(book.asks),bidRows=depthRows(book.bids)
    const max=Math.max(1,askRows.at(-1)?.total??0,bidRows.at(-1)?.total??0)
    const put=(container:HTMLElement, levels:typeof askRows, which:VenueSide, label:string)=>{
      container.replaceChildren()
      if(!levels.length){container.append(node('p','No quotes left','gd-ob-empty'));return}
      for(const {price,size:qty,total} of levels){
        const button=btn('','gd-ob-line gd-ob-level '+(which==='buy'?'gd-ob-sell':'gd-ob-buy'))
        button.style.setProperty('--depth',((total/max)*100).toFixed(1)+'%')
        button.setAttribute('aria-pressed','false')
        button.setAttribute('aria-label',label+' '+money(price)+', '+qty+' units, '+total+' cumulative')
        const n=(s:string)=>node('span',s)
        button.append(n(money(price)),n(String(qty)),n(String(total)))
        button.onclick=()=>fromRow(which,price,button)
        container.append(button)
      }
    }
    put(asks,[...askRows].reverse(),'buy','Ask')
    put(bids,bidRows,'sell','Bid')
    const spread=bookSpread(book)
    band.replaceChildren(node('strong',spread?'Spread '+money(spread.spread):'Spread unavailable'),node('span',spread?'Mid '+money(spread.mid):'One side is empty'))
    putDepth(diagram,book)
  }
  function receipt(match:NonNullable<typeof pending>,filled:boolean){
    const rows=dataRows([
      ['Filled',match.filled+' units'],['Unfilled',match.remaining+' units'],
      ['Average price',match.average!=null?money(match.average):'—'],
      ['Total value',money(match.total)+' credits'],
      ['Price impact vs best level',match.impact!=null?match.impact.toFixed(2)+'%':'—'],
    ])
    const list=node('ul','','gd-ob-fills')
    for(const level of match.fills)list.append(node('li',level.size+' × '+money(level.price)))
    out.replaceChildren(node('h5',filled?'Practice receipt':'Fill preview'),rows)
    if(list.children.length)out.append(list)
    if(match.remaining&&type==='limit')out.append(node('small','Unfilled is not placed as a resting order in this exercise.'))
  }
  for(const input of [orderSide,orderType,size,limit])input.addEventListener('input',readControls)
  for(const input of [orderSide,orderType])input.addEventListener('change',readControls)
  scenario.onchange=()=>{kind=scenario.value==='thin'?'thin':'normal';book=practiceBook(kind);paintBook();invalidate('New replay loaded.')}
  reset.onclick=()=>{book=practiceBook(kind);paintBook();orderType.value='market';orderSide.value='buy';size.value='24';limit.value='';readControls();invalidate('Book reset.')}
  form.onsubmit=(event)=>{
    event.preventDefault()
    readControls()
    if(type==='limit'&&(!clippedPrice||clippedPrice<1)){fillStatus.textContent='Enter a valid limit price.';return}
    const ticket:Ticket={side,size:Number(size.value),...(type==='limit'?{limit:clippedPrice}: {})}
    const match=previewPracticeOrder(book,ticket)
    if(!match){fillStatus.textContent='Enter a whole size from 1 to 500.';return}
    pending=match
    receipt(match,false)
    fillStatus.textContent=match.filled?'Preview ready. The order book has not changed.':'No quotes match this ticket.'
    execute.hidden=!match.filled
  }
  execute.onclick=()=>{
    if(!pending?.filled)return
    const match=pending
    book=match.next;pending=null
    paintBook();execute.hidden=true;receipt(match,true)
    fillStatus.textContent='Practice fill recorded. The order book has updated.'
  }
  root.append(header,ladder,form,node('small','This book matches orders by price. A liquidity pool uses its token reserves. No fees or real orders in this replay.','gd-ob-foot'))
  paintBook()
  return root
}

export function makeMarketMakerPractice(){
  const root=node('section','','gd-ob gd-ob-maker')
  root.setAttribute('aria-label','Market maker replay')
  const replays=[['twoWay','Two-sided activity'],['sellShock','Sellers hit bids; price falls'],['buyShock','Buyers lift asks; price rises']] as const
  const market=pick(replays)
  const widths=quoteWidths.map((tick)=>[String(tick),money(tick*2)+' spread'] as const)
  const width=pick(widths)
  const sizes=quoteSizes.map((n)=>[String(n),n+' units per side'] as const)
  const size=pick(sizes);size.value='5'
  const setup=node('div','','gd-ob-maker-controls')
  setup.append(field('Incoming flow',market),field('Quote width',width),field('Quote size',size))
  const quote=node('div','','gd-ob-maker-quotes')
  quote.setAttribute('aria-label','Two-sided quote preview')
  const replay=btn('Run maker replay','gd-ob-main')
  const reset=btn('Reset replay','gd-ob-quiet')
  const record=node('div','','gd-ob-receipt');record.setAttribute('aria-live','polite')
  const actions=node('div','','gd-ob-maker-actions')
  actions.append(replay,reset)
  function parameters(){
    const w=quoteWidths.find(n=>n===Number(width.value))??quoteWidths[0]
    const q=quoteSizes.find(n=>n===Number(size.value))??quoteSizes[1]
    const r=replays.find(([n])=>n===market.value)?.[0]??'twoWay'
    return {w,q,r}
  }
  function show(){
    const {w,q}=parameters(),d=makerQuotes(w,q)
    const bid=node('div','','gd-ob-maker-bid');bid.append(node('small','BID · YOU BUY'),node('strong',money(d.bid)),node('span',d.size+' units'))
    const ask=node('div','','gd-ob-maker-ask');ask.append(node('small','ASK · YOU SELL'),node('strong',money(d.ask)),node('span',d.size+' units'))
    quote.replaceChildren(bid,ask,node('p','Your spread: '+money(d.spread),'gd-ob-maker-width'))
    record.replaceChildren()
  }
  for(const control of [market,width,size])control.onchange=show
  reset.onclick=()=>{market.value='twoWay';width.value='2';size.value='5';show()}
  replay.onclick=()=>{
    const {w,q,r}=parameters()
    const result=runMakerReplay(r as MakerReplay,w,q)
    const fills=node('p',result.bought||result.sold?'Buy fills: '+result.bought+' units. Sell fills: '+result.sold+' units.':'No fills. This replay’s orders did not reach your quotes.')
    const details=dataRows([
      ['Inventory',result.inventory+' units ('+signed(result.inventoryChange)+')'],
      ['Closing reference price',money(result.flow.mid)],
      ['Execution vs starting mid',signedMoney(result.spreadCaptured)+' credits'],
      ['Change on added/removed units',signedMoney(result.inventoryReprice)+' credits'],
      ['Result vs no fills',signedMoney(result.versusNoFills)+' credits'],
      ['Total account change',signedMoney(result.net)+' credits'],
    ])
    const label=result.versusNoFills<0?'The price move cost more than the spread earned on these fills.':'Try a one-sided replay to see how holding extra units can change the outcome.'
    record.replaceChildren(node('h5','Replay receipt'),fills,details,node('small',label))
  }
  root.append(node('h3','Market maker'),node('p','Quote both sides with a 12-unit starting inventory. A maker posts prices; it does not control who fills them.'),setup,quote,actions,record)
  show()
  return root
}
