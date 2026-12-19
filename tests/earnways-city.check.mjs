// Test the actual 3D city lesson route using a disposable browser and synthetic Campus progression.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {preview} from 'vite'
import {createSave,SAVE_KEY} from '../src/logic.ts'
import {WORLDS} from '../src/worlds.ts'
import {filmFor} from '../src/studio.ts'
import {clipKey} from '../src/speech.ts'
import {coachCues} from '../src/coachCues.ts'
import {quizPrompt} from '../src/mentorLines.ts'
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH||'playwright-core')
const serve=await preview({configFile:false,build:{outDir:process.env.BUILD_DIR||'dist'},preview:{host:'127.0.0.1',port:0}})
const origin='http://127.0.0.1:'+serve.httpServer.address().port
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio']})
try{
 const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block'})
 const page=await ctx.newPage(),errors=[]
 page.setDefaultTimeout(40000);page.on('pageerror',e=>errors.push(e.message))
 await ctx.route('**/*',r=>{const u=new URL(r.request().url());return u.origin===origin&&r.request().method()==='GET'&&!u.pathname.startsWith('/api/')?r.continue():r.abort()})
 await ctx.routeWebSocket('**/*',ws=>ws.close())
 const save=createSave(new Date(),{graphics:'low'})
 save.skills=Object.fromEntries(WORLDS.slice(0,4).flatMap(w=>[...w.missions,...(w.boss?[w.boss]:[])]).map(id=>[id,{passed:true,tries:1}]))
 await ctx.addInitScript(({key,save})=>{
  localStorage.setItem(key,JSON.stringify(save))
  localStorage.setItem('gd.music','off');localStorage.setItem('gd.lessonVoice','on');localStorage.setItem('gd.voices','on')
  localStorage.setItem('gd.tour.v1','1');localStorage.setItem('grind-district-ambient','off')
  window.requestAnimationFrame=cb=>window.setTimeout(()=>cb(performance.now()),document.querySelector('#sheet .studio')?205:70)
  window.cancelAnimationFrame=id=>window.clearTimeout(id)
  window.earnMedia=[]
  const play=HTMLMediaElement.prototype.play
  HTMLMediaElement.prototype.play=function(){
   const src=new URL(this.src,location.href).pathname
   this.addEventListener('playing',()=>window.earnMedia.push({src,event:'play',muted:this.muted}),{once:true})
   this.addEventListener('ended',()=>window.earnMedia.push({src,event:'ended',muted:this.muted}),{once:true})
   return play.call(this)
  }
 },{key:SAVE_KEY,save})
 await page.goto(origin+'/?lesson=earnWays&clip=2',{waitUntil:'domcontentloaded'})
 await page.locator('#play').tap()
 await page.locator('#age-choice').getByRole('button',{name:/18\+/}).tap()
 const campus=page.locator('#sheet .studio');await campus.waitFor({timeout:70000})
 // The software-rendered City can starve Playwright's two-frame stability
 // heuristic. Check the actual hit-test and send a trusted screen touch.
 const touch=async(target)=>{
  await target.waitFor({state:'visible'})
  await target.scrollIntoViewIfNeeded()
  const hit=await target.evaluate(el=>{
   const b=el.getBoundingClientRect(),x=b.left+b.width/2,y=b.top+b.height/2
   const top=document.elementFromPoint(x,y)
   return {x,y,hit:top===el||!!top&&el.contains(top),top:top?.outerHTML.slice(0,200)}
  })
  assert(hit.hit,JSON.stringify(hit))
  await page.touchscreen.tap(hit.x,hit.y)
 }
 assert(await page.evaluate(()=>!!document.querySelector('#view')?.getContext('webgl2')&&!document.body.classList.contains('flat')))
 const v=campus.locator('video.st-mentor-video')
 await page.waitForFunction(()=>{const v=document.querySelector('#sheet video.st-mentor-video');return v?.videoWidth===1080&&v.videoHeight===1920&&v.paused&&v.currentSrc.endsWith('campus-earn-ways-choose.mp4')&&Math.abs(v.currentTime-8)<.25})
 await v.evaluate(v=>{window.earnOriginal=v})
 await touch(campus.getByRole('button',{name:'Play clip',exact:true}))
 await page.waitForFunction(()=>{const v=document.querySelector('#sheet video.st-mentor-video');return v&&!v.paused&&v.currentTime>=8.08})
 await v.evaluate(v=>{v.currentTime=v.duration-.28})
 const f=filmFor('earnWays')
 for(const q of f.checks){
  const prompt=quizPrompt(q.prompt)
  await page.waitForFunction(t=>document.querySelector('#sheet .st-panel h3')?.textContent===t,prompt)
  assert.deepEqual(await campus.locator('.st-choice').allTextContents(),q.choices)
  await page.evaluate(()=>{window.earnMedia=[]})
  await touch(campus.locator('.st-choice').nth(q.answer))
  await campus.locator('.st-reward',{hasText:/Correct/}).waitFor()
 }
 await page.waitForFunction(()=>{const v=document.querySelector('#sheet video.st-mentor-video');return v===window.earnOriginal&&!v.paused&&v.currentSrc.endsWith('campus-earn-ways-first-task.mp4')&&v.currentTime>.08})
 const records=await page.evaluate(()=>window.earnMedia),correct='/assets/voice/zahra/'+clipKey(coachCues.correct)+'.mp3'
 const heard=records.findIndex(x=>x.src===correct&&x.event==='ended'&&!x.muted)
 assert(heard>=0&&records.findIndex(x=>x.src.endsWith('campus-earn-ways-first-task.mp4')&&x.event==='play'&&!x.muted)>heard,JSON.stringify(records))
 assert.deepEqual(errors,[])
 console.log('PASS 390 WebGL Campus, direct chapter 2, mobile trusted touch, all three original checks, audible continuation to first task')
}finally{await browser.close();await serve.close()}
