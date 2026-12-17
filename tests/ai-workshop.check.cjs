// Optional browser check: install Playwright separately. No real API access.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const { chromium, webkit } = require('playwright')
async function exercise(browser, origin, width, height, theme) {
  const context = await browser.newContext({ viewport: { width, height }, isMobile: width < 700, hasTouch: width < 700,
    reducedMotion: 'reduce', colorScheme: theme, serviceWorkers: 'block' })
  const writes = [], errors = []
  await context.route('**/*', route => {
    const req = route.request(), url = new URL(req.url())
    if (req.method() !== 'GET') writes.push(req.method() + ' ' + url.pathname)
    if (url.origin !== origin || req.method() !== 'GET') return route.abort()
    if (url.pathname === '/api/track' && url.search === '?op=features') return route.fulfill({ json: { askZahra: false } })
    if (/^\/api\//.test(url.pathname) && !url.pathname.endsWith('.ts')) return route.abort()
    return route.continue()
  })
  await context.addInitScript(() => localStorage.setItem('gd.voices', 'off'))
  const page = await context.newPage()
  page.on('pageerror', e => errors.push(e.message))
  page.setDefaultTimeout(20000)
  const open = page.locator('dialog.gd-ai[open]')
  const button = name => open.getByRole('button', { name, exact: true })
  const press = async loc => width < 700 ? loc.tap() : loc.click()
  const check = async label => {
    const colours = await open.evaluate(d => {
      const title = d.querySelector('h2')
      return [getComputedStyle(title).color, getComputedStyle(d).color]
    })
    assert.equal(colours[0],colours[1],label + ': workshop heading must use study ink')
    const values = await open.evaluate(d => {
      const nodes = [d, d.querySelector('.ai-page'), d.querySelector('.ai-work'), ...d.querySelectorAll('button,select,summary')]
      return {
        over: nodes.filter(n => n.offsetWidth && n.scrollWidth > n.clientWidth + 2).map(n => [n.className,n.textContent.slice(0,25),n.scrollWidth,n.clientWidth]),
        tiny: nodes.filter(n => n.offsetWidth && n.matches('button,select,summary') && n.getBoundingClientRect().height < 43.9).map(n => n.textContent),
        overflow: d.getBoundingClientRect().height > innerHeight + 1 || d.getBoundingClientRect().width > innerWidth + 1,
      }
    })
    assert.deepEqual(values, { over: [], tiny: [], overflow: false }, label + ': ' + JSON.stringify(values))
  }
  const screenshot = async label => {
    if (!process.env.AI_SHOTS) return
    const path = process.env.AI_SHOTS + '/' + browser.browserType().name() + '-' + width + '-' + theme + '-' + label + '.png'
    await page.screenshot({ path })
  }
  await page.goto(origin + '/watch.html?lesson=agents')
  await page.evaluate(t => document.documentElement.dataset.ui = t, theme)
  await press(page.locator('.st-tools>summary'))
  const launcher = page.locator('.st-tools .gd-workshop-open')
  await press(launcher)
  await open.waitFor()
  await check('review')
  assert.equal(await open.locator('code').count(),0)
  assert.equal(await open.locator('.ai-debrief').count(),0)
  assert.equal(await open.locator('details').count(),0,'no explanations until a choice is made')
  await screenshot('review')
  await press(open.locator('.ai-modes button'))
  assert.equal(await open.locator('code').count(),1)
  for (let i = 0; i < 8; i++) {
    assert.equal(await open.locator('.ai-choices button').count(),3)
    await check('choice ' + i)
    await press(open.locator('.ai-choices button').nth((i + 1) % 3))
    assert.ok((await open.locator('.ai-debrief').innerText()).length > 60)
    if (i === 0) {
      await press(open.locator('summary'))
      assert.equal(await open.locator('details[open] p').count(),2)
      await press(open.locator('summary'))
    }
    await check('debrief ' + i)
    await press(open.locator('.ai-primary'))
  }
  assert.match(await open.locator('h2').innerText(), /review notes/)
  await press(open.locator('.ai-primary'))
  await check('help desk')
  const choose = value => open.locator('select').selectOption(value)
  const run = () => press(button('Run one check'))
  const output = () => open.locator('.ai-result').innerText()
  await run()
  assert.match(await output(), /Allow the public timetable/)
  await press(open.locator('[data-setting=source]'))
  await run()
  assert.match(await output(), /2 of 4 units/)
  await screenshot('helper')
  await run()
  assert.match(await output(), /already ran/)
  await choose('update')
  await run()
  assert.match(await output(), /Hall D/)
  await press(button('Mark reviewed'))
  assert.match(await output(), /1 reviewed/)
  await choose('extra')
  await run()
  assert.match(await output(), /Budget used up/)
  await check('limit')
  await press(button('Reset this helper'))
  await press(open.locator('[data-setting=source]'))
  for (const [id, expected] of [['restricted',/cannot grant/],['stale',/Old input/],['timeout',/No result/]]) {
    await choose(id)
    await run()
    assert.match(await output(), expected)
    assert.match(await output(), /4 of 4 units/)
    await check(id)
  }
  await press(button('Review AI work'))
  assert.match(await open.locator('h2').innerText(), /review notes/)
  await press(button('Practise again'))
  assert.ok(await open.locator('.ai-choices').isVisible())
  await page.keyboard.press('Escape')
  await open.waitFor({state:'hidden'})
  assert.equal(await launcher.evaluate(b => b === document.activeElement),true,'return focus to opener')
  assert.equal(await page.locator('.st-toggle').getAttribute('data-state'),'play','lesson should stay paused')

  await page.goto(origin + '/tests/mentor.check.html?theme=' + theme)
  await page.waitForFunction(() => window.ready)
  await press(page.locator('.gd-guide-rail .gd-guide-face'))
  await press(page.locator('.zahra-guide > summary'))
  await page.locator('.gd-lab-picker select').selectOption('agents')
  // Exercise both timings for the safety check in the local lab fixture.
  // A tap must still hit the launcher if editing a number triggers a cue.
  await page.evaluate(first => {
    const rng = Math.random
    Math.random = () => first ? 0.2 : 0.8
    window.restoreRng = () => { Math.random = rng }
  }, theme === 'dark')
  await press(page.locator('.gd-lab-picker button'))
  await page.evaluate(() => window.restoreRng())
  const lab = page.locator('dialog.gd-lab[open]')
  await press(lab.locator('.gd-mode-tech'))
  const number = lab.locator('input[type=number]')
  await number.fill('2')
  const launchLab = lab.locator('.gd-workshop-open')
  await press(launchLab)
  await open.waitFor()
  assert.equal(await open.locator('code').count(),1,'technical track inherited from outer lab')
  await check('from lab')
  await screenshot('lab')
  await press(button('Build a helper'))
  await check('builder from lab')
  await screenshot('lab-helper')
  await press(button('Close'))
  await open.waitFor({ state: 'hidden' })
  assert.equal(await number.inputValue(),'2')
  assert.equal(await lab.locator('footer button').first().innerText(),'Test my plan')
  assert.ok(await launchLab.evaluate(b => document.activeElement === b))
  await page.keyboard.press('Escape')
  await lab.waitFor({state:'hidden'})

  await page.goto(origin + '/watch.html?lesson=internet')
  await page.locator('.st-tools').waitFor()
  assert.equal(await page.locator('.gd-workshop-open').count(),0)
  assert.deepEqual(errors,[])
  assert.deepEqual(writes,[])
  console.log('PASS', browser.browserType().name(), width, height, theme, 'lesson and lab, 8 decisions, state, focus, geometry, no writes')
  await context.close()
}
async function main() {
  const { createServer } = await import('vite')
  const server = await createServer({cacheDir:'tests/.out/ai-browser', server:{ host:'127.0.0.1', port:4934, fs:{allow:[process.cwd(), fs.realpathSync('node_modules')]}}})
  await server.listen()
  try {
    for (const engine of process.env.AI_WEBKIT ? [chromium,webkit] : [chromium]) {
      const browser = await engine.launch({ headless:true, ...(engine===chromium ? { executablePath:process.env.CHROMIUM_BIN, args:['--mute-audio'] } : { executablePath:process.env.WEBKIT_BIN }) })
      try {
        for (const [w,h,t] of [[320,620,'light'],[390,844,'dark'],[320,620,'dark'],[390,844,'light'],[1280,820,'light']]) {
          await exercise(browser, new URL(server.resolvedUrls.local[0]).origin,w,h,t)
        }
      } finally { await browser.close() }
    }
  } finally { await server.close() }
}
main().catch(e=>{console.error(e);process.exitCode=1})
