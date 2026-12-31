import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {preview} from 'vite'
const req=createRequire(import.meta.url),{chromium}=req(process.env.PLAYWRIGHT_PATH||'playwright')
const app=await preview({configFile:false,preview:{host:'127.0.0.1',port:0}})
const base='http://127.0.0.1:'+app.httpServer.address().port
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-angle=swiftshader','--mute-audio']})
try{
 for(const [w,h] of [[390,844],[1280,800]]){
  const c=await b.newContext({viewport:{width:w,height:h},isMobile:w<600,hasTouch:w<600,serviceWorkers:'block',reducedMotion:'no-preference'})
  await c.addInitScript(()=>{Object.defineProperty(navigator,'hardwareConcurrency',{get:()=>8});Object.defineProperty(navigator,'deviceMemory',{get:()=>8})})
  await c.route('**/*',r=>{const u=new URL(r.request().url());return u.origin===base&&r.request().method()==='GET'&&!u.pathname.startsWith('/api/')?r.continue():r.abort()})
  const p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message))
  for(const [clip,location] of [[2,'campus-plaza'],[3,'park-walk'],[4,'waterfront-walk']]){
   await p.goto(base+'/watch.html?lesson=chainTypes&clip='+clip+'&lessonOpening=0',{waitUntil:'domcontentloaded'})
   const video=p.locator('.st-campus-host video')
   await video.waitFor({state:'attached'})
   assert((await video.getAttribute('poster')).endsWith('/'+location+'.webp'))
   assert.equal(await p.locator('.st-campus-host-name').count(),0)
   const play=p.getByRole('button',{name:'Play',exact:true}).first()
   if(await play.count())await play.click()
   const rig=p.locator('.st-campus-rigged canvas.st-campus-live-mentor')
   await rig.waitFor({state:'visible',timeout:30000})
   const first=await rig.screenshot()
   await p.waitForTimeout(900)
   const next=await rig.screenshot()
   assert(!first.equals(next),'The official rig should move with the lesson clock')
   assert.equal(await video.isVisible(),false)
   console.log('PASS',w,location,'rigged mentor and scene motion')
  }
  assert.deepEqual(errors,[]);await c.close()
 }
 const c=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'})
 await c.addInitScript(()=>{Object.defineProperty(navigator,'hardwareConcurrency',{get:()=>2});Object.defineProperty(navigator,'deviceMemory',{get:()=>2})})
 const p=await c.newPage(),heavy=[]
 p.on('request',r=>{if(r.url().includes('campusLiveMentor')||r.url().includes('/campus/presenter/')&&r.url().endsWith('.mp4'))heavy.push(r.url())})
 await p.goto(base+'/watch.html?lesson=chainTypes&clip=3&lessonOpening=0')
 const play=p.getByRole('button',{name:'Play',exact:true}).first();if(await play.count())await play.click()
 await p.waitForTimeout(1200)
 assert.equal(await p.locator('.st-campus-rigged').count(),0)
 assert.deepEqual(heavy,[],'constrained devices should not download the 3D presenter or video')
 console.log('PASS constrained device keeps the lightweight poster and cutouts')
 await c.close()
}finally{await b.close();app.httpServer.closeAllConnections();await new Promise(r=>app.httpServer.close(r))}
