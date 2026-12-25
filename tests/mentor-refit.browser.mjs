// Isolated actual city journey: no production API calls, browser-only disposable guest state.
// Run after a Studio production-flag Vite build: BUILD_DIR=dist-qa STUDIO_BROWSER_DIR=/path/to/node_modules node tests/quality-playground.browser.mjs
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
import {preview} from 'vite'
import {mkdirSync} from 'node:fs'
const dir=process.env.STUDIO_BROWSER_DIR,req=createRequire(import.meta.url)
const {chromium:pw}=req(dir+'/playwright-core')
const chromium=(await import(pathToFileURL(dir+'/@sparticuz/chromium/build/index.js').href)).default
const app=await preview({configFile:false,build:{outDir:process.env.BUILD_DIR||'dist-qa'},preview:{host:'127.0.0.1',port:0}})
const base='http://127.0.0.1:'+app.httpServer.address().port
const browser=await pw.launch({executablePath:await chromium.executablePath(),args:[...chromium.args,'--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader'],headless:true})
mkdirSync('../quality-shots',{recursive:true})
try{
for(const [w,h] of [[390,844],[1280,800]]){
 const mobile=w<600
 const cx=await browser.newContext({viewport:{width:w,height:h},isMobile:mobile,hasTouch:mobile,serviceWorkers:'block',reducedMotion:'reduce',timezoneId:'Africa/Lagos'})
 await cx.route('**/*',r=>{const u=new URL(r.request().url());return u.origin===base&&r.request().method()==='GET'&&!u.pathname.startsWith('/api/')?r.continue():r.abort()})
 await cx.routeWebSocket('**/*',s=>s.close())
 await cx.addInitScript(()=>{localStorage.setItem('gd.voices','off');localStorage.setItem('gd.music','off');localStorage.setItem('gd.tour.v1','1');localStorage.setItem('gd.introSeen','1');window.requestAnimationFrame=cb=>window.setTimeout(()=>cb(performance.now()),document.querySelector('dialog[open]')?100:65);window.cancelAnimationFrame=id=>window.clearTimeout(id)})
 const p=await cx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(30000)
 const hit=loc=>mobile?loc.tap():loc.click()
 // no fixed clock until case testing
 const enter=async()=>{
 await p.goto(base,{waitUntil:'domcontentloaded'});await hit(p.locator('#play'));console.log(w,'play')
 const guest=p.getByRole('button',{name:'Continue as guest',exact:true});await guest.waitFor({state:'visible',timeout:15000});await hit(guest);console.log(w,'guest')
 const age=p.getByRole('button',{name:/18\+.*Full city/});await age.waitFor({state:'visible',timeout:15000});await hit(age);console.log(w,'age')
 await p.locator('#rail-toggle').waitFor({state:'visible',timeout:90000})
 }
 await enter()
 console.log(w,'entered',await p.evaluate(()=>({body:document.body.className,webgl:!!document.querySelector('#view')?.getContext('webgl2')})))
 const openPg=async()=>{
 await hit(p.locator('#rail-toggle'))
 
 const link=mobile?p.locator('[data-spm=playground]'):p.locator('#cc-playground')
 await hit(link)
 await p.getByRole('dialog',{name:'Playground',exact:true}).waitFor()
 }
 await openPg()
 const pg=p.getByRole('dialog',{name:'Playground',exact:true})

 const bubble=p.locator('.gd-peep'),photo=bubble.locator('img')
 await photo.evaluate(e=>e.decode())
 assert.equal(await photo.getAttribute('src'),'/campus/mentor/zahra-avatar.webp')
 const dims=await photo.evaluate(e=>{const c=document.createElement('canvas');c.width=e.naturalWidth;c.height=e.naturalHeight;const g=c.getContext('2d');g.drawImage(e,0,0);return {pixel:[...g.getImageData(0,0,1,1).data],w:e.naturalWidth,h:e.naturalHeight}})
 assert.ok(dims.pixel[0]>230&&dims.pixel[1]>225&&dims.pixel[2]>210&&dims.pixel[3]===255)
 const b=await bubble.boundingBox();assert.equal(Math.round(b.width),mobile?56:64)
 await p.screenshot({path:'../quality-shots/'+w+'-mentor-bubble-final.png',timeout:60000})
 console.log('PASS',w,'actual WebGL guest to Playground; light portrait and clear 56/64px bubble')
 await hit(bubble)
 const mentor=p.getByRole('dialog',{name:'Zahra Mentor',exact:true});await mentor.waitFor()
 await mentor.locator('.gd-peep-avatar img').evaluate(e=>e.decode())
 assert.equal(await mentor.locator('.gd-peep-avatar img').getAttribute('src'),'/campus/mentor/zahra-avatar.webp')
 const recorded=mentor.locator('.gd-peep-recording summary')
 if(await recorded.isVisible()){
   const [fg,bg]=await recorded.evaluate(e=>[getComputedStyle(e).color,getComputedStyle(e.closest('dialog')).backgroundColor])
   function lum(c){const a=c.match(/\d+/g).slice(0,3).map(n=>Number(n)/255).map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4);return .2126*a[0]+.7152*a[1]+.0722*a[2]}
   const ratio=(Math.max(lum(fg),lum(bg))+.05)/(Math.min(lum(fg),lum(bg))+.05)
   assert.ok(ratio>=4.5,'recorded tip contrast '+ratio)
   await hit(recorded);assert.ok(await recorded.evaluate(e=>e.parentElement.open))
   await hit(recorded)
 }
 await hit(mentor.getByRole('button',{name:'Hint',exact:true}))
 assert.ok((await mentor.locator('[role=status]').first().innerText()).trim().length>5)
 await p.screenshot({path:'../quality-shots/'+w+'-mentor-panel-final.png',timeout:60000})
 await hit(mentor.getByRole('button',{name:'Close Zahra Mentor',exact:true}))
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),w)
 assert.deepEqual(errors,[])
 console.log('PASS',w,'mentor panel, Hint, close and no horizontal overflow/errors')
 await cx.close()
}
}finally{await browser.close();await new Promise(r=>app.httpServer.close(r))}
