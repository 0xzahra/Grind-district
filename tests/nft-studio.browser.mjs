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
  assert.equal(await home.getByRole('button',{name:'NFT Creator Workshop',exact:true}).count(),0)
  await hit(home.getByRole('button',{name:/^NFT Marketplace/}))
  const market=p.getByRole('dialog',{name:'NFT Marketplace',exact:true})
  await hit(market.getByRole('button',{name:'Studio / Create',exact:true}))
  await market.getByText('Create NFT collection',{exact:true}).waitFor()
  const name=market.getByPlaceholder('For example, Courtyard Prints')
  await name.fill('Workshop draft')
  const guided=market.getByRole('button',{name:'Creator Workshop',exact:true})
  await hit(guided)
  const workshop=p.getByRole('dialog',{name:'NFT creator workshop',exact:true})
  await workshop.waitFor()
  assert(await workshop.evaluate(e=>e.scrollWidth<=e.clientWidth+1))
  await hit(workshop.getByRole('button',{name:'Back to Marketplace',exact:true}))
  await workshop.waitFor({state:'hidden'})
  assert.equal(await name.inputValue(),'Workshop draft')
  assert(await guided.evaluate(el=>el===document.activeElement))
  await hit(market.getByRole('button',{name:'Explore',exact:true}))
  assert(await market.getByRole('button',{name:'Explore',exact:true}).isVisible())
  await hit(market.getByRole('button',{name:'Close',exact:true}))
  await home.waitFor()
  const peep=p.locator('button.gd-peep')
  if(await peep.isVisible()){
    await hit(peep)
    const card=p.locator('.gd-peep-card')
    await card.waitFor()
    assert(await card.evaluate(e=>e.offsetHeight < innerHeight * .56 && e.scrollWidth<=e.clientWidth+1))
    await hit(card.getByRole('button',{name:'Close Zahra Mentor'}))
  }
  assert.deepEqual(errors,[])
  assert.equal(cx.pages().length,1)
  console.log('PASS',width,'Creator Workshop in Studio; Marketplace draft and focus preserved')
  await cx.close()
 }
}finally{await browser.close();await new Promise(resolve=>app.httpServer.close(resolve))}
