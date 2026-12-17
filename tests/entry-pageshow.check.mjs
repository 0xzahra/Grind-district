// Run after npm run build: CHROMIUM_PATH=/path/to/chromium node tests/entry-pageshow.check.mjs
// Slow only an image request; leave the browser in charge of load, pageshow and the menu tap.
import { createRequire } from 'node:module'
import { preview } from 'vite'
import assert from 'node:assert/strict'
const { chromium } = createRequire(import.meta.url)('playwright')
const server = await preview({ configFile: false, preview: { host: '127.0.0.1', port: 0, open: false } })
const origin = 'http://127.0.0.1:' + server.httpServer.address().port
let browser
try {
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH,
    ignoreDefaultArgs: ['--disable-back-forward-cache'], args: ['--mute-audio'] })
  const c = await browser.newContext({
    viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true,
    serviceWorkers: 'block', reducedMotion: 'reduce',
  })
  const gate = Promise.withResolvers()
  let waiting = 0
  await c.route('**/*', async r => {
    const u = new URL(r.request().url())
    if (u.origin !== origin || r.request().method() !== 'GET' || u.pathname.startsWith('/api/')) return r.abort()
    if (u.pathname === '/brand/logo-new.webp') { waiting++; await gate.promise }
    return r.continue()
  })
  await c.routeWebSocket('**/*', ws => ws.close())
  const p = await c.newPage()
  p.setDefaultTimeout(18000)
  const errors = []
  p.on('pageerror', e => errors.push(e.message))
  await p.addInitScript(() => {
    window.shows = []
    addEventListener('pageshow', e => window.shows.push({
      persisted: e.persisted, open: document.querySelector('#entry .en-more')?.open,
    }))
  })
  const menu = p.locator('#entry .en-more')
  const tap = () => menu.locator('summary').tap()
  const isOpen = () => menu.evaluate(el => el.open)
  const shows = () => p.evaluate(() => window.shows)
  try {
    await p.goto(origin, { waitUntil: 'domcontentloaded' })
    await menu.waitFor()
    assert.ok(waiting > 0, 'the logo request must be in flight')
    await tap()
    assert.equal(await isOpen(), true)
    assert.deepEqual(await shows(), [], 'the test must tap before the initial pageshow')
  } finally { gate.resolve() }
  await p.waitForFunction(() => window.shows.length === 1)
  assert.deepEqual(await shows(), [{ persisted: false, open: true }])
  assert.equal(await isOpen(), true, 'initial pageshow must not close an open More menu')
  console.log('PASS: an early tap survives the actual first pageshow')
  await p.goto(origin + '/how-it-works.html')
  await p.evaluate(() => history.back())
  await menu.waitFor()
  await p.waitForFunction(() => window.shows.length > 0)
  const returned = await shows()
  if (returned.at(-1).persisted) {
    assert.deepEqual(returned, [{ persisted: false, open: true }, { persisted: true, open: true }])
    assert.equal(await isOpen(), false, 'a restored lobby must not retain a stale open menu')
    console.log('PASS: native back/forward cache restoration closes More')
  } else {
    // Chromium headless shell disables BFCache. Also check the actual browser reload
    // and exercise the persisted transition handler explicitly on the fresh lobby.
    assert.deepEqual(returned, [{ persisted: false, open: false }])
    await tap()
    assert.equal(await isOpen(), true)
    await p.evaluate(() => dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })))
    assert.equal(await isOpen(), false, 'the BFCache handler must close a stale menu')
    console.log('PASS: ordinary history return and simulated persisted pageshow (no BFCache hit)')
  }
  await tap()
  await p.locator('#entry .en-links a[href="/stats.html"]').waitFor()
  assert.deepEqual(errors, [])
  console.log('PASS: More reopens and retains the Stats shortcut')
} finally {
  await browser?.close()
  await server.close()
}
