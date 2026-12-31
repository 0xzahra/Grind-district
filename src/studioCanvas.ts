// One animation timeline for playback and export. Positions are in a 720 × 540 artboard.
import type { Beat } from './studio.ts'
import { drawChainTypesOverlay, drawNarratedCutout, narratedSubjects } from './lessonSceneCutouts.ts'
import { drawWorkedCutaway } from './campusWorkedVisuals.ts'
import { drawCampusCandleChart } from './campusCandleChart.ts'
type G = CanvasRenderingContext2D
let lecturer:HTMLImageElement|undefined
function studioLecturer(){
 if(!lecturer&&typeof Image!=='undefined'){
  lecturer=new Image();lecturer.decoding='async';lecturer.src='/campus/mentor/rocketbox-mentor-full.webp'
 }
 return lecturer?.complete&&lecturer.naturalWidth>0?lecturer:undefined
}
const palette = [
 ['#092732','#165961','#5bffb5','#fbd47c'],['#221d41','#544985','#a2ceff','#ffad87'],
 ['#111a35','#145180','#79dcff','#ffc855'],['#31192f','#88384b','#ffcf8f','#ff8892'],
 ['#11241f','#226557','#9cf687','#ffda87'],
] as const
const ease = (x:number)=>1-Math.pow(1-Math.min(1,Math.max(0,x)),3)
export function illustrate(g:G,beat:Beat,seconds:number,index:number,studio=false,overlay=false,lessonId='') {
 if(overlay&&lessonId==='chainTypes'){drawChainTypesOverlay(g,beat,seconds);return}
 if (studio && beat.cutaway) {drawWorkedCutaway(g,beat.cutaway,seconds,beat.cutawayStage,overlay);return}
 if (beat.campusChart) {drawCampusCandleChart(g,seconds,beat.campusChart==='replay',false,overlay);return}
 if(overlay){drawNarratedCutout(g,beat,seconds);return}
 if(studio&&narratedSubjects(beat.text).length){
  drawNarratedCutout(g,beat,seconds)
  // Keep the same narrated cutouts in exports and on devices without the presenter.
  g.save();g.globalCompositeOperation='destination-over'
  const wash=g.createLinearGradient(0,0,720,540)
  wash.addColorStop(0,'#173f31');wash.addColorStop(.55,'#245340');wash.addColorStop(1,'#0a261d')
  g.fillStyle=wash;g.fillRect(0,0,720,540)
  g.strokeStyle='rgba(190,224,183,.10)';g.lineWidth=1
  for(let x=-540;x<720;x+=58){g.beginPath();g.moveTo(x,0);g.lineTo(x+540,540);g.stroke()}
  g.restore();return
 }
 const {scene,labels}=beat
 const [a,b,c]=labels.split('|') as [string,string,string]
 const seed=Array.from(beat.text.slice(0,40)).reduce((v,x)=>v+x.charCodeAt(0),index)
 const [ink,sky,mint,gold]=studio ? ['#0a2c21','#4c785e','#00e676','#f0cd8b'] : palette[seed%palette.length]!
 const white='#fff9ec',dark='#101b2b'
 const p=seconds%6/6, wave=Math.sin(p*Math.PI*2), turn=Math.floor(p*3)
 const box=(x:number,y:number,w:number,h:number,r:number,col:string)=>{g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=col;g.fill()}
 const dot=(x:number,y:number,r:number,col:string)=>{g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=col;g.fill()}
 const line=(x:number,y:number,u:number,v:number,col:string,w=5)=>{g.beginPath();g.lineCap='round';g.moveTo(x,y);g.lineTo(u,v);g.lineWidth=w;g.strokeStyle=col;g.stroke()}
 const txt=(s:string,x:number,y:number,size=26,color=white,max=200)=>{g.textAlign='center';g.textBaseline='middle';g.font='bold '+size+'px "Inter Variable",Arial,sans-serif';if(overlay&&color===white){g.strokeStyle='#123629';g.lineWidth=4;g.strokeText(s,x,y,max)}g.fillStyle=color;g.fillText(s,x,y,max)}
 const coin=(x:number,y:number)=>{dot(x,y+5,25,'#b97041');dot(x,y,25,gold);dot(x,y,18,'#f7a84b');txt('₦',x,y,23,dark)}
 const person=(x:number,y:number,facing:number,scale:number,accent:string)=>{
  // Only the instructor changes identity, not their classroom partner or pupil.
  // The portrait is an export of the same actor as the game. Fallback art remains available.
  if(studio&&((facing>0&&['desk','podium','wire','chat','shield'].includes(scene))||scene==='timer')){
   const figure=studioLecturer()
   if(figure){
    const h=303*scale,w=h*figure.naturalWidth/figure.naturalHeight
    g.save();g.fillStyle='#041e1966';g.beginPath();g.ellipse(x,y+1,w*.49,8,0,0,Math.PI*2);g.fill()
    g.drawImage(figure,x-w/2,y-h,w,h);g.restore();return
   }
  }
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
 if(overlay)g.clearRect(0,0,720,540)
 if(!overlay){
 const grad=g.createRadialGradient(365+wave*38,202,6,360,255,430);grad.addColorStop(0,sky);grad.addColorStop(1,ink)
 g.fillStyle=grad;g.fillRect(0,0,720,540)
 if(studio){
  // The field notes and films share the Studio Campus: limestone arcades,
  // tall emerald windows, champagne reveals and a tiled walk.
  const wall=g.createLinearGradient(0,0,720,320)
  wall.addColorStop(0,'#a88d5d');wall.addColorStop(.58,'#526751');wall.addColorStop(1,'#153a31')
  g.fillStyle=wall;g.fillRect(0,0,720,354)
  for(let i=0;i<6;i++){
   const x=10+i*118
   g.beginPath();g.moveTo(x,396);g.lineTo(x,184);g.arc(x+54,184,54,Math.PI,2*Math.PI);g.lineTo(x+108,396)
   g.closePath();g.fillStyle='#164539';g.fill()
   g.strokeStyle='#dcbe87';g.lineWidth=7;g.stroke()
   line(x+54,140,x+54,350,'#b69a6699',2);line(x,237,x+108,237,'#c6b38c66',2)
   line(x,184,x,388,'#f8f4e833',3)
  }
  g.fillStyle='#536353';g.fillRect(0,354,720,186)
  for(let j=-6;j<8;j++)line(360+j*62,354,360+j*184,540,'#cebfa356',2)
  for(const yy of [365,386,416,465,526])line(0,yy,720,yy,'#dfceaa44',2)
  g.fillStyle='#071e19a8';g.fillRect(0,0,720,540)
  line(18,14,702,14,'#d4b475ad',2)
 }
 for(let i=0;i<19;i++){
  const x=i*43-34+wave*6,y=318-(i*71+seed)%91
  box(x,y,42,392-y,2,'#04102433')
  for(let j=0;j<3;j++)box(x+10+j*9,y+13,4,10,1,'#ffe6b83a')
 }
 for(let i=0;i<20;i++)dot((i*119+seed)%720,30+(i*97)%235+wave*6,1+i%2,'#ffffff66')
 box(0,392,720,148,0,'#04152366')
 }
 g.save();g.translate(360,224);g.scale(.95+.05*ease(seconds*2),.95+.05*ease(seconds*2));g.translate(-360,-224)
 const stage=(x:number,i:number)=> {
  const y=205-12*Math.sin(6.28*p+i)
  box(x-76,y-75,152,166,22,'#04131a66');box(x-76,y-83,152,166,22,turn===i?mint:sky)
  for(let k=0;k<3;k++){box(x-51,y-48+k*40,102,26,7,dark);dot(x+32,y-35+k*40,5,k===turn?gold:mint)}
 }
 if(scene==='school'){
  const bounce=(j:number)=>Math.max(0,Math.sin((p*3-j)*Math.PI))*(turn===j?23:0)
  box(0,347,720,41,6,'#c38754');box(0,384,720,13,2,'#7b4c34')
  for(const x of [121,360,597])box(x-77,337,154,15,7,'#08162560')
  // Three objects land on the bench in the same order as the spoken words.
  g.save();g.translate(121,270-bounce(0));g.rotate(.38*wave)
  dot(0,0,75,'#2876de');dot(-7,-7,67,'#4bbaff')
  g.beginPath();g.arc(-81,0,81,-1.01,1.01);g.strokeStyle=white;g.lineWidth=9;g.stroke()
  dot(-31,-33,11,'#ffffff99');g.restore()
  const y=345-bounce(1)
  box(318,y-219,84,92,26,'#a12f42');box(334,y-201,52,57,18,ink)
  box(261,y-179,198,179,34,'#ab3340');box(269,y-184,182,175,32,'#ff5655')
  box(285,y-97,150,81,19,'#c52f49');box(291,y-90,138,62,16,'#f54350')
  line(294,y-115,426,y-115,white,6);box(396,y-118,13,27,6,gold)
  const tuck=a==='Ball'?0:.5-.5*Math.cos(p*2*Math.PI)
  g.save();g.translate(597-237*tuck,250-bounce(2)-108*tuck);g.rotate(.12*wave)
  g.scale(1-.34*tuck,1-.34*tuck)
  box(-77,-94,154,188,13,'#007e62');box(-64,-87,138,175,8,white)
  box(-77,-101,154,175,13,'#24db86');line(-57,-94,-57,68,'#008665',6)
  box(-38,-61,94,53,9,white);txt('ABC',9,-33,29,ink)
  g.restore()
 }else if(scene==='calendar'){
  // Days fill in from left to right. Wednesday can still count after a missed Tuesday.
  const gap=b==='Missed Tue'
  box(99,71,522,296,25,dark);box(99,60,522,294,25,white)
  box(99,60,522,68,20,sky);box(99,107,522,21,0,sky)
  for(const x of [154,566])box(x-7,42,14,40,7,gold)
  txt('THIS WEEK',360,95,26,white)
  for(let j=0;j<7;j++){
   const x=147+j*71,y=228,missed=gap&&j===1,k=ease((p*8-j)*1.6)
   txt('MTWTFSS'[j]!,x,164,23,ink)
   box(x-29,y-29,58,58,14,missed?'#fbd3c0':k?mint:'#dce6e7')
   if(missed)line(x-9,y,x+9,y,ink)
   else if(k){line(x-14,y,x-4,y+10*k,ink,6);line(x-4,y+10*k,x+14*k,y-11*k,ink,6)}
  }
  txt(a==='10 minutes'?Math.min(7,Math.floor(p*8)+1)*10+' min':[a,b,c][turn]!,360,304,30,ink,430)
 }else if(scene==='desk'){
  // The current action is written and checked off on a notebook.
  person(122,392,1,1.12,mint)
  box(243,58,397,318,26,dark);box(243,47,397,315,26,white)
  for(let j=0;j<7;j++)box(232,83+j*39,36,11,5,gold)
  for(const [j,label] of [a,b,c].entries()){
   const y=117+j*83,k=ease((p*3-j)*1.9)
   box(286,y-18,36,36,9,k?mint:'#d9e2e3')
   if(k){line(294,y,303,y+8*k,ink,5);line(303,y+8*k,314,y-8*k,ink,5)}
   txt(label,465,y,29,ink,235)
   line(338,y+29,591,y+29,'#d3dfe2',3)
  }
  const u=596,v=126+turn*83+wave*6
  line(u,v,u+30,v-58,gold,16);dot(u,v,6,ink);line(u+27,v-52,u+34,v-64,ink,15)
 }else if(scene==='timer'){
  const cx=340,cy=205,angle=p*Math.PI*2-Math.PI/2
  dot(cx,cy,166,dark);dot(cx,cy,148,ink)
  g.beginPath();g.arc(cx,cy,147,-Math.PI/2,angle);g.strokeStyle=mint;g.lineWidth=12;g.stroke()
  for(let j=0;j<12;j++){
   const r=j*Math.PI/6
   dot(cx+122*Math.sin(r),cy+122*Math.cos(r),j%3?3:6,white)
  }
  line(cx,cy,cx+99*Math.cos(angle),cy+99*Math.sin(angle),gold,8)
  dot(cx,cy,12,gold)
  box(239,238,202,49,16,dark);txt([a,b,c][turn]!,cx,263,25,white,182)
  person(587,393,-1,.86,mint)
 }else if(scene==='energy'){
  if(b==='Breathe'){
   for(let j=3;j>=1;j--)dot(360,203,61+j*(31+8*wave),mint+'33')
   dot(360,203,80+wave*14,mint)
   txt(Math.cos(2*Math.PI*p)>=0?'Inhale':'Exhale',360,203,29,dark)
  }else{
   person(113,391,1,1.01,mint);person(602,391,-1,1.01,gold)
   box(222,134,269,130,22,white);box(489,171,17,57,6,white);box(233,145,247,108,14,ink)
   for(let j=0;j<5;j++)box(244+46*j,155,40,88,6,j<1+Math.round(2+2*wave)?mint:sky)
   txt([a,b,c][turn]!,360,310,28,white,260)
  }
 }else if(scene==='podium'){
  // A stage, a speaker and a sound trace with a deliberate rest.
  g.beginPath();g.moveTo(300,0);g.lineTo(418,0);g.lineTo(585,390);g.lineTo(132,390);g.closePath()
  g.fillStyle=gold+'30';g.fill()
  person(326,381,1,1.05,mint)
  box(241,304,224,93,10,dark);box(221,283,264,28,9,gold)
  line(430,278,448,205,white,6);line(448,205,406,181,white,6)
  line(416,185,398,175,dark,19);dot(393,172,13,gold)
  const rest=b==='Pause'&&turn===1
  for(let j=0;j<11;j++){
   const h=rest?2:6+Math.abs(Math.sin(j*.72+p*26))*Math.sin((j+1)*Math.PI/12)*(beat.heading.includes('voice')?[18,62,28][turn]!:44)
   line(488+j*16,160-h,488+j*16,160+h,mint,8)
  }
  if(rest)txt('Pause',568,109,24,gold)
  for(let j=0;j<9;j++)dot(43+j*80,427+6*Math.sin(p*6.28+j),38,dark)
 }else if(scene==='signal'){
  const values=[100,94,96,79,84,69,60]
  for(const v of [100,80,60]){
   const y=89+(100-v)*5.8
   line(124,y,632,y,'#ffffff40',3);txt(String(v),75,y,22)
  }
  const point=Math.min(6,p*9)
  for(let j=1;j<=Math.ceil(point);j++){
   const k=Math.min(1,point-j+1),v=values[j-1]!,u=v+(values[j]!-v)*k
   const x=131+(j-1)*80,y=89+(100-v)*5.8
   line(x,y,x+80*k,89+(100-u)*5.8,u>v?mint:'#ff9487',7)
  }
  if(point>=6){dot(611,321,11,gold);txt('−40%',579,263,30,gold)}
  txt('Practice price',360,387,23)
 }else if(scene==='wire'||scene==='chain'){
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
 }else if(scene==='network'){
  // Peer-to-peer topology: no central controller, each node stores a copy.
  const points=[[360,98],[185,323],[535,323]] as const
  for(let j=0;j<3;j++){
   const [x,y]=points[j]!,[u,v]=points[(j+1)%3]!
   line(x,y,u,v,'#d4b475',6)
   const q=(p+j/3)%1;dot(x+(u-x)*q,y+(v-y)*q,9,mint)
  }
  for(let j=0;j<3;j++){
   const [x,y]=points[j]!
   box(x-66,y-43,132,86,14,'#0d3025')
   for(let k=0;k<3;k++){box(x-45,y-23+k*18,90,13,3,'#b4d7ba');dot(x+32,y-17+k*18,3,'#0f553d')}
   txt('Node '+['A','B','C'][j],x,y+64,24,white,132)
  }
  txt('Shared copies · no central controller',360,422,24,white,620)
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
    if(steps&&i===turn)person(x+72,362-h,1,.43,white)
    if(!steps)dot(x+74,335-h+wave*6,12,gold)})
   if(!steps)txt('Illustration · no live prices',360,400,20)
  }
 }
 g.restore()
 // Venn labels already appear inside the diagram; avoid a redundant second row.
 if(!overlay&&(!studio||!['venn','network'].includes(scene))) [a,b,c].forEach((s,i)=>{const x=23+i*227;box(x,440,218,65,23,turn===i?mint:'#06121fb0');txt(s,x+109,473,25,turn===i?dark:white,191)})
 g.restore()
}
