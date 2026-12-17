// Local browser coverage for the public maker mount. Runs in a synthetic lab
// host with in-memory money. NODE_PATH should provide Playwright; no live API.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { createServer } from 'vite'
const { chromium, webkit } = createRequire(import.meta.url)('playwright')
const server = await createServer({ configFile: false, server: { host:'127.0.0.1', port:0, hmr:false } })
await server.listen()
const origin = 'http://127.0.0.1:' + server.httpServer.address().port
const engine = process.env.WEBKIT ? webkit : chromium
const browser = await engine.launch(engine === chromium ? { executablePath: process.env.CHROMIUM_PATH, args: ['--disable-dev-shm-usage'] } : { executablePath: webkit.executablePath() })
try {
  for (const [width, height, theme] of [[320,568,'light'],[390,844,'dark'],[1280,820,'light']]) {
    const context = await browser.newContext({ viewport:{ width,height }, colorScheme:theme, serviceWorkers:'block', reducedMotion:'reduce', hasTouch:width < 700,isMobile:width < 700 })
    const page = await context.newPage()
    const errors = []
    page.on('pageerror',e=>errors.push(e.message))
    page.setDefaultTimeout(10000)
    await context.route('**/*', route=>{
      const url = new URL(route.request().url())
      if (url.origin!==origin || route.request().method()!=='GET' || url.pathname.startsWith('/api/')) {
        errors.push(route.request().method()+' '+url.pathname)
        return route.abort()
      }
      if (url.pathname==='/test-maker') return route.fulfill({contentType:'text/html',body:
        '<!doctype html><meta charset="UTF-8"><meta name="viewport" content="width=device-width"><dialog class="gd-lab"><div class="gd-lab-body" style="padding-bottom:16px"></div></dialog>'})
      return route.continue()
    })
    await page.goto(origin+'/test-maker')
    await page.evaluate(async theme=>{
      document.documentElement.dataset.ui=theme
      await import('/src/style.css')
      await import('/src/studyTheme.css')
      await import('/src/practiceLab.css')
      const { mountMakerStudio }=await import('/src/makerStudio.ts')
      document.querySelector('dialog').showModal()
      window.begin=(mode,budget,reply)=>{
        window.cleanup?.()
        window.log={ done:[], spends:[], cues:[], closed:0, budget }
        window.cleanup=mountMakerStudio(document.querySelector('.gd-lab-body'),{
          mode, funds:{balance:()=>log.budget,spend:(amount,id)=>{
            log.spends.push({amount,id})
            if (reply) return reply
            if (log.budget<amount) return 'insufficient'
            log.budget-=amount
            return 'ok'
          }},
          onComplete:r=>log.done.push(r),onClose:()=>log.closed++,onCue:s=>log.cues.push(s),
        })
      }
    },theme)
    const start=(mode,budget,reply)=>page.evaluate(([m,b,r])=>window.begin(m,b,r),[mode,budget,reply])
    const studio=page.locator('.gd-maker')
    const btn=name=>studio.getByRole('button',{name,exact:true})
    const input=name=>studio.getByLabel(name,{exact:true})
    const state=()=>page.evaluate(()=>window.log)
    const press=async loc=>width<700?loc.tap():loc.press('Enter')
    const hit=async label=>press(btn(label))
    const check=async label=>{
      const issues=await studio.evaluate(s=>[s,s.parentElement,...s.querySelectorAll('input,button,select,summary,.mk-spec,.mk-price,.mk-fields,.mk-line,.mk-prompt')].flatMap(el=>{
        if (!el.offsetWidth) return []
        if ((!el.matches('input,select')&&el.scrollWidth>el.clientWidth+2) || (el.matches('input,button,select,summary')&&el.getBoundingClientRect().height<43.95)) return [[el.className,el.textContent.slice(0,50),el.clientWidth,el.scrollWidth,el.offsetHeight]]
        return []
      }))
      assert.deepEqual(issues,[],label)
      if (process.env.CAPTURE_DIR) await page.screenshot({path:process.env.CAPTURE_DIR+'/'+engine.name()+'-'+width+'-'+label+'.png'})
    }
    await start('agent',12)
    await check('new')
    await hit('Review agent')
    assert.equal((await state()).spends.length,0)
    await hit('Use example')
    await input('Agent name').fill('Kano <img src=x>')
    await input('Workflow').selectOption({index:1})
    await hit('Review agent')
    await check('agent-preview')
    assert.equal(await studio.locator('img').count(),0)
    assert.match(await studio.innerText(),/Blue Hour/)
    await hit('Test a private request')
    assert.match(await studio.innerText(),/Blocked/)
    await hit('Edit details')
    assert.equal(await input('Agent name').inputValue(),'Kano <img src=x>')
    await hit('Review agent')
    await btn('Create agent · $2.00').evaluate(b=>{b.click();b.click()})
    assert.equal((await state()).spends.length,1)
    await check('agent-receipt')
    await hit('Finish without a token')
    assert.equal((await state()).budget,10)
    assert.equal((await state()).closed,1)
    assert.equal((await state()).done.length,1)
    assert.ok(!JSON.stringify(await state()).includes('Kano'))
    await start('agent',5)
    await hit('Use example');await hit('Review agent');await hit('Create agent · $2.00')
    await hit('Design an optional token')
    await hit('Back to agent · no mint')
    assert.equal((await state()).spends.length,1)
    await hit('Design an optional token')
    await check('token')
    await hit('Use example')
    await input('Symbol').fill('1 test')
    await hit('Review token')
    assert.equal(await input('Symbol').evaluate(s=>s.validity.valid),false)
    await input('Symbol').fill('cv1')
    await input('Fixed supply').fill('1e3')
    await hit('Review token')
    assert.equal(await input('Fixed supply').evaluate(s=>s.validity.valid),false)
    await input('Fixed supply').fill('101')
    await input('Members’ share (%)').fill('100')
    await hit('Review token')
    assert.equal(await input('Members’ share (%)').evaluate(s=>s.validity.valid),false)
    await input('Members’ share (%)').fill('67')
    await press(studio.locator('summary'))
    await input('Fee per transfer').selectOption({index:2})
    await input('Fee destination').selectOption({index:1})
    await hit('Review token')
    await check('token-preview')
    const text=await studio.innerText()
    assert.match(text,/CV1/);assert.match(text,/67 for members · 34 for the treasury/);assert.match(text,/98 arrive. The 2% fee goes to project upkeep/)
    await btn('Mint token · $3.00').evaluate(b=>{b.click();b.click()})
    await check('token-receipt')
    const both=await state()
    assert.equal(both.spends.length,2)
    assert.equal(both.budget,0)
    assert.deepEqual(both.done.map(r=>[r.kind,r.amount]),[['agent',2],['token',3]])
    assert.notEqual(both.done[0].receiptId,both.done[1].receiptId)
    await hit('Finish practice')
    await start('token',2)
    await hit('Use example');await hit('Review token')
    assert.match(await studio.innerText(),/Not enough play money/)
    await check('low')
    await hit('Edit details')
    assert.equal(await input('Token name').inputValue(),'Studio Pass')
    await hit('Review token')
    await page.evaluate(()=>window.log.budget=7)
    await hit('Refresh practice balance')
    assert.equal((await state()).spends.length,0)
    await hit('Mint token · $3.00')
    assert.equal((await state()).budget,4)
    assert.match(await studio.innerText(),/None/)
    await start('token',5,'duplicate')
    await hit('Use example');await hit('Review token');await hit('Mint token · $3.00')
    assert.match(await studio.innerText(),/already used/)
    assert.ok(await btn('Mint token · $3.00').isDisabled())
    assert.equal((await state()).done.length,0)
    await start('agent',2,'insufficient')
    await hit('Use example');await hit('Review agent');await hit('Create agent · $2.00')
    assert.match(await studio.innerText(),/Not enough play money/)
    assert.equal((await state()).done.length,0)
    await btn('Refresh practice balance').evaluate(b=>{window.cleanup();b.click()})
    assert.equal((await state()).spends.length,1)
    assert.deepEqual(errors,[])
    console.log('PASS',engine.name(),width,theme,'form → review → agent only / linked token / standalone; fees, low funds, repeated and stale confirmations; no writes.')
    await context.close()
  }
} finally { await browser.close();await server.close() }
