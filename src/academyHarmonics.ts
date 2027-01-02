// Lesson content: all rights reserved, see LESSONS-LICENSE.md. Not covered by the MIT license.
import type { Entry, PriceBar } from './academyPatterns.ts'
export const mirror = (o:number, n:number)=>Number((o-n).toFixed(2))
const candlePath=(prices:number[]):PriceBar[]=>prices.map((c,i)=>{
  const o=prices[i-1]??c
  return [o,Math.max(o,c)+.26,Math.min(o,c)-.26,c]
})
const x=100,a=120
const launch = (title:string,b:number,c:number,d:number,context:string,verify:string,incorrect:string,prompt:string,answer:string,wrong:string):Entry=>{
  const observed=[x,a,b,c,d]
  const turns=[...observed,d+1.42]
  const peak=(c-d).toFixed(2)
  return {
    title,family:'Harmonics',bias:'Reversal candidate',ideal:observed,bars:candlePath(turns),
    marks:observed.map((v,i)=>[i,v,'XABCD'[i]]) as Entry['marks'],mirror:true,
    context:context+' XA is 20 points. On the illustrated bullish candidate, B is '+b+', C is '+c+' and D is '+d+'. The CD leg is '+peak+' points.',
    verify:verify+' A later reaction is a separate check. No automatic entry is implied; invalidation and exit costs still matter.',
    incorrect, prompt,options:[wrong,answer],answer:1,
    reveal:'The two paths start from identical pivots. One rebounds; the other closes beyond the completion area. Both are synthetic.',
    future:candlePath([d+1.42,d+3.18,d+6.06]).slice(1),
    alternate:candlePath([d+1.42,d-1.72,d-4.36]).slice(1),
    practice:'Choose five successive swing points before reading a scanner result. Measure the leg lengths and check its ratio rules by hand.',
  }
}
export const harmonicEntries:Entry[]=[
 {
  title:'Fibonacci: retracements, projections and confluence',family:'Harmonics',bias:'Context-dependent',
  ideal:[100,120,112,124],bars:candlePath([100,108,120,116,112,117]),level:112.36,
  marks:[[0,100,'Start of impulse'],[2,120,'End of impulse'],[4,112,'Example pullback']],
  context:'Retracement means a move back through part of an earlier leg. On a rise from 100 to 120, a 38.2% retracement is 120 − (20 × 0.382) = 112.36. An extension projects a measured leg beyond a pivot. To project one equal 20-point leg from 112, add 20 to get 132.',
  verify:'When independently measured levels cluster, treat them as a possible observation zone. Choose the anchor, scale and tolerance before replay. Check if later price behavior actually supports the idea and define what would disprove it.',
  incorrect:'A ratio has no direction unless you define the leg and the anchor. Calling nearby lines “confluence” after seeing the next swing is hindsight.',
  prompt:'The first move is 20 points. What is the size of a 61.8% retracement?',
  options:['12.36 points','61.8 points'],answer:0,
  reveal:'20 × 0.618 = 12.36. On an upward leg ending at 120, the level is 107.64. Under an opposite-direction leg, the sign reverses.',
  future:candlePath([117,120,123]).slice(1),alternate:candlePath([117,111,107]).slice(1),
  practice:'Draw the same leg once from swing low to high and once in reverse. Explain why identical percentages can land at different prices.',
 },{
  ...launch('Gartley',107.64,116.64,104.28,
   'Under Scott Carney’s convention, B retraces about 61.8% of XA and the defining D level retraces 78.6%. An equal AB and CD and a BC projection can add confluence.',
   'Here the equal-leg D is 116.64 − 12.36 = 104.28. The 1.27 × BC projection gives 105.21, not the same price. Decide whether that difference is too wide under a fixed tolerance.',
   'Do not claim three ratios line up exactly in this example. Other Gartley conventions exist; name the one being tested.',
   'Which D price matches a 78.6% retracement of the 100-to-120 rise?','104.28','115.72'),
 },{
  ...launch('Bat',110,115.9,102.28,
   'Carney’s Bat convention has B below a 61.8% XA retracement (often 38.2% or 50%) and D near an 88.6% XA retracement.',
   'B is 50%. At this D the CD-to-BC ratio is about 2.31, within the source’s 1.618–2.618 range. A 1.27 × AB projection would put D at 103.20, so check that distance rather than rounding it away.',
   'A 1.27 × BC projection alone does not meet this Bat convention. Do not confuse the BC projection with the AB scaling rule.',
   'Half the XA leg has retraced by B. How does that compare with this Gartley convention?','A Bat-style B at 50%, not the Gartley’s 61.8%','A Gartley-style B at 78.6%'),
 },{
  ...launch('Alternate Bat',112.36,119,97.4,
   'Carney distinguishes the Alternate Bat by a shallower B, about 38.2% or less, and a defining 1.13 XA extension at D. The extension lies beyond X.',
   'The defining level is 120 − (1.13 × 20) = 97.40. Treat the arithmetic as a first screen, then check the other leg constraints of your chosen convention.',
   'Do not relabel a losing standard Bat after the fact. B, the rule and its boundaries need to have been specified before D formed.',
   'Does a 1.13 retracement of this upward XA leg end above or below the origin at 100?','Below X, at 97.40','Above X, at 102.60'),
 },{
  ...launch('Crab and Deep Crab comparison',110,118.45,87.64,
   'The Crab family uses a 1.618 XA extension at D in Carney’s approach. A regular Crab can have B at 38.2%–61.8% of XA; Deep Crab uses B around 88.6%.',
   'In this regular example D = 120 − 32.36 = 87.64; the CD-to-BC ratio is about 3.65. Compare it with the selected BC projection tolerance because a close match is not the same as an exact match.',
   'A shared D anchor does not make the Crab and Deep Crab interchangeable. Read the B measurement first.',
   'If D is unchanged and B becomes an 88.6% XA retracement, which rule family should you check?','Deep Crab','A regular Crab irrespective of B'),
 },
]
