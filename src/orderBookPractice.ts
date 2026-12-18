// A small deterministic price-time replay; prices are integer cents, and all balances are fictional.
// No external prices, wallets, orders, cost-basis advice, prediction markets or liquidation estimates.
export type VenueSide = 'buy' | 'sell'
export type ReplayKind = 'normal' | 'thin'
export type Level = Readonly<{ price: number; size: number }>
export type Book = Readonly<{ bids: readonly Level[]; asks: readonly Level[] }>
export type Ticket = Readonly<{ side: VenueSide; size: number; limit?: number }>
const tiers = {
  bids: [[998, 24], [990, 26], [977, 43], [956, 56], [925, 60]],
  asks: [[1002, 20], [1012, 30], [1045, 50], [1058, 58], [1080, 66]],
} as const
const thin = {
  bids: [[995, 6], [985, 9], [970, 14], [944, 17], [913, 22]],
  asks: [[1005, 5], [1020, 8], [1050, 10], [1080, 15], [1110, 20]],
} as const

export function practiceBook(replay: ReplayKind): Book {
  const quote = replay === 'normal' ? tiers : thin
  return { bids: quote.bids.map(([price,size])=>({price,size})), asks:quote.asks.map(([price,size])=>({price,size})) }
}

export function depthRows(levels: readonly Level[]) {
  let total=0
  return levels.map(level=>({...level,total:total+=level.size}))
}

export function bookSpread(book: Book) {
  if (!book.bids[0] || !book.asks[0]) return null
  const bid=book.bids[0].price,ask=book.asks[0].price
  return {bid,ask,spread:ask-bid,mid:(ask+bid)/2}
}

/** Orders hit the best available price first and cannot fill beyond the selected limit. */
export function previewPracticeOrder(book: Book,ticket: Ticket) {
  if(!Number.isSafeInteger(ticket.size)||ticket.size<1||ticket.size>500)return null
  if(ticket.limit!=null&&(!Number.isSafeInteger(ticket.limit)||ticket.limit<1||ticket.limit>100000))return null
  const side=ticket.side==='buy'?'asks':'bids'
  const levels=book[side]
  let remaining=ticket.size,total=0
  const fills:Level[]=[]
  const rest:Level[]=[]
  for(const level of levels){
    const within=ticket.limit==null||(ticket.side==='buy'?level.price<=ticket.limit:level.price>=ticket.limit)
    const size=within?Math.min(level.size,remaining):0
    if(size>0){
      remaining-=size;total+=size*level.price
      fills.push({price:level.price,size})
    }
    if(level.size>size)rest.push({price:level.price,size:level.size-size})
  }
  const filled=ticket.size-remaining
  const average=filled?total/filled:null
  const topPrice=levels[0]?.price
  const impact=average==null||topPrice==null?null:((ticket.side==='buy'?average-topPrice:topPrice-average)/topPrice)*100
  return {next:{...book,[side]:rest},fills,filled,remaining,total,average,impact}
}

export const MAKER_START={mid:1000,units:12,cash:20_000} as const
export const quoteWidths=[2,6,10] as const
export const quoteSizes=[2,5,10] as const
export type QuoteWidth=typeof quoteWidths[number]
export type QuoteSize=typeof quoteSizes[number]
export type MakerReplay='twoWay'|'sellShock'|'buyShock'
/** Rest two opposite quotes, then play independent incoming flow at fixture-only tolerances. */
export function makerQuotes(half:QuoteWidth,size:QuoteSize) {
  return {bid:MAKER_START.mid-half, ask:MAKER_START.mid+half,spread:2*half,size}
}

export function runMakerReplay(replay:MakerReplay,half:QuoteWidth,size:QuoteSize) {
  const quote=makerQuotes(half,size)
  const flow={
    twoWay:{sell:6,buy:6,mid:1000,sellFloor:994,buyCap:1006},
    sellShock:{sell:8,buy:0,mid:960,sellFloor:994,buyCap:0},
    buyShock:{sell:0,buy:8,mid:1040,sellFloor:100000,buyCap:1006},
  }[replay]
  const bought=quote.bid>=flow.sellFloor?Math.min(quote.size,flow.sell):0
  const sold=quote.ask<=flow.buyCap?Math.min(quote.size,flow.buy):0
  const inventoryChange=bought-sold
  const cash=MAKER_START.cash-bought*quote.bid+sold*quote.ask
  const inventory=MAKER_START.units+inventoryChange
  const spreadCaptured=bought*(MAKER_START.mid-quote.bid)+sold*(quote.ask-MAKER_START.mid)
  const inventoryReprice=inventoryChange*(flow.mid-MAKER_START.mid)
  const versusNoFills=cash+inventory*flow.mid-(MAKER_START.cash+MAKER_START.units*flow.mid)
  const net= cash+inventory*flow.mid-(MAKER_START.cash+MAKER_START.units*MAKER_START.mid)
  return {quote,flow,bought,sold,cash,inventory,inventoryChange,spreadCaptured,inventoryReprice,versusNoFills,net}
}
