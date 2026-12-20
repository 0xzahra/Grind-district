import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium }=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH||'playwright')
const server=await preview({configFile:false,build:{outDir:'dist'},preview:{host:'127.0.0.1',port:0}})
const origin='http://127.0.0.1:'+server.httpServer.address().port
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage','--mute-audio']})
try {
 for(const width of [390,1280]) {
  const mobile=width<600
  const cx=await browser.newContext({viewport:{width,height:844},isMobile:mobile,hasTouch:mobile,serviceWorkers:'block',reducedMotion:'reduce'})
  try {
   await cx.route('**/*',r=>{const u=new URL(r.request().url());return (u.origin===origin&&!u.pathname.startsWith('/api/')) || /^(blob|data):$/.test(u.protocol)?r.continue():r.abort()})
   await cx.routeWebSocket('**/*',s=>s.close())
   await cx.addInitScript(()=>{for(const [k,v] of Object.entries({'gd.tour.v1':'1','gd.introSeen':'1','gd.lite':'on','gd.voices':'off','gd.music':'off','gd.lang':'en-GB','gd.guestId':'academy-check'})) localStorage.setItem(k,v)})
   const p=await cx.newPage();p.setDefaultTimeout(24000)
   const errors=[];p.on('pageerror',e=>errors.push(e.message))
   const hit=l=>mobile?l.tap():l.click()
   await p.goto(origin,{waitUntil:'domcontentloaded'})
   const play=p.locator('#play'), dock=p.locator('#rail-toggle')
   await Promise.any([play.waitFor({state:'visible'}),dock.waitFor({state:'visible'})]);if(await play.isVisible())await hit(play)
   const consent=p.getByRole('button',{name:/18\+.*Full city/});if(await consent.isVisible())await hit(consent)
   await p.locator('#menu').waitFor({state:'hidden'})
   await hit(dock);await hit(p.locator('#cc-career'))
   const campus=p.locator('#sheet');const trading=campus.locator('details.lx-unit').filter({has:p.getByText('Trading',{exact:true})})
   if(!(await trading.getAttribute('open')!==null)) await hit(trading.locator(':scope > summary'))
   const ref=trading.locator('.academy-reference'); await hit(ref.locator(':scope > summary'))
   await ref.getByRole('searchbox',{name:'Find a pattern'}).fill('ascending triangle')
   assert.equal(await ref.locator('.academy-pattern:visible').count(),1)
   const pattern=ref.locator('.academy-pattern:visible');await hit(pattern.locator('summary'))
   await pattern.locator('svg').last().waitFor()
   assert.equal(await pattern.locator('svg').count(),2)
   assert.match(await pattern.innerText(),/Synthetic candlesticks/)
   await hit(pattern.getByRole('button',{name:'No confirmation under this rule'}))
   assert.match(await pattern.getByRole('status').innerText(),/That fits the rule/)
   await ref.getByRole('searchbox',{name:'Find a pattern'}).fill('')
   await ref.getByLabel('Pattern family').selectOption('Multi-candle')
   assert.equal(await ref.locator('.academy-pattern:visible').count(),1)
   const paused=ref.locator('.academy-pattern:visible')
   await hit(paused.locator('summary'))
   assert.match(await paused.innerText(),/Rising and falling three methods/)
   await paused.locator('svg').last().waitFor()
   assert.equal(await paused.locator('svg').count(),2)
   assert.equal(await paused.getByText(/Outcome A|Outcome B/).count(),0)
   await hit(paused.getByRole('button',{name:'No, the last expansion candle is not visible'}))
   assert.equal(await paused.getByText(/Outcome A|Outcome B/).count(),2)
   assert.match(await paused.getByRole('status').innerText(),/That fits the rule/)
   await hit(ref.getByText('Candlestick cheat sheet',{exact:true}))
   const cheats=ref.locator('.academy-cheat-card')
   assert.equal(await cheats.count(),10)
   await hit(cheats.filter({hasText:'Inside bar'}))
   assert.equal(await ref.getByLabel('Pattern family').inputValue(),'')
   assert.equal(await ref.locator('.academy-pattern[open]').filter({has:p.getByText('Inside bar',{exact:true})}).count(),1)

   assert(await trading.getByRole('button',{name:/Risk before a simulated trade/}).isEnabled())
   const careers=campus.locator('details.lx-unit').filter({has:p.getByText('Careers in Web3',{exact:true})})
   if(!(await careers.getAttribute('open')!==null)) await hit(careers.locator(':scope > summary'))
   const next=careers.getByRole('button',{name:/AI judgment: evidence and summaries/})
   assert(await next.isEnabled())
   await hit(next)
   await p.getByText(/A claim is supported|AI judgment: evidence and summaries/).first().waitFor()
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1))
   assert.deepEqual(errors,[])
   console.log('PASS',width,'Campus lesson entry, chart search, annotated bars, recognition feedback, AI lesson and no horizontal overflow')
  } finally { await cx.close() }
 }
} finally { await browser.close();await server.close() }
