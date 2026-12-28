import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH||'playwright')
const server=process.env.LIVE_ORIGIN?null:await preview({configFile:false,preview:{host:'127.0.0.1',port:0}})
const origin=process.env.LIVE_ORIGIN||'http://127.0.0.1:'+server.httpServer.address().port
const portable=process.env.SPARTICUZ_PATH?(await import(process.env.SPARTICUZ_PATH)).default:null
try{
 for(const [width,height] of (process.env.QA_WIDTH==='390'?[[390,844]]:process.env.QA_WIDTH==='1280'?[[1280,800]]:[[390,844],[1280,800]])){
  const browser=await chromium.launch({executablePath:portable?await portable.executablePath():process.env.CHROMIUM_PATH,args:[...(portable?.args??[]),'--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio']})
  try{
  const mobile=width<600
  const cx=await browser.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile,serviceWorkers:'block',reducedMotion:'reduce',timezoneId:'Africa/Lagos',ignoreHTTPSErrors:false})
  await cx.route('**/*',r=>{const req=r.request(),u=new URL(req.url());return req.method()==='GET'&&((u.origin===origin&&!u.pathname.startsWith('/api/'))||/^(blob|data):$/.test(u.protocol))?r.continue():r.abort()})
  await cx.routeWebSocket('**/*',s=>s.close())
  await cx.addInitScript(()=>{for(const [k,v] of Object.entries({'gd.tour.v1':'1','gd.introSeen':'1','gd.lite':'on','gd.voices':'off','gd.music':'off','gd.lang':'en-GB','gd.guestId':'career-reality-check','gd.save.v1.guest-career-reality-check.studioLearningPath':'browse','gd.ui':'light'}))localStorage.setItem(k,v);window.requestAnimationFrame=cb=>window.setTimeout(()=>cb(performance.now()),document.querySelector('dialog[open]')?100:65);window.cancelAnimationFrame=id=>window.clearTimeout(id)})
  const p=await cx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(90000)
  const hit=l=>mobile?l.tap():l.click()
  const response=await p.goto(origin+'/?practice=careerReality',{waitUntil:'domcontentloaded'});assert.equal(response.status(),200)
  await hit(p.locator('#play'));console.log('Lobby opened',width)
  const guest=p.getByRole('button',{name:'Continue as guest',exact:true}),age=p.getByRole('button',{name:/18\+.*Full city/})
  await Promise.any([guest.waitFor({state:'visible',timeout:25000}),age.waitFor({state:'visible',timeout:25000})])
  if(await guest.isVisible())await hit(guest)
  await hit(age);console.log('Guest age accepted',width)
  await p.locator('#menu').waitFor({state:'hidden'});console.log('City ready',width)
  const reject=p.getByRole('button',{name:'Reject optional',exact:true});if(await reject.isVisible())await hit(reject)
  assert(await p.evaluate(()=>!document.body.classList.contains('flat')&&!!document.getElementById('view')?.getContext('webgl2')),'3D WebGL2')
  const pg=p.getByRole('dialog',{name:'Playground',exact:true});const file=pg.locator('.gd-reality')
  await file.waitFor();assert.match(await pg.innerText(),/Behind the hustle/i)
  assert.equal(await pg.locator('.gd-pg-backlesson').count(),0,'direct entry is not returning from an open lesson')
  const headingColor=await pg.locator('.gd-pg-topbar h2').evaluate(e=>getComputedStyle(e).color)
  const ink=await pg.locator('.gd-pg-topbar h2').evaluate(e=>{const n=document.createElement('span');n.style.color='var(--ink)';e.append(n);const c=getComputedStyle(n).color;n.remove();return c})
  assert.equal(headingColor,ink,'space heading uses the study theme ink')
  for(let c=0;c<4;c++){
    await hit(file.locator('.gd-reality-cases button').nth(c))
    for(const [i,answer] of [1,2,0].entries()){
      const opts=file.locator('.gd-reality-options button')
      await hit(opts.nth((answer+1)%3));assert.match(await file.getByRole('status').innerText(),/Try again/)
      await hit(opts.nth(answer));assert.match(await file.getByRole('status').innerText(),/Correct/)
      await hit(file.getByRole('button',{name:i===2?'Complete case':'Next decision',exact:true}))
    }
    assert.match(await file.locator('.gd-reality-meter').innerText(),new RegExp('^'+(c+1)+' of 4'))
  }
  assert.match(await file.innerText(),/All four cases complete/i)
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
  assert.deepEqual(errors,[])
  console.log('PASS',width,'real WebGL2 guest route and all four cases, 12 decisions, retries, no overflow or page errors')
  }finally{await browser.close()}
 }
}finally{if(server){server.httpServer.closeAllConnections();await new Promise(r=>server.httpServer.close(r))}}
