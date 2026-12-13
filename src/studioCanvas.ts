// One animation timeline for playback and export. Positions are in a 720 × 540 artboard.
import type { Beat } from './studio.ts'
type G = CanvasRenderingContext2D
const palette = [
 ['#092732','#165961','#5bffb5','#fbd47c'],['#221d41','#544985','#a2ceff','#ffad87'],
 ['#111a35','#145180','#79dcff','#ffc855'],['#31192f','#88384b','#ffcf8f','#ff8892'],
 ['#11241f','#226557','#9cf687','#ffda87'],
] as const
const ease = (x:number)=>1-Math.pow(1-Math.min(1,Math.max(0,x)),3)
export function illustrate(g:G,beat:Beat,seconds:number,index:number) {
 const {scene,labels}=beat
 const [a,b,c]=labels.split('|') as [string,string,string]
 const seed=Array.from(beat.text.slice(0,40)).reduce((v,x)=>v+x.charCodeAt(0),index)
 const [ink,sky,mint,gold]=palette[seed%palette.length]!
 const white='#fff9ec',dark='#101b2b'
 const p=seconds%6/6, wave=Math.sin(p*Math.PI*2), turn=Math.floor(p*3)
 const box=(x:number,y:number,w:number,h:number,r:number,col:string)=>{g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=col;g.fill()}
 const dot=(x:number,y:number,r:number,col:string)=>{g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=col;g.fill()}
 const line=(x:number,y:number,u:number,v:number,col:string,w=5)=>{g.beginPath();g.lineCap='round';g.moveTo(x,y);g.lineTo(u,v);g.lineWidth=w;g.strokeStyle=col;g.stroke()}
 const txt=(s:string,x:number,y:number,size=26,color=white,max=200)=>{g.textAlign='center';g.textBaseline='middle';g.font='bold '+size+'px "Inter Variable",Arial,sans-serif';g.fillStyle=color;g.fillText(s,x,y,max)}
 const coin=(x:number,y:number)=>{dot(x,y+5,25,'#b97041');dot(x,y,25,gold);dot(x,y,18,'#f7a84b');txt('₦',x,y,23,dark)}
 const person=(x:number,y:number,facing:number,scale:number,accent:string)=>{
  g.save();g.translate(x,y);g.scale(facing*scale,scale)
  const bob=Math.sin(p*12.56+facing)*4
  const skin=facing>0?'#be7448':'#8c4938'
  for(const i of [-1,1]){line(i*19,-90,i*23,-6,dark,30);line(i*23,-6,i*23+13,-6,white,14)}
  box(-44,-180+bob,88,106,28,accent);box(-44,-130+bob,88,56,13,accent)
  line(-30,-155+bob,-52,-104,accent,26);dot(-52,-98,12,skin)
  box(-12,-207+bob,28,38,10,skin)
  dot(0,-224+bob,51,dark);if(facing<0)dot(-28,-267+bob,27,dark)
  dot(11,-216+bob,41,skin);dot(-26,-211+bob,11,skin)
  for(let i=-2;i<3;i++)dot(i*17,-251+bob-Math.cos(i)*6,17,dark)
  for(const i of [8,36]){dot(i,-218+bob,6,white);dot(i+1,-217+bob,3,dark)}
  g.beginPath();g.arc(25,-205+bob,10,.13,2.45);g.strokeStyle=white;g.lineWidth=3;g.stroke()
  const h=-160+wave*19
  line(30,-151+bob,50,-124,accent,26);line(50,-124,87,h,skin,16);dot(89,h,12,skin)
  g.restore()
 }
 g.save()
 const grad=g.createRadialGradient(365+wave*38,202,6,360,255,430);grad.addColorStop(0,sky);grad.addColorStop(1,ink)
 g.fillStyle=grad;g.fillRect(0,0,720,540)
 for(let i=0;i<19;i++){
  const x=i*43-34+wave*6,y=318-(i*71+seed)%91
  box(x,y,42,392-y,2,'#04102433')
  for(let j=0;j<3;j++)box(x+10+j*9,y+13,4,10,1,'#ffe6b83a')
 }
 for(let i=0;i<20;i++)dot((i*119+seed)%720,30+(i*97)%235+wave*6,1+i%2,'#ffffff66')
 box(0,392,720,148,0,'#04152366')
 g.save();g.translate(360,224);g.scale(.95+.05*ease(seconds*2),.95+.05*ease(seconds*2));g.translate(-360,-224)
 const stage=(x:number,i:number)=> {
  const y=205-12*Math.sin(6.28*p+i)
  box(x-76,y-75,152,166,22,'#04131a66');box(x-76,y-83,152,166,22,turn===i?mint:sky)
  for(let k=0;k<3;k++){box(x-51,y-48+k*40,102,26,7,dark);dot(x+32,y-35+k*40,5,k===turn?gold:mint)}
 }
 if(scene==='wire'||scene==='chain'){
  const link=scene==='chain'
  for(let i=0;i<2;i++)line(170+220*i,210,329+220*i,210,'#ffffff80',5)
  if(link){[140,360,580].forEach(stage)}
  else{
   person(93,397,1,1,mint);box(166,166,67,119,12,white);box(171,173,57,97,9,dark)
   txt('↑',200,218,40,mint);stage(547,1)
   for(let i=0;i<4;i++){const v=(p*2+i*.12)%1;box(233+220*v,172,26,17,4,mint);box(453-220*v,244,26,17,4,gold)}
   txt('→',348,140,37);txt('←',348,292,37,gold)
  }
  if(link)for(let i=0;i<2;i++){const x=215+i*220;dot(x+70*((p*2)%1),210,10,gold);txt('#',x+35,167,31,mint)}
 }else if(scene==='chat'){
  person(113,391,1,1.07,mint);person(610,391,-1,1.07,gold)
  ;[a,b,c].forEach((s,i)=>{const y=84+i*91-8*ease((seconds-i*.37)*2),x=i%2?396:325;box(x-138,y-33,276,69,24,i===turn?mint:white);txt(s,x,y,30,ink,248);dot(x+(i%2?126:-126),y+33,13,i===turn?mint:white)})
 }else if(scene==='shield'){
  person(119,394,1,1.1,gold)
  const x=393,y=195-wave*7
  g.beginPath();g.moveTo(x,y-137);g.lineTo(x+107,y-92);g.quadraticCurveTo(x+116,y+56,x,y+131);g.quadraticCurveTo(x-116,y+56,x-107,y-92);g.closePath();g.fillStyle=mint;g.fill()
  box(x-40,y-37,80,83,12,ink);g.beginPath();g.arc(x,y-32,25,Math.PI,2*Math.PI);g.strokeStyle=ink;g.lineWidth=14;g.stroke();dot(x,y,11,gold);line(x,y,x,y+18,gold,9)
  for(let i=0;i<3;i++){const k=(p*2+i/3)%1;dot(715-k*192,119+i*66,19,'#fb8177');txt('!',715-k*192,119+i*66,23,dark)}
 }else if(scene==='matrix'){
  const budget=a==='Need'
  const cells=budget?['Data today','Fees later','A treat','New phone']:[a,b,c,'Review']
  cells.forEach((s,i)=>{let x=122+(i%2)*242,y=80+Math.floor(i/2)*143
   box(x,y,232,133,18,i===Math.floor(p*4)?mint:'#0a1a2eab');txt(s,x+116,y+68,27,i===Math.floor(p*4)?dark:white,213)})
  txt(budget?'NOW':'LOW',231,49,21,gold);txt(budget?'LATER':'HIGH',480,49,21,gold)
  if(budget){txt('Need',63,150,20,white,99);txt('Want',63,286,20,white,99)}
 }else if(scene==='venn'){
  const dx=100+Math.cos(p*6.28)*28
  dot(360-dx,204,140,mint+'a8');dot(360+dx,204,140,gold+'bd')
  ;[a,b,c].forEach((s,i)=>{const x=198+i*162;box(x-78,182,156,50,15,dark);txt(s,x,207,23,i===turn?mint:white,145)})
 }else if(scene==='scale'){
  const tilt=wave*42
  line(360,155,360,355,white,16);line(284,360,436,360,white,18);line(144,155+tilt,576,155-tilt,gold,11)
  for(const i of [-1,1]){const x=360+i*216,y=155-i*tilt
   for(const j of [-1,1])line(x,y,x+j*74,y+118,white,4)
   box(x-85,y+116,170,18,9,mint);coin(x,y+83);txt(i<0?a:c,x,y-46,26)}
  dot(360,155,22,ink);dot(360,155,11,gold);txt(b,360,300,23,white,160)
 }else if(scene==='pie'){
  const start=-Math.PI/2+wave*.09
  let rad=start
  ;[.50,.30,.20].forEach((fraction,i)=>{g.beginPath();g.moveTo(360,205);g.arc(360,205,i===turn?167:152,rad,rad+=fraction*Math.PI*2);g.closePath();g.fillStyle=[mint,gold,'#f18c83'][i]!;g.fill()})
  dot(360,205,82,ink);txt([a,b,c][turn]!,360,205,25,white,144);txt('Example split',360,402,20)
 }else{
  const candle=scene==='candle', steps=scene==='steps'
  if(!steps)for(let i=0;i<5;i++)line(74,85+i*64,646,85+i*64,'#ffffff21',2)
  if(candle){
   const data=[245,212,250,177,127,154,118,162,99]
   for(let i=0;i<8;i++){const x=108+i*72,open=data[i]!,close=open+(data[i+1]!-open)*ease((seconds-i*.21)*2),color=close>open?'#ff827d':mint
    line(x,Math.min(open,close)-26,x,Math.max(open,close)+25,color,5);box(x-17,Math.min(open,close),34,Math.abs(open-close)+3,3,color)}
   txt('Wick',112,142,22,gold);line(113,164,113,180,gold,2);txt('Body',384,298,22,gold);line(384,273,397,180,gold,2)
  }else if(scene==='line'){
   const pts=[320,234,267,146,95,159,260,210,163,106]
   for(let i=1;i<pts.length;i++){const k=ease((seconds-.22*i)*3);if(!k)continue
    const x=78+(i-1)*62,y=pts[i-1]!,u=x+62*k,v=y+(pts[i]!-y)*k
    line(x,y,u,v,mint,7);dot(u,v,9,gold)}
   txt('Illustrative path',354,379,21)
  }else{
   const bars=a==='₦30k prize'?[300,40,260]:[220,84,162]
   ;[a,b,c].forEach((s,i)=>{const x=106+i*174,h=(steps?73+i*78:bars[i]!)*(.6+.4*ease(seconds*1.8-i*.43))
    box(x,365-h,148,h,12,i===turn?gold:mint);txt(s,x+74,Math.min(338,365-h/2),21,dark,132)
    if(steps&&i===turn)person(x+72,362-h,1,.46,white)
    if(!steps)dot(x+74,335-h+wave*6,12,gold)})
   if(!steps)txt('Illustration · no live prices',360,400,20)
  }
 }
 g.restore()
 ;[a,b,c].forEach((s,i)=>{const x=23+i*227;box(x,440,218,65,23,turn===i?mint:'#06121fb0');txt(s,x+109,473,25,turn===i?dark:white,191)})
 g.restore()
}
