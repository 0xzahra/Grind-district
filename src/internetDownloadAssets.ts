import { studioFilmAsset, inStudioEdition } from './studioFilmEdition.ts'
import { lessonZip } from './lessonZip.ts'

type Quiz = { readonly prompt:string; readonly choices:readonly string[]; readonly answer:number; readonly hint:string }
export type InternetDownload = {checks:readonly Quiz[]}
export const mentorDownloadParts = [
 { id:'intro', src:studioFilmAsset('/demo/campus-mentor-intro.mp4')?.src??'/demo/campus-mentor-intro.mp4', name:'01 Join the network.mp4', label:'Join the network', length:'10 seconds',
   captions:'/demo/campus-mentor-intro.en.vtt' },
 { id:'pilot', src:studioFilmAsset('/demo/campus-mentor-pilot.mp4?cut=3')?.src??'/demo/campus-mentor-pilot.mp4?cut=3', name:'02 Follow the timetable request.mp4', label:'Follow the timetable request', length:'35 seconds',
   captions:'/demo/campus-mentor-pilot.en.vtt' },
 { id:'recap', src:studioFilmAsset('/demo/campus-mentor-recap.mp4')?.src??'/demo/campus-mentor-recap.mp4', name:'03 Networks and your data budget.mp4', label:'Networks and your data budget', length:'25 seconds',
   captions:'/demo/campus-mentor-recap.en.vtt' },
] as const
export const approvedPilot = mentorDownloadParts[1]
type Part = typeof mentorDownloadParts[number]
const maxMediaBytes = 48*1024*1024, maxCaptionBytes=32*1024
export const maxPackBytes=72*1024*1024
export type MediaEnv = { origin:string; fetcher:typeof fetch }
export const mentorMediaEnv=():MediaEnv=>({origin:location.origin,fetcher:fetch.bind(globalThis)})
const request=(src:string,signal:AbortSignal,env:MediaEnv,range?:string)=>{
 signal.throwIfAborted()
 const url=new URL(src,env.origin)
 if(url.origin!==env.origin||(!url.pathname.startsWith('/demo/')&&!['/campus/video-credits.mp4','/campus/video-credits-clean.mp4'].includes(url.pathname)))throw Error('Invalid lesson file.')
 return env.fetcher(url.href,{ mode:'same-origin',redirect:'error',cache:'no-cache',
  signal:AbortSignal.any([signal,AbortSignal.timeout(range?8000:25000)]),...(range?{headers:{Range:range}}:{}) })
}
const looksLikeMp4=(head:Uint8Array)=>head.length>=12&&head.slice(4,8).join(',')==='102,116,121,112'
function validResponse(r:Response,kind:'mp4'|'vtt',maxBytes:number,partial=false) {
 const mime=(r.headers.get('content-type')??'').split(';')[0]!.trim().toLowerCase()
 const size=Number(r.headers.get('content-length'))
 return r.ok && (!partial?r.status===200:[200,206].includes(r.status)) &&
   (partial || size<=maxBytes) && (kind==='mp4'
    ? ['video/mp4','application/octet-stream'].includes(mime) : ['text/vtt','text/plain','application/octet-stream'].includes(mime))
}
// Keep the Internet's released probe behavior; later editions can pin the exact file length.
export const mentorClipAvailable=(part:Part,signal:AbortSignal,env=mentorMediaEnv())=>probeMentorMp4(part.src,signal,env)
export async function probeMentorMp4(src:string,signal:AbortSignal,env=mentorMediaEnv(),expectedBytes?:number) {
 let reader:ReadableStreamDefaultReader<Uint8Array>|undefined
 try {
  const res=await request(src,signal,env,'bytes=0-31')
  if(!validResponse(res,'mp4',maxMediaBytes,true)){await res.body?.cancel().catch(()=>{});return false}
  const range = res.headers.get('content-range')?.match(/\/(\d+)$/)?.[1]
  const advertised = Number(range??(res.status===200?res.headers.get('content-length'):0))
  if(advertised>maxMediaBytes||(expectedBytes!==undefined&&advertised!==expectedBytes)){await res.body?.cancel().catch(()=>{});return false}
  reader=res.body?.getReader()
  if(!reader)return false
  // A CDN may ignore Range. Read only enough bytes to reject HTML/error content.
  const head=new Uint8Array(12)
  for(let n=0;n<head.length;) {
   const block=await reader.read();if(block.done)return false
   const slice=block.value.subarray(0,head.length-n);head.set(slice,n);n+=slice.length
  }
  return looksLikeMp4(head)
 } catch { signal.throwIfAborted();return false }
 finally { if(reader){await reader.cancel().catch(()=>{}); reader.releaseLock()} }
}
export async function mentorAvailability(signal:AbortSignal,env=mentorMediaEnv()) {
 const known=await Promise.all(mentorDownloadParts.map(p=>mentorClipAvailable(p,signal,env)))
 return {complete:known.every(Boolean),pilot:known[1]===true}
}
export async function fetchLessonMedia(src:string,kind:'mp4'|'vtt',signal:AbortSignal,env:MediaEnv){
 const maxBytes=kind==='mp4'?maxMediaBytes:maxCaptionBytes
 const res=await request(src,signal,env)
 if(!res.body||!validResponse(res,kind,maxBytes)){await res.body?.cancel().catch(()=>{});throw Error('One of the lesson files is unavailable.')}
 const reader=res.body.getReader()
 const chunks:BlobPart[]=[]
 let size=0
 try {
  for(;;) {
   signal.throwIfAborted()
   const item=await reader.read(); if(item.done)break
   size+=item.value.byteLength
   if(size>maxBytes)throw Error('This lesson file is too large to prepare on this device.')
   chunks.push(item.value.slice())
  }
 } finally { await reader.cancel().catch(()=>{}); reader.releaseLock() }
 const data=new Blob(chunks,{type:kind==='mp4'?'video/mp4':'text/vtt'})
 const advertised=Number(res.headers.get('content-length'))
 if((advertised>0&&!res.headers.get('content-encoding')&&size!==advertised)||!size)throw Error('The lesson file was incomplete.')
 if(kind==='mp4'&&(size<1024||!looksLikeMp4(new Uint8Array(await data.slice(0,12).arrayBuffer()))))throw Error('That lesson file is not a playable MP4.')
 if(kind==='vtt'&&!(await data.slice(0,12).text()).trimStart().startsWith('WEBVTT'))throw Error('That caption file is unavailable.')
 return data
}
export async function verifiedLessonCredit(signal:AbortSignal,env=mentorMediaEnv()){
 const data=await fetchLessonMedia('/campus/video-credits-clean.mp4','mp4',signal,env)
 if(data.size!==74083)throw Error('The video credit slate is incomplete.')
 const digest=await crypto.subtle.digest('SHA-256',await data.arrayBuffer())
 if([...new Uint8Array(digest)].map(n=>n.toString(16).padStart(2,'0')).join('')!=='5acea0f2ebc7a13095bc609139cb4fb51dc6c88c165c0c61583af5b733a1f222')throw Error('The video credit slate does not match the approved file.')
 return data
}
export async function approvedMentorFile(signal:AbortSignal,env=mentorMediaEnv()){
 const data=await fetchLessonMedia(approvedPilot.src,'mp4',signal,env)
 return new File([data],'Grind-District-Internet-Mentor-Clip.mp4',{type:'video/mp4'})
}
const html=(s:string)=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!))
const textBlob=(s:string,type='text/plain')=>new Blob([s],{type})
const steps=[
 {file:0,start:'0',chapter:'01 / Your phone joins a network',stop:'Pause when this video ends.',
  note:'Your device joins a network. A browser makes a request, and a server sends back the data for the page.',
  diagram:['Phone and browser','Network','Web server']},
 {file:1,start:'0',chapter:'02 / A page travels in pieces',stop:'Pause when this video ends.',
  note:'A response travels in packets; your device puts its data together. Try a second device on another connection if just the timetable fails. A saved page can work offline but be out of date.',
  diagram:['Browser request','Server response in packets','Device reassembles the data']},
 {file:2,start:'0,13.15',chapter:'03 / One network, many uses',stop:'Pause at 0:13, before the data-budget section.',
  note:'Many separately operated networks use agreed rules so devices can communicate. No one person runs the whole internet.',
  diagram:['School network','Shared rules','Other networks']},
 {file:2,start:'13.15',chapter:'04 / Make your data last',stop:'Finish the recap, then check your choice.',
  note:'Keep enough data for something essential and time-sensitive, such as a university application, before optional streaming.',
  diagram:['Essential today','Reserve data','Optional later']},
] as const
export function offlineInternetGuide(edition:InternetDownload){
 const sections=steps.map((s,i)=>{
  const part=mentorDownloadParts[s.file],q=edition.checks[i]
  const options=q?.choices?.map(c=>'<li>'+html(c)+'</li>').join('')
  const solution=q?.choices[q.answer]
  const question=q&&solution?'<h3>Practice '+(i+1)+'</h3><p>'+html(q.prompt)+'</p><ul>'+options+'</ul><details><summary>Check your reasoning</summary><p><strong>'+html(solution)+'</strong>. '+html(q.hint)+'</p></details>':''
  return '<section><h2>'+s.chapter+'</h2><p><a href="'+encodeURIComponent(part.name)+'#t='+s.start+'">Open '+html(part.label)+' (MP4)</a> · '+part.length+'</p><p>'+s.stop+'</p><figure><ol class="diagram">'+s.diagram.map(label=>'<li>'+html(label)+'</li>').join('')+'</ol><figcaption>'+s.note+'</figcaption></figure>'+question+'</section>'
 }).join('')
 const page='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; base-uri \'none\'; form-action \'none\'"><title>The Internet · Grind District</title><style>body{max-width:42rem;margin:auto;padding:1.25rem;background:#f4f7f3;color:#152c27;font:1rem/1.55 system-ui}h1,h2{line-height:1.12}section{border:1px solid #a4b6af;border-radius:14px;margin:1.2rem 0;padding:1rem;background:white}a,summary{color:#07574b}a,summary{display:inline-block;min-height:44px;padding:.5rem 0;box-sizing:border-box}summary{cursor:pointer}a:focus-visible,summary:focus-visible{outline:3px solid #087b67}figure{margin:1rem 0}figcaption{color:#304a42}.diagram{display:flex;flex-wrap:wrap;gap:.5rem;padding:0;list-style:none}.diagram li{border:1px solid #609081;padding:.25rem .5rem;border-radius:6px;background:#e2f3ea}.diagram li+li:before{content:"→ ";font-weight:700}</style></head><body><main><p>GRIND DISTRICT · CAMPUS · ENGLISH</p><h1>The Internet: offline mentor lesson</h1><p>Extract the ZIP before opening this page. '+(inStudioEdition?'Load the accompanying English .vtt files for captions.':'The videos have captions on screen.')+' Watch in order and pause for the practice checks. If your player ignores a timestamp, skip to the time shown in the instructions.</p><p>This is offline study practice. It does not record your answers or award game progress or a certificate.</p>'+sections+'<p><a href="https://www.grinddistrict.app/?lesson=internet">Return to the in-game lesson and its spoken quiz</a></p></main></body></html>'
 const readme=['GRIND DISTRICT · THE INTERNET · OFFLINE MENTOR LESSON','Extract the ZIP. Open START-HERE.html for diagrams and practice checks.',inStudioEdition?'Load each matching .en.vtt file for English captions.':'The three videos have captions on screen. Also check any included .vtt files.','This package does not report answers to the game or award certificates.','',...steps.map((s,i)=>`${i+1}. ${mentorDownloadParts[s.file].name} ${s.start==='13.15'?'(start at 0:13)':''}\n${s.stop}\n${s.diagram.join(' → ')}\n${s.note}`),'','For the spoken quiz and saved progress: https://www.grinddistrict.app/?lesson=internet'].join('\n\n')
 return {page,readme}
}
export const mentorChecksReady=(edition:InternetDownload)=>edition.checks.length===steps.length&&edition.checks.every(q=>!!(q.prompt&&q.choices[q.answer]))
export async function completeMentorFile(edition:InternetDownload,signal:AbortSignal,progress:(label:string)=>void,env=mentorMediaEnv(),includeCredit=false){
 if(!mentorChecksReady(edition))throw Error('The offline practice checks are not ready yet.')
 const guide=offlineInternetGuide(edition)
 const note=includeCredit?'\n\nWatch END-CREDITS.mp4 after the last lesson video. Follow Grind District on X @zulabs26 and Instagram @zulabs2026; Grind District on Facebook and LinkedIn; play grinddistrict.app.':''
 const entries=[{name:'START-HERE.html',data:textBlob(includeCredit?guide.page.replace('</main>','<p><a href="END-CREDITS.mp4">Watch the end credits</a></p></main>'):guide.page,'text/html')},{name:'READ-ME.txt',data:textBlob(guide.readme+note)}]
 let bytes=0
 for(const [i,p] of mentorDownloadParts.entries()) {
  progress('Getting video '+(i+1)+' of '+mentorDownloadParts.length+'…')
  const data=await fetchLessonMedia(p.src,'mp4',signal,env)
  bytes+=data.size
  if(bytes>maxPackBytes)throw Error('The full lesson is too large to prepare on this device.')
  entries.push({name:p.name,data})
 }
 for(const p of mentorDownloadParts) {
  try {
   const data=await fetchLessonMedia(p.captions,'vtt',signal,env)
   entries.push({name:p.name.replace(/\.mp4$/,'.en.vtt'),data})
  } catch (error) {signal.throwIfAborted();if(inStudioEdition)throw error /* Classic films have burned-in captions. */}
 }
 if(includeCredit){const credit=await verifiedLessonCredit(signal,env);if(bytes+credit.size>maxPackBytes)throw Error('The lesson and credits exceed the offline pack limit.');entries.push({name:'END-CREDITS.mp4',data:credit})}
 progress('Assembling your offline lesson…')
 const zip=await lessonZip(entries,signal)
 return new File([zip],'Grind-District-The-Internet-Offline-Lesson.zip',{type:zip.type})
}
