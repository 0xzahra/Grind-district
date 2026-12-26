import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
import {preview} from 'vite'
import {mkdirSync} from 'node:fs'
const dir=process.env.STUDIO_BROWSER_DIR,req=createRequire(import.meta.url)
const {chromium:pw}=req(dir+'/playwright-core')
const chromium=(await import(pathToFileURL(dir+'/@sparticuz/chromium/build/index.js').href)).default
const app=await preview({configFile:false,build:{outDir:process.env.BUILD_DIR||'dist-landscape-clear'},preview:{host:'127.0.0.1',port:0}})
const base='http://127.0.0.1:'+app.httpServer.address().port
const browser=await pw.launch({executablePath:await chromium.executablePath(),args:[...chromium.args,'--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio'],headless:true})
mkdirSync('../quality-shots',{recursive:true})
try{
for(const [w,h] of (process.env.WIDTH==='568'?[[568,320]]:process.env.WIDTH==='844'?[[844,390]]:[[568,320],[844,390]])){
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
 await p.waitForFunction(()=>document.body.classList.contains('studio-shortcuts-attached'),undefined,{timeout:20000})
 assert(await p.evaluate(()=>!document.body.classList.contains('flat')&&!!document.querySelector('#view')?.getContext('webgl2')))
 const keys=['#rail-toggle','#shot','#cam-toggle','#ask-zahra','#city-metas']
 const layout=()=>p.evaluate(keys=>{
   const rect=sel=>{const el=document.querySelector(sel),r=el.getBoundingClientRect();return {sel,x:r.x,y:r.y,w:r.width,h:r.height,visible:!!r.width&&!!r.height,hit:!!el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}}
   return {stick:rect('#stick'),handle:rect('#studio-stick-handle'),dock:rect('#studio-hud-dock'),keys:keys.map(rect),blockers:['#act','.studio-first-step','#studio-proximity','#online-chip'].map(sel=>document.querySelector(sel)?rect(sel):null).filter(Boolean),width:document.documentElement.scrollWidth}
 },keys)
 const checkLayout=(label,d)=>{
   console.log(w,label,JSON.stringify(d))
   assert.equal(d.width,w);assert(d.stick.hit&&d.handle.hit&&d.dock.visible&&d.dock.hit,'joystick, handle and dock must be visible and tappable')
   for(const v of [d.stick,...d.keys])for(const b of d.blockers)if(b.visible){assert(v.x+v.w<=b.x+.5||v.x>=b.x+b.w-.5||v.y+v.h<=b.y+.5||v.y>=b.y+b.h-.5,v.sel+' overlaps '+b.sel)}
   for(const k of d.keys){assert(k.visible&&k.hit,k.sel+' is not tappable');assert(k.w>=44-1&&k.h>=44-1,k.sel+' target below 44px');assert(k.x>=0&&k.y>=0&&k.x+k.w<=w+1&&k.y+k.h<=h+1)}
   for(let i=0;i<d.keys.length;i++)for(let j=i+1;j<d.keys.length;j++){
     const a=d.keys[i],b=d.keys[j],distance=Math.hypot(a.x+a.w/2-b.x-b.w/2,a.y+a.h/2-b.y-b.h/2)
     assert(distance>=43,a.sel+' circular target overlaps '+b.sel)
   }
 }
 const cdp=await cx.newCDPSession(p)
 const drag=async(x,y,dx,dy)=>{await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});for(let i=1;i<=6;i++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+dx*i/6,y:y+dy*i/6}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})}
 const initial=await layout();console.log('initial analysis',w,JSON.stringify(initial));if(!process.env.FAST)await p.screenshot({path:'../quality-shots/landscape-candidate-initial-'+w+'.png',timeout:60000});checkLayout('default',initial);assert(initial.stick.x+initial.stick.w/2>w/2)
 if(!process.env.FAST)await p.screenshot({path:'../quality-shots/landscape-candidate-default-'+w+'.png',timeout:60000})
 let b=initial.handle
 await drag(b.x+b.w/2,b.y+b.h/2,-w*.50,-55)
 await p.waitForFunction(()=>!!localStorage.getItem('gd.studio.joystick'),undefined,{timeout:15000})
 const moved=await layout();checkLayout('custom-left',moved);assert(moved.stick.x<initial.stick.x-30)
 if(!process.env.FAST)await p.screenshot({path:'../quality-shots/landscape-candidate-left-'+w+'.png',timeout:60000})
 // Drag toward the upper edge: keep Campus's existing first-step action and HUD reachable.
 const mb=moved.handle
 await drag(mb.x+mb.w/2,mb.y+mb.h/2,w-2-(mb.x+mb.w/2),2-(mb.y+mb.h/2))
 const raised=await layout();checkLayout('custom-top',raised)
 for(const k of raised.blockers)if(k.visible)assert(k.hit,k.sel+' blocked after moving joystick up')
 if(!process.env.FAST)await p.screenshot({path:'../quality-shots/landscape-candidate-top-'+w+'.png',timeout:60000})

 // Real camera button from the relocated arc. Verify actual panel and close.
 await p.locator('#cam-toggle').tap();const panel=p.locator('#cam-panel');await panel.waitFor()
 const c=await panel.boundingBox();assert(c.x>=0&&c.y>=0&&c.x+c.width<=w+1&&c.y+c.height<=h+1,'camera panel is offscreen')
 const option=await panel.evaluate(el=>Array.from(el.querySelectorAll('button')).map(b=>({label:b.getAttribute('aria-label'),r:b.getBoundingClientRect().toJSON()})));console.log('camera options',w,JSON.stringify(option));
 await p.locator('#cam-face-me').tap();if(await panel.isVisible())await p.locator('#cam-toggle').tap();await panel.waitFor({state:'hidden'})
 // The first-step action must remain usable in the crowded upper layout.
 await p.getByRole('button',{name:'Start your first lesson',exact:true}).tap()
 await p.locator('.studio').waitFor()
 await p.getByRole('button',{name:'Exit lesson',exact:true}).tap()
 await p.locator('#sheet').waitFor({state:'hidden'})
 await p.locator('#stick').waitFor({state:'visible'})
 const returned=await layout();checkLayout('return from first lesson',returned)
 assert(Math.abs(returned.stick.x-raised.stick.x)<3&&Math.abs(returned.stick.y-raised.stick.y)<3)

 await p.waitForTimeout(400);await p.locator('#studio-stick-handle').tap();await p.waitForFunction(()=>!localStorage.getItem('gd.studio.joystick'));const reset=await layout();checkLayout('reset',reset);assert(Math.abs(reset.stick.x-initial.stick.x)<3)
 // Rotation should retain the touch controls and remain scroll-free.
 await p.setViewportSize({width:h,height:w})
 await p.waitForFunction(()=>document.body.classList.contains('studio-shortcuts-attached'),undefined,{timeout:20000})
 await p.waitForTimeout(600);const rotated=await layout();console.log('portrait after rotation',w,JSON.stringify(rotated));assert.equal(rotated.width,h);assert(rotated.handle.hit&&rotated.dock.hit&&rotated.keys.every(k=>k.hit),'portrait controls after rotation')
 await p.setViewportSize({width:w,height:h});await p.waitForFunction(()=>document.body.classList.contains('studio-shortcuts-attached'),undefined,{timeout:20000})
 await p.waitForTimeout(600)
 checkLayout('rotated back',await layout())
 console.log('PASS landscape' ,w,JSON.stringify({errors}));assert.deepEqual(errors,[]);await cdp.detach();await cx.close()
}
}finally{await browser.close();app.httpServer.closeAllConnections();await new Promise(r=>app.httpServer.close(r))}
