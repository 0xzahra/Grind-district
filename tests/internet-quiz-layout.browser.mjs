// Real standalone Campus player, native mentor media and authored question audio.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {preview} from 'vite'
import {filmFor} from '../src/studio.ts'
import {questionLine,quizPrompt} from '../src/mentorLines.ts'
import {clipKey} from '../src/speech.ts'
import {coachCues} from '../src/coachCues.ts'

const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH||'playwright-core')
const f=filmFor('internet')
const server=await preview({configFile:false,build:{outDir:process.env.BUILD_DIR||'dist'},preview:{host:'127.0.0.1',port:0}})
const base='http://127.0.0.1:'+server.httpServer.address().port
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio']})
const audio=s=>'/assets/voice/zahra/'+clipKey(s)+'.mp3'
try{
 for(const [width,height] of [[320,650],[390,844],[1280,850]]){
  const context=await browser.newContext({viewport:{width,height},isMobile:width<600,hasTouch:width<600,serviceWorkers:'block',reducedMotion:'reduce'})
  const session=await context.newPage(),errors=[]
  session.setDefaultTimeout(20000)
  session.on('pageerror',e=>errors.push(e.message))
  await context.route('**/*',r=>new URL(r.request().url()).origin===base&&r.request().method()==='GET'&&!new URL(r.request().url()).pathname.startsWith('/api/')?r.continue():r.abort())
  await context.routeWebSocket('**/*',ws=>ws.close())
  await context.addInitScript(()=>{
   window.__heard=[]
   const play=HTMLMediaElement.prototype.play
   HTMLMediaElement.prototype.play=function(){
    if(this.src.includes('/assets/voice/zahra/'))this.addEventListener('playing',()=>window.__heard.push(this.src),{once:true})
    return play.call(this)
   }
   localStorage.setItem('gd.music','off')
   localStorage.setItem('gd.voices','on')
   localStorage.setItem('gd.lessonVoice','on')
  })
  try{
   await session.goto(base+'/watch.html?lesson=internet&mentorClipPilot=1')
   const video=session.locator('video.st-mentor-video'),quiz=session.locator('.st-internet-quiz')
   const title=quiz.getByRole('heading',{level:3})
   const answers=quiz.getByRole('group',{name:'Answer choices'}).getByRole('button')
   const help=quiz.getByText('Clue & options',{exact:true})
   const feedback=quiz.locator('.st-guided-feedback')
   const correctTrack=audio(coachCues.correct)
   const voicedQuestion=audio(questionLine({...f.checks[0],prompt:quizPrompt(f.checks[0].prompt)}))
   const heard=key=>session.evaluate(p=>window.__heard.filter(s=>s.endsWith(p)).length,key)
   const waitForTrack=(key,previous=0)=>session.waitForFunction(({key,previous})=>window.__heard.filter(s=>s.endsWith(key)).length>previous,{key,previous})
   await video.waitFor()
   await session.getByRole('button',{name:'Next',exact:true}).click()
   await quiz.waitFor()
   assert.equal(await title.innerText(),quizPrompt(f.checks[0].prompt))
   assert.deepEqual(await answers.allTextContents(),f.checks[0].choices)
   assert(await title.evaluate(e=>e===document.activeElement),'new quiz focuses the question')
   assert.equal(await quiz.locator('canvas').count(),0)
   assert.equal(await quiz.getByRole('button',{name:'Continue',exact:true}).count(),0)
   assert.equal(await quiz.getByRole('button',{name:'Skip practice'}).count(),0)
   assert.equal(await quiz.getByRole('button',{name:'Watch only'}).count(),0)
   assert.equal(await quiz.getByRole('button',{name:'Zahra · guidance controls'}).count(),0)
   const dimensions=await quiz.evaluate(q=>{
    const rect=e=>{const b=e.getBoundingClientRect();return {top:b.top,bottom:b.bottom,left:b.left,right:b.right,width:b.width,height:b.height}}
    return {head:rect(q.querySelector('h3')),opts:[...q.querySelectorAll('.st-choice')].map(rect),tools:rect(q.querySelector('.st-internet-quiz-tools')),overflow:q.scrollWidth-q.clientWidth}
   })
   assert(dimensions.overflow<=1)
   assert(dimensions.head.bottom<=dimensions.opts[0].top,'question above choices')
   assert(dimensions.opts.every((b,j)=>b.height>=44&&b.right<=width&&Math.abs(b.left-dimensions.opts[0].left)<1&&(!j||b.top>=dimensions.opts[j-1].bottom)),'large single-column keys')
   assert(dimensions.opts.at(-1).bottom<=dimensions.tools.top,'utilities below choices')
   if(process.env.CAPTURE_DIR)await session.screenshot({path:process.env.CAPTURE_DIR+'/gd-internet-quiz-'+width+'.png'})
   await waitForTrack(voicedQuestion)
   const before=await heard(voicedQuestion)
   if((await quiz.getByRole('button',{name:'Stop reading the quiz'}).count())>0)
    await quiz.getByRole('button',{name:'Stop reading the quiz'}).click()
   await quiz.getByRole('button',{name:'Read question and choices'}).click()
   await waitForTrack(voicedQuestion,before)
   await answers.nth(0).click() // First Internet answer is deliberately incorrect.
   assert.match(await feedback.innerText(),/^Not quite\./)
   assert.equal(await title.innerText(),quizPrompt(f.checks[0].prompt))
   assert.equal(await quiz.getByRole('button',{name:'Continue',exact:true}).count(),0)
   assert(await quiz.getByRole('group',{name:'Answer choices'}).evaluate(e=>e.nextElementSibling?.classList.contains('st-internet-voice-engine')&&e.nextElementSibling.nextElementSibling?.classList.contains('st-guided-feedback')))
   await help.click()
   await quiz.locator('canvas.st-internet-quiz-diagram').waitFor({state:'visible'})
   assert(await quiz.getByRole('button',{name:'Skip practice'}).isVisible())
   assert(await quiz.getByRole('button',{name:'Watch only'}).isVisible())
   await quiz.getByRole('button',{name:'Replay clue'}).click()
   await quiz.waitFor({state:'detached'})
   const retry=session.getByRole('button',{name:'Retry',exact:true})
   await retry.click()
   await quiz.waitFor()
   assert.equal(await title.innerText(),quizPrompt(f.checks[0].prompt))
   assert.equal(await quiz.locator('canvas').count(),0)
   const initial=await heard(correctTrack)
   if(width>=600){
    await answers.nth(f.checks[0].answer).focus()
    await session.keyboard.press('Enter')
   }else await answers.nth(f.checks[0].answer).click()
   await feedback.waitFor()
   assert.match(await feedback.innerText(),/^Correct\./)
   await waitForTrack(correctTrack,initial)
   const move=quiz.getByRole('button',{name:'Continue',exact:true})
   assert(await move.evaluate(e=>e===document.activeElement))
   await video.waitFor()
   assert.match(await video.getAttribute('src'),/campus-mentor-pilot\.mp4/)
   assert.deepEqual(errors,[])
   console.log('PASS',width,JSON.stringify(dimensions),'recorded question and repeat, wrong answer, optional diagram, replay/retry, and correct automatic progression')
  }finally{await context.close()}
 }
}finally{await browser.close();await server.close()}
