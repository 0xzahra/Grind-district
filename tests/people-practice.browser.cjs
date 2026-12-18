// node tests/people-practice.browser.cjs with Playwright installed separately.
// BROWSER=webkit, PEOPLE_SHOTS=/path, PEOPLE_WEBGL=1 (Chromium software GL).
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const engine = process.env.BROWSER || 'chromium'
const webgl = engine === 'chromium' && process.env.PEOPLE_WEBGL === '1'
const type = require('playwright')[engine]

async function inspect(browser, origin, width, height, theme, id, tab) {
  const motion = theme === 'dark', mobile = width < 700
  const context = await browser.newContext({
    viewport: { width, height }, isMobile: mobile, hasTouch: mobile, colorScheme: theme,
    reducedMotion: motion ? 'no-preference' : 'reduce', serviceWorkers: 'block',
  })
  const errors = [], writes = [], requests = []
  await context.route('**/*', route => {
    const req = route.request(), url = new URL(req.url())
    requests.push(url.pathname)
    if (req.method() !== 'GET') writes.push(req.method() + ' ' + url.pathname)
    if (url.origin !== origin || req.method() !== 'GET') return route.abort()
    if (url.pathname === '/api/track' && url.search === '?op=features') return route.fulfill({json:{askZahra:false}})
    if (url.pathname.startsWith('/api/') && !url.pathname.endsWith('.ts')) return route.abort()
    return route.continue()
  })
  await context.addInitScript(() => localStorage.setItem('gd.voices', 'off'))
  const page = await context.newPage()
  page.on('pageerror', e => errors.push(e.message))
  page.setDefaultTimeout(15000)
  const press = el => mobile ? el.tap() : el.click()
  const panel = page.locator('dialog.gd-people[open]')
  const find = selector => panel.locator(selector)
  const key = name => panel.getByRole('button', { name, exact: true })
  const shot = async name => {
    if (!process.env.PEOPLE_SHOTS) return
    const file = [engine, width, theme, name].join('-') + '.png'
    await page.screenshot({ path: path.join(process.env.PEOPLE_SHOTS, file) })
  }
  const check = async () => {
    const violations = await panel.evaluate(node => {
      const nodes = [node, ...node.querySelectorAll('button, .pp-page, .pp-stage, .pp-script, .pp-actions')]
      return nodes.filter(n => n.offsetWidth && (n.scrollWidth > n.clientWidth + 2 ||
        n.matches('button') && n.getBoundingClientRect().height < 43.9 ||
        n === node && (n.offsetHeight > innerHeight || n.offsetWidth > innerWidth))).map(n => n.className)
    })
    assert.deepEqual(violations, [])
  }
  const storage = () => page.evaluate(() => [JSON.stringify(localStorage), JSON.stringify(sessionStorage)])
  try {
    await page.goto(origin + '/watch.html?lesson=' + id)
    await page.evaluate(t => { document.documentElement.dataset.ui = t }, theme)
    await press(page.locator('.st-tools > summary'))
    const launch = page.locator('.st-tools .gd-workshop-open')
    assert.equal(await launch.innerText(), 'Human interactions')
    assert.ok(!requests.some(x => /\/people(Practice|Actor|Scenes)/.test(x)), 'loaded only when opened')
    const before = await storage()
    await press(launch)
    await panel.waitFor()
    assert.equal(await key(tab).getAttribute('aria-pressed'), 'true')
    if (webgl) {
      await find('canvas:visible').waitFor()
      await find('.pp-portrait .pp-art').waitFor({state:'hidden'})
      assert.equal(await find('.pp-replay').isVisible(), motion)
      if (motion) {
        const stamp = () => find('canvas').evaluate(c => c.toDataURL())
        await press(key('Replay gesture'))
        const start = await stamp()
        await page.waitForTimeout(875)
        assert.notEqual(await stamp(), start, 'animated figure changed pose')
      }
    }
    await check()
    await shot('lesson')
    // Visit both openers and both follow-ups for each role. An alternative
    // reply must return to the same branch, not reset the whole conversation.
    const lessons = new Set()
    for (const name of ['Listening', 'Conversation', 'Speaking']) {
      if (await key(name).getAttribute('aria-pressed') !== 'true') await press(key(name))
      assert.equal(await find('.pp-result').count(), 0)
      for (const a of [0, 1]) {
        const firstChoice=await find('.pp-choice').nth(a).innerText()
        await press(find('.pp-choice').nth(a))
        assert.equal(await find('.pp-last-reply').innerText(),'You chose: '+firstChoice)
        assert.notEqual(await find('.gd-coach-copy').first().textContent(),'Make a prediction before you choose. Replay the clue if you need it.')
        const quote = await find('.pp-quote').innerText()
        for (const b of [0, 1]) {
          const secondChoice=await find('.pp-choice').nth(b).innerText()
          await press(find('.pp-choice').nth(b))
          assert.equal(await find('.pp-last-reply').innerText(),'You chose: '+secondChoice)
          assert.ok((await find('.pp-cue').innerText()).length > 5)
          lessons.add(await find('.pp-result').innerText())
          await check()
          if (name === tab && !a && !b) await shot('reply')
          await press(key('Try another reply'))
          assert.equal(await find('.pp-quote').innerText(), quote)
        }
        await press(key('Change first reply'))
      }
    }
    assert.equal(lessons.size, 12)
    await press(find('.pp-choice').first())
    await press(find('.pp-choice').last())
    await press(key('Next scene'))
    assert.equal(await key('Listening').getAttribute('aria-pressed'), 'true')
    await press(key('Close'))
    await panel.waitFor({state:'detached'})
    assert.ok(await launch.evaluate(n => n === document.activeElement))
    assert.deepEqual(await storage(), before)
    assert.deepEqual(writes, [])

    // The fallback keeps a caption and existing lesson art. The original
    // lab's input, mode and focus must survive the optional rehearsal.
    await page.goto(origin + '/tests/mentor.check.html?theme=' + theme)
    await page.waitForFunction(() => window.ready === true)
    await page.evaluate(() => {
      document.body.classList.add('flat')
      window.switchDesk('perps')
    })
    await press(page.locator('.gd-guide-rail .gd-guide-face'))
    await press(page.locator('.zahra-guide > summary'))
    await page.locator('.gd-lab-picker select').selectOption('nfts')
    await press(page.locator('.gd-lab-picker button'))
    const lab = page.locator('dialog.gd-lab[open]')
    const link = lab.locator('.gd-people-link')
    await press(lab.locator('.gd-mode-tech'))
    const input = lab.locator('[type=number]').first()
    await input.fill('6')
    await shot('launcher')
    assert.equal(await lab.locator('.gd-lab-head').evaluate(h => h.scrollWidth > h.clientWidth + 2), false)
    await press(link)
    await panel.waitFor()
    await check()
    assert.ok(await find('.pp-art svg').isVisible())
    assert.ok(!await find('canvas').isVisible() && !await find('.pp-replay').isVisible())
    await shot('fallback')
    await page.keyboard.press('Escape')
    await panel.waitFor({state:'detached'})
    assert.ok(await link.evaluate(n => n === document.activeElement))
    assert.equal(await input.inputValue(), '6')
    assert.equal(await lab.locator('.gd-mode-tech').getAttribute('aria-pressed'), 'true')
    await press(lab.locator('.gd-lab-close'))
    await page.evaluate(() => { void window.checkPractical('nfts') })
    await lab.waitFor()
    assert.equal(await lab.locator('.gd-people-link').count(), 0, 'optional rehearsal stays out of graded attempts')
    assert.equal(await lab.locator('.gd-workshop-open').innerText(), 'NFT creator workshop')
    assert.deepEqual(errors, [])
    console.log('PASS', engine, width, theme, tab, '12 branches, focus, storage, no writes, fallback and lab separation')
  } catch (error) {
    console.log(engine, width, theme, errors)
    await shot('error')
    throw error
  } finally { await context.close() }
}
async function run() {
  const { createServer } = await import('vite')
  const server = await createServer({ cacheDir: 'tests/.out/people-' + engine, server: {
    host: '127.0.0.1', port: engine === 'webkit' ? 4964 : 4963, hmr: false, fs: { allow: [process.cwd(), fs.realpathSync('node_modules')] },
  }})
  await server.listen()
  let browser
  try {
    browser = await type.launch({ headless: true, executablePath: engine === 'chromium' ? process.env.CHROMIUM_BIN : type.executablePath(),
      args: engine!=='chromium'?[]:['--disable-dev-shm-usage',...(webgl ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--enable-webgl'] : ['--disable-webgl'])] })
    const origin = new URL(server.resolvedUrls.local[0]).origin
    for (const [w,h,id,tab] of [[320,620,'listening','Listening'],[390,844,'conversation','Conversation'],[1280,800,'speaking','Speaking']]) {
      for (const theme of ['light','dark']) if (!process.env.PEOPLE_CASE || process.env.PEOPLE_CASE===w+'/'+theme) await inspect(browser, origin, w, h, theme, id, tab)
    }
  } finally {
    await browser?.close()
    await server.close()
  }
}
run().catch(e => { console.error(e); process.exitCode = 1 })
