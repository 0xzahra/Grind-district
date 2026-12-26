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
try {
for(const w of (process.env.WIDTH?process.env.WIDTH.split(',').map(Number):[320,390,1280])){
 const h=w===320?568:w===390?844:800,mobile=w<600
 const cx=await browser.newContext({viewport:{width:w,height:h},isMobile:mobile,hasTouch:mobile,serviceWorkers:'block',reducedMotion:'reduce',timezoneId:'Africa/Lagos'})
 await cx.route('**/*',r=>{const u=new URL(r.request().url());return u.origin===base&&r.request().method()==='GET'&&!u.pathname.startsWith('/api/')?r.continue():r.abort()})
 await cx.routeWebSocket('**/*',s=>s.close())
 await cx.addInitScript(tone=>{localStorage.setItem('gd.ui',tone);localStorage.setItem('gd.voices','off');localStorage.setItem('gd.music','off');localStorage.setItem('gd.tour.v1','1');localStorage.setItem('gd.introSeen','1');window.requestAnimationFrame=cb=>window.setTimeout(()=>cb(performance.now()),document.querySelector('dialog[open]')?100:65);window.cancelAnimationFrame=id=>window.clearTimeout(id)},process.env.TONE||(w===320?'dark':'light'))
 const p=await cx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(30000)
 const hit=loc=>mobile?loc.tap():loc.click()
 await p.goto(base+'/?room=qa-readonly-observation',{waitUntil:'domcontentloaded'});await hit(p.locator('#play'))
 await hit(p.getByRole('button',{name:'Continue as guest',exact:true}));await hit(p.getByRole('button',{name:/18\+.*Full city/}))
 await p.locator('#rail-toggle').waitFor({state:'visible',timeout:90000})
 assert.ok(await p.evaluate(()=>!document.body.classList.contains('flat')&&!!document.querySelector('#view')?.getContext('webgl2')))
 await hit(p.locator('#rail-toggle'))
 if(mobile)await hit(p.getByRole('button',{name:/More city tools/}))
 await hit(p.locator('#go-home'))
 const ride=p.getByRole('dialog',{name:/Getting to/})
 await Promise.any([ride.waitFor({state:'visible',timeout:90000}),p.waitForFunction(()=>document.body.classList.contains('in-room'),undefined,{timeout:90000})])
 if(await ride.isVisible())await hit(ride.getByRole('button',{name:/Walk there/}))
 await p.waitForFunction(()=>document.body.classList.contains('in-room')&&JSON.parse(localStorage.getItem('gd.lastIn')||'{}').id==='yours',undefined,{timeout:210000})
 await p.locator('.room-fade').waitFor({state:'detached',timeout:15000})
 const state=()=>p.evaluate(()=>window.__roomObstacles())
 const start=await state();console.log(w,'start',start.at,'solids',start.obs.length)
 const cdp=mobile?await cx.newCDPSession(p):null
 const vectors={W:[0,-1],S:[0,1],D:[1,0],A:[-1,0]}
 const engage=async key=>{
   if(!mobile)return p.keyboard.down('Key'+key)
   const b=await p.locator('#stick').boundingBox(), x=b.x+b.width/2,y=b.y+b.height/2
   const [dx,dy]=vectors[key]
   await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]})
   await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+dx*23,y:y+dy*23}]})
 }
 const release=key=>mobile?cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]}):p.keyboard.up('Key'+key)
 const hold=async(key,wait)=>{await engage(key);try{await wait()}finally{await release(key)}}
 // Along the north wall, not back through the real exit door. The
 // actual game intentionally lets walking to the door leave the room.
 await hold('A',async()=>{
   await p.waitForFunction(z=>window.__roomObstacles().at.z<z-.55,start.at.z,{timeout:20000})
   await p.waitForFunction(()=>{
     const at=window.__roomObstacles().at
     if(!document.body.classList.contains('in-room'))throw Error('unexpected exit')
     const old=window.__qaWallHold
     if(!old||Math.hypot(at.x-old.x,at.z-old.z)>.08){window.__qaWallHold={...at,t:performance.now()};return false}
     return performance.now()-old.t>850
   },undefined,{timeout:30000})
 })
 const wall=await state()
 assert.ok(await p.evaluate(()=>document.body.classList.contains('in-room')))
 assert.ok(wall.at.z>=-7&&wall.at.z<start.at.z-.55&&wall.at.x>=390.5&&wall.at.x<=409.5,JSON.stringify(wall.at))
 const hitSolid=wall.obs.some(o=>o.kind==='circle'?Math.hypot(wall.at.x-o.x,wall.at.z-o.z)<o.r+wall.r-.05:
   Math.hypot(Math.max(0,Math.abs(wall.at.x-o.x)-o.hx),Math.max(0,Math.abs(wall.at.z-o.z)-o.hz))<wall.r-.05)
 assert.equal(hitSolid,false,'player capsule must not be inside a solid')
 console.log('PASS',w,'actual held '+(mobile?'touch':'keyboard')+' input stops safely at north obstruction',wall.at)
 await p.waitForTimeout(600);const still=await state();assert.ok(Math.hypot(still.at.x-wall.at.x,still.at.z-wall.at.z)<.20)
 console.log('PASS',w,'release stops movement, no drift')
 await hold('D',()=>p.waitForFunction(z=>window.__roomObstacles().at.z>z+.60,still.at.z,{timeout:15000}))
 const back=await state();assert.ok(back.at.z>still.at.z+.50)
 console.log('PASS',w,'opposite input frees the avatar from the obstruction',back.at)
 if(cdp)await cdp.detach()
 assert.deepEqual(errors,[])

 await cx.close()
}
}finally{await browser.close();app.httpServer.closeAllConnections();await new Promise(r=>app.httpServer.close(r))}
