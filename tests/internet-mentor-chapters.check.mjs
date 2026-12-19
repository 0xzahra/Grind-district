// Local built-preview QA, no third-party or authenticated API requests.
// VERCEL_ENV=preview vite build --outDir ...; BUILD_DIR=... CHROMIUM_PATH=... NODE_PATH=... node --import ./scripts/ts-hooks.mjs tests/internet-mentor-chapters.check.mjs
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'
import { internetMentorClip, INTERNET_MENTOR_QUIZ_BREAK } from '../src/internetMentorClips.ts'
import { filmFor } from '../src/studio.ts'
import { quizPrompt } from '../src/mentorLines.ts'
const { chromium } = createRequire(import.meta.url)('playwright-core')
const film = filmFor('internet')
const files = ['intro','intro','pilot','recap','pilot','pilot','recap']
const starts = [0,6.15,0,0,0,11.94,INTERNET_MENTOR_QUIZ_BREAK]
assert.deepEqual(film.anchors,[1,2,3,6])
for(let i=0;i<files.length;i++){
 const chapter=internetMentorClip(i)
 assert.equal(chapter.start,starts[i])
 assert.match(chapter.file,new RegExp('campus-mentor-'+files[i]+'\\.mp4'))
}
const server=await preview({configFile:false,build:{outDir:process.env.BUILD_DIR||'dist'},preview:{host:'127.0.0.1',port:0}})
const origin='http://127.0.0.1:'+server.httpServer.address().port
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio','--autoplay-policy=no-user-gesture-required']})
try{
 for(const {width,height,city} of [{width:320,height:720},{width:390,height:844},{width:1280,height:850},{width:390,height:844,city:true}]){
  const context=await browser.newContext({viewport:{width,height},isMobile:width<600,hasTouch:width<600,reducedMotion:'reduce',serviceWorkers:'block'})
  const page=await context.newPage(),errors=[]
  page.setDefaultTimeout(55000)
  page.on('pageerror',e=>errors.push(e.message))
  await context.route('**/*',r=>{
   const u=new URL(r.request().url())
   return u.origin===origin&&r.request().method()==='GET'&&!u.pathname.startsWith('/api/')?r.continue():r.abort()
  })
  await context.addInitScript(()=>{
   localStorage.setItem('gd.music','off')
   localStorage.setItem('gd.tour.v1','1')
   localStorage.setItem('grind-district-ambient','off')
   if(location.pathname==='/'){
    window.requestAnimationFrame=cb=>window.setTimeout(()=>cb(performance.now()),42)
    window.cancelAnimationFrame=id=>window.clearTimeout(id)
   }
  })
  const video=page.locator('video.st-mentor-video')
  const link=n=>origin+(city?'/?lesson=internet&guided=1&src=demo':'/watch.html?lesson=internet')+'&clip='+n
  const verify=async(n,playing=false)=>{
   await video.waitFor()
   await page.waitForFunction(({name,start,n,playing})=>{
    const v=document.querySelector('video.st-mentor-video')
    const counter=document.querySelector('.st-counter')?.innerText??''
    return v?.readyState>=1&&v.currentSrc.includes('/demo/campus-mentor-'+name+'.mp4')&&counter.includes('0'+n+' / 07')&&
      (playing?!v.paused&&v.currentTime>=start+.08:v.paused&&Math.abs(v.currentTime-start)<.25)
   },{name:files[n-1],start:starts[n-1],n,playing})
   const meta=await video.evaluate(v=>[v.videoWidth,v.videoHeight,v.getBoundingClientRect().width])
   assert.deepEqual(meta.slice(0,2),[1080,1920])
   assert(meta[2]>0&&meta[2]<=width)
   assert.equal(await page.locator('.st-copy').count(),0,'no original voice-over card in the mentor chapter')
   assert.match(await page.locator('.st-counter').innerText(),new RegExp('0'+n+' \/ 07'))
  }
  for(const n of city?[5,6,7]:[1,2,3,4,5,6,7]){
   await page.goto(link(n),{waitUntil:'domcontentloaded'})
   if(city&&n===5){
    const age=page.locator('#age-choice')
    await age.getByRole('button',{name:/18\+/}).click()
   }
   await verify(n)
  }
  if(city)assert(await page.evaluate(()=>!!document.querySelector('#view')?.getContext('webgl2')&&!document.body.classList.contains('flat')))
  const action=name=>page.locator('.st-mentor-video-actions').getByRole('button',{name,exact:true})
  await action('Back').click();await verify(6)
  await action('Back').click();await verify(5)
  // The request slice ends at the narration break, before troubleshooting begins.
  await video.evaluate(async v=>{v.currentTime=11.47;await v.play()})
  await verify(6,true)
  await action('Next').click();await verify(7,true)
  await action('Next').click()
  await page.locator('.st-panel h3').waitFor()
  assert.equal(await page.locator('.st-panel h3').innerText(),quizPrompt(film.checks[3].prompt))
  await page.getByText('Clue & options',{exact:true}).click()
  await page.getByRole('button',{name:'Replay clue',exact:true}).click()
  await verify(7,true)
  await action('Retry').click()
  assert.equal(await page.locator('.st-panel h3').innerText(),quizPrompt(film.checks[3].prompt))
  if(!city){
   await page.goto(link(6))
   await verify(6)
   await page.getByRole('button',{name:'Use original lesson'}).click()
   assert.equal(await page.locator('.st-copy p').first().innerText(),film.beats[5].text)
  }
  assert.deepEqual(errors,[])
  console.log('PASS',city?'actual WebGL Campus guest':'standalone',width,'direct Internet chapters, ranges, back/next, mentor replay/quiz, legacy fallback')
  await context.close()
 }
}finally{await browser.close();await server.close()}
