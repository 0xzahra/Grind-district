// Closed, non-persistent classroom pool. There is no wallet, chain, price feed,
// credited balance or token issuance. The outside trader and all units are fictional.
export const poolStart = { units:1000, dollars:10000, feeRate:.003 } as const
export type PoolPosition = {units:number; dollars:number; contributed:number; fraction:number; feeDollars:number; feeUnits:number; swaps:number}
export type PoolOrder = 'buy'|'sell'

export function addLiquidity(units: number): PoolPosition {
  if (![5,20,50].includes(units)) throw new RangeError('Choose one of the practice deposits.')
  const dollars=units*10
  return {units:poolStart.units+units,dollars:poolStart.dollars+dollars,contributed:units,
    fraction:units/(poolStart.units+units),feeDollars:0,feeUnits:0,swaps:0}
}

export function sampleSwap(p: PoolPosition, side:PoolOrder): PoolPosition {
  const x=p.units,y=p.dollars,f=poolStart.feeRate
  // The same fictional trader brings 12% of the current input reserve each
  // time. The fee stays inside reserves rather than appearing as extra cash.
  if (side==='buy') {
    const gross=y*.12,net=gross*(1-f),out=x*net/(y+net)
    return {...p,units:x-out,dollars:y+gross,feeDollars:p.feeDollars+gross*f,swaps:p.swaps+1}
  }
  const gross=x*.12,net=gross*(1-f),out=y*net/(x+net)
  return {...p,units:x+gross,dollars:y-out,feeUnits:p.feeUnits+gross*f,swaps:p.swaps+1}
}

export function removeQuote(p: PoolPosition) {
  const price=p.dollars/p.units,units=p.units*p.fraction,dollars=p.dollars*p.fraction
  const value=units*price+dollars,hold=p.contributed*price+p.contributed*10
  const noFees=2*Math.sqrt(p.contributed*(p.contributed*10)*price)
  return { price,units,dollars,value,hold,noFees,ilPct:Math.min(0,100*(noFees/hold-1)),netVsHold:value-hold,
    feeUnits:p.feeUnits*p.fraction,feeDollars:p.feeDollars*p.fraction }
}
