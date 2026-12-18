// Real WebGL2 guest route through Trade; blocks all APIs, websockets and external sites.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {preview} from 'vite'
import {createSave} from '../src/logic.ts'
const {chromium}=createRequire(import.meta.url)('playwright')
const server=await preview({configFile:false,build:{outDir:process.env.BUILD_DIR||'dist'},preview:{host:'127.0.0.1',port:0}})
const origin='http://127.0.0.1:'+server.httpServer.address().port
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio']})
try{
 const width=Number(process.env.TEST_WIDTH??390)
 const context=await browser.newContext({viewport:{width,height:width===320?568:844},isMobile:true,hasTouch:true,deviceScaleFactor:.6,reducedMotion:'reduce',serviceWorkers:'block'})
 await context.route('**/*',r=>{const u=new URL(r.request().url());return u.origin===origin&&r.request().method()==='GET'&&!u.pathname.startsWith('/api/')?r.continue():r.abort()})
 await context.routeWebSocket('**/*',ws=>ws.close())
 await context.addInitScript(save=>{
   for(const[k,v]of Object.entries({'gd.guestId':'order-book-mobile-check','gd.save.v1.guest-order-book-mobile-check':JSON.stringify(save),'gd.lite':'on','gd.music':'off','gd.voices':'off','gd.tour.v1':'1','gd.introSeen':'1'}))localStorage.setItem(k,v)
   window.requestAnimationFrame=fn=>setTimeout(()=>fn(performance.now()),document.getElementById('menu')?.hidden?400:75);window.cancelAnimationFrame=clearTimeout
 },{...createSave(new Date(),{graphics:'low'}),seenIntro:true,posX:0,posZ:25})
 const page=await context.newPage();page.setDefaultTimeout(90_000)
 await page.goto(origin,{waitUntil:'domcontentloaded'})
 await page.locator('#play').tap()
 await page.getByRole('button',{name:/18\+.*Full city/}).tap()
 await page.locator('#menu').waitFor({state:'hidden'})
 assert(await page.evaluate(()=>!document.body.classList.contains('flat')&&!!document.querySelector('#view')?.getContext('webgl2')),'entered real 3D city')
 const hit=async l=>{await l.waitFor({state:'visible'});await l.dispatchEvent('click')}
 await hit(page.locator('#rail-toggle'))
 await hit(page.locator('#cc-status'))
 await hit(page.locator('#cc-sheet-body').getByRole('button',{name:'Trade',exact:true}))
 const price=page.locator('#sheet .xch')
 const key=price.getByRole('button',{name:'Order book practice'})
 await hit(key)
 const lab=page.getByRole('dialog',{name:'Order book vs pool'})
 await lab.getByText('Spread 0.04',{exact:true}).waitFor()
 await lab.getByRole('button',{name:'Market maker',exact:true}).tap()
 await lab.getByRole('button',{name:'Run maker replay'}).tap()
 assert.match(await lab.getByRole('region',{name:'Market maker replay'}).innerText(),/Buy fills: 5 units\. Sell fills: 5 units\./)
 await lab.getByRole('button',{name:'Close',exact:true}).tap()
 await lab.waitFor({state:'detached'})
 assert.equal(await key.evaluate(e=>e===document.activeElement),true)
 console.log('PASS',width,'real WebGL2 guest city → control centre → Trade → order book + maker replay → focus restoration')
}finally{await browser.close();await server.close()}
