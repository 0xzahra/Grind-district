import { WRAPPED_CITY, WRAPPED_DOMAIN, WRAPPED_LOGO, wrappedColors, type WrappedBook, type WrappedScene } from './wrapped2026Design.ts'

type Art={logo?:HTMLImageElement; city?:HTMLImageElement; avatar?:HTMLImageElement}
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
async function art(avatarSrc?:string):Promise<Art>{
 const [logo,city,avatar]=await Promise.all([loadImage(WRAPPED_LOGO),loadImage(WRAPPED_CITY),loadImage(avatarSrc)])
 return {logo,city,avatar}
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
function backdrop(g:CanvasRenderingContext2D,scene:WrappedScene,a:Art,W:number,H:number,phase:number){
 const p=wrappedColors[scene.theme]
 const fill=g.createLinearGradient(0,0,W,H)
 fill.addColorStop(0,p.base);fill.addColorStop(.65,p.shade);fill.addColorStop(1,p.base)
 g.fillStyle=fill;g.fillRect(0,0,W,H)
 if(scene.showCity&&a.city){
  g.save();g.globalAlpha=.36
  g.beginPath();g.rect(0,H*.53,W,H*.47);g.clip()
  const drift=phase*35
  fit(g,a.city,-14-drift,H*.53-12,W+64,H*.47+22);g.restore()
  const fade=g.createLinearGradient(0,H*.52,0,H);fade.addColorStop(0,p.base);fade.addColorStop(.68,p.base+'38');fade.addColorStop(1,p.base);g.fillStyle=fade;g.fillRect(0,H*.5,W,H*.5)
 }
 g.save();g.globalAlpha=.16;g.strokeStyle=p.edge;g.lineWidth=2
 const originX=W*.86+Math.sin(phase*.8)*38,originY=H*.26
 for(let i=0;i<13;i++){g.beginPath();g.ellipse(originX,originY,139+i*38,57+i*25,-.54+phase*.08,0,Math.PI*2);g.stroke()}
 g.restore()
 g.save();g.globalAlpha=.15;g.strokeStyle=p.edge;g.lineWidth=2
 for(let i=0;i<18;i++){const x=18+(i*153)%W;const y=78+i*H/19;g.beginPath();g.moveTo(x-7,y);g.lineTo(x+7,y);g.moveTo(x,y-7);g.lineTo(x,y+7);g.stroke()}
 g.restore()
}
function brand(g:CanvasRenderingContext2D,s:WrappedScene,a:Art,W:number,H:number,n:number,total:number){
 const p=wrappedColors[s.theme]
 g.fillStyle=p.ink
 if(a.logo){
  // A dark neutral plaque maintains contrast for the unchanged green game logo.
  g.fillStyle='#0d241e';rounded(g,65,64,192,127,15);g.fill()
  const width=158,height=158*a.logo.naturalHeight/a.logo.naturalWidth
  g.drawImage(a.logo,82,65+(127-height)/2,width,height)
 }else{
  g.font='800 27px system-ui,sans-serif';g.fillText('GRIND',65,105);g.fillText('DISTRICT',65,139)
 }
 g.textAlign='right';g.fillStyle=p.dim;g.font='700 23px system-ui,sans-serif'
 g.fillText('2026 YEARBOOK',W-67,102)
 g.font='400 21px system-ui,sans-serif';g.fillText(String(n).padStart(2,'0')+' / '+String(total).padStart(2,'0'),W-67,139);g.textAlign='left'
 g.globalAlpha=.65;g.fillStyle=p.edge;g.fillRect(67,H-145,W-134,1);g.globalAlpha=1
 g.fillStyle=p.ink;g.font='700 34px system-ui,sans-serif';g.fillText(WRAPPED_DOMAIN,67,H-85)
}
function paint(g:CanvasRenderingContext2D,scene:WrappedScene,a:Art,H:number,index:number,count:number,progress:number,still=false) {
 const W=1080,p=wrappedColors[scene.theme],sceneIn=still?1:slow(progress*6)
 backdrop(g,scene,a,W,H,still?0:progress)
 brand(g,scene,a,W,H,index,count)
 g.save();g.strokeStyle=p.edge;g.globalAlpha=.45;g.lineWidth=2
 rounded(g,26,26,W-52,H-52,36);g.stroke();g.restore()
 const margin=70
 g.save();g.translate(0,(1-sceneIn)*26);g.globalAlpha=still?1:.35+.65*sceneIn
 g.fillStyle=p.accent;g.font='700 26px system-ui,sans-serif';g.fillText(scene.eyebrow,margin,257)
 let cursor=318
 if(scene.showYear){
  g.fillStyle=p.accent;g.font='900 290px system-ui,sans-serif';g.textBaseline='top';g.fillText('2026',margin,278,W-margin*2)
  g.textBaseline='alphabetic';cursor=584
 }
 g.fillStyle=p.ink;g.font=(scene.showYear?'italic 77px Georgia,serif':'700 82px Georgia,serif');wrapped(g,scene.title,margin,cursor,W-margin*2,91,2)
 const titleHeight=scene.title.length>21?176:91
 let y=cursor+titleHeight
 g.fillStyle=p.dim;g.font='400 30px system-ui,sans-serif';wrapped(g,scene.detail,margin,y,W-margin*2,41,2)
 g.restore();y+=105
 if(scene.facts.length){
  const row=H===1350?132:Math.min(220,(H-y-210)/Math.max(1,scene.facts.length))
  scene.facts.forEach((f,i)=>{
   const enter=still?1:slow((progress-i*.09)*5),top=y+i*row+(1-enter)*26
   g.save();g.globalAlpha=still?1:.4+.6*enter
   g.strokeStyle=p.edge;g.lineWidth=1;g.globalAlpha*=.63;g.beginPath();g.moveTo(margin,top);g.lineTo(W-margin,top);g.stroke();g.globalAlpha=still?1:.4+.6*enter
   g.fillStyle=p.accent;g.font='800 58px system-ui,sans-serif';g.fillText(f.value,margin,top+69,215)
   g.fillStyle=p.ink;g.font='700 36px system-ui,sans-serif';wrapped(g,f.label,margin+251,top+58,W-margin*2-251,35,1)
   if(f.detail){g.fillStyle=p.dim;g.font='400 25px system-ui,sans-serif';wrapped(g,f.detail,margin+251,top+96,W-margin*2-251,29,1)}
   g.restore()
  })
 }
 if(scene.moments.length){
  const row=Math.min(240,(H-y-215)/scene.moments.length)
  scene.moments.forEach((m,i)=>{
   const enter=still?1:slow((progress-i*.1)*5),top=y+i*row+(1-enter)*25
   g.save();g.globalAlpha=.4+.6*enter;g.strokeStyle=p.edge;g.lineWidth=1;g.beginPath();g.moveTo(margin,top);g.lineTo(W-margin,top);g.stroke()
   g.fillStyle=p.accent;g.font='700 27px system-ui,sans-serif';g.fillText(m.when,margin,top+45,W-margin*2)
   g.fillStyle=p.ink;g.font='700 44px Georgia,serif';wrapped(g,m.title,margin,top+104,W-margin*2,47,1)
   if(m.detail){g.fillStyle=p.dim;g.font='400 28px system-ui,sans-serif';wrapped(g,m.detail,margin,top+150,W-margin*2,32,2)}g.restore()
  })
 }
 if(a.avatar&&scene.showAvatar){
  const width=scene.showYear?442:H===1350?180:252, height=scene.showYear?490:H===1350?225:286
  const x=scene.showYear?W-width-77:W-width-68, top=H-height-165+(1-sceneIn)*26
  // avatar is optional and appears only if the citizen deliberately includes it.
  g.save();g.strokeStyle=p.edge;g.lineWidth=2;rounded(g,x,top,width,height,33);g.stroke();g.clip()
  g.globalAlpha=.92;fit(g,a.avatar,x,top,width,height);g.restore()
 }
}
const videoSeconds=(scenes:number)=>Math.max(13,Math.ceil(scenes*3.55))
export function wrappedVideoType():string|undefined{
 if(typeof MediaRecorder==='undefined'||!HTMLCanvasElement.prototype.captureStream)return undefined
 return ['video/mp4;codecs=avc1.42001f','video/mp4','video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'].find(type=>MediaRecorder.isTypeSupported(type))
}
export async function wrappedPng(input:Params,signal:AbortSignal):Promise<File>{
 const c=document.createElement('canvas');c.width=1080;c.height=1350
 const g=c.getContext('2d');if(!g)throw Error('This device could not draw the picture.')
 const a=await art(input.avatarSrc);signal.throwIfAborted()
 const scene=input.scenes.at(-1)
 if(!scene)throw Error('No yearbook scenes.')
 paint(g,{...scene,detail:input.book.coverage},a,c.height,input.scenes.length,input.scenes.length,1,true)
 const img=await new Promise<Blob|null>(done=>c.toBlob(done,'image/png'))
 signal.throwIfAborted()
 if(!img)throw Error('Could not prepare the picture.')
 return new File([img],'grind-district-2026-wrapped.png',{type:img.type})
}
export async function wrappedVideo(input:Params,signal:AbortSignal,onProgress:(value:number)=>void):Promise<File>{
 const type=wrappedVideoType()
 if(!type)throw Error('This browser cannot record the recap. You can still save the picture.')
 if(!input.scenes.length)throw Error('No yearbook scenes.')
 if(document.hidden)throw Error('Keep this tab open to make your video.')
 const images=await art(input.avatarSrc);signal.throwIfAborted()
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
   paint(g,input.scenes[i]!,images,1920,i+1,input.scenes.length,(elapsed-i*step)/step,input.reduced)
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
   resolve(new File(pieces,'grind-district-2026-wrapped.'+(mp4?'mp4':'webm'),{type:mp4?'video/mp4':'video/webm'}))
  }
  signal.addEventListener('abort',abort,{once:true});document.addEventListener('visibilitychange',visibility)
  try {draw(0);encoder.start(1000);raf=requestAnimationFrame(tick);limit=window.setTimeout(()=>fail(Error('Video preparation timed out on this device.')),duration+10000)}
  catch(err){fail(err)}
 })
}
