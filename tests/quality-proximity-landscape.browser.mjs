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
const browser=await pw.launch({executablePath:await chromium.executablePath(),args:[...chromium.args,'--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio'],headless:true})
mkdirSync('../quality-shots',{recursive:true})
try{
for(const [w,h] of (process.env.WIDTH==='844'?[[844,390]]:process.env.WIDTH==='568'?[[568,320]]:[[568,320],[844,390]])){
 const cx=await browser.newContext({viewport:{width:w,height:h},isMobile:true,hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce',timezoneId:'Africa/Lagos'})
 await cx.route('**/*',r=>{const u=new URL(r.request().url());return u.origin===base&&r.request().method()==='GET'&&!u.pathname.startsWith('/api/')?r.continue():r.abort()})
 await cx.routeWebSocket('**/*',s=>s.close())
 const p=await cx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(30000)
 await p.goto(base+'/?room=qa-readonly-observation',{waitUntil:'domcontentloaded'})
 await p.locator('#play').tap();await p.getByRole('button',{name:'Continue as guest',exact:true}).tap()
 await p.getByRole('button',{name:/18\+.*Full city/}).tap()
 await p.waitForFunction(()=>performance.getEntriesByName('gd:revealed').length>0,undefined,{timeout:180000})
 if(await p.locator('.studio-arrival[open] .studio-skip').isVisible())await p.locator('.studio-arrival[open] .studio-skip').tap()
 await p.locator('#stick').waitFor({state:'visible'})
 await p.waitForFunction(()=>document.body.classList.contains('studio-shortcuts-attached'),undefined,{timeout:90000})
 assert(await p.evaluate(()=>!document.body.classList.contains('flat')&&!!document.querySelector('#view')?.getContext('webgl2')))

 await p.locator('#rail-toggle').tap()
 const more=p.getByRole('button',{name:/More city tools/}); if(await more.isVisible())await more.tap()
 await p.locator('#go-home').tap()
 const ride=p.getByRole('dialog',{name:/Getting to/})
 await Promise.any([ride.waitFor({state:'visible',timeout:90000}),p.waitForFunction(()=>document.body.classList.contains('in-room'),undefined,{timeout:90000})])
 if(await ride.isVisible())await ride.getByRole('button',{name:/Walk there/}).tap()
 await p.waitForFunction(()=>document.body.classList.contains('in-room')&&JSON.parse(localStorage.getItem('gd.lastIn')||'{}').id==='yours',undefined,{timeout:210000})
 await p.locator('.room-fade').waitFor({state:'detached',timeout:15000})
 const cdp=await cx.newCDPSession(p)
 const event=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
 const drag=async(x,y,dx,dy)=>{await event('touchStart',[{x,y}]);for(let i=1;i<=6;i++)await event('touchMove',[{x:x+dx*i/6,y:y+dy*i/6}]);await event('touchEnd',[])}
 const handle=await p.locator('#studio-stick-handle').boundingBox()
 await drag(handle.x+handle.width/2,handle.y+handle.height/2,-w*.66,-100)
 const saved=await p.evaluate(()=>localStorage.getItem('gd.studio.joystick'));assert.ok(saved,'drag must save a custom point')
 await p.evaluate(()=>{window.__qaPointer=[];for(const type of ['pointerdown','pointerup','click'])document.addEventListener(type,e=>window.__qaPointer.push([type,e.target.id,e.detail,e.clientX,e.clientY]),true)})
 const pos=()=>p.evaluate(()=>window.__roomObstacles().at)
 const controls=()=>p.evaluate(()=>['#stick','#studio-stick-handle','#act','#rail-toggle','#shot','#cam-toggle','#ask-zahra','#city-metas','#studio-proximity'].map(sel=>{const el=document.querySelector(sel),r=el.getBoundingClientRect();return {sel,x:r.x,y:r.y,w:r.width,h:r.height,visible:!!r.width&&!!r.height,hit:!!el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)),text:el.textContent.trim().slice(0,90)}}))
 console.log('inside start',w,await pos(),JSON.stringify(await controls()))
 // Home entrance points east; backward movement approaches the exit, stopping short of auto-exit.
 // A single continuous backward gesture avoids camera follow between short pulses.
 const bb=await p.locator('#stick').boundingBox(), cx0=bb.x+bb.width/2, cy0=bb.y+bb.height/2
 await event('touchStart',[{x:cx0,y:cy0}]);await event('touchMove',[{x:cx0,y:cy0+bb.height*.15}])
 for(let i=0;i<60;i++){
   const a=await pos();console.log('hold',i,a)
   if(a.x<391.98)break
   await p.waitForTimeout(60)
 }
 await event('touchEnd',[]);await p.waitForTimeout(250)
 assert.equal(await p.evaluate(()=>localStorage.getItem('gd.studio.joystick')),saved,'movement must not reset saved joystick position')
 assert(await p.evaluate(()=>document.body.classList.contains('in-room')),'walk crossed exit without intentional tap')
 console.log('after hold',await pos(),JSON.stringify(await controls()))
 // A slow final nudge, only if the continuous motion stopped short of the actual action.
 const outside=p.locator('#act').filter({hasText:'Go outside'})
 for(let attempt=0;attempt<8 && !await outside.isVisible();attempt++){
   const b=await p.locator('#stick').boundingBox(),x=b.x+b.width/2,y=b.y+b.height/2
   await event('touchStart',[{x,y}]);await event('touchMove',[{x,y:y+4}]);await p.waitForTimeout(125);await event('touchEnd',[]);await p.waitForTimeout(250)
   assert.equal(await p.evaluate(()=>localStorage.getItem('gd.studio.joystick')),saved)
   assert(await p.evaluate(()=>document.body.classList.contains('in-room')),'fine approach crossed exit')
   console.log('fine approach',attempt,await pos())
 }
 await p.locator('#act').filter({hasText:'Go outside'}).waitFor({state:'visible',timeout:10000})
 const d=await controls();console.log('near door',w,JSON.stringify(d))
 await p.screenshot({path:'../quality-shots/proximity-landscape-door-'+w+'.png',timeout:60000})
 assert(d.find(x=>x.sel==='#act').hit,'door action obstructed')
 for(const k of d.filter(x=>x.sel!=='#studio-proximity'))assert(k.hit,k.sel+' obstructed')
 await p.locator('#act').tap()
 await p.waitForFunction(()=>!document.body.classList.contains('in-room'),undefined,{timeout:30000})
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),w)
 assert.deepEqual(errors,[])
 console.log('PASS',w,'actual door action after relocating joystick',await pos())
 await cdp.detach();await cx.close()
}
}finally{await browser.close();app.httpServer.closeAllConnections();await new Promise(r=>app.httpServer.close(r))}
