import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || 'playwright')
const app = await preview({configFile:false, preview:{host:'127.0.0.1',port:0}})
const origin = 'http://127.0.0.1:' + app.httpServer.address().port
const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--enable-webgl','--mute-audio']})
const fixture = {source:'live-public',registered:2345,signups:2345,signIns:4250,activeToday:17,agentsRegistered:3,agentsOnline:1,mintsBase:0,baseSource:'unavailable',mintsNear:12,mintsNearNetwork:'testnet',walletConnections:2000,walletsFrom:'privy',cloudSaves:442,cloudSavesToday:12,logouts:3,deletions:0,visitorsAll:14523,learners:123,lessonsPassed:456,certificates:9,gameWallets:1996,returning7d:42}
const headings = ['The Internet','Blockchain','Careers in Web3','Trading','The Scam That Taught Me']
try {
  for (const [width,height] of [[390,844],[1280,800]]) {
    const mobile = width < 600
    const ctx = await browser.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce',serviceWorkers:'block',locale:'en-GB'})
    await ctx.route('**/*',route=>{
      const req=route.request(), u=new URL(req.url())
      if(u.origin===origin && u.pathname==='/api/track' && u.searchParams.get('op')==='stats') return route.fulfill({json:fixture})
      return req.method()==='GET' && ((u.origin===origin && !u.pathname.startsWith('/api/')) || u.protocol==='data:' || u.protocol==='blob:') ? route.continue() : route.abort()
    })
    await ctx.routeWebSocket('**/*',sock=>sock.close())
    const page=await ctx.newPage(), errors=[]
    page.setDefaultTimeout(35000)
    page.on('pageerror',e=>errors.push(e.message))
    await page.addInitScript(()=>{
      for(const [k,v] of Object.entries({'gd.tour.v1':'1','gd.introSeen':'1','gd.lite':'on','gd.voices':'off','gd.music':'off','gd.lang':'en-GB','gd.guestId':'campus-menu-check'})) localStorage.setItem(k,v)
      sessionStorage.setItem('gd.featured.now','campus')
    })
    const hit = control => mobile ? control.tap() : control.click()
    console.log('Starting',width)
    await page.goto(origin+'/',{waitUntil:'domcontentloaded'})
    await hit(page.locator('#play'))
    await hit(page.getByRole('button',{name:/18\+.*Full city/}))
    await page.locator('#menu').waitFor({state:'hidden'})
    assert(await page.evaluate(()=>!document.body.classList.contains('flat')&&!!document.getElementById('view')?.getContext('webgl2')))
    console.log('City ready',width)
    await hit(page.locator('#rail-toggle'))
    await page.locator('#nav').getByRole('heading',{name:'Menu',exact:true}).waitFor()
    await hit(page.locator('#cc-career'))
    const career = page.locator('#cc-sheet')
    await career.locator('.cr-world').first().waitFor()
    assert.deepEqual(await career.locator('.cr-world .cr-world-words b').allTextContents(),headings)
    await hit(career.getByRole('button',{name:/back/i}).first())
    console.log('Career checked',width)
    await hit(page.locator('#nav-extras'))
    const campus=page.locator('#sheet')
    await campus.locator('.lx-unit-h').first().waitFor()
    assert.deepEqual(await campus.locator('.lx-world:not(.lx-life) .lx-unit-h b').allTextContents(),headings)
    const blockchain=campus.locator('.lx-world').filter({has:page.getByText('Blockchain',{exact:true})})
    await hit(blockchain.locator(':scope > summary'))
    for (const label of ['Layers 0, 1, 2 and 3','Stablecoins','NFT basics','DAOs & governance','Carbon claims']) await blockchain.getByText(label,{exact:true}).waitFor()
    const trading=campus.locator('.lx-world').filter({has:page.getByText('Trading',{exact:true})})
    await hit(trading.locator(':scope > summary'))
    assert(await trading.getByRole('button',{name:/spot trading/i}).isDisabled())
    assert(await trading.getByRole('button',{name:/analyse a coin top-down/i}).isEnabled())
    assert.equal(await campus.locator('.gd-guide-rail').evaluate(el=>getComputedStyle(el).position),'relative')
    await hit(campus.getByRole('button',{name:'Close',exact:true}))
    console.log('Campus checked',width)
    const url=page.url()
    await hit(page.locator('#online-chip'))
    const stats=page.getByRole('dialog',{name:'City stats',exact:true})
    await hit(stats.getByRole('button',{name:'Stats dashboard'}))
    const dashboard=page.getByRole('dialog',{name:'Stats dashboard',exact:true})
    await dashboard.getByText('Visitors, all time',{exact:true}).waitFor()
    assert.equal(await dashboard.getByText('14523',{exact:true}).count(),1)
    assert.equal(page.url(),url)
    assert.equal(ctx.pages().length,1)
    await hit(dashboard.getByRole('button',{name:/Back to City stats/}))
    await stats.getByRole('button',{name:'Share stats'}).waitFor()
    await hit(stats.getByRole('button',{name:'Close city stats'}))
    await stats.waitFor({state:'hidden'})
    assert.deepEqual(errors,[])
    console.log(JSON.stringify({width,menu:true,topics:headings.length,worldLocksPreserved:true,inGameStats:true,newTabs:0,webgl2:true}))
    await ctx.close()
  }
} finally {
  await browser.close()
  app.httpServer.closeAllConnections()
  await new Promise(resolve=>app.httpServer.close(resolve))
}
