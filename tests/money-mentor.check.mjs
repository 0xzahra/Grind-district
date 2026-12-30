// Real local 1080p preview: no network/account/wallet calls.
// VERCEL_ENV=preview vite build --outDir ..., then BUILD_DIR=... CHROMIUM_PATH=... NODE_PATH=... node --import ./scripts/ts-hooks.mjs tests/money-mentor.check.mjs
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {preview} from 'vite'
import {filmFor} from '../src/studio.ts'
import {clipKey} from '../src/speech.ts'
import {questionLine,quizPrompt} from '../src/mentorLines.ts'
import {nextLesson} from '../src/lessonSequence.ts'
import {moneyMentorClip} from '../src/moneyMentorClips.ts'
const {chromium}=createRequire(import.meta.url)('playwright-core')
const id=nextLesson('internet').id, f=filmFor(id)
assert.equal(id,'money')
assert.deepEqual(f.anchors,[1,0,1,6])
assert.deepEqual(f.checks.map(q=>q.answer),[1,0,2,1])
assert.deepEqual(Array.from({length:7},(_,i)=>moneyMentorClip(i).quizAt),[0,1,6,6,6,6,6])
const server=await preview({configFile:false,build:{outDir:process.env.BUILD_DIR||'dist'},preview:{host:'127.0.0.1',port:0}})
const origin='http://127.0.0.1:'+server.httpServer.address().port
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio','--autoplay-policy=no-user-gesture-required']})
try{
 for(const width of [320,390,1280]){
  const ctx=await browser.newContext({viewport:{width,height:844},isMobile:width<600,hasTouch:width<600,reducedMotion:'reduce',serviceWorkers:'block'})
  const p=await ctx.newPage(),errors=[]
  p.setDefaultTimeout(20000)
  p.on('pageerror',e=>errors.push(e.message))
  await ctx.route('**/*',r=>{
   const url=new URL(r.request().url())
   return url.origin===origin&&r.request().method()==='GET'&&!url.pathname.startsWith('/api/')?r.continue():r.abort()
  })
  await ctx.addInitScript(()=>{
   window.moneyVoice=[]
   const play=HTMLMediaElement.prototype.play
   HTMLMediaElement.prototype.play=function(){if(this.src.includes('/assets/voice/zahra/'))window.moneyVoice.push(this);return play.call(this)}
   localStorage.setItem('gd.music','off')
  })
  await p.goto(origin+'/watch.html?lesson=money&lessonFormat=original')
  const video=p.locator('.st-mentor-video')
  const verifyVideo=async(key,start=0,playing=false)=>{
   await video.waitFor()
   await p.waitForFunction(({key,start,playing})=>{
    const v=document.querySelector('video.st-mentor-video')
    return v?.readyState>=1&&v.currentSrc.includes('/demo/campus-money-'+key+'.mp4')&&
      (playing?!v.paused&&v.currentTime>=start+.08:v.paused&&Math.abs(v.currentTime-start)<.25)
   },{key,start,playing})
   const meta=await video.evaluate(v=>({file:new URL(v.src).pathname,w:v.videoWidth,h:v.videoHeight,t:v.currentTime,seconds:v.duration,width:v.getBoundingClientRect().width}))
   assert.equal(meta.file,'/demo/campus-money-'+key+'.mp4')
   assert.deepEqual([meta.w,meta.h],[1080,1920])
   assert(meta.width<=width)
   return meta.seconds
  }
  const endVideo=()=>video.evaluate(async v=>{v.currentTime=v.duration-.24;await v.play()})
  const seen=[]
  const quiz=async index=>{
   const q=f.checks[index],prompt=quizPrompt(q.prompt)
   const title=p.locator('.st-panel h3')
   await p.waitForFunction(expected=>document.querySelector('.st-panel h3')?.textContent===expected,prompt)
   assert.equal(await title.innerText(),prompt)
   const file='/assets/voice/zahra/'+clipKey(questionLine({...q,prompt}))+'.mp3'
   await p.waitForFunction(asset=>window.moneyVoice.some(a=>a.src.endsWith(asset)&&a.currentTime>.08),file)
   seen.push(index)
   await p.locator('.st-choice').nth(q.answer).click()
   await p.locator('.st-reward',{hasText:/Correct. Let's move on.|Correct/}).waitFor()
  }
  assert(Math.abs(await verifyVideo('exchange')-5.5)<.04)
  await endVideo()
  await quiz(1)
  assert(Math.abs(await verifyVideo('price-and-savings',0,true)-6.625)<.04)
  await endVideo()
  await quiz(0)
  await quiz(2)
  assert(Math.abs(await verifyVideo('budget',0,true)-54.25)<.05)
  await endVideo()
  await quiz(3)
  await p.getByText('4 / 4 decisions solved',{exact:true}).last().waitFor()
  assert.deepEqual(seen,[1,0,2,3])
  await p.goto(origin+'/watch.html?lesson=money&lessonFormat=original&clip=6')
  await verifyVideo('budget',29.45)
  await p.getByRole('button',{name:'Use original lesson'}).click()
  assert.match(await p.locator('.st-copy p').first().innerText(),/^Wealth is assets less liabilities/)
  await p.goto(origin+'/watch.html?lesson=money&mentorClipPilot=0')
  await p.locator('.st-copy').waitFor()
  assert.equal(await video.count(),0)
  assert.deepEqual(errors,[])
  console.log('PASS',width,'native 1080p, actual quiz audio, preserved shared anchor/order, chapter seek, original fallback')
  await ctx.close()
 }
}finally{await browser.close();await server.close()}
