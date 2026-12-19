// Native built preview. Signed-out fake progress; no real APIs or records.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {preview} from 'vite'
import {filmFor} from '../src/studio.ts'
import {clipKey} from '../src/speech.ts'
import {questionLine,quizPrompt} from '../src/mentorLines.ts'
import {nextLesson} from '../src/lessonSequence.ts'
import {coachCues} from '../src/coachCues.ts'
import {earnWaysMentorClip} from '../src/earnWaysMentorClips.ts'
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH||'playwright-core')
const film=filmFor('earnWays')
assert.equal(nextLesson(film.id).id,'web2Skill');assert.equal(film.beats.length,6)
assert.deepEqual(film.anchors,[1,1,1]);assert.deepEqual(film.checks.map(q=>q.answer),[1,1,2])
assert.deepEqual(film.checks.map(q=>q.kind??'choice'),['choice','sort','sort'])
assert.deepEqual(Array.from({length:6},(_,i)=>earnWaysMentorClip(i).quizAt),[0,1,2,3,4,5])
const questions=film.checks.map(q=>clipKey(questionLine({...q,prompt:quizPrompt(q.prompt)})))
assert.deepEqual(questions,['e14dd56c','b444410e','2ea706d3'])
const server=await preview({configFile:false,build:{outDir:process.env.BUILD_DIR||'dist'},preview:{host:'127.0.0.1',port:0}})
const origin='http://127.0.0.1:'+server.httpServer.address().port
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--disable-dev-shm-usage','--mute-audio']})
const cue='/assets/voice/zahra/'+clipKey(coachCues.correct)+'.mp3'
try{for(const width of (process.env.QA_WIDTHS?.split(',').map(Number)??[320,390,1280])){
 const phone=width<600,ctx=await browser.newContext({viewport:{width,height:846},isMobile:phone,hasTouch:phone,reducedMotion:'reduce',serviceWorkers:'block'})
 const p=await ctx.newPage(),errors=[]
 p.setDefaultTimeout(31000);p.on('pageerror',e=>errors.push(e.message))
 await ctx.route('**/*',r=>{const u=new URL(r.request().url());return u.origin===origin&&r.request().method()==='GET'&&!u.pathname.startsWith('/api/')?r.continue():r.abort()})
 await ctx.addInitScript(()=>{
  localStorage.setItem('gd.music','off');localStorage.setItem('gd.lessonVoice','on');localStorage.setItem('gd.voices','on')
  window.earnMedia=[]
  const play=HTMLMediaElement.prototype.play
  HTMLMediaElement.prototype.play=function(){
   const src=new URL(this.src,location.href).pathname
   this.addEventListener('playing',()=>window.earnMedia.push({src,kind:'play',muted:this.muted}),{once:true})
   this.addEventListener('ended',()=>window.earnMedia.push({src,kind:'ended',muted:this.muted}),{once:true})
   return play.call(this)
  }
 })
 const video=p.locator('video.st-mentor-video'),act=n=>phone?n.tap():n.click(),base=origin+'/watch.html?lesson=earnWays'
 const go=(extra='')=>p.goto(base+extra,{waitUntil:'domcontentloaded'})
 const option=p.locator('.st-choice'),btn=name=>p.getByRole('button',{name,exact:true})
 const state=()=>p.evaluate(()=>({height:document.querySelector('video.st-mentor-video')?.videoHeight,events:window.earnMedia,question:document.querySelector('.st-panel h3')?.textContent,status:document.querySelector('.st-mentor-video-status')?.textContent,chapter:document.querySelector('.st-counter')?.textContent,hidden:document.hidden}))
 const clip=async (index,playing=false)=>{
  const segment=earnWaysMentorClip(index)
  try{await p.waitForFunction(({at,src,start,playing})=>{
   const v=document.querySelector('video.st-mentor-video'),count=document.querySelector('.st-counter')?.textContent
   return v?.videoWidth===1080&&v.videoHeight===1920&&v.currentSrc.endsWith(src)&&count?.includes(at)&&
     (playing?!v.paused&&v.currentTime>=start+.065:v.paused&&Math.abs(v.currentTime-start)<.28)
  },{at:String(index+1).padStart(2,'0')+' / 06',src:segment.file,start:segment.start,playing})}catch(err){console.error('Failed clip',width,index,await state());throw err}
  const bx=await video.boundingBox();assert(bx.width>0&&bx.width<=width)
 }
 const end=(i)=>video.evaluate((v,end)=>{v.currentTime=(end??v.duration)-.28},earnWaysMentorClip(i).end)
 const listen=async i=>{
  const q=film.checks[i],prompt=quizPrompt(q.prompt)
  await p.waitForFunction(t=>document.querySelector('.st-panel h3')?.textContent===t,prompt)
  assert.deepEqual(await option.allTextContents(),q.choices)
  assert.equal(await video.count(),0)
  try{await p.waitForFunction(key=>window.earnMedia.some(x=>x.src.endsWith('/'+key+'.mp3')&&x.kind==='play'&&!x.muted),questions[i])}
  catch(error){console.error('Failed audio',width,i,await state());throw error}
  return q
 }
 try{
  await go()
  if(process.env.PROD_ONLY==='1'){
   await p.locator('.st-copy').waitFor();assert.equal(await video.count(),0)
   await go('&mentorClipPilot=1');await p.locator('.st-copy').waitFor();assert.equal(await video.count(),0)
   console.log('PASS production original reader',width);continue
  }
  await clip(0);await video.evaluate(v=>window.original=v)
  assert(Math.abs(await video.evaluate(v=>v.duration)-16.5)<.03)
  if(width===390){
   await act(btn('Download'))
   const d=p.getByRole('dialog',{name:'Lesson download'});await d.getByText(/Watch for free. Sign up or sign in/).waitFor()
   assert.equal(await d.getByRole('button',{name:'Prepare offline lesson ZIP'}).count(),0)
   await act(d.getByRole('button',{name:'Close'}))
  }
  await act(btn('Play clip'));await clip(0,true);await end(0);await clip(1,true);await end(1)
  for(let q=0;q<3;q++){
   const original=await listen(q)
   if(width===390&&q===1){
    await act(option.nth(0));await p.locator('.st-reward',{hasText:/Not quite/}).waitFor();await clip(1,true)
    await act(btn('Retry'));await listen(1)
   }
   await p.evaluate(()=>{window.earnMedia=[]});await act(option.nth(original.answer))
   await p.locator('.st-reward',{hasText:/Correct/}).waitFor()
  }
  await clip(2,true);const events=await p.evaluate(()=>window.earnMedia)
  const finished=events.findIndex(e=>e.src===cue&&e.kind==='ended')
  const resumed=events.findIndex(e=>e.src.endsWith('/campus-earn-ways-first-task.mp4')&&e.kind==='play'&&!e.muted)
  assert(finished>=0&&resumed>finished,JSON.stringify(events));assert(await video.evaluate(v=>window.original===v))
  assert(Math.abs(await video.evaluate(v=>v.duration)-34)<.03)
  for(let i=2;i<5;i++){await end(i);await clip(i+1,true)}
  await end(5);await p.getByText('3 / 3 decisions solved',{exact:true}).waitFor()
  assert(await p.getByRole('link',{name:/Your Web2 skill, your Web3 job/}).count())
  if(width===390){
   for(const index of [1,2,3,4,5]){await go('&clip='+(index+1));await clip(index)}
   await act(btn('Use original lesson'));await p.locator('.st-copy').waitFor()
   assert.equal(await video.count(),0)
   await p.evaluate(()=>localStorage.setItem('gd.lang','ha'));await go('&clip=3')
   await p.locator('.st-copy').waitFor();assert.equal(await video.count(),0)
  }
  assert.deepEqual(errors,[])
  console.log('PASS',width,'native 1080p, exact original three-question sequence and sort options; authenticated media not needed, voice-first unmuted handoff')
 }finally{await ctx.close()}
}}finally{await browser.close();await server.close()}
