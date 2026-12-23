// Unknown measurements remain unknown, rather than implying low risk.
const positive=(n:number)=>Number.isFinite(n)&&n>0
export function valuationReadings(input:{cap:number;fdv:number;circ:number;supply:number;max:number;vol24:number}) {
  const {cap,fdv,circ,supply,max,vol24}=input
  const fdvRatio=positive(cap)&&positive(fdv)?fdv/cap:null
  const basis=positive(max)?'maximum':positive(supply)?'total':null
  const denominator=basis==='maximum'?max:basis==='total'?supply:0
  const circulation=positive(circ)&&positive(denominator)&&circ<=denominator?100*circ/denominator:null
  const turnover=positive(cap)&&positive(vol24)?100*vol24/cap:null
  return {fdvRatio,basis,circulation,turnover}
}
