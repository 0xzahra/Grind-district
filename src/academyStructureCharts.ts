// Lesson content: all rights reserved, see LESSONS-LICENSE.md. Not covered by the MIT license.
import type { Entry } from './academyPatterns.ts'

export const structureCharts: Entry[] = [
  {
    title:'Bump-and-run reversal candidate',family:'Advanced chart',bias:'Reversal candidate',
    ideal:[91,94,97,100,109,119,107,99,94],level:100,
    bars:[[91,94,90,93],[93,97,92,96],[96,101,95,99],[99,110,98,108],[108,120,107,117],[117,118,105,107],[107,109,98,101]],
    future:[[101,102,96,98],[98,101,96,97],[97,98,92,94]],alternate:[[101,105,99,104],[104,112,103,111],[111,121,110,119]],
    marks:[[2,99,'Steady lead-in'],[4,120,'Acceleration'],[6,100,'Frozen decision level']],
    context:'The climb accelerates away from a slower lead-in, then returns. Freeze the original line and the price scale rather than fitting it after the result.',
    verify:'For this drill, wait for a close below 100; watch the retest. A reclaim invalidates the break. Targets and fills are not automatic.',
    incorrect:'The current wick below the line is insufficient. Fast moves can have wider spreads, and a scale change can alter apparent steepness.',
    prompt:'The last wick reached 98 and the close was 101. Has the rule fired?',options:['No, no close below 100','Yes, the low is below 100'],answer:0,
    reveal:'Compare the close below 100 with a rebound that never meets the rule.',volume:'Compare bars from the same venue; volume is not supplied in these synthetic bars.',
  },
  {
    title:'Adam and Eve bottom',family:'Advanced chart',bias:'Reversal candidate',
    ideal:[108,98,88,105,97,94,94,97,105,109],level:105,
    bars:[[108,109,96,99],[99,100,88,91],[91,105,90,103],[103,104,96,97],[97,98,93,95],[95,100,94,99],[99,107,98,104]],
    future:[[104,109,103,108],[108,110,105,109],[109,114,107,112]],alternate:[[104,108,103,106],[106,107,100,101],[101,102,96,98]],
    marks:[[1,88,'Sharp Adam trough'],[2,105,'Neckline'],[4,93,'Rounder Eve base']],
    context:'The first low is sharp. The wider second valley rolls up toward the intervening high. Record the neckline and decide how strict to be about the shape.',
    verify:'Require a close above 105, then a retest that holds if that is in your rule. A close back below can negate a break even if it initially qualified.',
    incorrect:'Do not label every pair of lows as Adam and Eve or assume a target from the height will be reached.',
    prompt:'The last candle reaches 107 but closes 104. How would you label it under a close rule?',options:['Confirmed reversal','Candidate only'],answer:1,
    reveal:'Both continuations initially clear 105. Only one stays above on the retest.',
  },
  {
    title:'Liquidity sweep, structure shift and retest',family:'Smart Money Concepts',bias:'Context-dependent',mirror:true,
    mirrorLabels:['Previous high','Probe above and rejection','Close below internal low','Bar 3 high; bearish FVG boundary'],
    ideal:[105,100,104,96,101,94,98,108,106,112],level:104,
    bars:[[105,106,99,101],[101,104,100,103],[103,104,96,97],[97,102,94,98],[98,110,98,108],[108,111,105,109]],
    future:[[109,110,104,106],[106,113,105,112]],alternate:[[109,110,102,103],[103,104,92,93]],
    marks:[[2,96,'Previous low'],[3,94,'Probe and reclaim'],[4,104,'Close above internal high'],[5,105,'Bar 3 low; FVG from 102 to 105']],
    context:'A probe below 96 closes back above it. A later strong bar closes 108 over the internal high at 104. For the last three bars, their outside bars leave 102 to 105 as the bullish gap zone.',
    verify:'A return to the gap may or may not hold. In the drill, a close below the sweep low at 94 invalidates the bullish idea. The downward mirror reverses the comparisons.',
    incorrect:'The wick is observable. The claim that identifiable institutions hunted stops is not. Price alone does not establish where orders were resting.',
    prompt:'Which is established by these bars?',options:['Exactly who bought at the low','A probe below 96, then an upward close through 104'],answer:1,
    reveal:'The planned case revisits the gap and holds above the marked sweep low. The alternative closes below 94. Neither ending tells us who traded.',
    practice:'Mark an external level and a smaller internal one before revealing new candles. If you cannot identify both, log no trade.',
  },
]
