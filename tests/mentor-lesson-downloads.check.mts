import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mentorLessonArchive,mentorLessonAvailable,mentorSyllabusKey,validatedMentorDownload,validMentorVtt,type MentorDownloadManifest} from '../src/mentorLessonDownloads.ts'
const lesson={id:'money',title:'What money is',beats:[{text:'Payment'},{text:'Pricing'},{text:'Budget'}],anchors:[1,0,1,2],
 checks:Array.from({length:4},(_,i)=>({prompt:'Practice question '+i,choices:['No','Yes'],answer:1,hint:'Read the lesson.'}))}
const transcript='WEBVTT\n\n00:00.400 --> 00:01.200\nA caption.\n\n00:01.400 --> 00:02.400\nAnother caption.\n'
const mp4=new Uint8Array(2050);mp4.set(new TextEncoder().encode('ftypisom'),4)
const data=(name:string,content:Uint8Array|string)=>{
 const bytes=typeof content==='string'?new TextEncoder().encode(content):content
 return {src:'/demo/'+name,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')}
}
const manifest:MentorDownloadManifest={lessonId:'money',syllabusSha256:await mentorSyllabusKey(lesson),
 clips:['exchange','price','budget'].map((id,i)=>({id,title:id,fileName:`0${i+1} ${id}.mp4`,durationMs:3000,video:data(`campus-money-${id}.mp4`,mp4),captions:data(`campus-money-${id}.en.vtt`,transcript)})),
 sections:['exchange','price','budget'].map((clipId,i)=>({clipId,title:clipId,startMs:0,endMs:3000,beats:[i],after:[[1],[0,2],[3]][i]!,diagram:['First','Next'],note:'Study practice.'}))}
const edition=validatedMentorDownload(manifest,lesson)
assert(edition)
const rev=(patch:Partial<MentorDownloadManifest>)=>validatedMentorDownload({...manifest,...patch},lesson)
const invalidQuiz=rev({sections:manifest.sections.map((s,i)=>i===0?{...s,after:[0]}:s)})
assert.equal(invalidQuiz,null,'quiz gated by anchor')
assert.equal(rev({sections:manifest.sections.slice(0,-1)}),null,'cannot skip a clip, beat or question')
assert.equal(rev({clips:manifest.clips.map((c,i)=>i===1?{...c,captions:{...c.captions,src:'https://example.invalid/later.vtt'}}:c)}),null)
assert(validMentorVtt(transcript,3000))
assert(!validMentorVtt(transcript,1500))
assert(!validMentorVtt('WEBVTT\n\n00:01.000 --> 00:02.000\n',3000))
assert(!validMentorVtt(transcript.replace('00:01.400','00:00.500'),3000))
let fault=''
const env={origin:'https://grinddistrict.example',fetcher:async (input:RequestInfo|URL,init?:RequestInit)=>{
 const url=new URL(typeof input==='string'?input:input instanceof URL?input.href:input.url)
 const range=new Headers(init?.headers).has('range')
 if(url.pathname.endsWith('.vtt'))return fault==='missing'
   ?new Response('missing',{status:404})
   :new Response(fault==='drift'?transcript.replace('A caption.','A new caption.'):transcript,{headers:{'content-type':'text/vtt'}})
 if(fault==='bad-size'&&range)return new Response(mp4.slice(0,32),{status:206,headers:{'content-type':'video/mp4','content-range':'bytes 0-31/999'}})
 if(range)return new Response(mp4.slice(0,32),{status:206,headers:{'content-type':'video/mp4','content-range':`bytes 0-31/${mp4.length}`}})
 const bytes=mp4.slice()
 if(fault==='video')bytes[100]=1
 return new Response(bytes,{headers:{'content-type':'video/mp4'}})
}}
const signal=new AbortController().signal
assert.equal(await mentorLessonAvailable(edition,signal,env),true)
for(const invalid of ['missing','drift','bad-size']){fault=invalid;assert.equal(await mentorLessonAvailable(edition,signal,env),false)}
fault='video';await assert.rejects(mentorLessonArchive(edition,signal,()=>{},env),/approved version/)
fault=''
const stale=validatedMentorDownload(manifest,{...lesson,beats:[...lesson.beats.slice(0,2),{text:'Changed budget'}]})
assert(stale);assert.equal(await mentorLessonAvailable(stale,signal,env),false)
await assert.rejects(mentorLessonArchive(stale,signal,()=>{},env),/no longer matches/)
const zip=await mentorLessonArchive(edition,signal,()=>{},env)
assert.equal(zip.name,'Grind-District-money-Offline-Lesson.zip')
const decoded=new TextDecoder().decode(await zip.arrayBuffer())
assert(decoded.indexOf('Practice question 1')<decoded.indexOf('Practice question 0'))
assert(decoded.indexOf('Practice question 0')<decoded.indexOf('Practice question 2'))
assert(decoded.includes('03 budget.en.vtt'))
console.log('PASS media/sidecar pins, coverage, same-origin byte matching, caption timings, and original quiz order')
