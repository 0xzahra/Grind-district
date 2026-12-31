// Editorial storyboard for Campus's first film. The original prerecorded MP3s supply the
// playback/export clock. Cuts fall around sentence or clause boundaries in those recordings;
// the final stage holds (no six-second loop), so seeking, pausing and export show the same cue.
type Layout = 'network' | 'path' | 'uses' | 'check' | 'budget'
type Focus = 'phone' | 'server' | 'request' | 'reply' | 'rules' | 'browser' | 'one' | 'two' | 'three'
type Cue = { at: number; layout: Layout; focus: Focus; title: string; detail: string }
const cuts: readonly (readonly Cue[])[] = [
 [{at:0,layout:'network',focus:'one',title:'A network of devices',detail:'Computers around the world connect.'},
  {at:3.55,layout:'network',focus:'phone',title:'Your phone joins in',detail:'It can send and receive data too.'}],
 [{at:0,layout:'path',focus:'server',title:'Meet the server',detail:'A computer ready to respond.'},
  {at:1.68,layout:'path',focus:'request',title:'Waiting for a request',detail:'Your device asks for something.'}],
 [{at:0,layout:'path',focus:'request',title:'Your phone makes a request',detail:'You open a page. Your browser asks for it.'},
  {at:3.73,layout:'path',focus:'reply',title:'The reply travels in packets',detail:'The server sends small pieces of data back.'},
  {at:6.52,layout:'path',focus:'rules',title:'Shared rules keep it moving',detail:'Devices communicate using protocols.'}],
 [{at:0,layout:'uses',focus:'one',title:'Talk · learn · play · shop',detail:'One network connects many activities.'},
  {at:4.82,layout:'uses',focus:'two',title:'No one owns the whole network',detail:'Independently run networks work together.'}],
 [{at:0,layout:'path',focus:'phone',title:'Amina checks a timetable',detail:'She opens the school page on her phone.'},
  {at:2.49,layout:'path',focus:'request',title:'The browser requests the page',detail:'The request goes to the campus server.'},
  {at:4.63,layout:'path',focus:'reply',title:'The server sends the pieces',detail:'Data travels back to Amina’s phone.'},
  {at:6.27,layout:'path',focus:'browser',title:'The timetable appears',detail:'Her browser puts the pieces together.'}],
 [{at:0,layout:'check',focus:'one',title:'Try another website',detail:'If it opens, the first site may be down.'},
  {at:3.65,layout:'check',focus:'two',title:'Try a second device',detail:'Compare before blaming the network.'},
  {at:6.79,layout:'check',focus:'three',title:'Check the date on saved pages',detail:'An older copy can still show yesterday’s dates.'}],
 [{at:0,layout:'budget',focus:'one',title:'Plan essential and optional data',detail:'Ask what you need now and what can wait.'},
  {at:4.70,layout:'budget',focus:'two',title:'Give today’s task priority',detail:'Set aside data for the application first.'},
  {at:8.75,layout:'budget',focus:'three',title:'Plan ahead for fees',detail:'Put room in next month’s budget.'}],
]
export function internetCue(index: number, position: number): Cue {
 const film=cuts[index]??cuts[0]!
 const time=Number.isFinite(position)?Math.max(0,position):0
 let selected=film[0]!
 for(const cue of film){if(time<cue.at)break;selected=cue}
 return selected
}
const c={ink:'#09201f',paper:'#153834',linen:'#f8f3e4',mint:'#83efbf',teal:'#1d4942',muted:'#c3d9ce',gold:'#f0ca87',line:'#4d7367'} as const
type Pen=ReturnType<typeof artboard>
function artboard(g:CanvasRenderingContext2D,studio=false){
 const panel=(x:number,y:number,w:number,h:number,r:number,fill:string,stroke?:string)=>{
  g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=fill;g.fill()
  if(stroke){g.strokeStyle=stroke;g.lineWidth=2;g.stroke()}
 }
 const text=(t:string,x:number,y:number,size=25,color:string=c.linen,max=624,weight=660)=>{
  g.textAlign='left';g.textBaseline='middle';g.font=weight+' '+size+'px "Inter Variable",system-ui,sans-serif'
  g.fillStyle=color;g.fillText(t,x,y,max)
 }
 const line=(x:number,y:number,x2:number,y2:number,color:string=c.line,weight=3)=>{
  g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.strokeStyle=color;g.lineWidth=weight;g.lineCap='round';g.stroke()
 }
 const dot=(x:number,y:number,r:number,fill:string)=>{
  g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=fill;g.fill()
 }
 const start=(kicker:string)=>{
  g.save()
  const bg=g.createLinearGradient(28,18,690,560)
  if(studio){bg.addColorStop(0,'#516f51');bg.addColorStop(.48,'#174634');bg.addColorStop(1,'#0a2c21')}
  else {bg.addColorStop(0,'#153f39');bg.addColorStop(1,'#081c1d')}
  g.fillStyle=bg;g.fillRect(0,0,720,540)
  if(studio){
   g.strokeStyle='#d4b47542';g.lineWidth=1
   for(let x=24;x<720;x+=112){g.beginPath();g.moveTo(x,400);g.lineTo(x,176);g.arc(x+55,176,55,Math.PI,2*Math.PI);g.lineTo(x+110,400);g.stroke()}
   g.strokeStyle='#d4b47580';g.strokeRect(12,12,696,516)
  }
  g.strokeStyle='#d3e8d818';g.lineWidth=1
  for(let x=36;x<720;x+=36)for(let y=88;y<375;y+=36)g.strokeRect(x,y,2,2)
  if(!studio){
   panel(40,32,640,56,16,c.ink,c.line)
   text('GRIND DISTRICT / CAMPUS',59,60,22,c.gold,482,760)
   text(kicker,561,60,20,c.muted,100)
  }
 }
 const finish=(title:string,detail:string)=>{
  if(studio){text(title,48,446,30,c.linen,620,760);g.restore();return}
  panel(40,408,640,94,18,c.ink,c.line)
  text(title,59,439,32,c.linen,602,790);text(detail,59,475,25,c.muted,602,570);g.restore()
 }
 return {panel,text,line,dot,start,finish}
}
function path(g:CanvasRenderingContext2D,p:Pen,focus:Focus,progress:number) {
 const {panel,text,line,dot}=p
 const left=focus==='phone'||focus==='request'||focus==='browser', right=focus==='server'||focus==='reply'
 panel(46,138,172,225,24,c.ink,left?c.mint:c.line)
 panel(502,138,172,225,24,c.ink,right?c.gold:c.line)
 panel(88,168,82,120,17,c.paper,left?c.mint:c.line)
 panel(96,179,66,81,9,c.ink)
 panel(122,271,18,4,2,c.muted)
 if(focus==='browser'){
  panel(104,196,50,48,6,c.mint);line(111,207,146,207,c.ink,4);line(111,220,139,220,c.ink,3);line(111,232,146,232,c.ink,3)
 }else{
  line(113,224,130,206,c.mint,4);line(130,206,146,224,c.mint,4);line(130,206,130,237,c.mint,4)
 }
 for(let j=0;j<3;j++){
  panel(528,178+38*j,120,31,8,c.paper,c.line)
  dot(630,193+38*j,5,right?c.gold:c.mint)
  line(541,193+38*j,587,193+38*j,c.line,3)
 }
 text('Phone',87,323,27,left?c.mint:c.linen,123)
 text('Server',539,323,27,right?c.gold:c.linen,119)
 const reply=focus==='reply'||focus==='browser'
 const moving=focus==='request'||focus==='reply'
 const accent=reply?c.gold:c.mint
 const lane=focus==='rules'?'Shared rules':reply?'Reply in packets':focus==='server'?'Ready to respond':focus==='phone'?'Connect to a server':'Request'
 text(lane,247,198,26,moving||focus==='rules'?accent:c.muted,238)
 g.save()
 g.setLineDash([6,10]);line(236,251,484,251,focus==='rules'?c.mint:c.line,3);g.restore()
 if(moving){
  for(let j=0;j<(reply?4:1);j++){
   const x=247+Math.max(0,Math.min(1,progress-j*.17))*216
   const xx=reply?720-x:x
   panel(xx-10,240,20,22,5,accent)
  }
  const tip=reply?240:480,sign=reply?1:-1
  line(tip,251,tip+sign*12,240,accent,3);line(tip,251,tip+sign*12,262,accent,3)
 }else if(focus==='rules'){
  for(const x of [272,356,441]){dot(x,251,15,c.teal);line(x-5,252,x-1,256,c.mint,3);line(x-1,256,x+6,247,c.mint,3)}
 }
}
function network(p:Pen,focused:boolean){
 const {panel,text,line,dot}=p
 const nodes=[[105,185],[222,132],[296,226],[186,298],[75,295],[386,146],[400,280]] as const
 for(const [a,b] of [[0,1],[0,3],[0,4],[1,2],[1,5],[2,3],[2,5],[2,6],[3,4],[5,6]] as const){
  const [x,y]=nodes[a]!,[u,v]=nodes[b]!;line(x,y,u,v,c.line,3)
 }
 nodes.forEach(([x,y],i)=>{dot(x,y,17,i===2?c.mint:c.teal);dot(x,y,5,i===2?c.ink:c.muted)})
 line(417,239,500,239,focused?c.mint:c.line,4)
 panel(502,142,160,211,22,c.ink,focused?c.mint:c.line)
 panel(546,169,75,113,14,c.paper,focused?c.mint:c.line)
 panel(553,179,61,72,8,c.ink)
 dot(583,215,11,focused?c.mint:c.line)
 text('Your phone',520,319,26,focused?c.mint:c.linen,124)
}
function uses(p:Pen,focus:Focus){
 const {panel,text,line,dot}=p
 const words=['Talk','Learn','Play','Buy / sell']
 for(let i=0;i<4;i++){
  const x=48+i*157,accent=i%2?c.gold:c.mint
  panel(x,153,151,172,18,c.ink,c.line)
  if(i<3&&focus==='two')line(x+98,246,x+212,246,c.line,3)
  dot(x+74,218,31,c.teal)
  text(['01','02','03','04'][i]!,x+58,218,23,accent,38,750)
  text(words[i]!,x+17,284,25,c.linen,124,720)
 }
}
function checks(p:Pen,focus:Focus){
 const {panel,text,dot}=p
 const steps=['Other website','Another device','Saved page date']
 for(let i=0;i<3;i++){
  const x=48+i*211,active=['one','two','three'][i]===focus
  panel(x,150,198,182,18,c.ink,active?c.mint:c.line)
  dot(x+53,214,25,active?c.mint:c.teal)
  text('0'+(i+1),x+39,216,22,active?c.ink:c.muted,31,750)
  text(steps[i]!,x+15,283,25,active?c.linen:c.muted,165,700)
 }
}
function budget(p:Pen,focus:Focus){
 const {panel,text}=p
 for(const [i,tag] of ['Application today','Fees next month','Video subscription','A later treat'].entries()){
  const x=49+i%2*313,y=130+Math.floor(i/2)*119
  const active=focus==='two'&&i===0||focus==='three'&&i===1
  panel(x,y,299,103,17,c.ink,active?c.mint:c.line)
  text(i<2?'ESSENTIAL':'OPTIONAL',x+18,y+27,20,i<2?c.mint:c.gold,256,750)
  text(tag,x+18,y+69,26,active?c.mint:c.linen,257)
 }
}
export function drawInternetLesson(g:CanvasRenderingContext2D,index:number,position:number,motion=true,studio=false):void{
 const cue=internetCue(index,position),p=artboard(g,studio)
 p.start('CLIP 0'+(index+1))
 const elapsed=Number.isFinite(position)?Math.max(0,position-cue.at):0
 const progress=motion?Math.min(1,elapsed/(cue.focus==='reply'?1.52:1.24)):.62
 if(cue.layout==='network')network(p,cue.focus==='phone')
 else if(cue.layout==='path')path(g,p,cue.focus,progress)
 else if(cue.layout==='uses')uses(p,cue.focus)
 else if(cue.layout==='check')checks(p,cue.focus)
 else budget(p,cue.focus)
 p.finish(cue.title,cue.detail)
}


/** A neutral transition card, not a frozen hint from the question's answer clip. */
export function drawInternetDecision(g:CanvasRenderingContext2D,number:number,total:number,studio=false):void{
 const p=artboard(g,studio)
 p.start('PRACTICE')
 p.panel(99,138,522,218,27,c.ink,c.line)
 p.dot(185,247,45,c.teal)
 p.text(String(number).padStart(2,'0'),158,247,36,c.gold,55,800)
 p.text('Your turn',259,218,62,c.linen,336,790)
 p.text('DECISION '+number+' / '+total,264,280,27,c.mint,287,760)
 p.finish('Try it yourself','Replay the clue if you want another look.')
}
