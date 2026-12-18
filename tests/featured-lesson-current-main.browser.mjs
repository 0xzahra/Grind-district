// Local current-main WebGL2 preview. Blocks all API/other origins/sockets; no lesson is answered.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {createSave} from '../src/logic.ts'
import {preview} from 'vite'
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH||'playwright')
const app=await preview({configFile:false,build:{outDir:process.env.BUILD_DIR||'dist'},preview:{host:'127.0.0.1',port:0}})
const origin='http://127.0.0.1:'+app.httpServer.address().port
const width=Number(process.env.TEST_WIDTH??390)
const reduce=width===320
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio']})
try{
 const context=await browser.newContext({viewport:{width,height:width===320?660:844},isMobile:true,hasTouch:true,reducedMotion:reduce?'reduce':'no-preference',deviceScaleFactor:.75,serviceWorkers:'block'})
 await context.route('**/*',r=>{const u=new URL(r.request().url());return u.origin===origin&&r.request().method()==='GET'&&!u.pathname.startsWith('/api/')&&u.pathname!=='/release.json'?r.continue():r.abort()})
 await context.routeWebSocket('**/*',s=>s.close())
 await context.addInitScript(({save,target,theme})=>{
  if(location.origin!==target)return
  const key='gd.save.v1.guest-featured-main-local'
  localStorage.setItem('gd.guestId','featured-main-local')
  localStorage.setItem(key,JSON.stringify(save))
  for(const [a,b] of Object.entries({'gd.tour.v1':'1','gd.introSeen':'1','gd.voices':'off','gd.music':'off','gd.lang':'en-GB','gd.lite':'on','gd.ui':theme}))localStorage.setItem(a,b)
  window.requestAnimationFrame=fn=>setTimeout(()=>fn(performance.now()),document.getElementById('menu')?.hidden?320:55)
  window.cancelAnimationFrame=clearTimeout
  window._featuredOpens=[]
  window.addEventListener('gd:course',e=>window._featuredOpens.push(e.detail))
  window._featuredWrites=0
  const put=Storage.prototype.setItem
  Storage.prototype.setItem=function(k,v){const n=put.call(this,k,v);if(k===key)window._featuredWrites++;return n}
 },{target:origin,theme:reduce?'light':'dark',save:{...createSave(new Date(),{graphics:'low'}),seenIntro:true,posX:0,posZ:25}})
 const page=await context.newPage();page.setDefaultTimeout(75_000)
 const errors=[];page.on('pageerror',e=>errors.push(e.message))
 const hit=async key=>{
  await key.waitFor({state:'visible'})
  const xy=await key.evaluate(el=>{el.scrollIntoView({block:'center',inline:'nearest'});const r=el.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})
  assert(await key.evaluate((e,p)=>e.contains(document.elementFromPoint(...p)),xy),'actual touch target unobscured')
  await page.touchscreen.tap(...xy)
 }
 const progress=()=>page.evaluate(()=>{
  const s=JSON.parse(localStorage.getItem('gd.save.v1.guest-featured-main-local')||'{}')
  return [s.xp,s.reputation,s.ledger,s.skills]
 })
 await page.goto(origin,{waitUntil:'domcontentloaded'})
 await hit(page.locator('#play'));await hit(page.getByRole('button',{name:/18\+.*Full city/}))
 await page.locator('#menu').waitFor({state:'hidden'})
 await page.waitForFunction(()=>performance.getEntriesByName('gd:revealed').length)
 assert(await page.evaluate(()=>!document.body.classList.contains('flat')&&!!document.querySelector('#view')?.getContext('webgl2')),'real 3D city')
 const lesson=page.locator('#featured-lesson'),online=page.locator('#online-chip')
 await lesson.waitFor({state:'visible'})
 const before=await progress()
 const metrics=await lesson.evaluate(e=>{const x=e.getBoundingClientRect(),y=document.getElementById('online-chip').getBoundingClientRect();return [x.x,x.width,x.height,y.height,y.right,y.left-x.right,Math.abs(y.top+y.height/2-x.top-x.height/2)]})
 assert(metrics[0]>=0&&metrics[1]>=44&&metrics[2]>=44&&metrics[3]>=44&&metrics[4]<=width+1&&metrics[5]>=4&&metrics[6]<=1,JSON.stringify(metrics))
 const name=await lesson.getAttribute('aria-label')
 assert.equal(await page.locator('#goal').count(),0,'the old floating Next Step never comes back')
 if(reduce) {
  await page.waitForTimeout(7900)
  assert.equal(await page.evaluate(()=>sessionStorage.getItem('gd.featuredLesson.invited')),null)
  assert.equal(await lesson.innerText(),'Lessons')
 }else{
  await page.waitForFunction(()=>sessionStorage.getItem('gd.featuredLesson.invited')==='1')
  await page.waitForFunction(()=>document.querySelector('#featured-lesson span')?.textContent==='Lessons')
 }
 assert.equal(await lesson.getAttribute('aria-label'),name)
 assert.deepEqual(await page.evaluate(()=>window._featuredOpens),[],'invitation never auto-opens')
 console.log('HUD, no auto-open, real WebGL2',width,metrics)
 await hit(online);await page.locator('#online-card').waitFor({state:'visible'});assert(await lesson.isHidden())
 await hit(page.locator('#online-card button.sc-dismiss'));await lesson.waitFor({state:'visible'})
 await hit(lesson)
 const sheet=page.locator('#sheet:not([hidden])');await sheet.waitFor({state:'visible'})
 assert.match(await sheet.innerText(),/internet/i)
 assert.deepEqual(await page.evaluate(()=>window._featuredOpens),['internet'],'exactly the next unlocked lesson')
 assert(await lesson.isHidden(),'step aside while the lesson is open')
 await hit(sheet.getByRole('button',{name:'Exit lesson',exact:true}))
 await sheet.waitFor({state:'hidden'})
 if(await page.locator('#nav').evaluate(node=>node.inert))await hit(page.locator('#rail-toggle'))
 await hit(page.locator('#cc-career'))
 const next=page.locator('#cc-sheet-body button.cr-next')
 await next.waitFor({state:'visible'})
 assert.match(await next.innerText(),/Your next step/i)
 assert.equal(await page.locator('#goal').count(),0,'existing Next Step appears only in Career sheet')
 const writes=await page.evaluate(()=>window._featuredWrites)
 await page.waitForFunction(n=>window._featuredWrites>n,writes)
 assert.deepEqual(await progress(),before,'opening never pays out or assigns credit')
 assert.deepEqual(errors,[])
 console.log('PASS',width,'online opens/closes, lesson on tap, Career Next Step retained, no floating HUD, unchanged progress and play balance')
}finally{await browser.close();app.httpServer.closeAllConnections();await new Promise(r=>app.httpServer.close(r))}
