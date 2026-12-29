import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {preview} from 'vite'
const req=createRequire(import.meta.url),{chromium:pw}=req(process.env.PLAYWRIGHT_PATH||'playwright')
const app=await preview({configFile:false,build:{outDir:process.env.BUILD_DIR||'dist'},preview:{host:'127.0.0.1',port:0}})
const origin='http://127.0.0.1:'+app.httpServer.address().port
const launch=async()=>pw.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio']})
try{
 for(const [w,h] of [[390,844],[360,800],[412,915]].filter(([w])=>!process.env.WIDTH||w===Number(process.env.WIDTH))){
  const b=await launch()
  try{
  const mobile=w<600,cx=await b.newContext({viewport:{width:w,height:h},isMobile:mobile,hasTouch:mobile,serviceWorkers:'block',reducedMotion:'reduce'})
  await cx.route('**/*',r=>{const u=new URL(r.request().url());return u.origin===origin&&r.request().method()==='GET'&&!u.pathname.startsWith('/api/')?r.continue():r.abort()})
  await cx.routeWebSocket('**/*',s=>s.close())
  await cx.addInitScript(()=>{for(const [k,v] of Object.entries({'gd.tour.v1':'1','gd.introSeen':'1','gd.lite':'on','gd.voices':'off','gd.music':'off','gd.lang':'en-GB','gd.ui':'light'}))localStorage.setItem(k,v)})
  const p=await cx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(120000)
  await p.goto(origin+'/?room=qa-readonly-observation',{waitUntil:'domcontentloaded'})
  await p.locator('#play').click();console.log('play',w)
  const guest=p.getByRole('button',{name:'Continue as guest',exact:true});await guest.waitFor({state:'visible',timeout:60000});await guest.click();console.log('guest',w)
  const adult=p.getByRole('button',{name:/18\+.*Full city/}); await adult.waitFor({state:'visible',timeout:60000});await adult.click();console.log('adult',w)
  await p.waitForFunction(()=>performance.getEntriesByName('gd:revealed').length>0,undefined,{timeout:240000})
  if(await p.locator('.studio-arrival[open] .studio-skip').isVisible())await p.locator('.studio-arrival[open] .studio-skip').click()
  await p.locator('#rail-toggle').waitFor();console.log('revealed',w)
  assert.equal(await p.locator('#city-metas').count(),0)
  if(mobile){
   const checkArc=async(w,h)=>{
   await p.waitForFunction(()=>document.body.classList.contains('studio-shortcuts-attached'))
   await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))
   const keys=await p.evaluate(()=>['#rail-toggle','#shot','#cam-toggle','#ask-zahra'].map(s=>{const e=document.querySelector(s),r=e.getBoundingClientRect();return {s,w:r.width,h:r.height,x:r.x,y:r.y,radius:getComputedStyle(e).borderTopLeftRadius,hit:e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}}))
   console.log(w,'keys',JSON.stringify(keys))
   assert(keys.every(k=>k.w>=43&&k.h>=43&&k.hit&&(k.radius==='50%'||parseFloat(k.radius)>=21)))
   assert(keys.every(k=>k.x>=0&&k.y>=0&&k.x+k.w<=w&&k.y+k.h<=h))
   const stick=await p.locator('#stick').boundingBox()
   const centers=keys.map(k=>({x:k.x+k.w/2,y:k.y+k.h/2}))
   const cx0=stick.x+stick.width/2,cy0=stick.y+stick.height/2
   const radii=centers.map(k=>Math.hypot(k.x-cx0,k.y-cy0))
   const gaps=centers.slice(1).map((k,i)=>Math.hypot(k.x-centers[i].x,k.y-centers[i].y))
   assert(Math.max(...radii)-Math.min(...radii)<=2,'Shared radius: '+radii)
   assert(Math.max(...gaps)-Math.min(...gaps)<=2,'Equal adjacent spacing: '+gaps)
   assert(gaps.every(v=>v>=50),'Separate touch targets')
   assert(Math.max(...radii)<=96,'Keep round controls close to the joystick: '+radii)
   console.log('PASS ARC',w,radii,gaps)

   await p.screenshot({path:'../gd-round-'+w+'.png',timeout:120000})
   }
   await checkArc(w,h)
   if(process.env.MIRROR==='1'){
     const before=await p.locator('#stick').boundingBox()
     const handle=await p.locator('#studio-stick-handle').boundingBox()
     const dock=await p.locator('#studio-hud-dock').boundingBox()
     assert(before && handle && dock)
     const x=handle.x+handle.width/2,y=handle.y+handle.height/2
     await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+dock.x-before.x,y,{steps:12});await p.mouse.up()
     await p.waitForFunction(()=>document.querySelector('#stick').classList.contains('studio-stick-custom'))
     const after=await p.locator('#stick').boundingBox()
     assert(after.x+after.width/2<w/2,'Move must reach left-hand side')
     await checkArc(w,h)
     const menu=await p.locator('#rail-toggle').boundingBox(),mentor=await p.locator('#ask-zahra').boundingBox()
     assert(mentor.x+mentor.width/2>after.x+after.width/2,'Satellite arc mirrors beside left-hand joystick')
     console.log('PASS MIRROR',w,before,after,menu,mentor)
   }
   if(process.env.RESIZE==='1'){
    for(const [nw,nh] of [[360,800],[412,915]]){await p.setViewportSize({width:nw,height:nh});await checkArc(nw,nh)}
    await p.setViewportSize({width:w,height:h});await checkArc(w,h)
   }
  }
  await p.locator('#rail-toggle').click();await p.locator('#nav-metas').waitFor()
  assert.equal(await p.locator('.spm-tools').count(),0)
  if(mobile)assert(await p.locator('.studio-phone-menu .cc-grid').isVisible())
  await p.screenshot({path:'../gd-flat-menu-'+w+'.png',timeout:120000})
  await p.locator('#nav-metas').click();const meta=p.getByRole('dialog',{name:'Web3 Metas',exact:true});await meta.waitFor()
  await meta.getByRole('button',{name:'Close',exact:true}).click()
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),w)
  assert.deepEqual(errors,[]);console.log('PASS',w,'expanded menu, Metas, responsive 3D guest');await cx.close()
  }finally{await b.close()}
 }
}finally{app.httpServer.closeAllConnections();await new Promise(r=>app.httpServer.close(r))}
