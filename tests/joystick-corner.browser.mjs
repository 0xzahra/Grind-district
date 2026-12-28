import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH||'playwright')
const app=await preview({configFile:false,preview:{host:'127.0.0.1',port:0}})
const origin='http://127.0.0.1:'+app.httpServer.address().port
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio']})
try {
 for(const [width,height] of [[320,650],[360,740],[390,844],[1280,800]]) {
  const mobile=width<600
  const cx=await browser.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile,serviceWorkers:'block',reducedMotion:'reduce',timezoneId:'Africa/Lagos'})
  await cx.route('**/*',route=>{
   const req=route.request(),url=new URL(req.url())
   return req.method()==='GET' && ((url.origin===origin&&!url.pathname.startsWith('/api/')) || /^(blob|data):$/.test(url.protocol)) ? route.continue() : route.abort()
  })
  await cx.routeWebSocket('**/*',s=>s.close())
  await cx.addInitScript(()=>{
   for(const [k,v] of Object.entries({'gd.tour.v1':'1','gd.introSeen':'1','gd.lite':'on','gd.voices':'off','gd.music':'off','gd.lang':'en-GB','gd.guestId':'hud-check'})) localStorage.setItem(k,v)
  })
  const p=await cx.newPage();p.setDefaultTimeout(24000)
  const hit=c=>mobile?c.tap():c.click()
  const enter=async()=>{const play=p.locator('#play'), dock=p.locator('#rail-toggle'); await Promise.any([play.waitFor({state:'visible'}),dock.waitFor({state:'visible'})]); if(await play.isVisible())await hit(play); const consent=p.getByRole('button',{name:/18\+.*Full city/}); if(await consent.isVisible())await hit(consent);await p.locator('#menu').waitFor({state:'hidden'})}
  await p.goto(origin,{waitUntil:'domcontentloaded'})
  await enter()
  assert(await p.evaluate(()=>!document.body.classList.contains('flat')))
  const ids=['#stick','#rail-toggle','#shot','#cam-toggle','#ask-zahra']
  const rects=await Promise.all(ids.map(id=>p.locator(id).boundingBox()))
  assert(rects.every(Boolean))
  const [stick,...controls]=rects
  const center=r=>[r.x+r.width/2,r.y+r.height/2]
  const [cx0,cy0]=center(stick)
  const radii=controls.map(r=>{const[x,y]=center(r);return Math.hypot(x-cx0,y-cy0)})
  console.log('HUD',width,radii.map(n=>n.toFixed(1)))
  {
   assert(radii.every(r=>r>=Math.min(stick.width,stick.height)/2+20),'HUD controls leave the joystick clear')
   for(const r of controls) {
    assert(r.width>=44 && r.height>=44,'keeps the original touch target')
    assert(r.x>=8 && r.y>=8 && r.x+r.width<=width-8 && r.y+r.height<=height-14,'controls clear screen edges')
   }
   for(let i=0;i<controls.length;i++)for(let j=i+1;j<controls.length;j++){
    const a=controls[i],b=controls[j]
    assert(Math.hypot(...center(a).map((v,k)=>v-center(b)[k]))>=(a.width+b.width)/2+6,'HUD controls have at least 6px between circular targets')
   }
  }
  if(width===390 && process.env.HUD_SCREENSHOT) {
   await p.screenshot({path:process.env.HUD_SCREENSHOT})
  }
  await hit(p.locator('#rail-toggle')); await hit(p.locator('#nav-metas'))
  const metas=p.getByRole('dialog',{name:'Web3 Metas',exact:true}); await metas.waitFor()
  await hit(metas.getByRole('button',{name:'Close',exact:true}))
  await hit(p.locator('#rail-toggle'))
  await p.locator('#cc-playground').waitFor()
  console.log('PASS',width,'joystick arc, Metas and Menu')
  await cx.close()
 }
}finally{await browser.close();app.httpServer.closeAllConnections();await new Promise(r=>app.httpServer.close(r))}
