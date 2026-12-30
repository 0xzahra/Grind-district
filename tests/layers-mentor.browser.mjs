// Run against the Vercel Preview build output with real MP4, VTT and MP3 assets.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {createHash} from 'node:crypto'
import {readFile} from 'node:fs/promises'
import {preview} from 'vite'
import {filmFor} from '../src/studio.ts'
import {layersMentorClip,layersMentorDownload as manifest} from '../src/layersMentorMedia.ts'
import {validatedMentorDownload,mentorSyllabusKey,validMentorVtt,mentorLessonArchive} from '../src/mentorLessonDownloads.ts'
import {questionLine,quizPrompt} from '../src/mentorLines.ts'
import {clipKey} from '../src/speech.ts'
const build=process.env.BUILD_DIR||'dist'
const film=filmFor('layers')
assert.deepEqual(film.anchors,[2,6,8,9])
const edition=validatedMentorDownload(manifest,film)
assert(edition)
assert.equal(await mentorSyllabusKey(film),manifest.syllabusSha256)
for(const chapter of manifest.clips){
 for(const item of [chapter.video,chapter.captions]){
  const data=await readFile(build+item.src)
  assert.equal(data.length,item.bytes)
  assert.equal(createHash('sha256').update(data).digest('hex'),item.sha256)
  if(item.src.endsWith('.vtt'))assert(validMentorVtt(data.toString(),chapter.durationMs))
 }
}
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH||'playwright')
const server=await preview({configFile:false,build:{outDir:build},preview:{host:'127.0.0.1',port:0}})
const origin='http://127.0.0.1:'+server.httpServer.address().port
const archive=await mentorLessonArchive(edition,new AbortController().signal,()=>{}, {origin,fetcher:fetch})
assert.equal(archive.name,'Grind-District-layers-Offline-Lesson.zip')
const archived=Buffer.from(await archive.arrayBuffer())
for(const chapter of manifest.clips)assert(archived.includes(Buffer.from(chapter.fileName)))
for(const q of film.checks)assert(archived.includes(Buffer.from(q.prompt)))
console.log('PASS offline ZIP: three MP4s, caption files and all four checks')
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage','--mute-audio']})
try{
 for(const width of [390,1280]){
  const mobile=width<600
  const context=await browser.newContext({viewport:{width,height:844},isMobile:mobile,hasTouch:mobile,serviceWorkers:'block',reducedMotion:'reduce'})
  try{
   await context.addInitScript(()=>{
    localStorage.setItem('gd.lessonVoice','on');localStorage.setItem('gd.voices','on')
    window.playedCampus=[]
    const play=HTMLMediaElement.prototype.play
    HTMLMediaElement.prototype.play=function(){
     if(this.src.includes('/assets/voice/'))this.addEventListener('playing',()=>window.playedCampus.push(new URL(this.src).pathname),{once:true})
     return play.call(this)
    }
   })
   await context.route('**/*',route=>new URL(route.request().url()).origin===origin&&!new URL(route.request().url()).pathname.startsWith('/api/')?route.continue():route.abort())
   const page=await context.newPage();page.setDefaultTimeout(24000)
   const errors=[];page.on('pageerror',e=>errors.push(e.message))
   await page.goto(origin+'/watch.html?lesson=layers&lessonFormat=original')
   const video=page.locator('.st-mentor-video')
   const tap=l=>mobile?l.tap():l.click()
   await tap(page.getByRole('button',{name:'Play clip',exact:true}))
   for(let i=0;i<film.beats.length;i++){
    const seg=layersMentorClip(i)
    await page.waitForFunction(({label,name,start})=>{
     const v=document.querySelector('video.st-mentor-video')
     return v?.readyState>=2&&!v.paused&&v.getAttribute('aria-label')===label&&v.currentTime>=start&&new URL(v.currentSrc).pathname===name
    },{label:seg.label,name:seg.file,start:seg.start})
    const screen=await video.evaluate(v=>({width:v.videoWidth,height:v.videoHeight,caption:v.textTracks[0]?.mode,scroll:document.documentElement.scrollWidth,viewport:window.innerWidth}))
    assert.deepEqual([screen.width,screen.height],[1920,1080])
    assert.equal(screen.caption,'showing')
    assert(screen.scroll<=screen.viewport+1)
    await video.evaluate((v,t)=>{v.currentTime=t-.18},seg.end)
    const q=film.anchors.indexOf(i)
    if(q>=0){
     const check=film.checks[q], prompt=quizPrompt(check.prompt)
     const file='/assets/voice/zahra/'+clipKey(questionLine({prompt,choices:check.choices}))+'.mp3'
     await page.getByRole('heading',{name:prompt,exact:true}).waitFor()
     await page.waitForFunction(file=>window.playedCampus.includes(file),file)
     assert.equal(await video.count(),0)
     await tap(page.locator('.st-choice').nth(check.answer))
    }
   }
   await video.waitFor({state:'detached'})
   assert.deepEqual(errors,[])
   console.log('PASS',width,'11 clips, caption tracks, four original checks with recorded answer choices, and no overflow')
  }finally{await context.close()}
 }
}finally{await browser.close();await server.close()}
