// Guest's real city route: all database writes, reads and sockets are blocked.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'
import { createSave } from '../src/logic.ts'
const { chromium }=createRequire(import.meta.url)('playwright')
const server=process.env.GAME_ORIGIN ? null : await preview({configFile:false,build:{outDir:process.env.BUILD_DIR||'dist'},preview:{host:'127.0.0.1',port:0}})
const origin=process.env.GAME_ORIGIN??'http://127.0.0.1:'+server.httpServer.address().port
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,proxy:process.env.QA_PROXY?{server:process.env.QA_PROXY}:undefined,args:['--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio']})
try {
  const width=Number(process.env.WIDTH||1140)
  const context=await browser.newContext({viewport:{width,height:width===320?568:width<600?844:820},isMobile:width<600,hasTouch:width<600,deviceScaleFactor:.6,reducedMotion:'reduce',serviceWorkers:'block'})
  await context.route('**/*',r=>{const u=new URL(r.request().url());return u.origin===origin&&r.request().method()==='GET'&&!u.pathname.startsWith('/api/')?r.continue():r.abort()})
  await context.routeWebSocket('**/*',ws=>ws.close())
  await context.addInitScript(save=>{
    localStorage.setItem('gd.guestId','chart-mobile-check');localStorage.setItem('gd.save.v1.guest-chart-mobile-check',JSON.stringify(save))
    localStorage.setItem('gd.lite','on');localStorage.setItem('gd.music','off');localStorage.setItem('gd.voices','off')
    localStorage.setItem('gd.tour.v1','1');localStorage.setItem('gd.introSeen','1')
    window.requestAnimationFrame=fn=>setTimeout(()=>fn(performance.now()),document.getElementById('menu')?.hidden?400:75);window.cancelAnimationFrame=clearTimeout
  },{...createSave(new Date(),{graphics:'low'}),seenIntro:true,posX:0,posZ:25})
  const page=await context.newPage()
  page.setDefaultTimeout(90000)
  await page.goto(origin,{waitUntil:'load'})
  await page.locator('#play').click();await page.getByRole('button',{name:/18\+.*Full city/}).click()
  await page.locator('#menu').waitFor({state:'hidden'})
  await page.waitForFunction(()=>performance.getEntriesByName('gd:revealed').length)
  assert(await page.evaluate(()=>!document.body.classList.contains('flat')&&!!document.querySelector('#view')?.getContext('webgl2')),'entered real 3D city')
  const button=name=>page.getByRole('button',{name,exact:true})
  const hit=async target=>{await target.waitFor({state:'visible'});await target.dispatchEvent('click')}
  await hit(page.locator('#rail-toggle'))
  const chart=page.getByRole('dialog',{name:'Chart Lab',exact:true})
  if (process.env.SWIPE_ONLY!=='1') {
    await hit(page.locator('#cc-status'))
    await hit(page.locator('#cc-sheet-body').getByRole('button',{name:'Trade',exact:true}))
    const exchange=page.locator('#sheet .xch')
    await exchange.waitFor()
    const practice=exchange.locator('.xch-paper-notice')
    assert.equal(await practice.innerText(),'Practice only · Play money')
    const drawer=exchange.locator('details.xch-paper-drawer')
    assert.equal(await drawer.evaluate(e=>e.open),false)
    const summary=drawer.locator('summary')
    assert.ok((await summary.boundingBox()).height<=60,'one-line, thin drawer')
    if(width<600)await summary.tap()
    else await summary.press('Enter')
    assert.equal(await drawer.evaluate(e=>e.open),true)
    assert.match(await drawer.innerText(),/No positions yet/)
    if(width<600)await summary.tap()
    else await summary.press('Enter')
    assert.equal(await drawer.evaluate(e=>e.open),false)
    const launcher=exchange.getByRole('button',{name:'YTD practice',exact:true})
    await hit(launcher)
    assert.equal(await chart.getByRole('combobox',{name:'Chart date range'}).inputValue(),'YTD')
    assert.match(await chart.locator('.cl-replay .cl-source').innerText(),/Synthetic/)
    assert.equal(await chart.locator('.cl-practice').innerText(),'Practice only · Play money')
    assert.equal(await chart.getByRole('button',{name:'YTD',exact:true}).getAttribute('aria-pressed'),'true')
    assert.match(await chart.locator('.cl-window').innerText(),/YTD from 1 Jan 2026/)
    assert.equal(await chart.locator('.cl-replay [data-candle]').count(),50)
    await hit(chart.getByRole('button',{name:'Close Chart Lab',exact:true}))
    await chart.waitFor({state:'detached'})
    assert.equal(await launcher.evaluate(el=>document.activeElement===el),true)
    await hit(page.locator('#sheet .sheet-head').getByRole('button',{name:'Close',exact:true}))
    await hit(page.locator('#rail-toggle'))
  }
  await hit(page.locator('#cc-playground'))
  await button('Open Chart Lab').click()
  if(width<600){
    const strip=chart.locator('.cl-frames')
    await strip.waitFor()
    assert.equal(await chart.locator('.cl-practice').innerText(),'Practice only · Play money')
    const b=await strip.evaluate(e=>{
      const area=e.getBoundingClientRect()
      const y=area.top+area.height/2
      return {left:area.left,width:area.width,y,scrollTop:e.closest('.cl-scroll')?.scrollTop??0}
    })
    const cdp=await context.newCDPSession(page)
    const touch=(type,x)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:x===undefined?[]:[{x:Math.round(x),y:Math.round(b.y),id:0}]})
    await touch('touchStart',b.left+b.width*0.88)
    for(let i=4;i>=1;i--)await touch('touchMove',b.left+b.width*i/6)
    await touch('touchEnd')
    await page.waitForFunction(()=>document.querySelector('.cl-frames').scrollLeft>12)
    assert.equal(await chart.locator('.cl-scroll').evaluate(e=>e.scrollTop),b.scrollTop)
    await cdp.detach()
    const ytd=chart.getByRole('button',{name:'YTD',exact:true})
    const point=await ytd.evaluate(e=>{
      const r=e.getBoundingClientRect(), x=r.left+r.width/2, y=r.top+r.height/2
      return document.elementFromPoint(x,y)===e?{x,y}:null
    })
    assert(point,'one real horizontal swipe reveals the YTD touch target')
    await page.touchscreen.tap(point.x,point.y)
    await page.waitForFunction(()=>document.querySelector('.cl-window')?.textContent.includes('YTD from 1 Jan 2026'))
    assert.equal(await ytd.getAttribute('aria-pressed'),'true')
    console.log('PASS Android-style one-finger horizontal swipe exposed and selected YTD',width)
  }
  if(process.env.CHECK_CHART_METRICS==='1'){
    const zoom=chart.getByRole('group',{name:'Chart zoom'})
    const z=zoom.getByRole('button',{name:'Zoom in: larger candles',exact:true})
    await z.tap()
    assert.ok(await chart.locator('.cl-replay [data-candle]').count()<50)
    await chart.getByRole('button',{name:'Market cap',exact:true}).tap()
    await chart.getByRole('combobox',{name:'Asset pair'}).selectOption('BTC/USDT')
    await chart.getByRole('combobox',{name:'Display currency'}).selectOption('usd')
    assert.equal(await chart.getByRole('combobox',{name:'Chart date range'}).inputValue(),'YTD')
    assert.match(await chart.locator('.cl-reading-unit').innerText(),/USD · fictional cap · UTC/)
    assert.match(await chart.locator('.cl-measure-source').innerText(),/12,000,000 BTC.*0.998 USD/)
    await chart.getByRole('button',{name:'Tagged replay',exact:true}).tap()
    await chart.getByRole('combobox',{name:'Tagged pattern example'}).selectOption('3')
    assert.equal(await chart.locator('[data-pattern-guide]').getAttribute('data-pattern-guide'),'Ascending triangle')
    await chart.getByRole('button',{name:'Candle replay',exact:true}).tap()
    assert.equal(await chart.getByRole('combobox',{name:'Chart date range'}).inputValue(),'YTD')
    console.log('PASS visible Zoom, USD and fictional market cap, live formation markup and retained YTD',width)
  }
  if(process.env.CHECK_MARKET_CYCLE==='1'){
    await button('Bull & bear cheat sheet').tap()
    const guide=chart.locator('.cl-cycle')
    assert.equal(await guide.locator('[data-candle]').count(),6)
    await guide.getByRole('button',{name:'Next phase',exact:true}).tap()
    assert.match(await guide.locator('.cl-cycle-phase-card').innerText(),/Expansion · bullish/)
    assert.equal(await guide.locator('[data-candle]').count(),12)
    await button('Candle replay').tap()
    await chart.getByRole('combobox',{name:'Asset pair'}).selectOption('SOL/USDT')
    assert.equal(await chart.getByRole('combobox',{name:'Chart date range'}).inputValue(),'YTD')
    assert.equal(await chart.locator('.cl-replay [data-candle]').count(),50)
    console.log('PASS Bull & bear guide and preserved YTD on a new pair',width)
  }
  if(process.env.SWIPE_ONLY!=='1'){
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
    console.log('PASS: fresh guest → WebGL2 city → Wallet → Trade → paper position drawer & YTD practice, then Playground → calendar/zoom → add/swap/remove liquidity.')
  }
} finally {await browser.close();if(server){server.httpServer.closeAllConnections();await new Promise(r=>server.httpServer.close(r))}}
