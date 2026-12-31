import { drawStudioPortrait, loadStudioPortrait } from './campusPortrait.ts'
import qrcode from 'qrcode-generator'
import { nextLesson } from './lessonSequence.ts'
import { clipKey } from './speech.ts'
import { ZAHRA_CLIPS } from './zahraVoice.ts'
import { campusVideoSource,campusScenery,campusLocation } from './campusScenePlan.ts'

export const narration = (line:string) => {
 const key=clipKey(line)
 return ZAHRA_CLIPS.has(key)?'/assets/voice/zahra/'+key+'.mp3':''
}
export const readingTime = (s:string) => Math.max(4.5,s.split(/\s+/).length*.37+.9)
const formats=['video/mp4;codecs=avc1.42E028,mp4a.40.2','video/webm;codecs=vp8,opus','video/mp4','video/webm']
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

export type ExportFilm = {
 id:string; title:string
 beats:readonly {level:string;heading:string;text:string}[]
 draw:(g:CanvasRenderingContext2D, seconds:number, index:number)=>void
 cinematicDraw?:(g:CanvasRenderingContext2D, seconds:number,index:number)=>void
 warmVisuals?:()=>Promise<unknown>
}

// Recheck after recording, including sessions that expire during long lessons.
export async function exportAccess(signal:AbortSignal):Promise<boolean>{
 const {heldNearProof,isAccountBound}=await import('./state.ts')
 const near=heldNearProof()
 if(!near&&!isAccountBound())return false
 const token=near?null:await (await import('./login.ts')).accessToken()
 if(!token&&!near)return false
 const res=await fetch('/api/profile?op=lesson-export',{
  method:'POST',cache:'no-store',signal:AbortSignal.any([signal,AbortSignal.timeout(15000)]),
  headers:{'content-type':'application/json',...(token?{authorization:'Bearer '+token}:{})},
  body:JSON.stringify(near?{near}:{}),
 })
 if([401,403,404].includes(res.status))return false
 if(!res.ok)throw Error('Could not confirm your account. Please try again.')
 return (await res.json()).allowed===true
}

// Use one mono track and the audio clock for the entire movie. A slow download
// must never create a silent scene or leave the captions ahead of the speaker.
export async function soundtrack(film:ExportFilm,signal:AbortSignal,progress:(label:string)=>void){
 const rate=24000
 const decoder=new OfflineAudioContext(1,1,rate)
 const clips:AudioBuffer[]=[]
 const starts:number[]=[]
 let samples=0
 for(const [i,beat] of film.beats.entries()){
  signal.throwIfAborted()
  progress('Preparing narration '+(i+1)+' / '+film.beats.length)
  const url=narration(beat.text)
  if(!url)throw Error('Missing narration for clip '+(i+1)+'. Refresh the lesson and retry.')
  const r=await fetch(url,{signal:AbortSignal.any([signal,AbortSignal.timeout(18000)])})
  if(!r.ok)throw Error('Voice track unavailable. Please retry.')
  const clip=await decoder.decodeAudioData(await r.arrayBuffer())
  if(!clip.getChannelData(0).some(v=>Math.abs(v)>.005))throw Error('Silent recording. Please retry.')
  starts.push(samples/rate)
  clips.push(clip)
  samples+=Math.max(Math.ceil(readingTime(beat.text)*rate),clip.length+rate*.35)
 }
 const track=decoder.createBuffer(1,samples,rate)
 clips.forEach((c,i)=>track.copyToChannel(c.getChannelData(0),0,Math.round(starts[i]!*rate)))
 return {track,starts}
}

// Video files cannot contain a clickable HTML link. Keep the final spoken
// caption visible below a scannable link to the next standalone player.
function nextCard(id:string){
 const {href,title}=nextLesson(id)
 const link='grinddistrict.app'+href
 const qr=qrcode(0,'M')
 qr.addData('https://'+link);qr.make()
 const card=document.createElement('canvas');card.width=720;card.height=540
 const ctx=card.getContext('2d')!
 ctx.fillStyle='#0d2831';ctx.fillRect(0,0,720,540)
 ctx.textAlign='center';ctx.fillStyle='#83ffbe';ctx.font='bold 34px Arial'
 ctx.fillText('Watch the next lesson',360,52)
 ctx.fillStyle='white';ctx.font='bold 29px Arial';ctx.fillText(title,360,99,620)
 const count=qr.getModuleCount(),unit=Math.floor(338/(count+8)),side=(count+8)*unit
 const x=Math.round(360-side/2),y=Math.round(289-side/2)
 ctx.fillRect(x,y,side,side)
 ctx.fillStyle='#05171d'
 for(let i=0;i<count;i++)for(let j=0;j<count;j++){
  if(qr.isDark(i,j))ctx.fillRect(x+(j+4)*unit,y+(i+4)*unit,unit,unit)
 }
 ctx.fillStyle='white';ctx.font='bold 25px Arial';ctx.fillText(link,360,505,650)
 return card
}
// Portrait video renderer uses the same actual city performances as Campus.
type FilmScene={video:HTMLVideoElement;poster:HTMLImageElement;ready:boolean;playing:boolean}
const drawCover=(g:CanvasRenderingContext2D,img:CanvasImageSource,iw:number,ih:number,x:number,y:number,w:number,h:number)=>{
 const ratio=Math.max(w/iw,h/ih),sw=w/ratio,sh=h/ratio
 g.drawImage(img,(iw-sw)/2,(ih-sh)/2,sw,sh,x,y,w,h)
}
async function filmScene(source:string,signal:AbortSignal):Promise<FilmScene>{
 const video=document.createElement('video'),poster=new Image()
 video.muted=true;video.defaultMuted=true;video.playsInline=true;video.preload='auto'
 poster.src=source+'.webp'
 // Decode the poster before recording. A supported browser can render the
 // original scene even if autoplay fails; never substitute an invented frame.
 await poster.decode()
 const prepared:FilmScene={video,poster,ready:false,playing:false}
 await new Promise<void>((resolve,reject)=>{
  const finish=()=>{clearTimeout(timer);video.removeEventListener('loadeddata',loaded);video.removeEventListener('error',finish);signal.removeEventListener('abort',aborted);resolve()}
  const loaded=()=>{prepared.ready=true;finish()}
  const aborted=()=>{clearTimeout(timer);reject(signal.reason)}
  const timer=window.setTimeout(finish,12000)
  video.addEventListener('loadeddata',loaded,{once:true});video.addEventListener('error',finish,{once:true});signal.addEventListener('abort',aborted,{once:true});video.src=source+'.mp4';video.load()
 })
 return prepared
}
export function spokenCaption(g:CanvasRenderingContext2D,text:string,elapsed:number,duration:number){
 const words=text.trim().split(/\s+/).filter(Boolean),parts:string[][]=[]
 for(let i=0;i<words.length;i+=7)parts.push(words.slice(i,i+7))
 const part=parts[Math.min(parts.length-1,Math.floor(Math.max(0,elapsed)/Math.max(.2,duration)*parts.length))]??words
 const lines:string[]=[];let line='';g.font='800 37px Arial'
 for(const word of part){if(line&&g.measureText(line+' '+word).width>610){lines.push(line);line=''}line+=(line?' ':'')+word}if(line)lines.push(line)
 g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.strokeStyle='#051a13';g.lineWidth=6
 const y=1130-(lines.length-1)*23
 lines.forEach((l,i)=>{g.strokeText(l,360,y+i*46,620);g.fillStyle='#fff9ec';g.fillText(l,360,y+i*46,620)})
}
export async function movie(film:ExportFilm,signal:AbortSignal,progress:(label:string)=>void):Promise<File>{
 if(typeof MediaRecorder==='undefined'||!HTMLCanvasElement.prototype.captureStream)throw Error('Video export needs a current version of Safari, Chrome or Firefox.')
 const type=formats.find(t=>MediaRecorder.isTypeSupported(t))
 if(!type)throw Error('This browser cannot record video. Try Safari or Chrome.')
 // Full-HD output with the existing 720-unit composition kept intact.
 const scale=1.5
 const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1920
 const g=canvas.getContext('2d',{alpha:false})!;g.scale(scale,scale);g.imageSmoothingQuality='high'
 const overlay=document.createElement('canvas');overlay.width=1080;overlay.height=810
 const og=overlay.getContext('2d',{alpha:true})!;og.scale(scale,scale);og.imageSmoothingQuality='high'
 const logo=new Image();logo.src='/brand/logo-new.webp'
 const stream=canvas.captureStream(24)
 const audio=new AudioContext()
 const destination=audio.createMediaStreamDestination()
 destination.stream.getAudioTracks().forEach(t=>stream.addTrack(t))
 const parts:Blob[]=[]
 let recorder:MediaRecorder|undefined,failed=false
 const scenes=new Map<string,FilmScene>();let activeScene:FilmScene|undefined
 let rig:ReturnType<typeof import('./campusLiveMentor.ts').campusLiveMentor>=null
 const scenery=new Map<string,HTMLImageElement>()
 let portrait:HTMLImageElement|undefined
 try{
  const [allowed]=await Promise.all([exportAccess(signal),audio.resume(),logo.decode(),document.fonts.ready])
  if(!allowed)throw Error('Please sign in again before downloading.')
  const {track,starts}=await soundtrack(film,signal,progress)
  signal.throwIfAborted()
  const credit=new Image();credit.src='/campus/video-credits-clean.webp';await credit.decode()
  if(film.cinematicDraw){
   progress('Preparing the city performances and teaching cutouts')
   await film.warmVisuals?.()
   const device=navigator as Navigator & {deviceMemory?:number;connection?:{saveData?:boolean;effectiveType?:string}}
   const light=(device.deviceMemory!==undefined&&device.deviceMemory<=4)||
    (device.hardwareConcurrency>0&&device.hardwareConcurrency<=4)||device.connection?.saveData||
    /2g$|3g$/.test(device.connection?.effectiveType??'')||matchMedia('(prefers-reduced-motion: reduce)').matches
   if(light){
    // Keep downloads lightweight: one cached cutout instead of a WebGL context
    // or a different full-length video for each location.
    try{
     portrait=await loadStudioPortrait()
     for(const source of new Set(film.beats.map((_,i)=>campusScenery(film.id,i)))){
      signal.throwIfAborted()
      const img=new Image();img.src=source;await img.decode();scenery.set(source,img)
     }
    }catch{portrait=undefined;scenery.clear();signal.throwIfAborted()}
   }
   if(!light){
    try{
     const {campusLiveMentor}=await import('./campusLiveMentor.ts')
     const candidate=campusLiveMentor(narration(film.beats[0]!.text),'standing',true)
     if(candidate){
      if(!candidate.ready)await new Promise<void>(resolve=>{
       const timer=window.setTimeout(resolve,10000)
       candidate.canvas.addEventListener('mentorready',()=>{clearTimeout(timer);resolve()},{once:true})
      })
      if(candidate.ready){
       candidate.setAudio(track.getChannelData(0),track.sampleRate)
       rig=candidate
       for(const source of new Set(film.beats.map((_,i)=>campusScenery(film.id,i)))){
        signal.throwIfAborted()
        const img=new Image();img.src=source;await img.decode();scenery.set(source,img)
       }
      }else candidate.dispose()
     }
    }catch{rig?.dispose();rig=null;scenery.clear()}
   }
   // The seated performance remains the original seated plate. Standing and
   // walking use the same rig as the interactive lesson when available.
   const sources=[...new Set(film.beats.flatMap((_,i)=>
    !portrait&&(!rig||campusLocation(film.id,i).shot==='seated')?[campusVideoSource(film.id,i)]:[]))]
   for(const source of sources){signal.throwIfAborted();scenes.set(source,await filmScene(source,signal))}
  }
  const expected=track.duration,legacyOutro=film.cinematicDraw?0:3.5,recordDuration=expected+legacyOutro+6
  const card=legacyOutro?nextCard(film.id):null
  const voice=audio.createBufferSource()
  voice.buffer=track
  voice.connect(destination)
  const rec=recorder=new MediaRecorder(stream,{mimeType:type,videoBitsPerSecond:5_800_000,audioBitsPerSecond:128_000})
  const stopped=new Promise<void>(resolve=>{rec.onstop=()=>resolve()})
  rec.ondataavailable=e=>{if(e.data.size)parts.push(e.data)}
  rec.onerror=()=>{failed=true}
  const last=film.beats.length-1
  let i=-1
  const draw=(time:number)=>{
    if(time>=expected){if(activeScene&&!activeScene.video.paused)activeScene.video.pause();if(card&&time<expected+legacyOutro){g.fillStyle='#07171e';g.fillRect(0,0,720,1280);g.drawImage(card,0,340)}else g.drawImage(credit,0,0,720,1280);return}
    while(i<last&&time>=starts[i+1]!){
     i++
     if(activeScene){activeScene.video.pause();activeScene.playing=false}
     activeScene=!rig||campusLocation(film.id,i).shot==='seated'?scenes.get(campusVideoSource(film.id,i)):undefined
     const entering=activeScene
     if(entering?.ready){entering.video.currentTime=0;void entering.video.play().then(()=>{if(activeScene===entering)entering.playing=true}).catch(()=>{})}
     progress('Recording clip '+(i+1)+' / '+film.beats.length)
    }
    const t=time-starts[i]!,beat=film.beats[i]!
    if(film.cinematicDraw&&(activeScene||rig||portrait)){
     g.fillStyle='#0a231b';g.fillRect(0,0,720,1280)
     if(portrait){
      const img=scenery.get(campusScenery(film.id,i))
      if(img)drawCover(g,img,img.naturalWidth,img.naturalHeight,0,0,720,1280)
      drawStudioPortrait(g,portrait,t,0,0,720,1280)
     }else if(rig&&campusLocation(film.id,i).shot!=='seated'){
      const img=scenery.get(campusScenery(film.id,i))
      if(img)drawCover(g,img,img.naturalWidth,img.naturalHeight,0,0,720,1280)
      if(!rig.renderAt(time,t,1/24,campusLocation(film.id,i).shot))throw Error('The mentor renderer stopped. Please retry the recording.')
      g.drawImage(rig.canvas,0,0,720,1280)
     }else if(activeScene){
      const source=activeScene.video,poster=activeScene.poster
      if(source.readyState>=2&&source.videoWidth&&activeScene.playing)drawCover(g,source,source.videoWidth,source.videoHeight,0,0,720,1280)
      else drawCover(g,poster,poster.naturalWidth,poster.naturalHeight,0,0,720,1280)
     }
     const shade=g.createLinearGradient(0,670,0,1280);shade.addColorStop(0,'#081e1600');shade.addColorStop(.55,'#0a231b42');shade.addColorStop(1,'#0a231bd1');g.fillStyle=shade;g.fillRect(0,670,720,610)
     og.clearRect(0,0,720,540);film.cinematicDraw(og,t,i);g.drawImage(overlay,0,680,720,410)
     // A modest topic label and standalone caption, rather than a panel.
     g.textAlign='left';g.textBaseline='middle';g.fillStyle='#f7f2e4';g.font='750 22px Arial';g.shadowColor='#061310';g.shadowBlur=5;if(time<3)g.fillText(film.title,50,53,520);g.textAlign='right';g.font='700 23px Arial';g.fillText(String(Math.ceil(expected-time))+'s',670,53);g.shadowBlur=0
     const duration=i===last?expected-starts[i]!:starts[i+1]!-starts[i]!
     spokenCaption(g,beat.text,t,duration)
     return
    }
    g.fillStyle='#07171e';g.fillRect(0,0,720,1280)
    g.drawImage(logo,47,24,132,82)
    g.font='bold 23px Arial';g.textAlign='right';g.textBaseline='middle';g.fillStyle='#8ff3c2'
    g.fillText(beat.level.toUpperCase(),672,67,440)
    caption(g,beat.heading===film.title?film.title:beat.heading,126,118,42,'white')
    {g.save();g.translate(0,252);film.draw(g,t,i);g.restore()}
    caption(g,beat.text,830,360,37,'#f6f5ef')
    g.fillStyle='#31494b';g.fillRect(50,1212,620,6)
    g.fillStyle='#42fca5';g.fillRect(50,1212,620*Math.min(1,time/expected),6)
    caption(g,'grinddistrict.app     /     '+(i+1)+' of '+film.beats.length,1236,39,22,'#bde4da')
   }
  draw(0)
  rec.start()
  const start=audio.currentTime+.12
  voice.start(start)
  await new Promise<void>((resolve,reject)=>{
   const timer=window.setInterval(()=>{
    const time=Math.max(0,audio.currentTime-start)
    if(failed||signal.aborted||document.hidden||audio.state!=='running'||destination.stream.getAudioTracks()[0]?.readyState!=='live'){
     clearInterval(timer);reject(Error('Recording interrupted. Keep this page open and retry.'));return
    }
    try {draw(time)}catch(e){clearInterval(timer);reject(e);return}
    if(time>=recordDuration){clearInterval(timer);resolve()}
   },1000/24)
  })
  rec.stop();await stopped
  if(failed||!parts.length)throw Error('The video could not be saved.')
  const format=type.split(';')[0]!
  const file=new File(parts,'Grind-District-'+film.id+'-full.'+format.split('/')[1],{type:format})
  await checkDuration(file,recordDuration)
  return file
 }finally{
  if(recorder?.state==='recording')recorder.stop()
  rig?.dispose()
  for(const {video} of scenes.values()){video.pause();video.removeAttribute('src');video.load()}
  stream.getTracks().forEach(t=>t.stop());void audio.close()
 }
}

// Some MediaRecorder implementations leave WebM duration unspecified. A finite
// timeline that ends before the last scene is an interrupted recording.
async function checkDuration(file: File, expected: number) {
 const video=document.createElement('video'),url=URL.createObjectURL(file)
 try {
  await new Promise<void>((resolve,reject)=>{
   const fail=()=>reject(Error('Incomplete video. Keep this screen open and retry.'))
   const timeout=window.setTimeout(fail,10000)
   video.preload='metadata'
   video.onloadedmetadata=()=>{
    clearTimeout(timeout)
    if(video.duration===Infinity || video.duration>=expected-1)resolve()
    else fail()
   }
   video.onerror=()=>{clearTimeout(timeout);fail()}
   video.src=url
  })
 } finally {video.removeAttribute('src');URL.revokeObjectURL(url)}
}
