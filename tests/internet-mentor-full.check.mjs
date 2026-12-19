// Browser regression for three actual 1080p assets and all four existing spoken checks.
// Build locally with Vite, then BUILD_DIR=... CHROMIUM_PATH=... NODE_PATH=... node --import ./scripts/ts-hooks.mjs tests/internet-mentor-full.check.mjs
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'
import { filmFor } from '../src/studio.ts'
import { coachCues } from '../src/coachCues.ts'
import { clipKey } from '../src/speech.ts'
import { questionLine, quizPrompt } from '../src/mentorLines.ts'
import { INTERNET_MENTOR_QUIZ_BREAK } from '../src/internetMentorClips.ts'
const { chromium } = createRequire(import.meta.url)('playwright-core')
const f=filmFor('internet')
assert.deepEqual(f.anchors,[1,2,3,6])
const server=await preview({configFile:false,build:{outDir:process.env.BUILD_DIR||'dist'},preview:{host:'127.0.0.1',port:0}})
const origin='http://127.0.0.1:'+server.httpServer.address().port
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio']})
try {
 for(const width of [320,390,1280]){
  const ctx=await browser.newContext({viewport:{width,height:844},isMobile:width<600,hasTouch:width<600,serviceWorkers:'block',reducedMotion:'reduce'})
  const p=await ctx.newPage(),errors=[]
  p.setDefaultTimeout(20000)
  p.on('pageerror',e=>errors.push(e.message))
  await ctx.route('**/*',r=>new URL(r.request().url()).origin===origin&&r.request().method()==='GET'&&!new URL(r.request().url()).pathname.startsWith('/api/')?r.continue():r.abort())
  await ctx.addInitScript(()=>{
   window.__tracks=[]
   const play=HTMLMediaElement.prototype.play
   HTMLMediaElement.prototype.play=function(){if(this.src.includes('/assets/voice/zahra/'))window.__tracks.push(this.src);return play.call(this)}
   localStorage.setItem('gd.music','off')
  })
  const video=p.locator('video.st-mentor-video')
  const verify=async(key,at=0,playing=false)=>{
   await video.waitFor()
   await p.waitForFunction(({key,at,playing})=>{
    const v=document.querySelector('video.st-mentor-video')
    return v?.readyState>=1&&v.currentSrc.includes('/demo/campus-mentor-'+key+'.mp4')&&
      (playing?!v.paused&&v.currentTime>=at+.08:v.paused&&Math.abs(v.currentTime-at)<.25)
   },{key,at,playing})
   const d=await video.evaluate(v=>({name:new URL(v.src).pathname, w:v.videoWidth, h:v.videoHeight, current:v.currentTime, duration:v.duration,bounds:v.getBoundingClientRect().width}))
   assert(d.name.endsWith('campus-mentor-'+key+'.mp4'),JSON.stringify(d))
   assert.deepEqual([d.w,d.h],[1080,1920]);assert(d.bounds<=width)
   return d.duration
  }
  const seen=new Set()
  const quiz=async q=>{
   const title=p.locator('.st-panel h3')
   await title.waitFor();assert.equal(await title.innerText(),quizPrompt(f.checks[q].prompt))
   const poll='/assets/voice/zahra/'+clipKey(questionLine({...f.checks[q],prompt:quizPrompt(f.checks[q].prompt)}))+'.mp3'
   await p.waitForFunction(x=>window.__tracks.some(s=>s.endsWith(x)),poll)
   seen.add(q)
   const success='/assets/voice/zahra/'+clipKey(coachCues.correct)+'.mp3'
   const successes=await p.evaluate(key=>window.__tracks.filter(s=>s.endsWith(key)).length,success)
   await p.locator('.st-choice').nth(f.checks[q].answer).click()
   const cont=p.locator('.st-guide-continue')
   await cont.waitFor()
   await p.waitForFunction(({key,count})=>window.__tracks.filter(s=>s.endsWith(key)).length>count,{key:success,count:successes})
   assert.match(await p.locator('.st-guided-feedback').innerText(),/Correct/)
   assert.equal(await p.locator('.st-internet-question-number').innerText(),(q+1)+' of '+f.checks.length+' solved')
   await cont.click()
  }
  await p.goto(origin+'/watch.html?lesson=internet'+(process.env.QA_PREVIEW_DEFAULT==='1'?'':'&mentorClipPilot=1'))
  await verify('intro')
  await p.getByRole('button',{name:'Next',exact:true}).click()
  await quiz(0)
  await verify('pilot')
  // Seek and really play through last central frames. Only real play-to-end marks applied lessons as covered.
  await video.evaluate(async v=>{v.currentTime=v.duration-.23;await v.play()})
  await quiz(1)
  await verify('recap',0,true)
  await video.evaluate(async(v,t)=>{v.currentTime=t-.28;await v.play()},INTERNET_MENTOR_QUIZ_BREAK)
  await quiz(2)
  const length=await verify('recap',INTERNET_MENTOR_QUIZ_BREAK,true)
  assert(length>19)
  await p.getByRole('button',{name:'Next',exact:true}).click()
  await quiz(3)
  assert.equal(seen.size,4)
  await p.getByText('4 / 4 decisions solved',{exact:true}).waitFor()
  assert.deepEqual(errors,[])
  // Deliberately keep all seven original cards available at the fallback link.
  await p.goto(origin+'/watch.html?lesson=internet&mentorClipPilot=1&clip=3')
  await verify('pilot')
  await p.getByRole('button',{name:'Use original lesson'}).click()
  assert.match(await p.locator('.st-copy p').first().innerText(),/^When you open a page/)
  console.log('PASS',width,'portrait, all four real spoken quizzes, recap checkpoint, original fallback')
  await ctx.close()
 }
}finally{await browser.close();await server.close()}
