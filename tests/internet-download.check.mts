import assert from 'node:assert/strict'
import {writeFileSync,readFileSync} from 'node:fs'
import {approvedMentorFile,completeMentorFile,mentorAvailability,mentorDownloadParts,offlineInternetGuide,verifiedLessonCredit} from '../src/internetDownloadAssets.ts'
import {lessonZip} from '../src/lessonZip.ts'
const fake=new Uint8Array(2048);fake.set(new TextEncoder().encode('ftypisom'),4)
const checks=Array.from({length:4},(_,i)=>({prompt:'Question '+(i+1),choices:['No','Yes'],answer:1,hint:'Evidence, not a guess.'}))
const signal=new AbortController().signal
let fault:'no'|'cross'|'HTML'|'stale'|'over'|'truncated'='no'
const base='https://grinddistrict.example'
const fetcher:typeof fetch=async (raw,options)=>{
 const url=new URL(typeof raw==='string'?raw:raw instanceof URL?raw.href:raw.url), range=new Headers(options?.headers).get('range')
 assert.equal(url.origin,base);assert.equal(options?.mode,'same-origin');assert.equal(options?.redirect,'error')
 if(url.pathname==='/campus/video-credits-clean.mp4'){const b=readFileSync('public/campus/video-credits-clean.mp4');if(fault==='stale')b[2048]=(b[2048]??0)^1;return new Response(b,{headers:{'content-type':'video/mp4','content-length':String(b.length)}})}
 if(url.pathname.endsWith('.vtt'))return new Response('WEBVTT\n\n00:00:00.000 --> 00:00:01.000\nExample',{headers:{'content-type':'text/vtt'}})
 if(fault==='over'&&url.pathname.includes('intro'))return new Response(fake,{status:206,headers:{'content-type':'video/mp4','content-range':'bytes 0-31/60000000'}})
 if(fault==='cross'&&url.pathname.includes('intro'))throw Error('Cross-origin redirect')
 if(fault==='HTML'&&url.pathname.includes('intro'))return new Response('<!doctype html><h1>404</h1>',{headers:{'content-type':'text/html'}})
 if(fault==='stale'&&!range&&url.pathname.includes('recap'))return new Response('Missing',{status:404})
 if(fault==='truncated'&&!range&&url.pathname.includes('pilot'))return new Response(fake,{headers:{'content-type':'video/mp4','content-length':'8192'}})
 return new Response(range?fake.slice(0,32):fake,{status:range?206:200,headers:{'content-type':'video/mp4',...(range?{'content-range':'bytes 0-31/2048'}:{})}})
}
const deps={origin:base,fetcher}
assert.deepEqual(await mentorAvailability(signal,deps),{complete:true,pilot:true})
for(const f of ['cross','HTML','over'] as const){
 fault=f
 assert.deepEqual(await mentorAvailability(signal,deps),{complete:false,pilot:true})
}
fault='stale'
assert.equal((await mentorAvailability(signal,deps)).complete,true)
await assert.rejects(completeMentorFile({checks},signal,()=>{},deps),/unavailable/)
fault='truncated'
await assert.rejects(approvedMentorFile(signal,deps),/incomplete/)
fault='no'
assert.equal((await approvedMentorFile(signal,deps)).name,'Grind-District-Internet-Mentor-Clip.mp4')
const ready=await completeMentorFile({checks},signal,()=>{},deps)
assert.equal(ready.type,'application/zip');assert(ready.name.endsWith('.zip'))
const credits=await verifiedLessonCredit(signal,deps);assert.equal(credits.size,74083)
const withEnd=await completeMentorFile({checks},signal,()=>{},deps,true);assert(new TextDecoder().decode(await withEnd.arrayBuffer()).includes('END-CREDITS.mp4'))
fault='stale';await assert.rejects(verifiedLessonCredit(signal,deps),/does not match/);fault='no'
const bytes=new Uint8Array(await ready.arrayBuffer())
assert.equal(new DataView(bytes.buffer).getUint32(0,true),0x04034b50)
const guide=offlineInternetGuide({checks:[{...checks[0]!,prompt:'<script>no</script>'},...checks.slice(1)]})
assert(guide.page.includes('&lt;script&gt;'))
assert(!guide.page.includes('<script>'))
assert(guide.page.includes('#t=13.15'))
assert(guide.page.includes('does not record your answers'))
assert(guide.page.includes('Check your reasoning'))
for(const p of mentorDownloadParts)assert(guide.page.includes(encodeURIComponent(p.name)))
await assert.rejects(lessonZip([{name:'../escape',data:new Blob(['bad'])}]),/Invalid archive/)
const abort=new AbortController();abort.abort()
await assert.rejects(mentorAvailability(abort.signal,deps),{name:'AbortError'})
if(process.env.QA_OUTPUT)writeFileSync(process.env.QA_OUTPUT,bytes)
console.log('PASS complete gate, exact ZIP contents, bounded downloads, stale/HTML/cross-origin/truncated responses, cancellation')
