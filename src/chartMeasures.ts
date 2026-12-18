import type { ChartPair } from './chartLabData.ts'

export type ChartMeasure='price'|'cap'
export type ChartDenomination='quote'|'usd'

// Deliberately made up, constant throughout the replay, and shared by base
// asset across pairs. This is not circulating supply obtained from a network.
const fictionalCirculating:Record<ChartPair['base'],number>={
  BTC:12_000_000, ETH:80_000_000, SOL:200_000_000, BNB:90_000_000, LINK:300_000_000,
}
const fictionalUsdPerQuote:Record<ChartPair['quote'],number>={USD:1,USDT:.998,USDC:1.002}
export function measureFor(pair:ChartPair,measure:ChartMeasure,denomination:ChartDenomination){
  const currency=denomination==='usd'?'USD':pair.quote
  const rate=denomination==='usd'?fictionalUsdPerQuote[pair.quote]:1
  const supply=fictionalCirculating[pair.base]
  const converted=denomination==='usd'&&pair.quote!=='USD'
  const currencyNote=converted?'Fictional rate: 1 '+pair.quote+' = '+rate.toFixed(3)+' USD.':'No live rates.'
  return {currency,rate,supply,measure,converted,currencyNote,
    scalar:rate*(measure==='cap'?supply:1),
    unitLabel:measure==='cap'?currency+' · fictional cap':currency+' per '+pair.base}
}
export type PracticeScale=ReturnType<typeof measureFor>
const compactCap=new Intl.NumberFormat('en-US',{notation:'compact',maximumFractionDigits:2})
export function measureValue(original:number,scale?:PracticeScale,compact=false):string{
  const n=original*(scale?.scalar??1)
  if(compact&&scale?.measure==='cap')return compactCap.format(n)
  return n.toLocaleString('en-US',{minimumFractionDigits:compact?0:2,maximumFractionDigits:compact?1:2})
}
