// Native built preview; no real account, external link, transaction, or service request.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {preview} from 'vite'
import {filmFor} from '../src/studio.ts'
import {clipKey} from '../src/speech.ts'
import {questionLine,quizPrompt} from '../src/mentorLines.ts'
import {nextLesson} from '../src/lessonSequence.ts'
import {coachCues} from '../src/coachCues.ts'
import {scamsMentorClip,scamsInboxIntro} from '../src/scamsMentorClips.ts'
const {chromium}=createRequire(import.meta.url)('playwright-core')
const scams=filmFor('scams'),inbox=filmFor('w2Boss')
assert.equal(nextLesson('p2pSharks').id,'scams');assert.equal(nextLesson('scams').id,'w2Boss')
assert.deepEqual(scams.anchors,[1,2,9,10]);assert.deepEqual(scams.checks.map(q=>q.answer),[1,1,1,1])
assert.deepEqual(inbox.anchors,[2,1,2,2,1,1]);assert.deepEqual(inbox.checks.map(q=>q.answer),[1,0,1,1,1,0])
assert(Array.from({length:14},(_,i)=>scamsMentorClip(i)).every(Boolean))
for(const a of scams.anchors)assert.equal(scamsMentorClip(a).quizAt,a)
assert(scamsInboxIntro(0));assert.equal(scamsInboxIntro(1),undefined)
const server=await preview({configFile:false,build:{outDir:process.env.BUILD_DIR||'dist'},preview:{host:'127.0.0.1',port:0}})
const origin='http://127.0.0.1:'+server.httpServer.address().port
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio']})
const correct='/assets/voice/zahra/'+clipKey(coachCues.correct)+'.mp3'
try{for(const width of (process.env.QA_WIDTHS?.split(',').map(Number)||[320,390,1280])){
 const mobile=width<600,ctx=await browser.newContext({viewport:{width,height:844},isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce',serviceWorkers:'block'})
 const page=await ctx.newPage(),errors=[],audioResponses=[];page.setDefaultTimeout(20000);page.on('pageerror',error=>errors.push(error.message))
 page.on('response',r=>{if(r.url().includes('/assets/voice/zahra/'))audioResponses.push([new URL(r.url()).pathname,r.status()])})
 await ctx.route('**/*',r=>{
  const u=new URL(r.request().url());return u.origin===origin&&r.request().method()==='GET'&&!u.pathname.startsWith('/api/')?r.continue():r.abort()
 })
 await ctx.addInitScript(()=>{
  localStorage.setItem('gd.music','off');localStorage.setItem('gd.voices','on');localStorage.setItem('gd.lessonVoice','on');localStorage.setItem('gd.lang',localStorage.getItem('gd.lang')||'en')
  window.records=[];window.voiceAndVideo=[];window.spoken=[]
  const play=HTMLMediaElement.prototype.play
  HTMLMediaElement.prototype.play=function(){
   const name=new URL(this.src,location.href).pathname
   if(name.startsWith('/assets/voice/zahra/')){
    window.records.push(this);window.spoken.push({name,kind:'request',muted:this.muted});this.addEventListener('playing',()=>window.spoken.push({name,kind:'recording',muted:this.muted}),{once:true});this.addEventListener('ended',()=>window.voiceAndVideo.push({name,kind:'cue'}),{once:true})
   }else if(this.matches('video.st-mentor-video'))this.addEventListener('playing',()=>window.voiceAndVideo.push({name,kind:'video',muted:this.muted}),{once:true})
   return play.call(this)
  }
 })
 const act=control=>mobile?control.tap():control.click()
 const video=page.locator('.st-mentor-video'),main=page.locator('.studio')
 const button=name=>main.getByRole('button',{name,exact:true})
 const route=(id='scams',tail='')=>page.goto(origin+'/watch.html?lesson='+id+tail)
 const name=part=>'/demo/campus-scams-'+part+'.mp4'
 async function at(part,start=0,playing=false){
  await video.waitFor();await page.waitForFunction(({asset,start,playing})=>{
   const v=document.querySelector('video.st-mentor-video')
   if(v?.readyState<1||!v?.currentSrc||new URL(v.currentSrc).pathname!==asset)return false
   return playing?!v.paused&&v.currentTime>=start+.075:v.paused&&Math.abs(v.currentTime-start)<.25
  },{asset:name(part),start,playing})
  const m=await video.evaluate(v=>[v.videoWidth,v.videoHeight,v.getBoundingClientRect().width]);assert.deepEqual(m.slice(0,2),[1080,1920]);assert(m[2]>0&&m[2]<=width)
 }
 const nearEnd=end=>video.evaluate((v,end)=>{v.currentTime=(end??v.duration)-.27},end)
 async function q(f,i,audio=false){
  const item=f.checks[i],prompt=quizPrompt(item.prompt)
  await page.waitForFunction(prompt=>document.querySelector('.st-panel h3')?.textContent===prompt,prompt)
  assert.deepEqual(await page.locator('.st-choice').allTextContents(),item.choices)
  if(audio){
   const hash=clipKey(questionLine({...item,prompt}))
   try{await page.waitForFunction(hash=>window.spoken.some(x=>x.name.endsWith('/'+hash+'.mp3')&&x.kind==='recording'&&!x.muted),hash)}catch(error){
    const observed=await page.evaluate(()=>({spoken:window.spoken,voice:document.querySelector('.st-quiz-guide')?.className,note:document.querySelector('.st-quiz-guide .gd-coach-note')?.textContent,active:document.activeElement?.outerHTML.slice(0,180),activation:navigator.userActivation?.hasBeenActive,windowHidden:document.hidden}))
    console.error('Expected recorded question',width,i,hash,observed,audioResponses,errors);throw error
   }
  }
  return item
 }
 async function choose(item,index=item.answer){
  await page.evaluate(()=>{window.voiceAndVideo=[]});await act(page.locator('.st-choice').nth(index))
  await page.locator('.st-reward',{hasText:index===item.answer?/Correct/:/Not quite/}).waitFor()
 }
 async function afterCorrect(part,start=0){
  await at(part,start,true);const records=await page.evaluate(()=>window.voiceAndVideo)
  const end=records.findIndex(x=>x.kind==='cue'&&x.name===correct),next=records.findIndex(x=>x.kind==='video'&&x.name===name(part))
  assert(end>=0&&next>end,JSON.stringify(records));assert.equal(records[next].muted,false)
  assert(await video.evaluate(v=>v===window.scamsSamePlayer))
 }
 try{
  await route()
  if(process.env.PROD_ONLY==='1'){
   await page.locator('.st-copy').waitFor();assert.equal(await video.count(),0)
   await route('w2Boss','&mentorClipPilot=1');await page.locator('.st-copy').waitFor();assert.equal(await video.count(),0)
   console.log('PASS production guards keep both routes on original editions');continue
  }
  await at('giveaway');await video.evaluate(v=>{window.scamsSamePlayer=v})
  if(width===390){
   await act(button('Download'));const dialog=page.getByRole('dialog',{name:'Lesson download'})
   await dialog.getByText(/Watch for free. Sign up or sign in to save a lesson download/).waitFor()
   assert.equal(await dialog.getByRole('button',{name:'Prepare offline lesson ZIP'}).count(),0);await act(dialog.getByRole('button',{name:'Close',exact:true}))
  }
  await act(button('Play clip'));await at('giveaway',0,true);await nearEnd()
  let item=await q(scams,0,true);await choose(item);await afterCorrect('approval');await nearEnd()
  item=await q(scams,1,true)
  if(width===390){
   await choose(item,0);await at('approval',0,true);await act(button('Retry'));await q(scams,1,true)
  }
  await choose(item);await afterCorrect('permission');await nearEnd();await at('rug',0,true);await nearEnd()
  item=await q(scams,2,true);await choose(item);await afterCorrect('pressure');await nearEnd(8.36)
  item=await q(scams,3,true);await choose(item);await afterCorrect('pressure',8.36);await nearEnd()
  await page.getByText('4 / 4 decisions solved',{exact:true}).waitFor()
  // Older public chapters still land at the matching local captioned media position.
  if(width===390){
   for(const [clip,part,start] of [[4,'approval',15.15],[7,'permission',11.96],[10,'rug',5.54],[12,'pressure',8.36],[13,'approval',4.48],[14,'permission',0]]){
    await route('scams','&clip='+clip);await at(part,start)
   }
   await act(button('Use original lesson'));await page.locator('.st-copy').waitFor();assert.equal(await video.count(),0)
  }
  await route('w2Boss');await at('inbox');await act(button('Play clip'));await at('inbox',0,true);await nearEnd()
  const order=[1,4,5,0,2,3]
  for(let i=0;i<order.length;i++){
   if(i===3){await button('Next').waitFor();await act(button('Next'))}
   const expected=await q(inbox,order[i]);assert.equal(await video.count(),0);await choose(expected)
  }
  await route('w2Boss','&clip=2');await page.locator('.st-copy').waitFor();assert.equal(await video.count(),0)
  await page.evaluate(()=>localStorage.setItem('gd.lang','ha'));await route('scams','&clip=13');await page.locator('.st-copy').waitFor();assert.equal(await video.count(),0)
  assert.deepEqual(errors,[])
  console.log('PASS',width,'four original Scams checks with recorded native voice and autoplay; Inbox intro keeps existing 2/5/6/1/3/4 order; fallback and phone layout')
 }finally{await ctx.close()}
}}finally{await browser.close();await server.close()}
