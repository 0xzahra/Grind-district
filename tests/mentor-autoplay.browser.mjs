// Run against the Vite preview build and real lesson video/voice assets.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {preview} from 'vite'
import {filmFor} from '../src/studio.ts'
import {quizPrompt} from '../src/mentorLines.ts'
import {clipKey} from '../src/speech.ts'
import {coachCues} from '../src/coachCues.ts'

const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH||'playwright-core')
const server=await preview({configFile:false,build:{outDir:process.env.BUILD_DIR||'dist'},preview:{host:'127.0.0.1',port:0}})
const origin='http://127.0.0.1:'+server.httpServer.address().port
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--disable-dev-shm-usage','--mute-audio','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
const correctVoice='/assets/voice/zahra/'+clipKey(coachCues.correct)+'.mp3'
const asset=(lesson,part)=>'/demo/campus-'+lesson+'-'+part+'.mp4'
const web=(part)=>asset('web-eras',part)
const internet=(part)=>asset('mentor',part)
const campusOnly=process.env.CAMPUS_ONLY==='1'

try{
 for(const width of (process.env.QA_WIDTHS?.split(',').map(Number)??[320,390,1280])){
  const mobile=width<600,height=844
  const context=await browser.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce',serviceWorkers:'block'})
  const page=await context.newPage(),errors=[]
  page.setDefaultTimeout(18000)
  page.on('pageerror',error=>errors.push(error.message))
  await context.route('**/*',route=>{
   const url=new URL(route.request().url())
   return url.origin===origin&&route.request().method()==='GET'&&!url.pathname.startsWith('/api/')?route.continue():route.abort()
  })
  await context.addInitScript(()=>{
   localStorage.setItem('gd.music','off')
   localStorage.setItem('gd.voices','on')
   localStorage.setItem('gd.lessonVoice','on')
   window.mediaEvents=[]
   const nativePlay=HTMLMediaElement.prototype.play
   HTMLMediaElement.prototype.play=function(){
    const name=new URL(this.src,location.href).pathname
    const isMentor=this.matches('video.st-mentor-video')
    const denial=isMentor&&window.denyMentor===name
    if(denial){window.denyMentor=null;return Promise.reject(new DOMException('Blocked in this test','NotAllowedError'))}
    if(isMentor){
     this.addEventListener('playing',()=>window.mediaEvents.push({name,event:'playing',muted:this.muted}),{once:true})
    }else if(name.includes('/assets/voice/zahra/')){
     this.addEventListener('playing',()=>window.mediaEvents.push({name,event:'playing'}),{once:true})
     this.addEventListener('ended',()=>window.mediaEvents.push({name,event:'ended'}),{once:true})
    }
    return nativePlay.call(this)
   }
  })
  const video=page.locator('.st-mentor-video')
  const videoTitle=page.locator('.st-panel h3')
  const button=(text)=>page.getByRole('button',{name:text,exact:true})
  const activate=locator=>mobile?locator.tap():locator.click()
  const opened=(lesson,extra='')=>page.goto(origin+'/watch.html?lesson='+lesson+extra)
  const playing=(name,start=0)=>page.waitForFunction(({name,start})=>{
   const v=document.querySelector('.st-mentor-video')
   return v?.readyState>=2&&!v.paused&&v.currentTime>=start+.10&&new URL(v.currentSrc).pathname===name
  },{name,start})
  const stopped=name=>page.waitForFunction(name=>{
   const v=document.querySelector('.st-mentor-video')
   return v?.readyState>=1&&v.paused&&new URL(v.currentSrc).pathname===name
  },name)
  const quiz=async(lesson,q)=>{
   const check=filmFor(lesson).checks[q]
   await page.waitForFunction(prompt=>document.querySelector('.st-panel h3')?.textContent===prompt,quizPrompt(check.prompt))
   assert.equal(await video.count(),0,'video is not present over its mandatory quiz')
   return check
  }
  const answer=async(lesson,q,pressContinue=false)=>{
   const check=await quiz(lesson,q)
   await activate(page.locator('.st-choice').nth(check.answer))
   if(pressContinue)await activate(button('Continue'))
  }
  const lastFrames=(offset)=>video.evaluate((v,offset)=>{v.currentTime=(offset??v.duration)-.30},offset)
  const mediaEvents=()=>page.evaluate(()=>window.mediaEvents)
  const assertCueBefore=async(name)=>{
   const events=await mediaEvents()
   const videoStart=events.findIndex(e=>e.name===name&&e.event==='playing')
   const cueEnd=events.findIndex(e=>e.name===correctVoice&&e.event==='ended')
   assert(videoStart>cueEnd&&cueEnd>=0,JSON.stringify(events))
   assert.equal(events[videoStart].muted,false,'autoplay did not silently mute the clip')
  }

  try{
   if(!campusOnly){
   // A single initial Play, then actual Web Eras video-to-video playback.
   await opened('webEras')
   await stopped(web('read'))
   const shape=await video.evaluate(v=>{
    const rect=v.getBoundingClientRect(),stage=v.parentElement.getBoundingClientRect()
    return {width:rect.width,height:rect.height,bottom:rect.bottom,stageWidth:stage.width,fit:getComputedStyle(v).objectFit,mediaW:v.videoWidth,mediaH:v.videoHeight}
   })
   assert.deepEqual([shape.mediaW,shape.mediaH],[1080,1920])
   assert.equal(shape.fit,'contain')
   assert(Math.abs(shape.width/shape.height-9/16)<.005,'The player retains the original portrait image ratio')
   if(mobile){
    assert(shape.width>=width-51&&shape.width<width)
    assert.equal(shape.stageWidth,shape.width)
   }else{
    assert(shape.stageWidth>=620&&shape.width>=350&&shape.width>(height*.62*9/16)*1.18,JSON.stringify(shape))
    assert(shape.bottom<height,'The desktop frame, including its captions, fits on screen')
   }
   if(process.env.CAPTURE_DIR)await page.screenshot({path:process.env.CAPTURE_DIR+'/gd-mentor-stage-'+width+'.png'})
   await video.evaluate(v=>{window.firstMentor=v})
   await activate(button('Play clip'))
   await playing(web('read'))
   await lastFrames()
   await playing(web('participate'))
   assert(await video.evaluate(v=>v===window.firstMentor),'the next clip uses the already-unlocked media element')
   await lastFrames()
   await answer('webEras',1)
   await playing(web('own'))
   await assertCueBefore(web('own'))

   // Phone/PC policies can reject sound after an async handoff. No automatic
   // muted retry: a clear visible Play action recovers without leaving the chapter.
   await opened('internet')
   await stopped(internet('intro'))
   await video.evaluate(v=>{window.firstMentor=v})
   await page.evaluate(name=>{window.denyMentor=name},internet('pilot'))
   await activate(button('Play clip'))
   await playing(internet('intro'))
   await lastFrames()
   await answer('internet',0,true)
   await stopped(internet('pilot'))
   await page.getByText('Autoplay is blocked. Choose Play clip to continue.',{exact:true}).waitFor()
   assert(await video.evaluate(v=>v===window.firstMentor&&!v.muted&&v.currentTime===0))
   await activate(button('Play clip'))
   await playing(internet('pilot'))
   await assertCueBefore(internet('pilot'))
   assert.equal(await page.getByText('Autoplay is blocked.',{exact:false}).count(),0)

   // Native or programmatic pause shares the same media pause event. Next
   // still goes to the authored quiz, but must not silently opt back into playback.
   await video.evaluate(v=>v.pause())
   await button('Resume clip').waitFor()
   await activate(button('Next'))
   await answer('internet',1)
   await stopped(internet('recap'))
   await button('Play clip').waitFor()
   await page.waitForTimeout(380)
   assert(await video.evaluate(v=>v.paused&&v.currentTime===0),'intentional pause survived the quiz')
   await activate(button('Play clip'))
   await playing(internet('recap'))
   await activate(button('Back'))
   await stopped(internet('pilot'))
   await page.waitForTimeout(380)
   assert(await video.evaluate(v=>v.paused&&v.currentTime===0),'Back did not unexpectedly restart media')

   // A wrong existing Money answer replays the corresponding clip, and Retry
   // returns to the very same quiz without consuming it or jumping ahead.
   await opened('money')
   await stopped(asset('money','exchange'))
   await activate(button('Play clip'))
   await playing(asset('money','exchange'))
   await lastFrames()
   const check=await quiz('money',1)
   await activate(page.locator('.st-choice').nth((check.answer+1)%check.choices.length))
   await button('Retry').waitFor()
   await playing(asset('money','exchange'))
   await activate(button('Retry'))
   await quiz('money',1)
   assert.equal(await videoTitle.innerText(),quizPrompt(check.prompt))
   await answer('money',1)
   await playing(asset('money','price-and-savings'))
   await lastFrames()
   await answer('money',0)
   const shared=await quiz('money',2)
   await activate(page.locator('.st-choice').nth((shared.answer+1)%shared.choices.length))
   await button('Retry').waitFor()
   await playing(asset('money','price-and-savings'))
   await activate(button('Retry'))
   await quiz('money',2)
   assert.equal(await videoTitle.innerText(),quizPrompt(shared.prompt),'Retry retained the active quiz even when two decisions share the clip')
   await answer('money',2)
   await playing(asset('money','budget'))
   await video.evaluate(v=>{v.currentTime=v.duration-.20;window.detachedMentor=v;v.closest('.studio').remove()})
   await page.waitForFunction(()=>window.detachedMentor.paused&&!window.detachedMentor.hasAttribute('src'))
   await page.waitForTimeout(380)
   assert(await page.evaluate(()=>!document.querySelector('.studio')&&window.detachedMentor.paused),'closing the lesson never revives the next clip')
   assert.deepEqual(errors,[])
   console.log('PASS',width,JSON.stringify(shape),'native autoplay, complete real cue first, unmuted policy fallback, pause, Back, shared-anchor Retry and close')
   }
   if(width!==320&&(campusOnly||process.env.CAMPUS_QA==='1')){
    await page.addInitScript(()=>{
     localStorage.setItem('gd.tour.v1','1')
     localStorage.setItem('grind-district-ambient','off')
     window.requestAnimationFrame=callback=>window.setTimeout(()=>callback(performance.now()),document.querySelector('#sheet .studio')?450:60)
     window.cancelAnimationFrame=id=>window.clearTimeout(id)
    })
    await page.goto(origin+'/?lesson=internet&src=demo&guided=1',{waitUntil:'domcontentloaded'})
    const age=page.locator('#age-choice').getByRole('button',{name:/18\+/})
    await activate(age)
    const campus=page.locator('#sheet .studio')
    await campus.waitFor({timeout:65000})
    assert(await page.evaluate(()=>!!document.querySelector('#view')?.getContext('webgl2')&&!document.body.classList.contains('flat')))
    await stopped(internet('intro'))
    await activate(campus.getByRole('button',{name:'Play clip',exact:true}))
    await playing(internet('intro'))
    await lastFrames()
    await answer('internet',0)
    await playing(internet('pilot'))
    await assertCueBefore(internet('pilot'))
    await video.evaluate(v=>{window.campusMentor=v})
    await activate(campus.getByRole('button',{name:'Exit lesson'}))
    await campus.waitFor({state:'detached'})
    assert(await page.evaluate(()=>window.campusMentor.paused&&!window.campusMentor.hasAttribute('src')),'real Campus exit releases the mentor')
    assert.deepEqual(errors,[])
    console.log('PASS',width,'actual 3D game Campus and Exit')
   }
  }finally{await context.close()}
 }
}finally{await browser.close();await server.close()}
