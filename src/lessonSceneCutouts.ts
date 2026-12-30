import type { Beat } from './studio.ts'

// Actual locally hosted brand marks, not generated lookalikes. Each selected logo
// appears only when that named network is stated in the current narration beat.
const coins = [
 ['Bitcoin','BTC','btc.png',/\bBitcoin\b|\bBTC\b/i],
 ['Ethereum','ETH','eth.png',/\bEthereum\b|\bETH\b/i],
 ['Litecoin','LTC','ltc.png',/\bLitecoin\b|\bLTC\b/i],
 ['Monero','XMR','xmr.png',/\bMonero\b|\bXMR\b/i],
 ['Solana','SOL','sol.png',/\bSolana\b|\bSOL\b/],
 ['BNB Chain','BNB','bnb.png',/\bBNB\b/i],
 ['NEAR','NEAR','near.png',/\bNEAR\b/],
 ['Arbitrum','ARB','arb.png',/\bArbitrum\b/i],
 ['Optimism','OP','op.png',/\bOptimism\b/],
 ['Base','BASE','base.svg',/\bBase (?:chain|network|rollup|layer)|\bon Base\b/i],
 ['Dogecoin','DOGE','doge.png',/\bDogecoin\b|\bDOGE\b/i],
 ['Avalanche','AVAX','avax.png',/\bAvalanche\b|\bAVAX\b/i],
 ['Polygon','POL','pol.png',/\bPolygon\b/i],
] as const
export const spokenCoinMarks=(line:string)=>coins.filter(c=>c[3].test(line))
const cache=new Map<string,HTMLImageElement>()
function image(name:string){let im=cache.get(name);if(!im&&typeof Image!=='undefined'){im=new Image();im.decoding='async';im.src=name.startsWith('brands/')?'/campus/'+name:'/coins/'+name;cache.set(name,im)}return im}
const projectMarks=[['Hyperledger Fabric','fabric',/Hyperledger Fabric/i],['Energy Web','energyweb',/Energy Web/i],['Corda','corda',/Corda/i],['Dragonchain','dragonchain',/Dragonchain/i]] as const
export async function warmLessonMarks(beat:Beat){const names=[...spokenCoinMarks(beat.text).map(c=>c[2]),...projectMarks.filter(([, ,pattern])=>pattern.test(beat.text)).map(([,file])=>'brands/'+file+'.png')];await Promise.all(names.map(name=>image(name)?.decode().catch(()=>undefined)))}
// Open educational drawings. No data, generated network logos, or labels from a different beat.
export function drawChainTypesOverlay(g:CanvasRenderingContext2D,beat:Beat,seconds:number){
 const text=beat.text,marks=spokenCoinMarks(text), ink='#113b2b',light='#fff9ed',mint='#b7ffce',gold='#f8d38c'
 const label=(v:string,x:number,y:number,size=27,color=light)=>{g.font=`750 ${size}px system-ui,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=5;g.strokeStyle='#0d3027';g.strokeText(v,x,y,680);g.fillStyle=color;g.fillText(v,x,y,680)}
 const line=(x:number,y:number,u:number,v:number,color=gold)=>{g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.lineWidth=5;g.strokeStyle=color;g.lineCap='round';g.stroke()}
 const disk=(x:number,y:number,r:number,fill:string)=>{g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=fill;g.fill()}
 function mark(x:number,y:number,r:number,name:string,file:string){const im=image(file);if(im?.complete&&im.naturalWidth){const scale=Math.min(r*2/im.naturalWidth,r*2/im.naturalHeight),w=im.naturalWidth*scale,h=im.naturalHeight*scale;g.save();g.shadowColor='#061b1670';g.shadowBlur=12;g.shadowOffsetY=6;g.drawImage(im,x-w/2,y-h/2,w,h);g.restore()}else label(name,x,y,30);}
 const brand=(x:number,y:number,w:number,h:number,filename:string,title:string)=>{const im=image('brands/'+filename+'.png');if(im?.complete&&im.naturalWidth){const scale=Math.min(w/im.naturalWidth,h/im.naturalHeight),iw=im.naturalWidth*scale,ih=im.naturalHeight*scale;g.save();g.shadowColor='#fff9edb0';g.shadowBlur=10;g.drawImage(im,x-iw/2,y-ih/2,iw,ih);g.restore()}else label(title,x,y,25)}
 const reveal=(x:number,y:number,i:number,paint:()=>void)=>{const scale=.94+.06*Math.min(1,Math.max(0,(seconds-i*.13)*2));g.save();g.translate(x,y);g.scale(scale,scale);g.translate(-x,-y);paint();g.restore()}
 g.clearRect(0,0,720,540);g.save()
 if(/public \(permissionless\)/i.test(text)&&marks.length){
  label('PUBLIC · PERMISSIONLESS',360,66,34,mint)
  const list=marks.slice(0,4)
  for(const [i,[name,,file]] of list.entries()){const x=95+i*(530/Math.max(1,list.length-1)),y=210+Math.sin(Math.min(3,seconds)*2+i)*5;reveal(x,y,i,()=>mark(x,y,67,name,file));label(name,x,305,22);}
  label('Anyone can join',360,380,32,gold);if(marks.some(m=>m[1]==='XMR'))label('Monero adds privacy, not private membership.',360,426,24)
 }else if(/private \(permissioned\)|Hyperledger Fabric/i.test(text)){
  label('PRIVATE · PERMISSIONED',360,62,34,mint)
  for(const x of [195,360,525]){line(360,270,x,160);disk(x,160,48,ink);g.strokeStyle=mint;g.lineWidth=5;g.stroke();label('Node',x,160,24)}
  disk(360,270,58,ink);label('Access',360,270,25,gold);brand(360,385,340,76,'fabric','Hyperledger Fabric');label('Approved participants only',360,462,24)
 }else if(/consortium|hybrid|Dragonchain|Energy Web|Corda/i.test(text)){
  label('CONSORTIUM                           HYBRID',360,63,30,mint)
  const p=[[115,185],[245,185],[180,290]];for(let i=0;i<p.length;i++){const [x,y]=p[i]!,[u,v]=p[(i+1)%p.length]!;line(x,y,u,v);disk(x,y,40,ink);label(['Org A','Org B','Org C'][i]!,x,y,19)}
  disk(471,238,70,ink);disk(565,238,70,'#5f9f85');label('Private',455,236,24);label('Public',580,236,24);label('Shared governance',180,376,25);label('Mixed access',530,376,25)
  brand(108,438,92,74,'energyweb','Energy Web');brand(255,438,155,75,'corda','Corda');brand(535,438,250,78,'dragonchain','Dragonchain')
 }else{
  const ticket=/ticket|school/i.test(text)
  label(ticket?'WHO CAN CHECK A TICKET?':'WHO CONTROLS THE SHARED RECORD?',360,62,31,mint)
  const labels=ticket?['Anyone reads','School issues','Issuer validates']:['Add institutions','Remove a compromised issuer','Handle appeals']
  for(const [i,s] of labels.entries()){const x=125+i*235;disk(x,230,65,ink);label(String(i+1),x,230,40,gold);label(s,x,339,21)}
  label(ticket?'Public reading ≠ public writing':'Permissions differ by action',360,425,27,gold)
 }
 g.restore()
}

// For an unauthored beat, show only objects the sentence actually names. Do not
// imply a fabricated price path, percentage split, transaction result, or grading
// answer merely because the course generally uses that diagram.
const subjects = [
 ['phone',/\b(?:phone|smartphone|mobile device)\b/i],['server',/\b(?:server|cloud server|host)\b/i],['computer',/\b(?:computer|laptop|desktop|device)\b/i],
 ['ledger',/\b(?:ledger|blockchain|block explorer|nodes?|blocks?)\b/i],['lock',/\b(?:password|private key|recovery phrase|security|custody|wallet|encryption)\b/i],
 ['document',/\b(?:file|document|invoice|contract|report|records?|evidence|statement|source|paper)\b/i],
 ['chart',/\b(?:chart|candle|candlestick|wick|market chart|graph)\b/i],['clock',/\b(?:time|minute|deadline|hour|day|week|schedule)\b/i],
 ['people',/\b(?:people|team|customer|community|organisation|student|client|company|founder|worker)\b/i],
 ['money',/\b(?:money|cash|fee|income|cost|price|profit|loss|budget|payment|salary|wage|balance)\b/i],
 ['network',/\b(?:internet|network|protocol|packet|connection|peer.to.peer|transfer)\b/i],['check',/\b(?:verify|check|review|compare|test|validate|approve|decision)\b/i],
 ['brain',/\b(?:AI|agent|model|reasoning|memory|prompt|automation)\b/i],
] as const
export function narratedSubjects(line:string){return subjects.flatMap(([kind,pattern])=>{const m=pattern.exec(line);return m?[{kind,label:m[0]}]:[]}).slice(0,3)}
export function drawNarratedCutout(g:CanvasRenderingContext2D,beat:Beat,seconds:number){
 g.clearRect(0,0,720,540);g.save();g.lineJoin='round';g.lineCap='round'
 const paper='#fff8dd',green='#b0f1c8',gold='#f5c773',ink='#153b2b'
 const txt=(v:string,x:number,y:number,size:number)=>{g.font=`800 ${size}px system-ui,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.strokeStyle=ink;g.lineWidth=5;g.strokeText(v,x,y,690);g.fillStyle=paper;g.fillText(v,x,y,690)}
 const markLine=(pts:number[][],c=green,w=8)=>{g.beginPath();for(const [i,p] of pts.entries()){if(i)g.lineTo(p[0]!,p[1]!);else g.moveTo(p[0]!,p[1]!)}g.strokeStyle=c;g.lineWidth=w;g.stroke()}
 const rect=(x:number,y:number,w:number,h:number,r:number,c:string)=>{g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=c;g.fill();g.strokeStyle=ink;g.lineWidth=3;g.stroke()}
 const circle=(x:number,y:number,r:number,c:string)=>{g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=c;g.fill();g.strokeStyle=ink;g.lineWidth=3;g.stroke()}
 const shown=narratedSubjects(beat.text),logos=spokenCoinMarks(beat.text)
 const count=shown.length
 function icon(k:string){switch(k){
 case 'phone': rect(-37,-69,74,138,15,ink);rect(-30,-58,60,108,8,green);circle(0,59,4,paper);break
 case 'server': for(let y=-58;y<60;y+=43){rect(-65,y,130,34,7,ink);markLine([[-49,y+16],[18,y+16]],paper,4);circle(47,y+17,6,gold)}break
 case 'computer': rect(-75,-58,150,95,10,ink);rect(-65,-48,130,75,4,green);markLine([[0,37],[0,65],[-44,65],[44,65]],gold,8);break
 case 'ledger': for(let i=-1;i<2;i++){rect(i*48-30,-45+i*10,59,84,9,i===0?gold:green);markLine([[i*48-18,-12+i*10],[i*48+15,-12+i*10]],ink,5)}break
 case 'lock': g.strokeStyle=gold;g.lineWidth=13;g.beginPath();g.arc(0,-30,35,Math.PI,2*Math.PI);g.stroke();rect(-55,-28,110,91,15,green);circle(0,7,11,ink);markLine([[0,15],[0,35]],ink,8);break
 case 'document': rect(-50,-65,100,130,10,paper);for(let y=-36;y<42;y+=22)markLine([[-33,y],[33,y]],ink,5);break
 case 'chart': markLine([[-70,-64],[-70,65],[70,65]],paper,7);for(const [i,h] of [25,58,40].entries()){const x=-38+i*40;markLine([[x,-h-10],[x,40]],gold,4);rect(x-9,-h,18,h+10,2,green)}break
 case 'clock': circle(0,0,65,paper);markLine([[0,-43],[0,0],[28,25]],ink,9);break
 case 'people': for(const [x,y] of [[-45,6],[45,6],[0,-15]]){circle(x,y-29,19,x===0?gold:green);rect(x-23,y-4,46,47,15,x===0?gold:green)}break
 case 'money': for(const x of [-28,13,41]){circle(x,x*.18,38,gold);circle(x,x*.18,28,paper)}break
 case 'network': {const a=[[-55,38],[0,-58],[55,38]];for(const [i,p] of a.entries()){const q=a[(i+1)%a.length]!;markLine([p,q],gold,7)}for(const [x,y] of a)circle(x!,y!,24,green);break}
 case 'check': circle(0,0,64,green);markLine([[-30,0],[-9,20],[34,-27]],ink,12);break
 case 'brain': rect(-60,-52,120,104,20,ink);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)circle(i*38,j*30,8,green);break
 }}
 if(count){for(const [i,o] of shown.entries()){const x=360+(i-(count-1)/2)*205,y=244+Math.sin(Math.min(seconds,3)*2+i)*4;g.save();g.translate(x,y);icon(o.kind);g.restore();txt(o.label,x,y+102,25)}}
 else if(!logos.length){const phrase=beat.text.split(/(?<=[.!?;])\s+/u)[0]??beat.heading;const words=phrase.split(/\s+/).slice(0,9),lines=[words.slice(0,5).join(' '),words.slice(5).join(' ')].filter(Boolean);for(const [i,l] of lines.entries())txt(l,360,230+i*48,34)}
 // With explicitly named networks use exact official marks; no unknown aliases.
 if(logos.length){const names=logos.slice(0,4);for(const [i,[name,,file]] of names.entries()){const x=360+(i-(names.length-1)/2)*145,y=count?103:220,im=image(file);if(im?.complete&&im.naturalWidth)g.drawImage(im,x-47,y-47,94,94);txt(name,x,y+71,22)}}
 g.restore()
}
