// Run with Playwright installed and CHROMIUM_BIN set to a local test browser.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const engine = process.env.BROWSER || 'chromium'
const type = require('playwright')[engine]

async function check(browser, root, width, height, theme) {
  const context = await browser.newContext({ viewport:{width,height}, isMobile:true, hasTouch:true,
    reducedMotion:'reduce', colorScheme:theme, serviceWorkers:'block' })
  try {
    const requests=[], errors=[]
    await context.route('**/*', route => {
      const req = route.request(), url = new URL(req.url())
      if (url.origin !== root || req.method() !== 'GET' || (url.pathname.startsWith('/api/') && !url.pathname.endsWith('.ts'))) {
        requests.push([req.method(),url.origin,url.pathname])
        return route.abort()
      }
      return route.continue()
    })
    await context.routeWebSocket('**/*', ws => {
      const url = new URL(ws.url()), local = new URL(root)
      // Vite's own dev-client HMR handshake is not a practice request. Never forward it.
      if (url.hostname !== local.hostname || !['0',local.port].includes(url.port)
          || url.pathname !== '/' || !url.searchParams.has('token')) requests.push(['WS',url.toString()])
      ws.close()
    })
    const page = await context.newPage()
    page.on('pageerror', e => errors.push(e.message))
    page.setDefaultTimeout(12000)
    await page.goto(root + '/tests/token-research.check.html?theme=' + theme)
    const outer = page.getByRole('dialog', {name:'Practice launcher'})
    const launch = outer.getByRole('button',{name:'Open token research'})
    await launch.waitFor()
    const saved = () => page.evaluate(() => [JSON.stringify(localStorage),JSON.stringify(sessionStorage)])
    const initial = await saved()
    const dlg = page.getByRole('dialog',{name:'Token research'})
    const button = name => dlg.getByRole('button',{name,exact:true})
    const checkSize = async stage => {
      const stats = await dlg.evaluate(node => ({
        ink: getComputedStyle(node).color,
        heading: getComputedStyle(node.querySelector('h2')).color,
        width: node.getBoundingClientRect().width,
        height: node.getBoundingClientRect().height,
        main: node.querySelector('.tr-main').clientHeight,
        head: node.querySelector('.tr-head').getBoundingClientRect().bottom,
        nav: node.querySelector('.tr-nav').getBoundingClientRect().top,
        navBottom: node.querySelector('.tr-nav').getBoundingClientRect().bottom,
        body: node.querySelector('.tr-main').getBoundingClientRect().top,
        overflow: [...node.querySelectorAll('table,.tr-head,.tr-nav,.tr-main,.tr-record,.tr-picks,.gd-coach')]
          .map(part => part.scrollWidth > part.clientWidth + 1 ? part.className || part.tagName : '').filter(Boolean),
        small: [...node.querySelectorAll('button,summary')]
          .filter(el => el.getClientRects().length && el.getBoundingClientRect().height < 44).map(el => el.textContent),
      }))
      assert.equal(stats.ink, theme === 'light' ? 'rgb(23, 45, 36)' : 'rgb(244, 239, 227)')
      assert.equal(stats.heading,stats.ink,'heading inherits readable theme color')
      assert.ok(stats.width <= width && stats.height <= height && stats.main > 150, JSON.stringify(stats))
      assert.ok(stats.head <= stats.nav + 1 && stats.navBottom <= stats.body + 1, JSON.stringify(stats))
      assert.deepEqual(stats.overflow, [], stage)
      assert.deepEqual(stats.small, [], stage)
      if (process.env.TOKEN_RESEARCH_SHOTS) {
        fs.mkdirSync(process.env.TOKEN_RESEARCH_SHOTS,{recursive:true})
        await page.screenshot({path:path.join(process.env.TOKEN_RESEARCH_SHOTS,[engine,width,theme,stage].join('-')+'.png')})
      }
    }
    await launch.focus()
    await page.keyboard.press('Enter')
    await dlg.waitFor()
    assert.equal(await dlg.locator('h2').evaluate(el => el === document.activeElement),true)
    await checkSize('compare')
    const table = dlg.getByRole('table',{name:'Fictional token comparison'})
    assert.deepEqual(await table.getByRole('row',{name:/Market cap/}).getByRole('cell').allTextContents(), ['$500,000','$1,500,000'])
    assert.deepEqual(await table.getByRole('row',{name:/FDV/}).getByRole('cell').allTextContents(), ['Unavailable','$2,250,000'])
    await dlg.getByText('Work through an example',{exact:true}).tap()
    assert.match(await dlg.locator('.tr-fold[open] p').innerText(), /60%/)
    await button('Evidence').tap()
    await checkSize('evidence')
    assert.match(await dlg.locator('.tr-record').innerText(), /20 million.*No enforced cap/s)
    assert.match(await dlg.locator('.tr-report').innerText(), /vesting program v1.*not covered:/i)
    await button('Jetty Credit').tap()
    assert.equal(await dlg.locator('.tr-record dd').filter({hasText:'Revoked'}).count(),2)
    assert.match(await dlg.locator('.tr-report').innerText(), /no report, version or scope was supplied/)
    await dlg.getByText('Using an EVM explorer instead?',{exact:true}).tap()
    assert.match(await dlg.locator('.tr-fold[open] p').innerText(), /not universal mint or freeze fields/)
    await button('Notebook').tap()
    const wrong = [0,0,0,1], right = [1,2,1,0]
    for (let i=0;i<4;i++) {
      const choice = dlg.locator('.tr-picks button')
      const next = button(i===3?'Finish the note':'Next finding')
      await choice.nth(wrong[i]).tap()
      assert.ok(await next.isDisabled())
      assert.match(await dlg.locator('.tr-feedback').innerText(), /^Check the evidence\./)
      if (i === 2) {
        await button('Review the records').tap()
        assert.ok(await button('Jetty Credit').evaluate(el => el.getAttribute('aria-pressed') === 'true'))
        await button('Notebook').tap()
        assert.ok(await choice.first().evaluate(el => el.getAttribute('aria-pressed') === 'true'), 'the note is retained while reviewing evidence')
        assert.ok(await next.isDisabled())
      }
      await choice.nth(right[i]).tap()
      assert.match(await dlg.locator('.tr-feedback').innerText(), /^Supported\./)
      await checkSize('finding-'+(i+1))
      await next.tap()
    }
    await checkSize('finished')
    assert.match(await dlg.locator('blockquote').innerText(), /thinner buy-side depth/)
    const face = dlg.locator('.gd-guide-face')
    await face.tap()
    assert.equal(await face.getAttribute('aria-expanded'),'true')
    await page.keyboard.press('Escape')
    assert.equal(await face.getAttribute('aria-expanded'),'false')
    assert.equal(await dlg.isVisible(), true)
    await button('Try again').tap()
    await button('Notebook').tap()
    assert.equal(await dlg.locator('.tr-step').innerText(),'Finding 1 of 4')
    await page.keyboard.press('Escape')
    await dlg.waitFor({state:'detached'})
    assert.ok(await outer.isVisible())
    assert.ok(await launch.evaluate(el => el === document.activeElement))
    assert.equal(await outer.locator('output').innerText(),'1')
    assert.deepEqual(await saved(),initial)
    assert.deepEqual(requests,[])
    assert.deepEqual(errors,[])
    console.log('PASS',engine,width,height,theme,'comparison, audit evidence, 8 choices, 44px controls, focus, storage and zero network writes')
  } finally { await context.close() }
}

async function main() {
  const {createServer}=await import('vite')
  const server=await createServer({cacheDir:'tests/.out/token-research-'+engine, server:{host:'127.0.0.1',port:0,hmr:false,ws:false,
    fs:{allow:[process.cwd(),fs.realpathSync('node_modules')]}}})
  await server.listen()
  let browser
  try {
    browser=await type.launch({headless:true,executablePath:engine==='chromium'?process.env.CHROMIUM_BIN:type.executablePath()})
    for (const [width,height,theme] of [[320,568,'light'],[320,568,'dark'],[390,844,'light'],[390,844,'dark']]) {
      await check(browser,server.resolvedUrls.local[0].slice(0,-1),width,height,theme)
    }
  } finally {await browser?.close();await server.close()}
}
main().catch(error => {console.error(error);process.exitCode=1})
