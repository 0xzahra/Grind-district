import { chartCandles, taggedStart, taggedSteps, taggedTrades, type ChartCandle, type ChartTrade } from './chartLabData.ts'

type FormationName='Double top'|'Double bottom'|'Ascending triangle'
export type FormationMark={label:FormationName;why:string;from:number;level:number;rise?:[number,number,number,number]}

/** Deliberately narrow classroom rules, not a full chart scanner. Equal highs
 * and lows are approximations; all observations must belong to closed bars. */
export function chartFormationAt(rows:readonly ChartCandle[],i:number):FormationMark|null {
  const cur=rows[i],prev=rows[i-1]
  if(!cur?.complete||!prev?.complete||i<6)return null
  const start=Math.max(0,i-10),highs:number[]=[],lows:number[]=[]
  for(let j=start+1;j<i-1;j++){
    const [a,b,c]=[rows[j-1]!,rows[j]!,rows[j+1]!]
    if(!a.complete||!b.complete||!c.complete)continue
    if(b.high>a.high&&b.high>=c.high)highs.push(j)
    if(b.low<a.low&&b.low<=c.low)lows.push(j)
  }
  const near=(a:number,b:number)=>Math.abs(a-b)<=Math.max(a,b)*.012
  const peaks=highs.slice(-3)
  if(peaks.length===3){
    const [a,b,c]=peaks as [number,number,number]
    const highA=rows[a]!.high,highB=rows[b]!.high,highC=rows[c]!.high
    const level=Math.max(highA,highB,highC)
    const valley=(lo:number,hi:number)=>{
      let k=lo+1
      for(let j=k+1;j<hi;j++)if(rows[j]!.low<rows[k]!.low)k=j
      return k
    }
    if(b-a>1&&c-b>1&&near(highA,highB)&&near(highA,highC)&&near(highB,highC)&&prev.close<=level&&cur.close>level){
      const v1=valley(a,b),v2=valley(b,c)
      const first=rows[v1]!,second=rows[v2]!
      if(second.low>first.low*1.012&&level-second.low>level*.01)
        return {label:'Ascending triangle',why:'Several similar highs meet rising lows. This candle closed above the ceiling; that does not establish the next move.',
          from:rows[a]!.start,level,rise:[first.start,first.low,second.start,second.low]}
    }
  }
  for(const [direction,swings] of [['top',highs],['bottom',lows]] as const){
    const [a,b]=swings.slice(-2)
    if(a===undefined||b===undefined||b-a<2)continue
    const top=direction==='top',p=top?rows[a]!.high:rows[a]!.low,q=top?rows[b]!.high:rows[b]!.low
    if(!near(p,q))continue
    const between=rows.slice(a+1,b)
    const level=top?Math.min(...between.map(r=>r.low)):Math.max(...between.map(r=>r.high))
    if(top ? Math.min(p,q)-level<level*.025 : level-Math.max(p,q)<level*.025)continue
    if(top ? prev.close>=level&&cur.close<level : prev.close<=level&&cur.close>level)
      return {label:top?'Double top':'Double bottom',from:rows[a]!.start,level,
        why:top?'Two similar highs surround a dip. The close broke below the low between them.':'Two similar lows surround a bounce. The close broke above the high between them.'}
  }
  return null
}

type OHLC=readonly [open:number, high:number, low:number, close:number]
const top:readonly OHLC[]=[
  [101,104,98,102],[102,112,101,110],[110,111,102,104],[104,109,103.5,107],
  [107,112.5,105.2,110],[110,111,103,105],[105,106,98,99],
]
const bottom:readonly OHLC[]=top.map(([o,h,l,c])=>[210-o,210-l,210-h,210-c])
const triangle:readonly OHLC[]=[
  [98,105,96,103],[103,111,102,109],[109,109.5,100.8,104],[104,111.2,103,108],
  [108,109.5,105,107],[107,111.4,106,110],[110,110.9,106.6,109],[109,114.6,108,114],
]
type Example={label:string;trades:readonly ChartTrade[];steps:readonly number[];formation?:FormationName}
function fixture(label:FormationName,bars:readonly OHLC[]):Example{
  const trades=bars.flatMap(([o,h,l,c],i)=>(i%2?[o,l,h,c]:[o,h,l,c]).map((price,j)=>({
    t:taggedStart+i*300+[6,67,161,251][j]!,price,milliUnits:360+i*30+j*15
  })))
  const end=bars.length*300
  return {label,trades,steps:[...bars.slice(0,-1).map((_,i)=>(i+1)*300),end-20,end],formation:label}
}
export const chartPracticeExamples:readonly Example[]=[
  {label:'Engulfing body',trades:taggedTrades,steps:taggedSteps},
  fixture('Double top',top),fixture('Double bottom',bottom),fixture('Ascending triangle',triangle),
]
export function practiceExampleBars(example:Example,step:number){
  const elapsed=example.steps[step]!,through=taggedStart+elapsed
  return chartCandles(example.trades.filter(t=>elapsed%300===0?t.t<through:t.t<=through),5,through)
}
