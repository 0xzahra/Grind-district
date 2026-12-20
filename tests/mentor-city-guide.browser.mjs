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
  await hit(p.locator('#ask-zahra'))
  await hit(p.getByRole('button',{name:'Ask Zahra about the city or lessons'}))
  const guide=p.getByRole('dialog',{name:'Ask Zahra',exact:true})
  await guide.waitFor()
  await hit(guide.getByRole('button',{name:'Where is the NFT Creator Workshop?',exact:true}))
  await guide.getByText('Grind District guide · NFT Creator Workshop',{exact:true}).waitFor()
  assert.match(await guide.locator('.az-msg.her').last().innerText(),/NFT Marketplace → Studio \/ Create/)
  const input=guide.getByRole('textbox',{name:'Your question for Zahra'})
  await input.fill('Where is Web3 Metas?')
  await hit(guide.getByRole('button',{name:'Ask',exact:true}))
  await guide.getByText('Grind District guide · Web3 Metas',{exact:true}).waitFor()
  assert.match(await guide.locator('.az-msg.her').last().innerText(),/joystick arc/)
  await input.fill('What is the internet?')
  await hit(guide.getByRole('button',{name:'Ask',exact:true}))
  await guide.getByText('Zahra · from the lesson "What the internet is"',{exact:true}).waitFor()
  assert.match(await guide.locator('.az-msg.her').last().innerText(),/global network of computers/)
  await input.fill('Where is the flying castle?')
  await hit(guide.getByRole('button',{name:'Ask',exact:true}))
  await guide.getByText(/couldn.t find that in the guest city guide/i).waitFor()
  await hit(guide.getByRole('button',{name:'Close',exact:true}))
  await guide.waitFor({state:'hidden'})
  assert.deepEqual(writes, [], 'Guest guide did not send a chat or write progress')
  assert.equal(new URL(p.url()).origin,origin)
  assert.equal(cx.pages().length,1)
  assert.deepEqual(errors,[])
  console.log('PASS',width,'Ask Zahra answers guests from the game, declines unknowns, and sends no chat')
  await cx.close()
 }
}finally{await browser.close();app.httpServer.closeAllConnections();await new Promise(r=>app.httpServer.close(r))}
