import { illustrate } from './studioCanvas.ts'
import type { Film } from './course.ts'
export const readingTime = (s:string) => Math.max(4.5,s.split(/\s+/).length*.37+.9)
const formats=['video/mp4;codecs=avc1.42E01F','video/webm;codecs=vp8','video/mp4','video/webm']
function caption(g:CanvasRenderingContext2D,text:string,y:number,max:number,size:number,color:string) {
 for(;size>=18;size--){
  g.font='bold '+size+'px "Inter Variable",Arial,sans-serif'
  const lines:string[]=[]
  let line=''
  for(const word of text.split(/\s+/)){
   if(line&&g.measureText(line+' '+word).width>620){lines.push(line);line=''}
   line+=(line?' ':'')+word
  }
  lines.push(line)
  if(lines.length*size*1.24>max)continue
  g.textAlign='left';g.textBaseline='top';g.fillStyle=color
  lines.forEach((l,k)=>g.fillText(l,50,y+k*size*1.24,620))
  return
 }
 throw Error('This caption is too long to export.')
}

// Render original illustrations, captions and logo on the device.
export async function movie(film:Film,one:number|null,signal:AbortSignal,progress:(label:string)=>void):Promise<File>{
 if(typeof MediaRecorder==='undefined'||!HTMLCanvasElement.prototype.captureStream)throw Error('Video export needs a current version of Safari, Chrome or Firefox.')
 const type=formats.find(t=>MediaRecorder.isTypeSupported(t))
 if(!type)throw Error('This browser cannot record video. Try Safari or Chrome.')
 const canvas=document.createElement('canvas');canvas.width=720;canvas.height=1280
 const g=canvas.getContext('2d',{alpha:false})!
 const logo=new Image();logo.src='/brand/logo-new.webp'
 const stream=canvas.captureStream(24)
 const parts:Blob[]=[]
 let recorder:MediaRecorder|undefined,failed=false
 try{
  await Promise.all([logo.decode(),document.fonts.ready])
  const rec=recorder=new MediaRecorder(stream,{mimeType:type,videoBitsPerSecond:1800000})
  const stopped=new Promise<void>(resolve=>{rec.onstop=()=>resolve()})
  rec.ondataavailable=e=>{if(e.data.size)parts.push(e.data)}
  rec.onerror=()=>{failed=true}
  const first=one??0,last=one??film.beats.length-1
  for(let i=first;i<=last;i++){
   signal.throwIfAborted()
   const beat=film.beats[i]!,duration=readingTime(beat.text)
   progress('Making video · '+(i-first+1)+' / '+(last-first+1))
   const draw=(t:number)=>{
    g.fillStyle='#07171e';g.fillRect(0,0,720,1280)
    g.drawImage(logo,47,24,132,82)
    g.font='bold 23px Arial';g.textAlign='right';g.textBaseline='middle';g.fillStyle='#8ff3c2'
    g.fillText(beat.level.toUpperCase(),672,67,440)
    caption(g,beat.heading===film.title?film.title:beat.heading,126,118,42,'white')
    g.save();g.translate(0,252);illustrate(g,beat,t,i);g.restore()
    caption(g,beat.text,830,360,37,'#f6f5ef')
    g.fillStyle='#31494b';g.fillRect(50,1212,620,6)
    g.fillStyle='#42fca5';g.fillRect(50,1212,620*Math.min(1,(i-first+t/duration)/(last-first+1)),6)
    caption(g,'grinddistrict.app     /     '+(i+1)+' of '+film.beats.length,1236,39,22,'#bde4da')
   }
   draw(0)
   if(i===first)rec.start(1000)
   const start=performance.now()
   await new Promise<void>((resolve,reject)=>{
    const timer=window.setInterval(()=>{
     const t=(performance.now()-start)/1000
     if(failed||signal.aborted||document.hidden){
      clearInterval(timer);reject(Error(document.hidden?'Keep this page open while exporting.':'Video export stopped.'));return
     }
     draw(t)
     if(t>=duration){clearInterval(timer);resolve()}
    },1000/24)
   })
  }
  rec.stop();await stopped
  if(failed||!parts.length)throw Error('The video could not be saved.')
  const format=type.split(';')[0]!
  return new File(parts,'Grind-District-'+film.id+(one===null?'':'-'+(first+1))+'.'+format.split('/')[1],{type:format})
 }finally{
  if(recorder?.state==='recording')recorder.stop()
  stream.getTracks().forEach(t=>t.stop())
 }
}
