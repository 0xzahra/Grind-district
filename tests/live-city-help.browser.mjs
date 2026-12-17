// NODE_ENV=development vite build --outDir dist
// BUILD_DIR=dist CHROMIUM_PATH=... NODE_PATH=... node tests/live-city-help.browser.mjs
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'
const { chromium } = createRequire(import.meta.url)('playwright')
const map = Boolean(process.env.GD_HELP_MAP)
const server = await preview({ configFile: false, build: { outDir: process.env.BUILD_DIR || 'dist' }, preview: { host: '127.0.0.1', port: 0 } })
const origin = 'http://127.0.0.1:' + server.httpServer.address().port
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH,
  args: ['--disable-dev-shm-usage', '--mute-audio', ...(map ? ['--disable-webgl'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'])] })
try {
  for (const phone of map ? [true] : [false, true]) {
    const width = phone ? 390 : 1024
    const context = await browser.newContext({ viewport: { width, height: phone ? 844 : 640 }, isMobile: phone, hasTouch: phone,
      colorScheme: phone ? 'light' : 'dark', reducedMotion: 'reduce', serviceWorkers: 'block' })
    let featureReads = 0
    let questionWrites = 0
    await context.route('**/*', async r => {
      const req = r.request()
      const url = new URL(req.url())
      if (url.origin !== origin) return r.abort()
      if (url.pathname === '/api/profile' && url.searchParams.get('op') === 'ask-zahra') questionWrites++
      if (url.pathname === '/api/track' && url.searchParams.get('op') === 'features') {
        featureReads++
        return phone ? r.abort() : r.fulfill({ json: { askZahra: true } })
      }
      return req.method() === 'GET' && !url.pathname.startsWith('/api/') ? r.continue() : r.abort()
    })
    await context.routeWebSocket('**/*', ws => ws.close())
    const page = await context.newPage()
    page.setDefaultTimeout(90000)
    await page.addInitScript(phone => {
      localStorage.setItem('gd.ui', phone ? 'light' : 'dark')
      localStorage.setItem('gd.lite', 'on')
      localStorage.setItem('gd.voices', 'off')
      localStorage.setItem('gd.tour.v1', '1')
      window.requestAnimationFrame = cb => window.setTimeout(() => cb(performance.now()), window.__helpFrameDelay ?? 33)
      window.cancelAnimationFrame = id => window.clearTimeout(id)
    }, phone)
    const press = async el => {
      if (phone) await el.tap()
      else { await el.focus(); await page.keyboard.press('Enter') }
    }
    const face = page.locator('#ask-zahra')
    const panel = page.locator('#city-mentor')
    await page.goto(origin + '/?debugmap', { waitUntil: 'domcontentloaded' })
    assert(await face.isHidden(), 'Help stays out of the title screen')
    await page.locator('#play').click()
    await page.getByRole('button', { name: /18\+.*Full city/ }).click()
    await page.locator('#menu').waitFor({ state: 'hidden' })
    await face.waitFor({ state: 'visible' })
    await page.evaluate(() => { window.__helpFrameDelay = 100; window.__setGraphics?.('low') })
    assert.equal(await page.evaluate(() => document.body.classList.contains('flat')), map)
    if (!map) assert(await page.evaluate(() => {
      const gl = document.querySelector('#view')?.getContext('webgl2')
      return gl && !gl.isContextLost()
    }), 'actual guest WebGL city')
    assert.equal(await face.count(), 1)
    assert.equal(await face.locator('.azh-tag').textContent(), 'Help')
    assert.equal(await face.getAttribute('aria-controls'), 'city-mentor')
    if (map) {
      assert.equal(await face.evaluate(el => el.parentElement?.classList.contains('cc-heading')), true)
    } else {
      const layout = await page.evaluate(() => {
        const get = id => document.getElementById(id).getBoundingClientRect()
        const h = get('ask-zahra'), j = get('stick')
        const overlaps = ['cam-toggle', 'shot', 'rail-toggle'].some(id => {
          const k = get(id)
          return h.left < k.right && h.right > k.left && h.top < k.bottom && h.bottom > k.top
        })
        return { gap: j.left - h.right, centers: h.top + h.height / 2 === j.top + j.height / 2,
          stick: j.width, hit: h.width, overlap: overlaps, visible: h.left >= 0 && h.right <= innerWidth && h.bottom <= innerHeight }
      })
      assert.deepEqual(layout, { gap: 10, centers: true, stick: 116, hit: 44, overlap: false, visible: true })
      console.log(width + 'px actual WebGL: one 44px Help, 10px left of unchanged 116px Move')
    }
    await press(face)
    await panel.waitFor()
    assert.equal(await face.getAttribute('aria-expanded'), 'true')
    assert.match(await panel.locator('strong').textContent(), map ? /City map/ : /In the city/)
    assert.match(await panel.getByRole('status').textContent(), /first lesson|interactive demo/)
    await press(panel.getByRole('button', { name: 'Another tip' }))
    assert.match(await panel.getByRole('status').textContent(), map ? /play money/ : phone ? /Drag the stick/ : /W, A, S and D/)
    if (phone) {
      assert(await panel.locator('button[aria-label="Ask Zahra about Web3"]').isHidden())
      await press(panel.getByRole('button', { name: 'Close guide' }))
    } else {
      await page.keyboard.press('Escape')
    }
    await panel.waitFor({ state: 'hidden' })
    assert.equal(await face.getAttribute('aria-expanded'), 'false')
    assert.equal(await page.evaluate(() => document.activeElement?.id), 'ask-zahra')
    assert.equal(questionWrites, 0, 'local Help never calls Ask service')
    if (!map && !phone) {
      await press(face)
      const ask = panel.getByRole('button', { name: 'Ask Zahra about Web3' })
      await ask.waitFor()
      await press(ask)
      const legacy = page.getByRole('dialog', { name: 'Ask Zahra', exact: true })
      await legacy.waitFor()
      assert(await face.isHidden(), 'only the existing optional Ask dialog is visible')
      await press(legacy.getByRole('button', { name: 'Close', exact: true }))
      await face.waitFor({ state: 'visible' })
      assert.equal(questionWrites, 0, 'opening Ask does not send a question')
      assert.equal(featureReads, 1, 'the existing feature flag is read once')
    }
    if (!map) {
      assert(await page.evaluate(room => window.__enter?.(room), phone ? 'trade' : 'yours'))
      await page.waitForFunction(() => document.body.classList.contains('in-room') && !document.querySelector('.room-fade'))
      await press(face)
      await panel.waitFor()
      assert.match(await panel.locator('strong').textContent(), phone ? /Trading floor/ : /At home/)
      assert.match(await panel.getByRole('status').textContent(), phone ? /practice order/ : /laptop/)
    }
    console.log(width + 'px ' + (map ? 'map' : '3D') + ': local tips, keyboard/tap, focus, no Ask writes' + (map ? '' : ', room transition'))
    await context.close()
  }
} finally {
  await browser.close()
  await server.close()
}
