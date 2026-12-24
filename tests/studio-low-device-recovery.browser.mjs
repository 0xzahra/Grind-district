// Run locally after production-flag Vite build. STUDIO_BROWSER_DIR points to a node_modules containing playwright-core and @sparticuz/chromium. BUILD_DIR defaults to dist. Real site is never contacted.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
import {preview} from 'vite'
import {mkdirSync} from 'node:fs'
const dir=process.env.STUDIO_BROWSER_DIR,req=createRequire(import.meta.url)
const {chromium:pw}=req(dir+'/playwright-core')
const chromium=(await import(pathToFileURL(dir+'/@sparticuz/chromium/build/index.js').href)).default
const app=await preview({configFile:false,build:{outDir:process.env.BUILD_DIR||'dist'},preview:{host:'127.0.0.1',port:0}})
const base='http://127.0.0.1:'+app.httpServer.address().port
const browser=await pw.launch({executablePath:await chromium.executablePath(),args:[...chromium.args,'--disable-dev-shm-usage'],headless:true})
mkdirSync('../studio-shots/qa-legacy',{recursive:true})
try{
 for(const [w,h] of [[320,568],[360,640],[390,844]]){
 const cx=await browser.newContext({viewport:{width:w,height:h},isMobile:true,hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce'})
 const p=await cx.newPage(),errors=[]
 p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(25000)
 await cx.route('**/*',r=>{const u=new URL(r.request().url());return u.origin===base&&r.request().method()==='GET'&&!u.pathname.startsWith('/api/')?r.continue():r.abort()})
 await cx.routeWebSocket('**/*',ws=>ws.close())
 await cx.addInitScript(()=>{const fn=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...a){return String(type).startsWith('webgl')?null:fn.call(this,type,...a)};Object.defineProperty(navigator,'connection',{value:{effectiveType:'3g',saveData:true,addEventListener(){},removeEventListener(){}}});Object.defineProperty(navigator,'deviceMemory',{value:2});Object.defineProperty(navigator,'hardwareConcurrency',{value:2})})
 const start=Date.now()
 assert.equal((await p.goto(base,{waitUntil:'domcontentloaded'})).status(),200)
 await p.locator('#play').waitFor({state:'visible'});await p.screenshot({path:'../studio-shots/qa-legacy/'+w+'-landing.png'})
 await p.locator('#play').tap()
 const guest=p.getByRole('button',{name:'Continue as guest',exact:true});await guest.waitFor();await guest.tap()
 await p.getByRole('button',{name:/18\+.*Full city/}).tap()
 await p.waitForFunction(()=>document.body.classList.contains('flat')&&document.querySelector('#menu')?.hidden,undefined,{timeout:90000})
 console.log(w,'automatic fallback',Date.now()-start,await p.evaluate(()=>({body:document.body.className,nav:document.getElementById('nav').innerText,scroll:document.documentElement.scrollWidth})))
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),w)
 await p.locator('#first-lesson-card').waitFor()
 assert(await p.evaluate(()=>!!document.querySelector('#nav .cc-grid #first-lesson-card')))
 const c=await p.locator('#first-lesson-card').boundingBox();assert(c.width>=w-80)
 await p.screenshot({path:'../studio-shots/qa-legacy/'+w+'-map.png'})
 const catalog=p.locator('#cc-career');await catalog.waitFor({state:'visible'})
 await catalog.tap()
 const sheet=p.locator('#cc-sheet');await sheet.waitFor({state:'visible'})
 console.log(w,'COURSES', (await sheet.innerText()).slice(0,600))
 assert.match(await sheet.innerText(),/course|lesson|career/i)
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),w)
 assert.deepEqual(errors,[])
 await p.screenshot({path:'../studio-shots/qa-legacy/'+w+'-courses.png'})
 await p.locator('#cc-sheet-back').tap()
 await p.locator('#first-lesson-card .flc-start').waitFor()
 await p.locator('#first-lesson-card .flc-start').tap()
 await p.locator('#sheet').waitFor({state:'visible'})
 await p.getByText('What the internet is',{exact:true}).first().waitFor()
 assert.deepEqual(errors,[])
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),w)
 await p.screenshot({path:'../studio-shots/qa-legacy/'+w+'-lesson.png'})
 console.log('PASS LEGACY',w,'landing, automatic map, accessible course catalog and first lesson, no JS errors')
 await cx.close()
 }
}finally{await browser.close();app.httpServer.closeAllConnections();await new Promise(r=>app.httpServer.close(r))}
