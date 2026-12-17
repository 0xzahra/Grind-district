// Vite + local Playwright. Optional MARKET_SHOTS, BROWSER=webkit, CHROMIUM_PATH.
const { strict: assert } = require('node:assert')
const { join } = require('node:path')
const fs = require('node:fs')
const engine = process.env.BROWSER || 'chromium'
const type = require('playwright')[engine]
async function run(browser, origin, w, h, theme, scenario) {
  const context = await browser.newContext({
    viewport: {width:w,height:h}, colorScheme:theme, reducedMotion:'reduce', serviceWorkers:'block',
    hasTouch: w<750, isMobile:w<750,
  })
  const errors = [], writes = []
  await context.route('**/*', req=>{
    const r = req.request(), url = new URL(r.url())
    if (r.method() !== 'GET' || url.origin !== origin) {
      writes.push(r.method()+' '+url.pathname)
      return req.abort()
    }
    if (url.pathname.startsWith('/api/') && !url.pathname.endsWith('.ts')) {
      return req.fulfill({json:{}})
    }
    return req.continue()
  })
  await context.addInitScript(()=>localStorage.setItem('gd.voices','off'))
  const page=await context.newPage()
  page.on('pageerror',e=>errors.push(e.message))
  page.setDefaultTimeout(3500)
  const d=page.locator('dialog.gd-marketplace[open]')
  const button=label=>d.getByRole('button',{name:label,exact:true})
  const click=async locator=>w<750?locator.tap():locator.click()
  const key=label=>click(button(label))
  const snap=async slug=>{
    if (!process.env.MARKET_SHOTS) return
    fs.mkdirSync(process.env.MARKET_SHOTS,{recursive:true})
    await page.screenshot({path:join(process.env.MARKET_SHOTS,[engine,w,theme,slug].join('-')+'.png'),animations:'disabled'})
  }
  const fit=async slug=>{
    await d.locator('h2').waitFor()
    const check=await d.evaluate(el=>{
      const body=el.querySelector('.mp-body'),f=el.querySelector('footer'),h=el.querySelector('h2')
      return {
        heading:getComputedStyle(h).color===getComputedStyle(el).color,
        bounds:[el,body,f].every(n=>n.scrollWidth<=n.clientWidth+1) && el.offsetHeight<=innerHeight && el.offsetWidth<=innerWidth,
        reachable:body.clientHeight>64 && body.getBoundingClientRect().bottom<=f.getBoundingClientRect().top+1,
        touch:[...el.querySelectorAll('button,.mp-tick,summary')].filter(n=>n.getClientRects().length).every(n=>n.offsetHeight>=44),
        slider:el.querySelectorAll('input[type=range]').length===0,
      }
    })
    assert.ok(Object.values(check).every(Boolean),slug+': '+JSON.stringify(check))
    await snap(slug)
  }
  const storage=()=>page.evaluate(()=>JSON.stringify([localStorage,sessionStorage]))
  try {
    await page.goto(origin+'/tests/mentor.check.html?theme='+theme)
    await page.waitForFunction(()=>window.ready===true)
    await page.evaluate(async ({scenario})=>{
      const {openNftMarketplace}=await import('/src/nftMarketplace.ts')
      const nested=document.createElement('dialog'), opener=document.createElement('button')
      opener.id='fixture-market'
      opener.textContent='Enter marketplace'
      nested.append(opener)
      document.body.append(nested)
      nested.showModal()
      window.funds=scenario==='low'?1:scenario==='cheap'?2:10
      window.debits=[];window.receipts=[];window.marketClosed=0;window.urls=new Set()
      const make=URL.createObjectURL.bind(URL),revoke=URL.revokeObjectURL.bind(URL)
      URL.createObjectURL=value=>{const url=make(value);if (value instanceof File) window.urls.add(url);return url}
      URL.revokeObjectURL=url=>{window.urls.delete(url);revoke(url)}
      opener.onclick=()=>openNftMarketplace({
        balance:()=>window.funds,
        spend:(cost,id)=>{
          if(scenario==='duplicate'||window.debits.includes(id)) return 'duplicate'
          if(cost>window.funds) return 'insufficient'
          window.funds-=cost;window.debits.push(id)
          return 'ok'
        }
      },r=>window.receipts.push(r),scenario==='low',{onClose:()=>window.marketClosed++,resetFunds:()=>{window.funds=8}})
    },{scenario})
    const before=await storage()
    await click(page.locator('#fixture-market'))
    await fit('welcome')
    await key('Sign up for practice')
    await fit('profile')
    await key('Create practice profile')
    assert.match(await d.locator('[role=alert]').innerText(),/name/)
    await key('Fill a sample profile')
    await key('Create practice profile')
    await fit('collection')
    await key('Create collection')
    assert.match(await d.locator('[role=alert]').innerText(),/Name/)
    await d.getByLabel('Collection name').fill('Studio <b>7</b>')
    await d.getByLabel('Who can see your listing?').selectOption('Allowlist')
    await d.getByLabel('Requested resale royalty').selectOption('5')
    await key('Create collection')
    assert.equal(await d.locator('h2').innerText(),'Studio <b>7</b>')
    assert.equal(await d.locator('h2 b').count(),0)
    await fit('gallery')
    await key('Add first item')
    await fit('art')
    if (scenario==='file') {
      const input=d.locator('input[type=file]')
      await input.setInputFiles({name:'test.png',mimeType:'image/png',buffer:Buffer.from('<svg width="10"></svg>')})
      await d.locator('[role=alert]').filter({hasText:/valid PNG/}).waitFor()
      await input.setInputFiles({name:'example.png',mimeType:'image/png',buffer:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=','base64')})
      await d.locator('.mp-proof img[src^="blob:"]').waitFor()
      await d.getByLabel('Item title').fill('Harmattan')
      await d.getByLabel('Description').fill('Sun through a dusty window.')
      assert.equal(await page.evaluate(()=>window.urls.size),1)
    } else {
      await key('Use sample art')
    }
    await key('Preview item')
    assert.match(await d.locator('[role=alert]').innerText(),/Confirm/)
    await click(d.locator('.mp-tick'))
    await key('Preview item')
    await fit('preview')
    await key('Review mint')
    await fit('review')
    assert.equal(await page.evaluate(()=>window.debits.length),0)
    await key('Back')
    await key('Review mint')
    if (scenario==='low') {
      assert.ok(await button('Confirm mint · $3.50').isDisabled())
      await key('Reset lab budget')
      assert.ok(await button('Confirm mint · $3.50').isEnabled())
    }
    if (scenario==='cheap') {
      assert.ok(await button('Confirm mint · $3.50').isDisabled())
      await click(d.locator('label').filter({hasText:'Quieter'}))
    }
    if (scenario==='stale') {
      await page.evaluate(()=>{window.funds=6})
      await key('Confirm mint · $3.50')
      assert.equal(await page.evaluate(()=>window.debits.length),0)
      assert.match(await d.locator('[role=alert]').innerText(),/changed/)
    }
    await d.locator('.mp-main').evaluate(b=>{b.click();b.click()})
    if (scenario==='duplicate') {
      assert.match(await d.locator('[role=alert]').innerText(),/already handled/)
      assert.equal(await page.evaluate(()=>window.receipts.length),0)
      assert.ok(await button('Confirm mint · $3.50').isDisabled())
      await page.keyboard.press('Escape')
    } else {
      await fit('receipt')
      const expected=scenario==='cheap'?1.25:3.5
      const receipt=await page.evaluate(()=>window.receipts[0])
      assert.equal(receipt.gas,expected)
      assert.equal(receipt.balance,(scenario==='cheap'?2:scenario==='low'?8:scenario==='stale'?6:10)-expected)
      assert.deepEqual(Object.keys(receipt).sort(),['balance','gas','receiptId'])
      assert.deepEqual(await page.evaluate(()=>window.debits),[receipt.receiptId])
      await key('List for sale')
      await key('Publish demo listing')
      assert.match(await d.locator('[role=alert]').innerText(),/price/)
      await d.getByLabel('Price in play dollars').fill('12.50')
      await fit('listing')
      assert.match(await d.locator('.mp-ledger').innerText(),/\$0\.63/)
      await key('Publish demo listing')
      await fit('listed')
      assert.equal(await d.locator('h2').innerText(),'Listed, not sold.')
      assert.equal(await page.evaluate(()=>window.receipts.length),1)
      await key('Done')
    }
    await d.waitFor({state:'detached'})
    await page.waitForFunction(()=>window.marketClosed===1&&document.activeElement?.id==='fixture-market')
    assert.equal(await page.evaluate(()=>window.urls.size),0)
    assert.equal(await storage(),before)
    assert.deepEqual(writes,[])
    assert.deepEqual(errors,[])
    console.log('PASS',engine,w,h,theme,scenario)
  } catch(e) {
    await snap('error')
    console.log('FAILED',engine,w,h,theme,scenario,errors)
    throw e
  } finally {await context.close()}
}
;(async()=>{
  const {createServer}=await import('vite')
  const server=await createServer({cacheDir:'tests/.out/nft-market-'+engine,server:{host:'127.0.0.1',port:engine==='chromium'?4982:4983,fs:{allow:[process.cwd(),fs.realpathSync('node_modules')]}}})
  await server.listen()
  let browser
  try {
    browser=await type.launch({headless:true,executablePath:engine==='chromium'?process.env.CHROMIUM_PATH:process.env.WEBKIT_PATH})
    const origin=new URL(server.resolvedUrls.local[0]).origin
    for(const args of [[320,568,'light','low'],[320,568,'dark','stale'],[390,844,'light','file'],[390,844,'dark','cheap'],[1280,820,'dark','duplicate'],[1280,820,'light','sample'],[640,360,'light','sample']])
      await run(browser,origin,...args)
  } finally { await browser?.close();await server.close() }
})().catch(e=>{console.error(e);process.exitCode=1})
