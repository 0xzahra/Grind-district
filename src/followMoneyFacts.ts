// Entirely fictional classroom evidence; no real tokens, addresses, wallet or trading instructions.
export const walletCase = {
  name: 'Mangrove MINT (fictional)',
  supply: 1_000_000,
  wallets: [
    {id:'A',holding:70_000,source:'Project treasury',first:'Before announcement',flows:'Later proceeds to treasury-linked destination'},
    {id:'B',holding:65_000,source:'Project treasury',first:'Before announcement',flows:'Later proceeds to treasury-linked destination'},
    {id:'C',holding:55_000,source:'Project treasury',first:'Before announcement',flows:'Later proceeds to treasury-linked destination'},
    {id:'D',holding:60_000,source:'Project treasury',first:'Before announcement',flows:'Later proceeds to treasury-linked destination'},
    {id:'E',holding:6_000,source:'Public exchange',first:'After announcement',flows:'Unknown destination'},
    {id:'F',holding:4_000,source:'Public exchange',first:'After announcement',flows:'Unknown destination'},
  ],
  snapshots: [{time:'T0',volume:20_000,holders:320},{time:'T1',volume:150_000,holders:333},{time:'T2',volume:620_000,holders:346}],
  liquidity: 'The creator-controlled liquidity position remains unlocked; no independent custody verified.',
  trading: 'Many matched-size rapid buy and sell pairs appear in the fictional pool. Arbitrage and other legitimate activity can resemble this pattern.',
} as const
export const linkedShare = walletCase.wallets.filter(w=>w.source==='Project treasury').reduce((n,w)=>n+w.holding,0)/walletCase.supply
export const walletQuestions = [
  {title:'Concentration is more than one address',prompt:'What do the four treasury-funded addresses jointly hold?',choices:[
    {text:'25% of the fictional supply',correct:true,reason:'70,000 + 65,000 + 55,000 + 60,000 = 250,000. Dividing by 1,000,000 gives 25%.'},
    {text:'7%, the balance of the biggest address',correct:false,reason:'That counts only A. The four potentially linked addresses must be examined together.'},
    {text:'100% because the source is shared',correct:false,reason:'The remaining 75% is not established as linked.'}
  ]},
  {title:'Link does not mean identity',prompt:'E and F received funds from the same public exchange. What does that alone prove?',choices:[
    {text:'The same individual controls both',correct:false,reason:'A shared exchange can fund many unrelated customers.'},
    {text:'A common funding service; ownership is unproven',correct:true,reason:'Corroborating funding, timing, control and destination evidence matters. No real person is identified by this graph.'},
    {text:'Both are guaranteed honest',correct:false,reason:'A public service does not establish honesty or independence.'}
  ]},
  {title:'Price and volume cannot establish demand',prompt:'Volume increases from $20,000 to $620,000; holder addresses rise from 320 to 346. What is supported?',choices:[
    {text:'31 times the trade volume proves 31 times the unique people',correct:false,reason:'Volume can include repeat trades; addresses are not unique people.'},
    {text:'The launch is conclusively criminal',correct:false,reason:'This pattern alone cannot establish intent or a crime.'},
    {text:'Volume grew far faster than holders; investigate clustered trades',correct:true,reason:'It is a divergence worth checking, not proof of manipulation.'}
  ]},
  {title:'Can you get out?',prompt:'The creator still controls unlocked liquidity and other warning signs remain. What would a prudent investigator do?',choices:[
    {text:'Avoid the purchase while uncertainty remains',correct:true,reason:'No trade is valid. The exit may be impaired, and no guarantee follows from a rising chart.'},
    {text:'Assume market cap is cash available to sell into',correct:false,reason:'Market cap is quoted price multiplied by supply; it does not measure actual exit liquidity.'},
    {text:'Name a real person as a criminal',correct:false,reason:'Fictional addresses and risk patterns cannot establish criminal intent or identity.'}
  ]}
] as const
