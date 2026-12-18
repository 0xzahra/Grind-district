// Guest's real city route: all database writes, reads and sockets are blocked.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'
const { chromium }=createRequire(import.meta.url)('playwright')
const server=process.env.GAME_ORIGIN ? null : await preview({configFile:false,build:{outDir:'dist'},preview:{host:'127.0.0.1',port:0}})
const origin=process.env.GAME_ORIGIN??'http://127.0.0.1:'+server.httpServer.address().port
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio']})
try {
  const context=await browser.newContext({viewport:{width:1140,height:820},reducedMotion:'reduce',serviceWorkers:'block'})
  await context.route('**/*',r=>{const u=new URL(r.request().url());return u.origin===origin&&r.request().method()==='GET'&&!u.pathname.startsWith('/api/')?r.continue():r.abort()})
  await context.routeWebSocket('**/*',ws=>ws.close())
  await context.addInitScript(()=>{
    localStorage.setItem('gd.lite','on');localStorage.setItem('gd.music','off');localStorage.setItem('gd.voices','off')
    localStorage.setItem('gd.tour.v1','1');localStorage.setItem('gd.introSeen','1')
    window.requestAnimationFrame=fn=>setTimeout(()=>fn(performance.now()),75);window.cancelAnimationFrame=clearTimeout
  })
  const page=await context.newPage()
  page.setDefaultTimeout(60000)
  await page.goto(origin,{waitUntil:'domcontentloaded'})
  await page.locator('#play').click();await page.getByRole('button',{name:/18\+.*Full city/}).click()
  await page.locator('#menu').waitFor({state:'hidden'})
  assert(await page.evaluate(()=>!document.body.classList.contains('flat')&&!!document.querySelector('#view')?.getContext('webgl2')),'entered real 3D city')
  await page.locator('#rail-toggle').click()
  await page.locator('#cc-playground').click()
  const button=name=>page.getByRole('button',{name,exact:true})
  await button('Open Chart Lab').click()
  await page.getByRole('combobox',{name:'Chart date range'}).selectOption('3mo')
  const full=await page.locator('.cl-replay [data-candle]').count()
  assert.ok(full>=89)
  await button('Zoom in: larger candles').click()
  assert.ok(await page.locator('.cl-replay [data-candle]').count()<full)
  await button('Close Chart Lab').click()
  await button('Order book vs pool').click()
  await button('Liquidity pool').click();await button('5 DIST + $50.00').click()
  await button('Trader sells DIST').click();await button('Remove my liquidity').click()
  assert.match(await page.locator('.gd-pool-position [role=status]').innerText(),/Both assets returned/)
  console.log('PASS: fresh guest → WebGL2 city → control centre → Playground → calendar/zoom → add/swap/remove liquidity.')
} finally {await browser.close();if(server){server.httpServer.closeAllConnections();await new Promise(r=>server.httpServer.close(r))}}
