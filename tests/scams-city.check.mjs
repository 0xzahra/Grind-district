// The actual built WebGL Campus, with an isolated synthetic visitor and synthetic mission history.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {preview} from 'vite'
import {createSave,SAVE_KEY} from '../src/logic.ts'
import {filmFor} from '../src/studio.ts'
import {clipKey} from '../src/speech.ts'
import {coachCues} from '../src/coachCues.ts'
import {quizPrompt} from '../src/mentorLines.ts'
const {chromium}=createRequire(import.meta.url)('playwright-core')
const server=await preview({configFile:false,build:{outDir:process.env.BUILD_DIR||'dist'},preview:{host:'127.0.0.1',port:0}})
const origin='http://127.0.0.1:'+server.httpServer.address().port
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio']})
const correct='/assets/voice/zahra/'+clipKey(coachCues.correct)+'.mp3'
try{
for(const width of (process.env.QA_WIDTHS?.split(',').map(Number)||[390]))for(const id of ['scams','w2Boss']){
 const mobile=width<600,ctx=await browser.newContext({viewport:{width,height:844},isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce',serviceWorkers:'block'})
 const page=await ctx.newPage(),errors=[];page.setDefaultTimeout(30000);page.on('pageerror',err=>errors.push(err.message))
 await ctx.route('**/*',r=>{
  const u=new URL(r.request().url());return u.origin===origin&&r.request().method()==='GET'&&!u.pathname.startsWith('/api/')?r.continue():r.abort()
 });await ctx.routeWebSocket('**/*',ws=>ws.close())
 const save=createSave(new Date(),{graphics:'low'})
 const ids=['internet','money','webEras','redFlags','p2pSharks',...(id==='w2Boss'?['scams']:[])]
 save.skills=Object.fromEntries(ids.map(k=>[k,{passed:true,tries:1}]))
 await ctx.addInitScript(({key,save})=>{
  localStorage.setItem(key,JSON.stringify(save));localStorage.setItem('gd.music','off');localStorage.setItem('gd.voices','on');localStorage.setItem('gd.lessonVoice','on');localStorage.setItem('gd.tour.v1','1');localStorage.setItem('grind-district-ambient','off')
  window.requestAnimationFrame=callback=>window.setTimeout(()=>callback(performance.now()),document.querySelector('#sheet .studio')?400:60);window.cancelAnimationFrame=clearTimeout
  window.events=[]
  const native=HTMLMediaElement.prototype.play
  HTMLMediaElement.prototype.play=function(){
   const src=new URL(this.src,location.href).pathname
   if(this.matches('video.st-mentor-video'))this.addEventListener('playing',()=>window.events.push({src,kind:'video',muted:this.muted}),{once:true})
   else if(src.startsWith('/assets/voice/zahra/'))this.addEventListener('ended',()=>window.events.push({src,kind:'voice'}),{once:true})
   return native.call(this)
  }
 },{key:SAVE_KEY,save})
 const act=control=>mobile?control.tap():control.click()
 const canvasAct=async control=>{
  await control.waitFor();const hit=await control.evaluate(el=>{
   el.scrollIntoView({block:'nearest',behavior:'instant'});const r=el.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;return {x,y,ok:el.contains(document.elementFromPoint(x,y))}
  });assert(hit.ok,JSON.stringify(hit));if(mobile)await page.touchscreen.tap(hit.x,hit.y);else await page.mouse.click(hit.x,hit.y)
 }
 try{
  await page.goto(origin+'/?lesson='+id+'&clip='+(id==='scams'?'3':'1'),{waitUntil:'domcontentloaded'})
  await act(page.locator('#play'));await act(page.locator('#age-choice').getByRole('button',{name:/18\+/}))
  const campus=page.locator('#sheet .studio');await campus.waitFor({timeout:65000})
  assert.equal(await campus.getAttribute('aria-label'),filmFor(id).title)
  assert(await page.evaluate(()=>!!document.querySelector('#view')?.getContext('webgl2')&&!document.body.classList.contains('flat')))
  const part=id==='scams'?'approval':'inbox',video=campus.locator('video.st-mentor-video')
  await page.waitForFunction(p=>{
   const v=document.querySelector('#sheet .st-mentor-video');return v?.videoWidth===1080&&v.videoHeight===1920&&v.currentSrc.includes('campus-scams-'+p+'.mp4')&&v.paused
  },part)
  await video.evaluate(v=>{window.cityLessonVideo=v});await canvasAct(campus.getByRole('button',{name:'Play clip',exact:true}))
  await page.waitForFunction(()=>{const v=window.cityLessonVideo;return !v.paused&&v.currentTime>.12});await video.evaluate(v=>{v.currentTime=v.duration-.28})
  const q=filmFor(id).checks[1];await page.waitForFunction(x=>document.querySelector('#sheet .st-panel h3')?.textContent===x,quizPrompt(q.prompt))
  assert.deepEqual(await campus.locator('.st-choice').allTextContents(),q.choices)
  if(id==='scams'){
   await page.evaluate(()=>{window.events=[]});await canvasAct(campus.locator('.st-choice').nth(q.answer))
   await page.waitForFunction(()=>{const v=document.querySelector('#sheet .st-mentor-video');return v===window.cityLessonVideo&&v.currentSrc.includes('campus-scams-permission.mp4')&&!v.paused&&v.currentTime>.12})
   const events=await page.evaluate(()=>window.events),end=events.findIndex(x=>x.kind==='voice'&&x.src===correct),next=events.findIndex(x=>x.kind==='video'&&x.src==='/demo/campus-scams-permission.mp4'&&!x.muted)
   assert(end>=0&&next>end,JSON.stringify(events))
  }
  await canvasAct(campus.getByRole('button',{name:'Exit lesson'}));await campus.waitFor({state:'detached'})
  assert(await page.evaluate(()=>window.cityLessonVideo.paused&&!window.cityLessonVideo.hasAttribute('src')));assert.deepEqual(errors,[])
  console.log('PASS',width,'3D Campus',id,'native playback, original quiz entry, clean Exit')
 }finally{await ctx.close()}
}
}finally{await browser.close();await server.close()}
