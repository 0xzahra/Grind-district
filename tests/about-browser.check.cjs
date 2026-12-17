// Run after npm run build: node tests/about-browser.check.cjs
// Optional Playwright Chromium (or CHROMIUM_BIN). The app uses its low-graphics
// fallback here so CI does not need a GPU. Only files from dist can be loaded.
const assert = require('node:assert/strict')
const { existsSync } = require('node:fs')
const path = require('node:path')
const { chromium } = require('playwright')

const root = path.resolve('dist')
const local = 'https://city.test'
const address = '0xb022b646724e3db39ec7b725de95b37e2a971a27'

async function check(browser, width, height, theme) {
  const mobile = width < 800
  const ctx = await browser.newContext({
    viewport: { width, height }, hasTouch: mobile, isMobile: mobile,
    serviceWorkers: 'block', reducedMotion: 'reduce', colorScheme: theme,
  })
  await ctx.routeWebSocket('**/*', socket => socket.close())
  await ctx.route('**/*', route => {
    const request = route.request(), url = new URL(request.url())
    const file = path.join(root, url.pathname === '/' ? 'index.html' : url.pathname)
    if (url.origin !== local || request.method() !== 'GET' || url.pathname.startsWith('/api/')
        || !file.startsWith(root + path.sep) || !existsSync(file)) return route.abort()
    return route.fulfill({ path: file })
  })
  const page = await ctx.newPage()
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  const find = selector => page.locator(selector)
  const tap = target => mobile ? target.tap() : target.click()
  await page.addInitScript(theme => {
    localStorage.setItem('gd.ui', theme)
    for (const key of ['gd.firstEntry', 'gd.introSeen', 'gd.welcomed']) localStorage.setItem(key, '1')
  }, theme)
  await page.goto(local, { waitUntil: 'domcontentloaded' })
  await tap(find('#play'))
  await tap(find('#age-choice button').filter({ hasText: '18+' }))
  await find('#menu').waitFor({ state: 'hidden', timeout: 70000 })
  if (await page.evaluate(() => document.body.classList.contains('rail-shut'))) await tap(find('#rail-toggle'))
  await tap(find('#nav-settings'))
  await tap(find('[data-setting="support"] > summary'))

  await page.evaluate(() => {
    window.walletCalls = 0
    Object.defineProperty(window, 'ethereum', { value: { request: () => { window.walletCalls++ } } })
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: async value => {
      if (window.blockCopy) throw new Error('denied')
      window.contents = value
    } } })
  })
  async function checkLinks() {
    const site = find('.creator-site'), tip = find('.creator-tip'), info = find('.creator-info')
    assert.equal(await site.getAttribute('href'), 'https://0xzahra.github.io')
    assert.equal(await site.getAttribute('rel'), 'noopener noreferrer')
    assert.equal(await tip.getAttribute('aria-expanded'), 'false')
    assert.equal(await info.isVisible(), false)
    await tap(tip)
    assert.equal(await tip.getAttribute('aria-expanded'), 'true')
    assert.match(await info.innerText(), /ETH or native USDC on Base mainnet/)
    assert.match(await info.innerText(), /no game credit/)
    assert.equal(await info.locator('a,form').count(), 0)
    assert.equal(await find('.creator-address').textContent(), address)
    assert.ok(await find('.gd-founder').evaluate(group => group.scrollWidth <= group.clientWidth &&
      [...group.querySelectorAll('button,a')].every(key => key.getBoundingClientRect().height >= 44)))
    await page.evaluate(() => { window.blockCopy = false; window.contents = null })
    await tap(find('.creator-copy'))
    assert.equal(await page.evaluate(() => window.contents), address)
    assert.match(await find('.creator-status').innerText(), /No payment sent/)
    await page.evaluate(() => { window.blockCopy = true; window.contents = null })
    await tap(find('.creator-copy'))
    assert.match(await find('.creator-status').innerText(), /Copy blocked/)
    assert.equal(await page.evaluate(() => window.contents), null)
    assert.equal(await find('.creator-address').evaluate(node => getComputedStyle(node).userSelect), 'all')
    await tap(tip)
    assert.equal(await info.isVisible(), false)
    assert.equal(await page.evaluate(() => window.walletCalls), 0)
  }

  await checkLinks()
  const about = find('[data-setting="support"] button.ghost')
  assert.equal(await about.textContent(), 'About the game')
  await tap(about)
  assert.equal(await find('#sheet-title').textContent(), 'About the game')
  assert.match(await find('.district-cover').innerText(), /Web3 learning game/)
  assert.match(await find('.district-cover').innerText(), /without an account or wallet/)
  assert.match(await find('.district-start').innerText(), /New to Web3/)
  assert.match(await find('.district-start').innerText(), /Non-technical needs no code/)
  assert.match(await find('.district-start').innerText(), /Technical to work with exact inputs/)
  assert.deepEqual(await find('.district-stop strong').allTextContents(), ['Campus', 'Playground', 'Profile', 'City map'])
  assert.ok(await find('.about-city').evaluate(node => node.scrollWidth <= node.clientWidth))
  await tap(find('.district-rules summary'))
  assert.match(await find('.district-rules').innerText(), /play money/)
  assert.match(await find('.district-rules').innerText(), /optionally mint an eligible certificate on Base/)
  await tap(find('.district-rules summary'))
  await checkLinks()
  for (const title of ['Campus', 'City map', 'Profile']) {
    await tap(find('.district-stop').filter({ hasText: title }))
    assert.equal(await find('#sheet-title').textContent(), title)
    await tap(find('#sheet .sheet-head button').last())
    await tap(find('#nav-settings'))
    await tap(find('[data-setting="support"] > summary'))
    await tap(find('[data-setting="support"] button.ghost'))
  }
  await tap(find('.district-stop').filter({ hasText: 'Playground' }))
  await find('dialog.gd-lab[open]').waitFor()
  assert.deepEqual(errors, [])
  await ctx.close()
  console.log('PASS', width, theme, 'About, Support, portfolio, copy/denied, no wallet calls, all four routes')
}

;(async () => {
  assert.ok(existsSync(path.join(root, 'index.html')), 'Run npm run build first')
  const browser = await chromium.launch({
    headless: true, executablePath: process.env.CHROMIUM_BIN, args: ['--disable-webgl', '--mute-audio'],
  })
  try {
    await check(browser, 320, 640, 'dark')
    await check(browser, 390, 844, 'light')
  } finally { await browser.close() }
})().catch(e => { console.error(e); process.exitCode = 1 })
