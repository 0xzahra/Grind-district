import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
import {preview} from 'vite'
import {mkdirSync} from 'node:fs'
const dir=process.env.STUDIO_BROWSER_DIR,req=createRequire(import.meta.url)
const {chromium:pw}=req(dir+'/playwright-core')
const chromium=(await import(pathToFileURL(dir+'/@sparticuz/chromium/build/index.js').href)).default
const app=await preview({configFile:false,build:{outDir:process.env.BUILD_DIR||'dist-dual-touch'},preview:{host:'127.0.0.1',port:0}})
const base='http://127.0.0.1:'+app.httpServer.address().port
const browser=await pw.launch({executablePath:await chromium.executablePath(),args:[...chromium.args,'--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio'],headless:true})
mkdirSync('../quality-shots',{recursive:true})
try{
for(const [w,h] of (process.env.WIDTH==='320'?[[320,568]]:process.env.WIDTH==='390'?[[390,844]]:[[320,568],[390,844]])){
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
 await p.evaluate(()=>{window.__inputLog=[];for(const type of ['pointerdown','pointerup','pointercancel','gotpointercapture','lostpointercapture'])document.addEventListener(type,e=>window.__inputLog.push([type,e.pointerId,e.target.id,e.clientX,e.clientY]),true)})
 const cdp=await cx.newCDPSession(p)
 const pos=()=>p.evaluate(()=>window.__roomObstacles().at)
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
 const heading=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z)
 const stick=await p.locator('#stick').boundingBox()
 const controller={x:stick.x+stick.width/2,y:stick.y+stick.height/2,id:1}
 const walk={...controller,y:controller.y-stick.height*.35}
 const camera={x:36,y:Math.round(h*.34),id:2}
 assert.equal(await p.evaluate(({x,y})=>document.elementFromPoint(x,y)?.id,camera),'view')
 const event=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
 const moved=async(from,n=.55)=>{await p.waitForFunction(({from,n})=>Math.hypot(window.__roomObstacles().at.x-from.x,window.__roomObstacles().at.z-from.z)>n,{from,n},{timeout:25000});return pos()}
 const before=await pos()
 let first, second, turned, afterCameraRelease
 try{
   await event('touchStart',[controller])
   await event('touchMove',[walk])
   first=await moved(before)
   // Start camera with the joystick still held. No thumb lift or re-tap.
   await event('touchStart',[walk,camera])
   for(let i=1;i<=6;i++)await event('touchMove',[walk,{...camera,x:camera.x+Math.round(w*.49)*i/6}])
   second=await pos()
   turned=await moved(second,.65)
   const diff=Math.abs(Math.atan2(Math.sin(heading(before,first)-heading(second,turned)),Math.cos(heading(before,first)-heading(second,turned))))
   assert(diff>.35,'turn while walking: '+diff)
   // Lifting the camera finger should not release the joystick.
   console.log('BEFORE LIFT',w,JSON.stringify({before,first,second,turned,diff,log:await p.evaluate(()=>window.__inputLog)}))
   await event('touchEnd',[{...camera,x:camera.x+Math.round(w*.49)}])
   console.log('AFTER LIFT',JSON.stringify(await p.evaluate(()=>window.__inputLog)))
   const released=await pos()
   afterCameraRelease=await moved(released)
   console.log('DUAL TOUCH',w,JSON.stringify({before,first,second,turned,released,afterCameraRelease,turnRadians:diff}))
 }finally{await event('touchEnd',[])}
 await p.waitForTimeout(900);const stopped=await pos();await p.waitForTimeout(800);const still=await pos()
 assert(distance(stopped,still)<.2,'drift after releasing both')
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),w)
 assert.deepEqual(errors,[])
 console.log('PASS',w,JSON.stringify({stopped,still,errors}))
 await cdp.detach();await cx.close()
}
}finally{await browser.close();app.httpServer.closeAllConnections();await new Promise(r=>app.httpServer.close(r))}
