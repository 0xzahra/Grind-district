// Original Studio cutaways. Every figure below is from an authored practice example;
// nothing here fetches a market, opens a wallet, or changes a graded decision.
export type Cutaway = 'book'|'size'|'expectancy'|'drawdown'|'diamond'|'sweep'|'gap'|'ledger'|'custody'|'storage'|'approval'
export const cutawayDescription: Record<Cutaway,string> = {
 book:'Simulated order book: bid 99.80, one unit offered at 100.20, nine at 100.50. A market buy of ten averages 100.47 before fees.',
 size:'Practice sizing: 100 entry minus 98 stop is 2. Add 0.50 per unit in estimated costs. A 10 loss budget fits four units before gap risk.',
 expectancy:'Seven two-dollar gains and three six-dollar losses total negative four dollars before fees.',
 drawdown:'A fall from 1,000 to 750 is a 25% drawdown. Recovering from 750 to 1,000 takes about 33.3%.',
 diamond:'Synthetic closes at 101, then 99, then 102 around the marked 100 level. The first wick reached 98 without a close below 100.',
 sweep:'A synthetic wick trades through the marked 108 high, but the bar closes at 106. The chart does not establish intent.',
 gap:'A synthetic three-candle chart compares bar one high at 102 with bar three low at 105. The highlighted zone is not a guarantee of a fill.',
 ledger:'A practice wallet uses an address to receive and a private key to authorise. The record stays on the network.',
 custody:'With a custodial wallet a service controls the keys; in self-custody the user controls and backs up the keys.',
 approval:'A fictional token approval asks for unlimited spending. Check the spender and amount; reject an unexpected request. No real signing occurs.',
 storage:'A hot wallet signs with keys on a connected device. A cold wallet can sign offline even if its companion app is online.',
}
export function describeCutaway(id:Cutaway,stage?:0|1|2){
 return id==='diamond'&&stage===1
  ? 'Synthetic chart at the 100 level. The wick reached 98 and the bar closed at 101. Later bars are hidden.'
  : cutawayDescription[id]
}
const matchers: Partial<Record<string,readonly (readonly [RegExp,Cutaway])[]>> = {
 tradeFoundations:[[/practice book the best bid|spread is 0\.40|one unit is offered|buy limit at 100\.20/i,'book']],
 tradeLabRisk:[[/hypothetical entry at 100|with 10 in loss budget/i,'size'],[/seven wins of|profit factor here/i,'expectancy'],[/peak of 1,000 followed by 750/i,'drawdown']],
 tradeAdvancedPatterns:[[/in a simulated diamond|subsequent 99 close/i,'diamond']],
 tradeSmcStructure:[[/print above 108|wick ran through a prior high/i,'sweep']],
 tradeSmcZones:[[/bullish three-candle fair value gap|bar 1 high 102|outer wick prices/i,'gap']],
 airdrops:[[/wallet connection that asks you to approve a contract|unlimited token approval/i,'approval']],
 wallets:[[/wallet is an app or device|private keys give the holder/i,'ledger'],[/custody is about who|with self-custody, you control/i,'custody'],[/hot and cold describe|a cold wallet keeps/i,'storage']],
}
export function workedCutaway(id:string,text:string):Cutaway|undefined {
 return matchers[id]?.find(([test])=>test.test(text))?.[1]
}
type G=CanvasRenderingContext2D
type Bar=readonly [open:number,high:number,low:number,close:number]
const ivory='#fcf7e8', paper='#fffdf6', ink='#15332b', muted='#435a52', grid='#dedbcb', green='#116451', gold='#8a5c19', red='#9c382c'
export function drawWorkedCutaway(g:G,id:Cutaway,seconds:number,stage:0|1|2=2){
 g.save()
 g.fillStyle=ivory;g.fillRect(0,0,720,540)
 const text=(value:string,x:number,y:number,size=24,color=ink,align:CanvasTextAlign='left',w=640)=>{
  g.fillStyle=color;g.textBaseline='middle';g.textAlign=align;g.font='650 '+size+'px "Inter Variable",system-ui,sans-serif';g.fillText(value,x,y,w)
 }
 const box=(x:number,y:number,w:number,h:number,color:string,stroke=grid)=>{
  g.fillStyle=color;g.strokeStyle=stroke;g.lineWidth=2;g.beginPath();g.roundRect(x,y,w,h,14);g.fill();g.stroke()
 }
 const line=(a:number,b:number,c:number,d:number,color=grid,size=2,dash:number[]=[])=>{
  g.beginPath();g.setLineDash(dash);g.moveTo(a,b);g.lineTo(c,d);g.strokeStyle=color;g.lineWidth=size;g.stroke();g.setLineDash([])
 }
 const step=Math.min(2,Math.max(0,Math.floor(seconds/2.1)))
 const header=(h:string,s:string)=>{
  text('GRIND DISTRICT  /  CAMPUS',32,30,17,green)
  text(h,32,78,38)
  text(s,32,121,22,muted)
 }
 const footer=(a:string,b:string)=>{line(32,447,688,447);text(a,32,474,26,green);text(b,32,510,20,muted)}
 const tiles=(pairs:readonly (readonly [string,string])[])=>pairs.forEach(([label,value],i)=>{
  const x=33+i*224, active=i===step
  box(x,171,205,172,active?'#eaf3e9':paper,active?green:grid)
  text(label,x+14,213,21,muted,'left',177)
  text(value,x+14,277,41,ink,'left',177)
 })
 if(id==='book'){
  header('What fills at which price?','Synthetic order book  ·  no real trades')
  tiles([['Best bid','99.80'],['First ask · 1','100.20'],['Next ask · 9','100.50']])
  text('Quoted spread: 0.40',34,382,25,ink)
  footer('Average fill for 10: 100.47','1 × 100.20 + 9 × 100.50, then divide by 10. Fees excluded.')
 }else if(id==='size'){
  header('How many units fit?','Practice account  ·  planned loss is not a guaranteed maximum')
  tiles([['Entry → stop','100 → 98'],['Cost per unit','+ 0.50'],['Loss budget','10.00']])
  text('Risk per unit: 2.00 + 0.50 = 2.50',34,382,25,ink)
  footer('10 ÷ 2.50 = 4 units','A gap or a worse fill can make the actual loss larger.')
 }else if(id==='expectancy'){
  header('Winning often can still lose','Ten simulated attempts  ·  fees excluded')
  tiles([['Seven wins','+ $14'],['Three losses','− $18'],['Net result','− $4']])
  footer('Average: −$0.40 per trade','The size of each win and loss matters, not just the win rate.')
 }else if(id==='drawdown'){
  header('Down 25% is not up 25%','The rebound starts from a smaller base.')
  tiles([['Starting peak','1,000'],['After loss','750'],['Back to peak','1,000']])
  footer('Down 25%  ·  back up about 33.3%','Both moves cover 250, but the starting balance changes.')
 }else if(id==='approval'){
  header('What are you authorising?','Practice approval slip · no live wallet or signature')
  // Physical document close-up: the lesson gives the request a recognisable form.
  box(86,154,548,269,paper,'#b9a57c')
  text('TOKEN APPROVAL',112,186,23,ink)
  line(112,211,608,211,grid)
  text('Spender',112,238,20,muted);text('Unverified demo contract',608,238,22,ink,'right',310)
  text('Amount requested',112,283,20,muted)
  box(348,261,260,47,step>0?'#f6e5da':ivory,step>0?red:grid)
  text('UNLIMITED',592,284,23,red,'right',226)
  line(112,325,608,325,grid)
  text('Approve?',112,362,24,muted)
  box(348,341,260,50,step>1?'#eaf3e9':paper,step>1?green:grid)
  text('Reject unexpected request',478,366,18,green,'center',236)
  footer('Read who can spend, and how much.','Illustration only. Never sign a request just to watch a lesson.')
 }else if(id==='ledger'||id==='custody'||id==='storage'){
  const def=({
   ledger:['The wallet is not a vault of coins','The network records balances and transfers.',
    [['Public address','Receives'],['Private key','Authorises'],['Blockchain','Records']],
    'A signing key gives control.','Illustration only. No real wallet or recovery words.'],
   custody:['Who controls the keys?','Custody is a question of control.',
    [['With a service','They hold'],['Self-custody','You hold'],['Your backup','You keep']],
    'Self-custody means a backup is your responsibility.','Follow the recovery instructions for the exact wallet.'],
   storage:['Where do the keys sign?','Hot and cold are separate from who controls the keys.',
    [['Hot wallet','Connected'],['Cold signer','Offline'],['Companion app','May be online']],
    'An online app does not make an offline key hot.','A hardware wallet can sign away from the connected app.'],
  } as const)[id]
  header(def[0],def[1]);tiles(def[2]);footer(def[3],def[4])
 }else{
  let h:string,s:string,a:string,b:string,bars:readonly Bar[],level:number,lo:number,hi:number
  if(id==='diamond'){
   h='Did the candle close below 100?';s='Synthetic replay  ·  the written rule uses the close'
   bars=[[102,104,101,103],[103,104,100,102],[102,104,98,101],[101,102,98,99],[99,103,99,102]]
   level=100;lo=97;hi=105
   a=stage<2?'Wick to 98; close at 101.':'Close at 99, then back above at 102.'
   b=stage<2?'This candle does not meet the below-100 close rule.':'Record both the confirming close and the move back inside.'
  }else if(id==='sweep'){
   h='A wick above the prior high';s='Synthetic replay  ·  chart evidence is not trader intent'
   bars=[[104,107,103,106],[106,108,104,105],[105,108,104,107],[107,110,105,106]]
   level=108;lo=102;hi=111;a='Traded through 108, then closed at 106.';b='That shows a price move. It does not show who caused it.'
  }else{
   h='Which two wicks define the zone?';s='Synthetic three-bar example  ·  bar 1 high vs. bar 3 low'
   bars=[[99,102,98,101],[101,108.8,100,108],[108,110,105,109]];level=102;lo=97;hi=111
   a='105 − 102 leaves a three-point zone.';b='The middle bar spans it. A future retest or fill is not owed.'
  }
  header(h,s)
  const right=620,y=(v:number)=>408-(v-lo)*238/(hi-lo)
  const shown=id==='diamond'&&stage<2?3:bars.length
  for(let j=0;j<=hi-lo;j++){const v=lo+j;line(58,y(v),right,y(v),grid);if(j%2===0)text(String(v),651,y(v),19,muted,'right',44)}
  if(id==='gap'){g.fillStyle='#d8ead8';g.fillRect(66,y(105),right-66,y(102)-y(105));line(60,y(105),right,y(105),green,2,[9,6])}
  line(58,y(level),right,y(level),gold,3,[9,6]);text(String(level),669,y(level),20,gold,'right',44)
  bars.slice(0,shown).forEach(([o,h,l,c],i)=>{const x=120+i*100,col=c>=o?green:red;line(x,y(h),x,y(l),col,4);g.fillStyle=col;g.fillRect(x-14,Math.min(y(o),y(c)),28,Math.max(3,Math.abs(y(o)-y(c))));text('Bar '+(i+1),x,430,18,muted,'center',70)})
  footer(a,b)
 }
 g.restore()
}
