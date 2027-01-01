import { verifiedLessonCredit, fetchLessonMedia, maxPackBytes, mentorMediaEnv, probeMentorMp4, type MediaEnv } from './internetDownloadAssets.ts'
import { lessonZip } from './lessonZip.ts'

type Check={readonly prompt:string; readonly choices:readonly string[]; readonly answer:number; readonly hint:string}
type Lesson={
 readonly id:string; readonly title:string; readonly beats:readonly {readonly text:string}[];
 readonly checks:readonly Check[]; readonly anchors:readonly number[]
}
type MediaFile={readonly src:string; readonly bytes:number; readonly sha256:string}
export type MentorDownloadManifest={
 readonly lessonId:string; readonly syllabusSha256:string; readonly captionsBurnedIn?:boolean;
 readonly clips:readonly {
  readonly id:string; readonly title:string; readonly fileName:string; readonly durationMs:number;
  readonly video:MediaFile; readonly captions:MediaFile;
 }[];
 readonly sections:readonly {
  readonly clipId:string; readonly title:string; readonly startMs:number; readonly endMs:number;
  readonly beats:readonly number[]; readonly after:readonly number[];
  readonly diagram:readonly string[]; readonly note:string;
 }[];
}
export type ValidatedMentorDownload={readonly manifest:MentorDownloadManifest; readonly lesson:Lesson}
const slug=/^[a-z][a-z0-9-]{1,48}$/
// Course IDs are authored keys (some are camelCase, e.g. webEras), never filenames.
const courseId=/^[a-z][A-Za-z0-9-]{1,48}$/
const goodText=(s:string)=>typeof s==='string'&&s.trim().length>0
function metaReady(m:MediaFile,ext:'mp4'|'vtt',max:number){
 return typeof m.src==='string'&&/^\/demo\/[a-z0-9-]+\.(mp4|en\.vtt)(\?cut=[0-9]+)?$/.test(m.src)&&
  m.src.split('?')[0]!.endsWith('.'+ext)&&Number.isInteger(m.bytes)&&m.bytes>32&&m.bytes<=max&&
  /^[0-9a-f]{64}$/.test(m.sha256)
}
export function validatedMentorDownload(manifest:MentorDownloadManifest, lesson:Lesson):ValidatedMentorDownload|null {
 if(!courseId.test(lesson.id)||lesson.id==='internet'||manifest.lessonId!==lesson.id||!/^[0-9a-f]{64}$/.test(manifest.syllabusSha256)||!goodText(lesson.title)||lesson.beats.some(b=>!goodText(b.text))||
   !manifest.clips.length||manifest.clips.length>10||!manifest.sections.length||manifest.sections.length>20||
   !lesson.checks.length||lesson.anchors.length!==lesson.checks.length||
   lesson.checks.some(q=>!goodText(q.prompt)||!goodText(q.hint)||q.choices.length<2||q.choices.some(c=>!goodText(c))||
     !Number.isInteger(q.answer)||!goodText(q.choices[q.answer]??'')))return null
 const seenIds=new Set<string>(), seenUrls=new Set<string>(), seenNames=new Set<string>()
 let total=0
 for(const c of manifest.clips) {
  if(!slug.test(c.id)||seenIds.has(c.id)||!goodText(c.title)||seenNames.has(c.fileName)||
     !/^\d{2} [A-Za-z0-9 -]{1,85}\.mp4$/.test(c.fileName)||!Number.isInteger(c.durationMs)||c.durationMs<1000||c.durationMs>150_000||
     !metaReady(c.video,'mp4',48*1024*1024)||!metaReady(c.captions,'vtt',32*1024)||
     seenUrls.has(c.video.src)||seenUrls.has(c.captions.src))return null
  seenIds.add(c.id); seenNames.add(c.fileName); seenUrls.add(c.video.src); seenUrls.add(c.captions.src)
  total+=c.video.bytes+c.captions.bytes
 }
 if(total>maxPackBytes)return null
 const seenChecks=new Set<number>(),seenBeats=new Set<number>()
 let i=0,t=0
 for(const s of manifest.sections) {
  const c=manifest.clips[i]
  if(!c||c.id!==s.clipId||s.startMs!==t||!Number.isInteger(s.endMs)||s.endMs<=t||s.endMs>c.durationMs||
     !goodText(s.title)||!goodText(s.note)||s.diagram.length<2||s.diagram.some(x=>!goodText(x)))return null
  t=s.endMs
  if(t===c.durationMs){i++;t=0}
  for(const n of s.beats) {
   if(!Number.isInteger(n)||n<0||n>=lesson.beats.length||seenBeats.has(n))return null
   seenBeats.add(n)
  }
  for(const q of s.after) {
   const a=lesson.anchors[q]
   if(!Number.isInteger(q)||a===undefined||a<0||a>=lesson.beats.length||!seenBeats.has(a)||seenChecks.has(q))return null
   seenChecks.add(q)
  }
 }
 return i===manifest.clips.length&&!t&&seenBeats.size===lesson.beats.length&&seenChecks.size===lesson.checks.length
   ? {manifest,lesson}:null
}
function stamp(raw:string) {
 const m=raw.match(/^(?:(\d{2,}):)?([0-5]\d):([0-5]\d)\.(\d{3})$/)
 return m?Number(m[1]??0)*3_600_000+(+m[2]!)*60_000+(+m[3]!)*1000+(+m[4]!):NaN
}
function mentorVttTimes(text:string,durationMs:number) {
 const rows=text.replace(/^\uFEFF/,'').trim().split(/\r?\n/)
 if(!/^WEBVTT(?:[ \t].*)?$/.test(rows[0]??''))return null
 let last=0
 const cues:{startMs:number;endMs:number}[]=[]
 for(const [i,line] of rows.entries()) {
  if(!line.includes('-->'))continue
  const m=line.match(/^([\d:.]+)[ \t]+-->[ \t]+([\d:.]+)(?:[ \t].*)?$/)
  if(!m)return null
  const a=stamp(m[1]!),b=stamp(m[2]!)
  if(!Number.isFinite(a)||!Number.isFinite(b)||a<last||b<=a||b>durationMs||!rows[i+1]?.trim()||rows[i+1]!.includes('-->'))return null
  cues.push({startMs:a,endMs:b});last=b
 }
 return cues.length?cues:null
}
export const validMentorVtt=(text:string,durationMs:number)=>!!mentorVttTimes(text,durationMs)
const hexDigest=async(data:BufferSource)=>
 [...new Uint8Array(await crypto.subtle.digest('SHA-256',data))].map(x=>x.toString(16).padStart(2,'0')).join('')
export const mentorSyllabusKey=(lesson:Lesson)=>hexDigest(new TextEncoder().encode(JSON.stringify([
 lesson.id,lesson.title,lesson.beats.map(b=>b.text),lesson.anchors,
 lesson.checks.map(q=>[q.prompt,q.choices,q.answer,q.hint]),
])))
async function checked(asset:MediaFile,type:'mp4'|'vtt',signal:AbortSignal,env:MediaEnv){
 const file=await fetchLessonMedia(asset.src,type,signal,env)
 signal.throwIfAborted()
 if(file.size!==asset.bytes)throw Error('A lesson file changed or could not finish downloading.')
 const digest=await hexDigest(await file.arrayBuffer())
 signal.throwIfAborted()
 if(digest!==asset.sha256)throw Error('A lesson file is not the approved version. Reload and try again.')
 return file
}
async function checkedCaptions(clip:MentorDownloadManifest['clips'][number],sections:MentorDownloadManifest['sections'],signal:AbortSignal,env:MediaEnv) {
 const file=await checked(clip.captions,'vtt',signal,env)
 const cues=mentorVttTimes(await file.text(),clip.durationMs)
 if(!cues||sections.some(s=>s.clipId===clip.id&&s.beats.length&&!cues.some(c=>c.startMs<s.endMs&&c.endMs>s.startMs)))throw Error('The lesson captions are incomplete or out of time.')
 return file
}
export async function mentorLessonAvailable(edition:ValidatedMentorDownload,signal:AbortSignal,env=mentorMediaEnv()){
 try {
  if(await mentorSyllabusKey(edition.lesson)!==edition.manifest.syllabusSha256)return false
  const checks=await Promise.all(edition.manifest.clips.map(async clip=>
   (await probeMentorMp4(clip.video.src,signal,env,clip.video.bytes))&&!!await checkedCaptions(clip,edition.manifest.sections,signal,env)))
  return checks.every(Boolean)
 } catch {signal.throwIfAborted();return false}
}
const html=(s:string)=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!))
const time=(ms:number)=>{const seconds=ms/1000;return `${Math.floor(seconds/60)}:${(seconds%60).toFixed(seconds%1?3:0).padStart(seconds%1?6:2,'0')}`}
function guide({manifest,lesson}:ValidatedMentorDownload){
 const url='https://www.grinddistrict.app/?lesson='+encodeURIComponent(lesson.id)
 const title=lesson.title+' · offline mentor lesson'
 const text=[title,'Extract the ZIP. Open START-HERE.html for the diagrams and practice checks.', 'The ZIP does not save your answers or award progress or a certificate.']
 if(manifest.captionsBurnedIn===false)text.push('For captions, load the matching .en.vtt file in your video player.')
 const answerNotes:string[]=[]
 let next=0
 const sections=manifest.sections.map(s=>{
  const clip=manifest.clips.find(c=>c.id===s.clipId)!
  const label='Open '+clip.title+' (MP4)'
  const location='Start at '+time(s.startMs)+'. '+(s.endMs===clip.durationMs?'Watch to the end.':'Pause at '+time(s.endMs)+'.')
  text.push(clip.fileName+' · '+s.title+' · '+location,s.diagram.join(' → '),s.note)
  const questions=s.after.map(q=>{
   const check=lesson.checks[q]!
   const n=++next
   text.push('Practice '+n+': '+check.prompt,...check.choices)
   answerNotes.push('Practice '+n+': '+check.choices[check.answer]+'. '+check.hint)
   return '<h3>Practice '+n+'</h3><p>'+html(check.prompt)+'</p><ul>'+check.choices.map(c=>'<li>'+html(c)+'</li>').join('')+
    '</ul><details><summary>Check your reasoning</summary><p><b>'+html(check.choices[check.answer]!)+'</b>. '+html(check.hint)+'</p></details>'
  }).join('')
  return '<section><h2>'+html(s.title)+'</h2><p><a href="'+encodeURIComponent(clip.fileName)+'#t='+s.startMs/1000+','+s.endMs/1000+'">'+html(label)+'</a></p><p>'+location+'</p><figure><ol>'+
   s.diagram.map(d=>'<li>'+html(d)+'</li>').join('')+'</ol><figcaption>'+html(s.note)+'</figcaption></figure>'+questions+'</section>'
 }).join('')
 const page='<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; base-uri \'none\'; form-action \'none\'"><title>'+
  html(title)+'</title><style>body{margin:auto;max-width:44rem;padding:1.2rem;background:#f5f7f4;color:#163328;font:1rem/1.55 system-ui}h1,h2{line-height:1.16}section{margin:1rem 0;padding:1rem;background:white;border:1px solid #a4b6af;border-radius:12px}figure{margin:1rem 0}figure ol{display:flex;flex-wrap:wrap;gap:.5rem;list-style:none;padding:0}figure li{padding:.3rem .5rem;border:1px solid #609081;border-radius:6px;background:#e4f3ea}figure li+li:before{content:"→ "}a,summary{color:#07574b;padding:.5rem 0;min-height:44px;box-sizing:border-box}a{display:inline-block}summary{cursor:pointer}:focus-visible{outline:3px solid #087b67}</style><main><p>GRIND DISTRICT · CAMPUS · ENGLISH</p><h1>'+
  html(title)+'</h1><p>Extract the ZIP and watch in order. '+(manifest.captionsBurnedIn===false?'Load the matching .en.vtt file in your video player for captions.':'The videos have captions on screen and include separate subtitle files.')+' If your player ignores the timestamps, use the displayed start and finish times.</p><p>Study practice only. The package does not save progress or award a certificate.</p>'+sections+
  '<p><a href="'+url+'">Return to the in-game lesson and spoken quiz</a></p></main></html>'
 return {page,readme:[...text,'ANSWER NOTES — check only after trying the practice questions.',...answerNotes,'For the spoken quiz and saved progress: '+url].join('\n\n')}
}
export async function mentorLessonArchive(edition:ValidatedMentorDownload,signal:AbortSignal,progress:(message:string)=>void,env=mentorMediaEnv(),includeCredit=false){
 const fresh=validatedMentorDownload(edition.manifest,edition.lesson)
 if(!fresh||await mentorSyllabusKey(edition.lesson)!==edition.manifest.syllabusSha256)throw Error('The offline edition no longer matches the current lesson.')
 const instructions=guide(edition)
 const note=includeCredit?'\n\nWatch END-CREDITS.mp4 after the final lesson video. Follow Grind District on X @zulabs26, Instagram @zulabs2026, Facebook and LinkedIn; play grinddistrict.app.':''
 const entries=[{name:'START-HERE.html',data:new Blob([includeCredit?instructions.page.replace('</main>','<p><a href="END-CREDITS.mp4">Watch the end credits</a></p></main>'):instructions.page],{type:'text/html'})},
  {name:'READ-ME.txt',data:new Blob([instructions.readme+note],{type:'text/plain'})}]
 for(const [i,clip] of edition.manifest.clips.entries()){
  progress('Getting video '+(i+1)+' of '+edition.manifest.clips.length+'…')
  const video=await checked(clip.video,'mp4',signal,env)
  const captions=await checkedCaptions(clip,edition.manifest.sections,signal,env)
  entries.push({name:clip.fileName,data:video},{name:clip.fileName.replace(/\.mp4$/,'.en.vtt'),data:captions})
 }
 if(includeCredit){const credit=await verifiedLessonCredit(signal,env);if(entries.reduce((n,e)=>n+e.data.size,0)+credit.size>maxPackBytes)throw Error('The lesson and credits exceed the offline pack limit.');entries.push({name:'END-CREDITS.mp4',data:credit})}
 progress('Assembling your offline lesson…')
 const archive=await lessonZip(entries,signal)
 return new File([archive],`Grind-District-${edition.lesson.id}-Offline-Lesson.zip`,{type:archive.type})
}
