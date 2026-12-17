// NODE_ENV=development VERCEL_ENV=preview vite build --outDir dist
// [BUILD_DIR=dist] CHROMIUM_PATH=... NODE_PATH=... node tests/realty-photos.browser.mjs
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { preview } from 'vite'
const { chromium } = createRequire(import.meta.url)('playwright')
const vite = await preview({ configFile: false, build: { outDir: process.env.BUILD_DIR || 'dist' }, preview: { host: '127.0.0.1', port: 0 } })
const origin = 'http://127.0.0.1:' + vite.httpServer.address().port
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: ['--disable-dev-shm-usage', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] })
const expected = [
  ['duplex', 'Garden duplex', '$9,500'],
  ['mansion', 'Hillside mansion', '$32,000'],
  ['penthouse', 'Crown penthouse', '$48,000'],
  ['skyhouse', 'Sky house', '$90,000'],
]
try {
  for (const mobile of [true, false]) {
    const width = mobile ? 390 : 1024
    const c = await browser.newContext({ viewport: { width, height: mobile ? 844 : 700 }, isMobile: mobile, hasTouch: mobile, reducedMotion: 'reduce', serviceWorkers: 'block' })
    await c.route('**/*', r => {
      const url = new URL(r.request().url())
      return url.origin === origin && r.request().method() === 'GET' && !url.pathname.startsWith('/api/') ? r.continue() : r.abort()
    })
    await c.routeWebSocket('**/*', ws => ws.close())
    const page = await c.newPage()
    page.setDefaultTimeout(90000)
    await page.addInitScript(mobile => { localStorage.setItem('gd.ui', mobile ? 'light' : 'dark'); localStorage.setItem('gd.lite','on'); localStorage.setItem('gd.voices','off') }, mobile)
    const photos = new Set()
    page.on('response', res => {
      const { pathname } = new URL(res.url())
      if (pathname.startsWith('/assets/realty/') && res.ok()) photos.add(pathname)
    })
    await page.goto(origin + '/?debugmap&time=day', { waitUntil: 'domcontentloaded' })
    await page.locator('#play').click()
    await page.getByRole('button', { name: /18\+.*Full city/ }).click()
    await page.waitForFunction(() => performance.getEntriesByName('gd:revealed').length && typeof window.__tp === 'function')
    assert.equal(photos.size, 0, 'no photos requested on game entry')
    await page.evaluate(() => window.__tp(40, -27.1))
    await page.getByRole('button', { name: 'Browse homes', exact: true }).click()
    await page.getByRole('heading', { name: 'Grind Realty', exact: true }).waitFor()
    const catalog = page.locator('.home-catalog')
    const cards = catalog.locator('.home-card')
    assert.equal(await cards.count(), expected.length)
    const initial = await catalog.evaluate(el => {
      const boxes = [...el.children].map(card => card.getBoundingClientRect())
      const panel = el.closest('.sheet-card')
      return { sameRow: boxes[0].top === boxes[1].top, width: panel.getBoundingClientRect().width, overflow: panel.scrollWidth > panel.clientWidth }
    })
    assert.equal(initial.sameRow, !mobile)
    assert(initial.width <= width && !initial.overflow, JSON.stringify(initial))
    if (process.env.CAPTURE_DIR) {
      await page.waitForFunction(() => document.querySelector('.home-photo')?.naturalWidth === 640)
      await page.screenshot({ path: join(process.env.CAPTURE_DIR, 'realty-catalog-' + width + '.png') })
    }
    for (const [i, [id, name, price]] of expected.entries()) {
      const card = cards.nth(i)
      await card.scrollIntoViewIfNeeded()
      const img = card.getByRole('img', { name: new RegExp('^' + name + ':') })
      assert.equal(await img.getAttribute('loading'), 'lazy')
      assert.equal(await img.getAttribute('src'), '/assets/realty/' + id + '.webp')
      await img.evaluate(el => el.decode())
      assert.deepEqual(await img.evaluate(el => [el.naturalWidth, el.naturalHeight]), [640, 360])
      assert.equal(await card.locator('.home-price').textContent(), price)
      assert(await card.getByRole('button', { name: 'Buy · ' + price, exact: true }).isVisible())
      assert(await card.getByRole('button', { name: 'Free viewing' }).isVisible())
    }
    assert.equal(photos.size, expected.length)
    const tabs = page.locator('.homes-tabs')
    await tabs.getByRole('button', { name: 'Styles', exact: true }).click()
    assert(await catalog.isHidden())
    await tabs.getByRole('button', { name: 'Homes', exact: true }).click()
    assert.equal(await cards.count(), expected.length)
    const [id, name] = expected[mobile ? 0 : 3]
    await cards.filter({ hasText: name }).getByRole('button', { name: 'Free viewing' }).click()
    await page.waitForFunction(id => window.__homes?.()?.inside === id && window.__homes().viewing && document.body.classList.contains('in-room'), id)
    assert(await page.locator('#sheet').isHidden())
    console.log(width + 'px: actual Realty opened, 4 labeled WebPs decoded, prices and Styles unchanged, free ' + name + ' viewing reached; sheet width ' + initial.width)
    await c.close()
  }
} finally {
  await browser.close()
  await vite.close()
}
