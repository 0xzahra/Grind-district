// Local Playwright smoke: node tests/nft-workshop.browser.cjs
// Optional: BROWSER=webkit, CHROMIUM_BIN=/path/to/chromium, NFT_SCREENSHOTS=/path
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const engine = process.env.BROWSER || 'chromium'
const type = require('playwright')[engine]

async function inspect(browser, origin, width, height, theme) {
  const mobile = width < 700
  const context = await browser.newContext({
    viewport: { width, height }, isMobile: mobile, hasTouch: mobile, colorScheme: theme,
    reducedMotion: 'reduce', serviceWorkers: 'block',
  })
  const errors = [], requests = [], writes = []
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
  const dialog = page.locator('.gd-nft[open]')
  const find = selector => dialog.locator(selector)
  const key = label => dialog.getByRole('button', { name: label, exact: true })
  const confirm = find('.nft-confirm')
  const shot = async name => {
    if (process.env.NFT_SCREENSHOTS) {
      fs.mkdirSync(process.env.NFT_SCREENSHOTS, { recursive: true })
      const file = [engine, width, theme, name].join('-') + '.png'
      // Capture the settled state, not the mobile browser’s transient tap flash.
      await page.waitForTimeout(230)
      await page.screenshot({ path: path.join(process.env.NFT_SCREENSHOTS, file) })
    }
  }
  const fit = async () => {
    const state = await dialog.evaluate(node => ({
      ink: getComputedStyle(node).getPropertyValue('--study-ink').trim(),
      headerSafe: node.querySelector('.nft-head').getBoundingClientRect().bottom <= node.querySelector('.nft-body').getBoundingClientRect().top + 1,
      headingInk: getComputedStyle(node.querySelector('h2')).color === getComputedStyle(node).color,
      readableChoices: [...node.querySelectorAll('.nft-choices button')].every(el =>
        el.querySelector('b').getBoundingClientRect().bottom <= el.querySelector('span').getBoundingClientRect().top + 1),
      inBounds: node.getBoundingClientRect().width <= innerWidth && node.getBoundingClientRect().height <= innerHeight,
      noOverflow: [node, node.querySelector('.nft-body'), node.querySelector('footer')].every(part => part.scrollWidth <= part.clientWidth + 1),
      touch: [...node.querySelectorAll('button,summary,input')].every(el =>
        el.matches('.gd-coach-mute[hidden]') ? el.getBoundingClientRect().height === 0 : el.getBoundingClientRect().height >= 44),
    }))
    assert.equal(state.ink, theme === 'dark' ? '#f4efe3' : '#172d24')
    assert.ok(state.headerSafe && state.headingInk && state.readableChoices && state.inBounds && state.noOverflow && state.touch, JSON.stringify(state))
  }
  const choose = async (text, ready, feedback) => {
    const item = find('.nft-choices button').filter({hasText: text})
    await press(item)
    assert.equal(await item.getAttribute('aria-pressed'), 'true')
    assert.equal(await confirm.isEnabled(), ready)
    assert.match(await find('.nft-reply').innerText(), feedback)
    await fit()
  }
  const storage = () => page.evaluate(() => [JSON.stringify(localStorage), JSON.stringify(sessionStorage)])
  try {
    // The public lesson uses the same dock and clips as Campus.
    await page.goto(origin + '/watch.html?lesson=nfts')
    await page.evaluate(t => { document.documentElement.dataset.ui = t }, theme)
    await press(page.locator('.st-tools > summary'))
    const launch = page.locator('.st-tools .gd-workshop-open')
    assert.equal(await launch.innerText(), 'NFT creator workshop')
    assert.ok(!requests.some(x => /\/(?:nft|ai)Workshop/.test(x)), 'defer both workshops until requested')
    const prior = await storage()
    await press(launch)
    await dialog.waitFor()
    assert.equal(await dialog.getAttribute('lang'), 'en')
    assert.equal(await key('Technical details').getAttribute('aria-pressed'), 'false')
    assert.equal(await confirm.isEnabled(), false)
    await fit()
    const face = find('.gd-coach .gd-guide-face')
    const mute = find('.gd-coach .gd-coach-mute')
    assert.ok(await mute.isHidden())
    await press(face)
    assert.ok(await mute.isVisible())
    await fit()
    await press(face)
    assert.ok(await mute.isHidden())
    const guide = find('.gd-coach .gd-coach-copy')
    assert.match(await guide.innerText(), /rights to the artwork/)
    await shot('start')
    await press(key('Technical details'))
    assert.match(await find('.nft-technical').innerText(), /dusk.png/)
    await press(key('Technical details'))
    await press(find('summary'))
    assert.match(await find('details p').innerText(), /soulbound/i)
    await choose('friend', false, /token release/i)
    await choose('own drawing', true, /copyright/i)
    await press(confirm)
    await choose('One gallery', false, /disappears/)
    assert.ok(await find('.nft-missing').isVisible())
    await press(key('Back'))
    assert.equal(await confirm.isEnabled(), true)
    await press(confirm)
    await choose('independent', true, /Pinning/)
    assert.equal(await find('.nft-missing').count(), 0)
    await press(confirm)
    assert.match(await guide.innerText(), /more than one clue/)
    await choose('Approve all', false, /operator/)
    await choose('Base · B', false, /contract/)
    await choose('A · Mint one', true, /buyer/)
    await press(confirm)
    assert.match(await guide.innerText(), /subtract your costs/)
    await choose('Guaranteed', false, /promise/)
    await choose('Kano at dusk', true, /licence/)
    await press(confirm)
    const net = find('.nft-sums > div:last-child b')
    assert.equal(await net.innerText(), '−2.00')
    await press(key('One buyer'))
    assert.equal(await net.innerText(), '7.50')
    assert.ok(await net.evaluate(el => {
      const body = el.closest('.nft-body').getBoundingClientRect()
      const amount = el.getBoundingClientRect()
      return amount.top >= body.top - 1 && amount.bottom <= body.bottom + 1
    }), 'The mentor rail must not cover the updated receipt')
    await fit()
    await shot('receipt')
    await press(key('Try another price'))
    await find('input').focus()
    await page.keyboard.press('Home')
    assert.equal(await find('input').getAttribute('aria-valuetext'), '1 credit')
    await press(confirm)
    assert.equal(await net.innerText(), '−2.00')
    await press(key('One buyer'))
    assert.equal(await net.innerText(), '−1.05')
    await press(key('Done'))
    await dialog.waitFor({state:'detached'})
    await page.waitForFunction(() => document.activeElement?.classList.contains('gd-workshop-open'))
    assert.equal(await page.locator('.st-toggle').getAttribute('data-state'), 'play')
    assert.deepEqual(await storage(), prior)
    assert.deepEqual(writes, [])
    assert.ok(!requests.some(x => /\/aiWorkshop/.test(x)))
    // Open the actual lab from a local Campus harness, preserving the learner's mode and attempt.
    await page.goto(origin + '/tests/mentor.check.html?theme=' + theme)
    await page.waitForFunction(() => window.ready === true)
    await page.evaluate(theme => {
      // Reproduce both timing branches of the optional safety cue on blur.
      const random = Math.random
      Math.random = () => theme === 'light' ? 0.1 : 0.9
      try { void window.checkPractical('nfts') } finally { Math.random = random }
    }, theme)
    const lab = page.locator('.gd-lab[open]')
    await press(lab.locator('.gd-mode-tech'))
    const amount = lab.locator('[type=number]').first()
    await amount.fill('6')
    await press(lab.locator('.gd-workshop-open'))
    await dialog.waitFor()
    assert.equal(await key('Technical details').getAttribute('aria-pressed'), 'true')
    assert.ok(await find('.nft-technical').isVisible())
    await fit()
    await shot('playground')
    await page.keyboard.press('Escape')
    await dialog.waitFor({state:'detached'})
    assert.equal(await lab.locator('.gd-mode-tech').getAttribute('aria-pressed'), 'true')
    assert.equal(await amount.inputValue(), '6')
    await press(lab.locator('.gd-lab-close'))
    await page.waitForFunction(() => document.querySelector('#root output').textContent === 'Left')
    await press(page.getByRole('button', { name: 'Open lesson' }))
    await press(page.locator('.st-tools > summary'))
    assert.equal(await page.locator('.gd-workshop-open').count(), 0)
    assert.deepEqual(errors, [])
    console.log('PASS', engine, width, theme, 'lesson, local price scenarios, focus, lab mode, optional exit, first lesson unaffected')
  } catch (e) {
    console.log(engine, width, theme, errors)
    await shot('error')
    throw e
  } finally { await context.close() }
}
async function run() {
  const { createServer } = await import('vite')
  const server = await createServer({ cacheDir: 'tests/.out/nft-workshop-' + engine, server: {
    host: '127.0.0.1', port: 4933, fs: { allow: [process.cwd(), fs.realpathSync('node_modules')] },
  }})
  await server.listen()
  let browser
  try {
    browser = await type.launch({ headless: true, executablePath: engine === 'chromium' ? process.env.CHROMIUM_BIN : type.executablePath() })
    const origin = new URL(server.resolvedUrls.local[0]).origin
    for (const [w,h] of [[320,620],[390,844],[1280,800]]) {
      for (const theme of ['light','dark']) await inspect(browser, origin, w, h, theme)
    }
  } finally {
    await browser?.close()
    await server.close()
  }
}
run().catch(e => { console.error(e); process.exitCode = 1 })
