import { WRAPPED_ART, WRAPPED_DOMAIN, WRAPPED_FONT, WRAPPED_LOGO, wrappedColors, type WrappedBook, type WrappedScene } from './wrapped2026Design.ts'

type Art={logo?:HTMLImageElement; photos:Partial<Record<keyof typeof WRAPPED_ART,HTMLImageElement>>; avatar?:HTMLImageElement}
type Params={book:WrappedBook; scenes:readonly WrappedScene[];avatarSrc?:string;reduced:boolean}
const loadImage=(src?:string)=>new Promise<HTMLImageElement|undefined>(done=>{
 if(!src)return done(undefined)
 const image=new Image()
 const finish=(value?:HTMLImageElement)=>{clearTimeout(timer);image.onload=image.onerror=null;done(value)}
 const timer=window.setTimeout(()=>finish(),3500)
 image.onload=()=>finish(image.naturalWidth?image:undefined)
 image.onerror=()=>finish()
 image.src=src
})
async function art(scenes:readonly WrappedScene[],avatarSrc?:string):Promise<Art>{
 const keys=[...new Set(scenes.flatMap(scene=>scene.art?[scene.art]:[]))]
 const [logo,avatar,pictures]=await Promise.all([
  loadImage(WRAPPED_LOGO),loadImage(avatarSrc),Promise.all(keys.map(async key=>[key,await loadImage(WRAPPED_ART[key])] as const)),
  document.fonts.load('760 120px "'+WRAPPED_FONT+'"').catch(()=>[]),
 ])
 return {logo,avatar,photos:Object.fromEntries(pictures)}
}
function fit(g:CanvasRenderingContext2D,im:HTMLImageElement,x:number,y:number,w:number,h:number) {
 const scale=Math.max(w/im.naturalWidth,h/im.naturalHeight),sw=w/scale,sh=h/scale
 g.drawImage(im,(im.naturalWidth-sw)/2,(im.naturalHeight-sh)/2,sw,sh,x,y,w,h)
}
function rounded(g:CanvasRenderingContext2D,x:number,y:number,w:number,h:number,r:number){
 g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r)
 g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()
}
function wrapped(g:CanvasRenderingContext2D,text:string,x:number,y:number,max:number,line:number,limit=3){
 const words=text.trim().split(/\s+/),lines:string[]=[];let curr=''
 for(const part of words){const next=curr?curr+' '+part:part;if(curr&&g.measureText(next).width>max){lines.push(curr);curr=part}else curr=next}
 if(curr)lines.push(curr)
 lines.slice(0,limit).forEach((s,i)=>g.fillText(i===limit-1&&lines.length>limit?s+'…':s,x,y+i*line,max))
}
function slow(t:number){return 1-Math.pow(1-Math.min(1,Math.max(0,t)),3)}
const face=(weight:number,size:number)=>weight+' '+size+'px "'+WRAPPED_FONT+'",system-ui,sans-serif'
function brand(g:CanvasRenderingContext2D,s:WrappedScene,a:Art,W:number,H:number,n:number,total:number,year:number){
 const p=wrappedColors[s.theme],margin=74
 g.fillStyle=p.ink
 if(a.logo){
  const width=172,height=width*a.logo.naturalHeight/a.logo.naturalWidth
  if(s.theme==='paper')g.filter='brightness(.47) saturate(.86)'
  g.drawImage(a.logo,margin,61,width,height)
  g.filter='none'
 }else{
  g.font=face(780,32);g.fillText('GRIND DISTRICT',margin,115)
 }
 let x=W-margin
 for(let i=total;i>=1;i--){
  const active=i===n,width=active?38:9
  x-=width;g.fillStyle=active?p.accent:p.edge
  rounded(g,x,95,width,9,4);g.fill();x-=10
 }
 g.fillStyle=p.dim;g.font=face(640,24);g.fillText(s.hero?'City yearbook '+year:s.label,margin,H-68)
 g.textAlign='right';g.fillStyle=p.ink;g.font=face(760,33);g.fillText(WRAPPED_DOMAIN,W-margin,H-68);g.textAlign='left'
}
function paint(g:CanvasRenderingContext2D,scene:WrappedScene,a:Art,H:number,index:number,count:number,progress:number,still=false,year=0) {
 const W=1080,p=wrappedColors[scene.theme],m=74,span=W-m*2,story=H===1920
 const reveal=still?1:slow(progress*8)
 g.fillStyle=p.base;g.fillRect(0,0,W,H)
 let titleSize=scene.hero?110:102
 g.font=face(760,titleSize)
 while(titleSize>68&&Math.max(g.measureText(scene.title).width,g.measureText(scene.accent).width)>span){
  titleSize-=2;g.font=face(760,titleSize)
 }
 let y=scene.hero?326:282
 g.save();g.translate(0,(1-reveal)*14);g.globalAlpha=.36+.64*reveal
 g.fillStyle=p.ink;g.fillText(scene.title,m,y)
 y+=titleSize
 g.fillStyle=p.accent;g.fillText(scene.accent,m,y)
 y+=74
 g.fillStyle=p.dim;g.font=face(450,37);wrapped(g,scene.detail,m,y,span,44,2)
 g.restore()
 let bottom=y+105
 if(scene.rhythm){
  const r=scene.rhythm, max=Math.max(1,...r.hours), cx=W/2,cy=bottom+290
  for(const [i,ms] of r.hours.entries()){
   const angle=i*Math.PI/12-Math.PI/2,outer=240,inner=outer-(ms?45+100*ms/max:14)
   g.strokeStyle=ms?'#f0ca7e':p.edge;g.lineWidth=19;g.beginPath();g.moveTo(cx+inner*Math.cos(angle),cy+inner*Math.sin(angle));g.lineTo(cx+outer*Math.cos(angle),cy+outer*Math.sin(angle));g.stroke()
  }
  g.textAlign='center';g.fillStyle=p.ink;g.font=face(730,36);g.fillText('RECORDED STUDY',cx,cy-12);g.font=face(760,44);g.fillText(r.ms<60000?(r.ms>0?'<1 min':'Not recorded'):Math.floor(r.ms/60000)+' min',cx,cy+43);g.textAlign='left'
  g.fillStyle=p.dim;g.font=face(450,28);wrapped(g,'Observed activity and quiz results, not a measurement of brain activity.',m,cy+292,span,35,2)
  bottom=cy+360
 }
 if(scene.facts.length){
  const c=(span-50)/scene.facts.length
  scene.facts.forEach((f,i)=>{
   const show=still?1:slow((progress-i*.045)*7),x=m+i*(c+25)
   g.save();g.globalAlpha=.4+.6*show;g.translate(0,(1-show)*12)
   g.fillStyle=p.accent;g.font=face(780,68);g.fillText(f.value,x,bottom+5,c)
   g.fillStyle=p.ink;g.font=face(690,32);wrapped(g,f.label,x,bottom+49,c,35,2)
   if(f.detail){g.fillStyle=p.dim;g.font=face(450,24);wrapped(g,f.detail,x,bottom+129,c,27,2)}
   g.restore()
  })
  bottom+=188
 }
 if(scene.moments.length){
  const row=story?222:188
  scene.moments.forEach((v,i)=>{
   const show=still?1:slow((progress-i*.055)*7),top=bottom+i*row
   g.save();g.globalAlpha=.4+.6*show;g.translate(0,(1-show)*12)
   g.fillStyle=p.accent;g.font=face(740,29);g.fillText(v.when,m,top)
   g.fillStyle=p.ink;g.font=face(690,43);wrapped(g,v.title,m,top+58,span,44,1)
   if(v.detail){g.fillStyle=p.dim;g.font=face(450,31);wrapped(g,v.detail,m,top+109,span,36,2)}
   g.restore()
  })
 }
 const photo=scene.art?a.photos[scene.art]:undefined
 const avatar=scene.showAvatar?a.avatar:undefined
 if(photo||avatar){
  const x=scene.hero?0:m,w=scene.hero?W:span
  const top=bottom+(story&&!scene.hero?72:15),h=H-top-128
  g.save();g.globalAlpha=.45+.55*reveal
  g.fillStyle='#0c362a';rounded(g,x,top,w,h,scene.hero?0:29);g.fill();g.clip()
  if(photo)fit(g,photo,x,top,w,h)
  if(avatar){
   const ah=Math.min(h*.88,story?550:360),aw=Math.min(ah*avatar.naturalWidth/avatar.naturalHeight,w*.42)
   const height=aw*avatar.naturalHeight/avatar.naturalWidth
   g.drawImage(avatar,x+w-aw-35,top+h-height,aw,height)
  }
  g.restore()
 }
 brand(g,scene,a,W,H,index,count,year)
}
const videoSeconds=(scenes:number)=>Math.max(13,Math.ceil(scenes*3.55))
export function wrappedVideoType():string|undefined{
 if(typeof MediaRecorder==='undefined'||!HTMLCanvasElement.prototype.captureStream)return undefined
 return ['video/mp4;codecs=avc1.42001f','video/mp4','video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'].find(type=>MediaRecorder.isTypeSupported(type))
}
export async function wrappedPng(input:Params,signal:AbortSignal):Promise<File>{
 const c=document.createElement('canvas');c.width=1080;c.height=1350
 const g=c.getContext('2d');if(!g)throw Error('This device could not draw the picture.')
 const scene=input.scenes.at(-1)
 if(!scene)throw Error('No yearbook scenes.')
 const a=await art([scene],input.avatarSrc);signal.throwIfAborted()
 paint(g,{...scene,detail:input.book.coverage+(input.book.rhythm?.peak?' · Study rhythm: '+input.book.rhythm.peak.split(' · ')[0]:'')},a,c.height,input.scenes.length,input.scenes.length,1,true,input.book.year)
 const img=await new Promise<Blob|null>(done=>c.toBlob(done,'image/png'))
 signal.throwIfAborted()
 if(!img)throw Error('Could not prepare the picture.')
 return new File([img],'grind-district-'+input.book.year+'-wrapped.png',{type:img.type})
}
export async function wrappedVideo(input:Params,signal:AbortSignal,onProgress:(value:number)=>void):Promise<File>{
 const type=wrappedVideoType()
 if(!type)throw Error('This browser cannot record the recap. You can still save the picture.')
 if(!input.scenes.length)throw Error('No yearbook scenes.')
 if(document.hidden)throw Error('Keep this tab open to make your video.')
 const images=await art(input.scenes,input.avatarSrc);signal.throwIfAborted()
 const canvas=document.createElement('canvas')
 canvas.width=matchMedia('(pointer:coarse)').matches?720:1080
 canvas.height=canvas.width*16/9
 const g=canvas.getContext('2d',{alpha:false});if(!g)throw Error('Could not draw the video.')
 g.scale(canvas.width/1080,canvas.height/1920)
 const stream=canvas.captureStream(24)
 const fps=1000/24,duration=videoSeconds(input.scenes.length)*1000
 let encoder:MediaRecorder
 try {encoder=new MediaRecorder(stream,{mimeType:type,videoBitsPerSecond:canvas.width===720?2_400_000:3_700_000})}
 catch(err){stream.getTracks().forEach(track=>track.stop());throw err}
 return new Promise<File>((resolve,reject)=>{
  const pieces:Blob[]=[]
  let settled=false, raf=0, limit=0, stopped=false,t0=0,lastTick=-Infinity
  const clean=()=>{cancelAnimationFrame(raf);clearTimeout(limit);signal.removeEventListener('abort',abort);document.removeEventListener('visibilitychange',visibility);stream.getTracks().forEach(track=>track.stop())}
  const fail=(err:unknown)=>{if(settled)return;settled=true;try{if(encoder.state!=='inactive')encoder.stop()}catch{/* already stopped */}clean();reject(err)}
  const abort=()=>fail(new DOMException('Video canceled','AbortError'))
  const visibility=()=>{if(document.hidden)fail(Error('Video paused because you left the tab. Open Wrapped and try again.'))}
  const draw=(elapsed:number)=>{
   const step=duration/input.scenes.length,i=Math.min(input.scenes.length-1,Math.floor(Math.max(0,elapsed)/step))
   paint(g,input.scenes[i]!,images,1920,i+1,input.scenes.length,(elapsed-i*step)/step,input.reduced,input.book.year)
  }
  const tick=(time:number)=>{
   if(!t0)t0=time
   const elapsed=time-t0
   if(elapsed-lastTick>=fps-3){draw(Math.min(elapsed,duration-1));lastTick=elapsed;onProgress(Math.min(1,elapsed/duration))}
   if(elapsed<duration){raf=requestAnimationFrame(tick)}
   else if(!stopped){stopped=true;encoder.stop()}
  }
  encoder.ondataavailable=e=>{if(e.data.size)pieces.push(e.data)}
  encoder.onerror=()=>fail(Error('Video could not be recorded. You can still save the picture.'))
  encoder.onstop=()=>{
   if(settled)return
   settled=true;clean()
   if(!pieces.length){reject(Error('The browser returned an empty video.'));return}
   const mp4=encoder.mimeType.includes('mp4')
   resolve(new File(pieces,'grind-district-'+input.book.year+'-wrapped.'+(mp4?'mp4':'webm'),{type:mp4?'video/mp4':'video/webm'}))
  }
  signal.addEventListener('abort',abort,{once:true});document.addEventListener('visibilitychange',visibility)
  try {draw(0);encoder.start(1000);raf=requestAnimationFrame(tick);limit=window.setTimeout(()=>fail(Error('Video preparation timed out on this device.')),duration+10000)}
  catch(err){fail(err)}
 })
}
