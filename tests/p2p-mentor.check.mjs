// Built preview, signed out, with all real API/identity and third-party requests denied.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {preview} from 'vite'
import {filmFor} from '../src/studio.ts'
import {clipKey} from '../src/speech.ts'
import {questionLine,quizPrompt} from '../src/mentorLines.ts'
import {nextLesson} from '../src/lessonSequence.ts'
import {coachCues} from '../src/coachCues.ts'
import {p2pMentorClip,p2pEscrowQuizAt,p2pPayerChapterAt} from '../src/p2pMentorClips.ts'
const {chromium}=createRequire(import.meta.url)('playwright-core')
const id=nextLesson('redFlags').id, film=filmFor(id)
assert.equal(id,'p2pSharks')
assert.deepEqual(film.anchors,[7,6,7])
assert.equal(film.beats.length,10)
assert.match(film.beats[4].text,/outside a public order book.*Prices elsewhere can still move/)
assert.match(film.beats[5].text,/Trade size alone does not define either/)
assert.doesNotMatch(film.beats.map(b=>b.text).join(' '),/does not move the public market|OTC is one big trade/)
assert.deepEqual(film.checks.map(q=>q.answer),[1,1,1])
assert.deepEqual(Array.from({length:10},(_,i)=>p2pMentorClip(i).quizAt),[0,1,2,3,4,5,6,7,8,9])
assert.deepEqual(film.checks.map(q=>clipKey(questionLine({...q,prompt:quizPrompt(q.prompt)}))),['44861ef2','357f89e0','588721c1'])
const server=await preview({configFile:false,build:{outDir:process.env.BUILD_DIR||'dist'},preview:{host:'127.0.0.1',port:0}})
const origin='http://127.0.0.1:'+server.httpServer.address().port
const lesson=origin+'/watch.html?lesson=p2pSharks'
const correctCue='/assets/voice/zahra/'+clipKey(coachCues.correct)+'.mp3'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio']})
try{
 for(const width of (process.env.QA_WIDTHS?.split(',').map(Number)??[320,390,1280])){
  const ctx=await browser.newContext({viewport:{width,height:846},isMobile:width<600,hasTouch:width<600,reducedMotion:'reduce',serviceWorkers:'block'})
  const p=await ctx.newPage(),errors=[]
  p.setDefaultTimeout(20000)
  p.on('pageerror',e=>errors.push(e.message))
  await ctx.route('**/*',r=>{
   const url=new URL(r.request().url())
   return url.origin===origin&&r.request().method()==='GET'&&!url.pathname.startsWith('/api/')?r.continue():r.abort()
  })
  await ctx.addInitScript(()=>{
   window.lessonRecordings=[]
   window.p2pMedia=[]
   const play=HTMLMediaElement.prototype.play
   HTMLMediaElement.prototype.play=function(){
    const file=new URL(this.src,location.href).pathname
    if(file.includes('/assets/voice/zahra/')){
     window.lessonRecordings.push(this)
     this.addEventListener('ended',()=>window.p2pMedia.push({file,event:'ended'}),{once:true})
    }else if(this.matches('video.st-mentor-video')){
     this.addEventListener('playing',()=>window.p2pMedia.push({file,event:'playing',muted:this.muted}),{once:true})
    }
    return play.call(this)
   }
   localStorage.setItem('gd.music','off')
   localStorage.setItem('gd.voices','on')
   localStorage.setItem('gd.lessonVoice','on')
  })
  await p.goto(lesson)
  const video=p.locator('.st-mentor-video')
  const activate=control=>width<600?control.tap():control.click()
  const verify=async(key,index,start=0,playing=false)=>{
   await video.waitFor()
   try{await p.waitForFunction(({label,i,offset,playing})=>{
    const v=document.querySelector('video.st-mentor-video')
    const counter=document.querySelector('.st-counter')?.textContent||''
    return v?.readyState>=1&&v.currentSrc.includes('/demo/campus-p2p-'+label+'.mp4')&&counter.includes(String(i).padStart(2,'0')+' / 10')&&
      (playing?!v.paused&&v.currentTime>=offset+.08:v.paused&&Math.abs(v.currentTime-offset)<.23)
   },{label:key,i:index,offset:start,playing})}catch(error){
    const state=await p.evaluate(()=>{
     const v=document.querySelector('video.st-mentor-video')
     return {chapter:document.querySelector('.st-counter')?.textContent,status:document.querySelector('.st-mentor-video-status')?.textContent,
       video:v?{src:v.currentSrc,time:v.currentTime,state:v.readyState,paused:v.paused,error:v.error?.message}:null,
       events:window.p2pMedia}
    })
    console.error('Playback state',width,key,index,state,errors)
    throw error
   }
   const meta=await video.evaluate(v=>({w:v.videoWidth,h:v.videoHeight,seconds:v.duration,width:v.getBoundingClientRect().width}))
   assert.deepEqual([meta.w,meta.h],[1080,1920])
   assert(meta.width>0&&meta.width<=width)
   return meta.seconds
  }
  const lastFrames=(end)=>video.evaluate((v,t)=>{v.currentTime=(t??v.duration)-.30},end)
  const sameElement=()=>video.evaluate(v=>v===window.p2pMentor)
  const checkCueOrder=async key=>{
   const entries=await p.evaluate(()=>window.p2pMedia)
   const end=entries.findIndex(e=>e.file===correctCue&&e.event==='ended')
   const next=entries.findIndex(e=>e.file==='/demo/campus-p2p-'+key+'.mp4'&&e.event==='playing')
   assert(end>=0&&next>end,JSON.stringify(entries))
   assert.equal(entries[next].muted,false,'next clip did not silently mute')
   assert(await sameElement(),'the next clip keeps the original unlocked player')
  }
  const next=(name='Next')=>activate(p.locator('.st-mentor-video-actions').getByRole('button',{name,exact:true}))
  const seen=[]
  const hear=async index=>{
   const q=film.checks[index],prompt=quizPrompt(q.prompt)
   await p.waitForFunction(expected=>document.querySelector('.st-panel h3')?.textContent===expected,prompt)
   const file='/assets/voice/zahra/'+clipKey(questionLine({...q,prompt}))+'.mp3'
   await p.waitForFunction(asset=>window.lessonRecordings.some(a=>a.src.endsWith(asset)&&a.currentTime>.08),file)
  }
  const answer=async index=>{
   seen.push(index)
   await p.evaluate(()=>{window.p2pMedia=[]})
   await activate(p.locator('.st-choice').nth(film.checks[index].answer))
   await p.locator('.st-reward',{hasText:/Correct/}).waitFor()
  }
  assert(Math.abs(await verify('basics',1)-35.500)<.04)
  if(width===390){
   await p.getByRole('button',{name:'Download',exact:true}).click()
   const dialog=p.getByRole('dialog',{name:'Lesson download'})
   await dialog.getByText(/Watch for free. Sign up or sign in to save a lesson download/).waitFor()
   assert.equal(await dialog.getByRole('button',{name:'Prepare offline lesson ZIP'}).count(),0)
   await dialog.getByRole('button',{name:'Close',exact:true}).click()
  }
  await video.evaluate(v=>{window.p2pMentor=v})
  await activate(p.getByRole('button',{name:'Play clip',exact:true}))
  await verify('basics',1,0,true)
  for(let beat=0;beat<6;beat++){
   const from=p2pMentorClip(beat),to=p2pMentorClip(beat+1)
   await lastFrames(from.end)
   await verify(to.file.includes('basics')?'basics':'protections',beat+2,to.start,true)
   assert(await sameElement())
  }
  await lastFrames(p2pEscrowQuizAt)
  await hear(1)
  if(width===390){
   await activate(p.locator('.st-choice').nth(0))
   await p.locator('.st-reward',{hasText:/Not quite/}).waitFor()
   await verify('protections',7,20,true)
   assert(await sameElement(),'the retry keeps the unlocked player and original anchor')
   await next('Retry')
   await hear(1)
  }
  await answer(1)
  assert(Math.abs(await verify('protections',8,p2pEscrowQuizAt,true)-37.625)<.04)
  await checkCueOrder('protections')
  await lastFrames();await hear(0);await answer(0)
  await hear(2);await answer(2)
  assert(Math.abs(await verify('verify',9,0,true)-19.0)<.04)
  await checkCueOrder('verify')
  await lastFrames(p2pPayerChapterAt)
  await verify('verify',10,p2pPayerChapterAt,true)
  assert(await sameElement())
  await next()
  await p.locator('.st-panel strong',{hasText:'3 / 3 decisions solved'}).waitFor()
  assert.deepEqual(seen,[1,0,2])
  for(const [index,at,key] of [[5,0,'protections'],[8,p2pEscrowQuizAt,'protections'],[10,p2pPayerChapterAt,'verify']]){
   await p.goto(lesson+'&clip='+index);await verify(key,index,at)
  }
  await p.getByRole('button',{name:'Use original lesson'}).click()
  assert.match(await p.locator('.st-copy p').first().innerText(),/^A third-party payment/)
  await p.goto(lesson+'&mentorClipPilot=0')
  await p.locator('.st-copy').waitFor()
  assert.equal(await video.count(),0)
  for(const chapter of [5,6]){
   await p.goto(lesson+'&mentorClipPilot=0&clip='+chapter)
   assert.equal(await p.locator('.st-copy p').first().innerText(),film.beats[chapter-1].text)
   await p.getByText('Updated text · no recording for this card yet.',{exact:true}).waitFor()
   await p.getByLabel('Lesson tools',{exact:true}).click()
   assert(await p.getByRole('button',{name:'Captions only',exact:true}).isDisabled())
  }
  assert.deepEqual(errors,[])
  if(width===390){
   await ctx.addInitScript(()=>localStorage.setItem('gd.lang','ha'))
   await p.goto(lesson+'&clip=9')
   await p.locator('.st-copy').waitFor()
   assert.equal(await video.count(),0)
   assert.equal(await p.locator('.st-translation button').count(),2)
  }
  console.log('PASS',width,'signed-out native 1080p, original peer-to-peer quiz order [1,0,2] and recorded answers, same-player autoplay after audible cue, direct links, retry, and Hausa fallback')
  await ctx.close()
 }
}finally{await browser.close();await server.close()}
