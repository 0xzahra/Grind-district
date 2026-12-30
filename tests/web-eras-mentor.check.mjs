// Real local built-preview playback. Deny all external and identity requests.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {preview} from 'vite'
import {filmFor} from '../src/studio.ts'
import {clipKey} from '../src/speech.ts'
import {questionLine,quizPrompt} from '../src/mentorLines.ts'
import {nextLesson} from '../src/lessonSequence.ts'
import {webErasMentorClip,webErasVoteQuizAt,webErasPortabilityAt} from '../src/webErasMentorClips.ts'
const {chromium}=createRequire(import.meta.url)('playwright-core')
const id=nextLesson('money').id, f=filmFor(id)
assert.equal(id,'webEras')
assert.deepEqual(f.anchors,[2,1,2])
assert.deepEqual(f.checks.map(q=>q.answer),[2,1,1])
assert.deepEqual(Array.from({length:5},(_,i)=>webErasMentorClip(i).quizAt),[0,1,2,3,4])
const server=await preview({configFile:false,build:{outDir:process.env.BUILD_DIR||'dist'},preview:{host:'127.0.0.1',port:0}})
const origin='http://127.0.0.1:'+server.httpServer.address().port
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio','--autoplay-policy=no-user-gesture-required']})
try{
 for(const width of [320,390,1280]){
  const ctx=await browser.newContext({viewport:{width,height:846},isMobile:width<600,hasTouch:width<600,reducedMotion:'reduce',serviceWorkers:'block'})
  const p=await ctx.newPage(),errors=[]
  p.setDefaultTimeout(18000)
  p.on('pageerror',e=>errors.push(e.message))
  await ctx.route('**/*',r=>{
   const url=new URL(r.request().url())
   return url.origin===origin&&r.request().method()==='GET'&&!url.pathname.startsWith('/api/')?r.continue():r.abort()
  })
  await ctx.addInitScript(()=>{
   window.eraVoice=[]
   const play=HTMLMediaElement.prototype.play
   HTMLMediaElement.prototype.play=function(){if(this.src.includes('/assets/voice/zahra/'))window.eraVoice.push(this);return play.call(this)}
   localStorage.setItem('gd.music','off')
  })
  await p.goto(origin+'/watch.html?lesson=webEras&lessonFormat=original')
  const video=p.locator('.st-mentor-video')
  const verify=async(key,index,start=0,playing=false)=>{
   await video.waitFor()
   await p.waitForFunction(({label,i,offset,playing})=>{
    const v=document.querySelector('video.st-mentor-video')
    const counter=document.querySelector('.st-counter')?.textContent||''
    return v?.readyState>=1&&v.currentSrc.includes('/demo/campus-web-eras-'+label+'.mp4')&&counter.includes('0'+i+' / 05')&&
      (playing?!v.paused&&v.currentTime>=offset+.08:v.paused&&Math.abs(v.currentTime-offset)<.25)
   },{label:key,i:index,offset:start,playing})
   const meta=await video.evaluate(v=>({ w:v.videoWidth,h:v.videoHeight,seconds:v.duration,width:v.getBoundingClientRect().width}))
   assert.deepEqual([meta.w,meta.h],[1080,1920])
   assert(meta.width>0&&meta.width<=width)
   return meta.seconds
  }
  const watchEnd=()=>video.evaluate(async v=>{v.currentTime=v.duration-.21;await v.play()})
  const next=()=>p.locator('.st-mentor-video-actions').getByRole('button',{name:'Next',exact:true}).click()
  const seen=[]
  const quiz=async index=>{
   const q=f.checks[index],prompt=quizPrompt(q.prompt)
   await p.waitForFunction(expected=>document.querySelector('.st-panel h3')?.textContent===expected,prompt)
   const file='/assets/voice/zahra/'+clipKey(questionLine({...q,prompt}))+'.mp3'
   await p.waitForFunction(asset=>window.eraVoice.some(a=>a.src.endsWith(asset)&&a.currentTime>.08),file)
   seen.push(index)
   await p.locator('.st-choice').nth(q.answer).click()
   await p.locator('.st-reward',{hasText:/Correct/}).waitFor()
  }
  assert(Math.abs(await verify('read',1)-8.375)<.04)
  await watchEnd()
  assert(Math.abs(await verify('participate',2,0,true)-9.125)<.04)
  await watchEnd()
  await quiz(1)
  assert(Math.abs(await verify('own',3,0,true)-30.875)<.04)
  await video.evaluate(async(v,t)=>{v.currentTime=t-.23;await v.play()},webErasVoteQuizAt)
  await quiz(0);await quiz(2)
  await verify('own',4,webErasVoteQuizAt,true)
  await next()
  await verify('own',5,webErasPortabilityAt,true)
  await next()
  await p.locator('.st-panel strong',{hasText:'3 / 3 decisions solved'}).waitFor()
  assert.deepEqual(seen,[1,0,2])
  await p.goto(origin+'/watch.html?lesson=webEras&lessonFormat=original&clip=5')
  await verify('own',5,webErasPortabilityAt)
  await p.getByRole('button',{name:'Use original lesson'}).click()
  assert.match(await p.locator('.st-copy p').first().innerText(),/^Test portability/)
  await p.goto(origin+'/watch.html?lesson=webEras&mentorClipPilot=0')
  await p.locator('.st-copy').waitFor()
  assert.equal(await video.count(),0)
  assert.deepEqual(errors,[])
  console.log('PASS',width,'native 1080p, real spoken quizzes, shared anchor, combined clip split, direct chapter and legacy fallback')
  await ctx.close()
 }
}finally{await browser.close();await server.close()}
