import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH||'playwright')
const app=await preview({configFile:false,preview:{host:'127.0.0.1',port:0}})
const origin='http://127.0.0.1:'+app.httpServer.address().port
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio']})
try {
 for(const [width,height] of [[390,844],[1280,800]]) {
  const mobile=width<600
  const cx=await browser.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile,serviceWorkers:'block',reducedMotion:'reduce',locale:'en-GB'})
  const writes=[],errors=[],outbound=[]
  await cx.route('**/*', route=>{
    const req=route.request(),u=new URL(req.url())
    if(req.method()!=='GET') writes.push(u.pathname)
    if(u.origin!==origin && /^https?:/.test(u.protocol)) outbound.push(u.hostname)
    return req.method()==='GET' && ((u.origin===origin&&!u.pathname.startsWith('/api/')) || /^(blob|data):$/.test(u.protocol)) ? route.continue() : route.abort()
  })
  await cx.routeWebSocket('**/*',s=>s.close())
  await cx.addInitScript(()=>{
   for (const [k,v] of Object.entries({'gd.tour.v1':'1','gd.introSeen':'1','gd.lite':'on','gd.voices':'off','gd.music':'off','gd.lang':'en-GB','gd.guestId':'vibe-check'})) localStorage.setItem(k,v)
   window.vibeRecaps=0;window.addEventListener('gd:recap-practice',()=>window.vibeRecaps++)
  })
  const p=await cx.newPage(); p.setDefaultTimeout(27000);p.on('pageerror',e=>errors.push(e.message))
  const hit=c=>mobile?c.tap():c.click()
  await p.goto(origin,{waitUntil:'domcontentloaded'})
  await hit(p.locator('#play'));await hit(p.getByRole('button',{name:/18\+.*Full city/}))
  await p.locator('#menu').waitFor({state:'hidden'})
  assert(await p.evaluate(()=>!document.body.classList.contains('flat')&&!!document.getElementById('view')?.getContext('webgl2')))
  console.log('City ready',width)
  await hit(p.locator('#rail-toggle'));await hit(p.locator('#cc-playground'))
  const home=p.getByRole('dialog',{name:'Playground',exact:true})
  const entry=home.getByRole('button',{name:'Web3 Metas',exact:true})
  await hit(entry)
  const meta=home.getByRole('region',{name:'Web3 meta timeline'})
  await meta.getByRole('heading',{name:'How Web3 trends evolve'}).waitFor()
  assert.equal(await meta.locator('.meta-timeline details').count(),9)
  assert(await meta.evaluate(e=>e.scrollWidth<=e.clientWidth+1))
  await hit(meta.getByText('ICO fundraising',{exact:true}))
  await meta.getByRole('link',{name:'SEC · The DAO investigation',exact:true}).waitFor()
  await hit(meta.getByRole('button',{name:'People return after the rewards end.',exact:true}))
  assert.match(await meta.getByRole('status').innerText(),/Useful clue/)
  await hit(meta.getByRole('button',{name:'Several accounts repeat the same forecast.',exact:true}))
  assert.match(await meta.getByRole('status').innerText(),/Weak on its own/)
  await hit(home.getByRole('button',{name:'‹ Back to Playground',exact:true}))
  await entry.waitFor()
  assert.equal(new URL(p.url()).origin,origin)
  assert.equal(cx.pages().length,1)
  assert.deepEqual(errors,[])
  console.log('PASS',width,'Web3 Metas appears inside the Playground; timeline, links, practice and Back verified')
  await cx.close()
 }
}finally{await browser.close();app.httpServer.closeAllConnections();await new Promise(r=>app.httpServer.close(r))}
