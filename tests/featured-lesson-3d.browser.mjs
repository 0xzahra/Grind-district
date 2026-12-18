// Check the actual city entry and lesson shortcut in a fresh browser profile.
// Only static, read-only requests to the target are allowed. No wallet, account,
// analytics, or ledger requests, and no lesson is answered by this test.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {createSave} from '../src/logic.ts'
import {preview} from 'vite'
const {chromium}=createRequire(import.meta.url)('playwright')
const app=process.env.SITE_ORIGIN?null:await preview({configFile:false,build:{outDir:process.env.BUILD_DIR||'dist'},preview:{host:'127.0.0.1',port:0}})
const origin=process.env.SITE_ORIGIN||'http://127.0.0.1:'+app.httpServer.address().port
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,proxy:process.env.QA_PROXY?{server:process.env.QA_PROXY}:undefined,args:['--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--enable-webgl','--mute-audio']})
try{
  const width=Number(process.env.WIDTH||1120),mobile=width<=600
  const context=await browser.newContext({viewport:{width,height:mobile?844:760},isMobile:mobile,hasTouch:mobile,reducedMotion:'no-preference',serviceWorkers:'block'})
  await context.route('**/*',r=>{const req=r.request(),u=new URL(req.url());return u.origin===origin&&req.method()==='GET'&&!u.pathname.startsWith('/api/')?r.continue():r.abort()})
  await context.routeWebSocket('**/*',s=>s.close())
  const page=await context.newPage();page.setDefaultTimeout(90000)
  const errors=[];page.on('pageerror',e=>errors.push(e.message))
  await page.addInitScript(save=>{
    localStorage.setItem('gd.guestId','featured-ui-check')
    localStorage.setItem('gd.save.v1.guest-featured-ui-check',JSON.stringify(save))
    for(const [k,v] of Object.entries({'gd.tour.v1':'1','gd.introSeen':'1','gd.lite':'on','gd.voices':'off','gd.music':'off','gd.lang':'en-GB'}))localStorage.setItem(k,v)
    window.requestAnimationFrame=cb=>setTimeout(()=>cb(performance.now()),80)
    window.cancelAnimationFrame=id=>clearTimeout(id)
    window.testCourseActions=[];window.addEventListener('gd:course',e=>window.testCourseActions.push(e.detail))
  },{...createSave(new Date(),{graphics:'low'}),seenIntro:true,posX:0,posZ:25})
  await page.goto(origin+'/',{waitUntil:'domcontentloaded'})
  console.log('Loaded game entry'); await page.locator('#play').click()
  const age=page.getByRole('button',{name:/18\+.*Full city/})
  await age.click();console.log('Entered adult city')
  await page.locator('#menu').waitFor({state:'hidden'})
  await page.waitForFunction(()=>performance.getEntriesByName('gd:revealed').length)
  assert(await page.evaluate(()=>!document.body.classList.contains('flat')&&!!document.getElementById('view')?.getContext('webgl2')),'actual 3D renderer required')
  const key=page.locator('#featured-lesson'),online=page.locator('#online-chip')
  await key.waitFor({state:'visible'})
  const metrics=await key.evaluate(e=>{const a=e.getBoundingClientRect(),b=document.getElementById('online-chip').getBoundingClientRect();return {width:a.width,height:a.height,onlineHeight:b.height,left:a.left,right:b.right,gap:b.left-a.right,centres:Math.abs((a.top+a.height/2)-(b.top+b.height/2))}})
  assert(metrics.width>=44&&metrics.height>=44&&metrics.onlineHeight>=44&&metrics.left>=0&&metrics.right<=width+1&&metrics.gap>=4&&metrics.centres<=1,JSON.stringify(metrics))
  console.log('City and HUD matched',width,metrics)
  await page.waitForFunction(()=>!!sessionStorage.getItem('gd.featuredLesson.invited'))
  await page.waitForFunction(()=>document.querySelector('#featured-lesson span')?.textContent==='Lessons')
  assert.deepEqual(await page.evaluate(()=>window.testCourseActions),[],'invitation must not open a lesson')
  await online.click(); console.log('Opened city status')
  await page.locator('#online-card').waitFor({state:'visible'})
  assert(await key.isHidden())
  await page.locator('#online-card button.sc-dismiss').click();console.log('Closed city status')
  if(mobile)await key.tap();else{await key.focus();await key.press('Enter')}
  assert.deepEqual(await page.evaluate(()=>window.testCourseActions),['internet'])
  await page.locator('#sheet:not([hidden])').waitFor(); console.log('Lesson route', (await page.locator('#sheet').innerText()).slice(0,130))
  assert.match(await page.locator('#sheet').innerText(),/internet/i)
  assert(await key.isHidden(),'hide shortcut while lesson sheet is open')
  assert.equal(await page.evaluate(()=>!!JSON.parse(localStorage.getItem('gd.save.v1.guest-featured-ui-check')||'{}').skills?.internet?.passed),false)
  assert.deepEqual(errors,[])
  console.log('PASS actual city → quiet invitation → open/close real status → click or tap → first Campus lesson, no credit')
}finally{await browser.close();if(app){app.httpServer.closeAllConnections();await new Promise(r=>app.httpServer.close(r))}}
