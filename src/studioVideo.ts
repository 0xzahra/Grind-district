import { illustrate } from './studioCanvas.ts'
import type { Film } from './studio.ts'
import { clipKey } from './speech.ts'
import { ZAHRA_CLIPS } from './zahraVoice.ts'

export const narration = (line:string) => {
 const key=clipKey(line)
 return ZAHRA_CLIPS.has(key)?'/assets/voice/zahra/'+key+'.mp3':''
}
export const readingTime = (s:string) => Math.max(4.5,s.split(/\s+/).length*.37+.9)
const formats=['video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/webm;codecs=vp8,opus','video/mp4','video/webm']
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

// Only hold one decoded recording at a time. No permission prompts, microphone or server upload.
export async function movie(film:Film,one:number|null,signal:AbortSignal,progress:(label:string)=>void):Promise<File>{
 if(typeof MediaRecorder==='undefined'||!HTMLCanvasElement.prototype.captureStream)throw Error('Video export needs a current version of Safari, Chrome or Firefox.')
 const type=formats.find(t=>MediaRecorder.isTypeSupported(t))
 if(!type)throw Error('This browser cannot record video. Try Safari or Chrome.')
 const canvas=document.createElement('canvas');canvas.width=720;canvas.height=1280
 const g=canvas.getContext('2d',{alpha:false})!
 const logo=new Image();logo.src='/brand/logo-new.webp'
 const stream=canvas.captureStream(24)
 const audio=new AudioContext()
 const destination=audio.createMediaStreamDestination()
 destination.stream.getAudioTracks().forEach(t=>stream.addTrack(t))
 const parts:Blob[]=[]
 let recorder:MediaRecorder|undefined,failed=false
 try{
  await Promise.all([audio.resume(),logo.decode(),document.fonts.ready])
  const rec=recorder=new MediaRecorder(stream,{mimeType:type,videoBitsPerSecond:1800000,audioBitsPerSecond:96000})
  const stopped=new Promise<void>(resolve=>{rec.onstop=()=>resolve()})
  rec.ondataavailable=e=>{if(e.data.size)parts.push(e.data)}
  rec.onerror=()=>{failed=true}
  const first=one??0,last=one??film.beats.length-1
  const decode=async(i:number)=>{
   const src=narration(film.beats[i]!.text)
   if(!src)return
   const r=await fetch(src,{signal:AbortSignal.any([signal,AbortSignal.timeout(18000)])})
   if(!r.ok)throw Error('Voice track unavailable. Please retry.')
   return audio.decodeAudioData(await r.arrayBuffer())
  }
  let sound=await decode(first)
  for(let i=first;i<=last;i++){
   signal.throwIfAborted()
   const beat=film.beats[i]!,duration=Math.max(readingTime(beat.text),(sound?.duration??0)+.5)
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
   if(sound){const src=audio.createBufferSource();src.buffer=sound;src.connect(destination);src.start()}
   const next=i<last?decode(i+1).catch(()=>null):undefined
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
   const decoded=await next
   if(decoded===null)throw Error('Could not load audio. Retry on a stronger connection.')
   sound=decoded
  }
  rec.stop();await stopped
  if(failed||!parts.length)throw Error('The video could not be saved.')
  const format=type.split(';')[0]!
  return new File(parts,'Grind-District-'+film.id+(one===null?'':'-'+(first+1))+'.'+format.split('/')[1],{type:format})
 }finally{
  if(recorder?.state==='recording')recorder.stop()
  stream.getTracks().forEach(t=>t.stop());void audio.close()
 }
}
