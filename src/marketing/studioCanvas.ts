// One animation timeline for playback and export. Positions are in a 720 × 540 artboard.
import type { Beat } from './course.ts'
type G = CanvasRenderingContext2D
const palette = [
 ['#092732','#165961','#5bffb5','#fbd47c'],['#221d41','#544985','#a2ceff','#ffad87'],
 ['#111a35','#145180','#79dcff','#ffc855'],['#31192f','#88384b','#ffcf8f','#ff8892'],
 ['#11241f','#226557','#9cf687','#ffda87'],
] as const
const ease = (x:number)=>1-Math.pow(1-Math.min(1,Math.max(0,x)),3)
export function illustrate(g:G,beat:Beat,seconds:number,index:number) {
 const {labels}=beat
 const [a,b,c]=labels.split('|') as [string,string,string]
 const seed=Array.from(beat.text.slice(0,40)).reduce((v,x)=>v+x.charCodeAt(0),index)
 const [ink,sky,mint,gold]=__STUDIO_TITLE__?['#0a2c21','#315c4b','#00e676','#d4b475']:palette[seed%palette.length]!
 const white='#fff9ec',dark='#101b2b'
 const p=seconds%6/6, wave=Math.sin(p*Math.PI*2), turn=Math.min(2,Math.floor(seconds/2))
 const box=(x:number,y:number,w:number,h:number,r:number,col:string)=>{g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=col;g.fill()}
 const dot=(x:number,y:number,r:number,col:string)=>{g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=col;g.fill()}
 const line=(x:number,y:number,u:number,v:number,col:string,w=5)=>{g.beginPath();g.lineCap='round';g.moveTo(x,y);g.lineTo(u,v);g.lineWidth=w;g.strokeStyle=col;g.stroke()}
 const txt=(s:string,x:number,y:number,size=26,color=white,max=200)=>{g.textAlign='center';g.textBaseline='middle';g.font='bold '+size+'px "Inter Variable",Arial,sans-serif';g.fillStyle=color;g.fillText(s,x,y,max)}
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
 // Amina's film-club project. Every cue advances with the playback clock.
 const phase=Math.min(5.95,seconds)
 const rise=(at:number)=>ease((phase-at)*1.6)
 const card=(x:number,y:number,w:number,h:number,color=white)=>{
  box(x+4,y+9,w,h,20,'#0003');box(x,y,w,h,20,color)
 }
 const tag=(s:string,x:number,y:number,w=220,color:string=mint)=>{
  card(x-w/2,y-32,w,64,color);txt(s,x,y,28,dark,w-20)
 }
 const poster=(x:number,y:number,clear:boolean)=>{
  card(x-110,y-133,220,266)
  box(x-94,y-117,188,93,12,dark)
  dot(x,y-72,32,gold)
  g.beginPath();g.moveTo(x-9,y-88);g.lineTo(x+17,y-72);g.lineTo(x-9,y-56);g.fillStyle=dark;g.fill()
  txt('FILM CLUB',x,y+6,28,dark)
  if(clear){box(x-93,y+34,186,68,8,mint);txt('Hall B · 6 PM',x,y+68,26,dark,172)}
  else{
   for(let j=0;j<3;j++)line(x-80,y+36+j*15,x+66-j*23,y+36+j*15,'#a0aeb4',6)
   txt('Hall B · 6 PM',x,y+102,14,dark)
  }
 }
 const check=(x:number,y:number,at:number)=>{
  const f=rise(at);if(!f)return
  dot(x,y,26*f,mint);line(x-12*f,y,x-3*f,y+10*f,dark,6);line(x-3*f,y+10*f,x+14*f,y-10*f,dark,6)
 }
 const actors=()=>{person(108,379,1,.92,mint);person(611,379,-1,.92,gold)}
 switch(index){
  case 0:
   actors();tag('4 PM',275,113+wave*6,141,white);tag('6 PM',448,113-wave*6,141,gold)
   tag('Which time?',301+58*rise(.6),223,262)
   if(phase>3){tag('Confirm first',383,315,234,white);check(507,307,3)}
   break
  case 1:{
   person(135,388,1,.97,mint)
   const minutes=Math.round(45*rise(.5))
   card(256,70,343,260)
   txt('ONE DRAFT BY 4 PM',427,114,23,dark,300)
   txt('3:'+String(minutes).padStart(2,'0'),427,200,74,dark,277)
   box(295,267,266,16,8,'#b9cbc9');box(295,267,266*rise(.5),16,8,sky)
   check(591,73,2);break
  }
  case 2:{
   const shift=rise(2.2)
   card(136,85,452,244,'#ddbc90')
   for(const x of [223,492])dot(x,226,10*rise(.55),dark)
   box(176,231+100*(1-shift),370,25,5,'#854c30')
   for(let k=0;k<6;k++){
    const f=rise(2.5+.3*k),h=78+k%3*15
    if(f>0)box(208+k*49,231-h-105*(1-f),40,h,4,[sky,mint,dark][k%3]!)
   }
   if(phase<2.2){
    const x=80+258*rise(1.3)
    box(x,200,96,50,12,gold);box(x+14,238,28,50,6,dark);line(x+96,225,x+139,225,white,9)
   }
   break
  }
  case 3:
   poster(195,207,true)
   for(let j=0;j<3;j++){
    const x=354+j*100,y=142-32*rise(.6*j)
    box(x,y,87,167,14,dark);box(x+7,y+12,73,141,8,white)
    txt('Hall B',x+43,y+48,20,dark,66);box(x+13,y+78,60,33,6,mint);txt('Book',x+43,y+95,19,dark)
    check(x+44,y+170,1.2+.75*j)
   }
   break
  case 4:
   person(135,389,1,.97,mint)
   ;['Campus clubs','Find the right room','Event posters'].forEach((s,j)=>{
    const y=106+102*j
    tag(s,457+100*(1-rise(j*.8)),y,314,turn===j?mint:white)
   });break
  case 5:
   actors()
   tag('Event planner?',373,118,269,gold)
   if(phase>1.5)tag('Poster designer',340,219,269,white)
   if(phase>3.4){tag('Got it!',395,318,165);check(493,316,3.4)}
   break
  case 6:
   poster(199,206,false);poster(519,206,true)
   g.strokeStyle=gold;g.lineWidth=8;g.beginPath();g.ellipse(519,274,110,51,0,0,Math.PI*2*rise(.4));g.stroke()
   txt('PRACTICE REDESIGN',360,388,23);break
  case 7:
   for(let j=0;j<2;j++){
    const n=j?4:2,y=140+j*142
    txt(j?'New':'First',86,y,26)
    for(let k=0;k<5;k++){
     const x=181+k*84
     dot(x,y,32,'#ffffff36')
     if(k<n)check(x,y,j*1.8+k*.37)
    }
    txt(n+'/5',628,y,34,mint)
   }
   txt('Found the venue within 10 seconds',360,51,26,white,570);break
  case 8:
   person(136,383,1,1,mint)
   ;['Group · Checklist','X · Walkthrough','LinkedIn · Case study'].forEach((s,j)=>{
    const y=105+j*102
    line(218,215,325,y,'#ffffff55')
    const f=(p*2+j/3)%1
    dot(218+107*f,215+(y-215)*f,9,gold)
    tag(s,486,y,320,turn===j?mint:white)
   });break
  case 9:
   ;['60 views','900 views'].forEach((s,j)=>{
    const y=111+151*j
    tag(s,185,y,214,white)
    line(301,y,404,y,gold)
    for(let k=0;k<3;k++)dot(423+k*77,y,28,j?'#ffffff30':rise(.6*k)>.5?mint:'#ffffff30')
    txt(j?'No enquiries':'3 enquiries',500,y+67,26)
   });break
  case 10:
   actors();tag('May I send it?',326,105,251)
   if(phase>1.7)tag('No thanks',396,204,226,white)
   if(phase>3.2)tag('Enjoy the film!',330,307,260,gold)
   break
  case 11:
   card(106,48,508,325)
   txt('PILOT AGREEMENT',360,97,28,dark,400)
   ;['1 poster · 2 sizes','1 revision · Friday','₦15,000 · agreed fee'].forEach((s,j)=>{
    txt(s,326,165+73*j,29,dark,336);check(541,165+73*j,.8*j+.4)
   });txt('Confirm the payment date',360,350,20,dark,400);break
  case 12:{
   person(116,378,1,.87,mint)
   card(236,75,356,263)
   txt('How to join the call',414,141,30,dark,315)
   for(let j=0;j<3;j++)line(282,201+36*j,282+rise(.5*j)*(219-41*j),201+36*j,sky,12)
   dot(533,78-42*(1-rise(2)),23,'#f45666')
   check(585,322,3)
   break
  }
  case 13:
   for(let j=0;j<3;j++){
    const x=148+211*j,y=295-70*j
    box(x-91,y,182,372-y,12,sky)
    tag(['Open licence','One guide','5 testers'][j]!,x,y-44,184,turn===j?mint:white)
    check(x,y+34,1.2*j+.3)
   }
   break
 }
 g.restore()
 ;[a,b,c].forEach((s,i)=>{const x=23+i*227;box(x,440,218,65,23,turn===i?mint:'#06121fb0');txt(s,x+109,473,25,turn===i?dark:white,191)})
 g.restore()
}
