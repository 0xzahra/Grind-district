// Offline browser harness at the official 600×600 target; not a Meta simulator or hardware test.
// NODE_PATH=... CHROMIUM_PATH=... [BUILD_DIR=dist] [CAPTURE_DIR=...] node tests/glasses-practice.check.mjs
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { preview } from 'vite'
const { chromium } = createRequire(import.meta.url)('playwright')
const vite = await preview({ configFile: false, build: { outDir: process.env.BUILD_DIR || 'dist' }, preview: { host: '127.0.0.1', port: 0 } })
const origin = 'http://127.0.0.1:' + vite.httpServer.address().port
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: ['--disable-dev-shm-usage'] })
const paths = new Set(['/glasses.html','/glasses.css','/glasses.js'])
const stage = '#practice'
const screenshot = async (page, name) => {
  if (process.env.CAPTURE_DIR) await page.screenshot({ path: join(process.env.CAPTURE_DIR, 'glasses-' + name + '.png') })
}
async function test(touch = false) {
  const c = await browser.newContext({ viewport: touch ? { width: 320, height: 568 } : { width: 600, height: 600 },
    deviceScaleFactor: 1, isMobile: touch, hasTouch: touch, serviceWorkers: 'block' })
  try {
    const requests = [], errors = []
    await c.route('**/*', route => {
      const r = route.request(), u = new URL(r.url())
      requests.push(r.url())
      return u.origin === origin && paths.has(u.pathname) && r.method() === 'GET' ? route.continue() : route.abort()
    })
    await c.routeWebSocket('**/*', ws => { requests.push(ws.url()); ws.close() })
    const page = await c.newPage()
    page.on('pageerror', err => errors.push(err.message))
    await page.goto(origin + '/glasses.html')
    const current = () => page.evaluate(() => document.activeElement.textContent)
    const heading = () => page.locator(stage + ' h1').innerText()
    const layout = async () => {
      const result = await page.evaluate(() => ({
        vertical: document.documentElement.scrollHeight - innerHeight,
        horizontal: document.documentElement.scrollWidth - innerWidth,
        clipped: Array.from(document.querySelectorAll('#practice button')).some(el => {
          const r = el.getBoundingClientRect()
          return r.x < 0 || r.y < 0 || r.right > innerWidth || r.height < 44 || r.bottom > innerHeight
        }),
      }))
      assert(result.vertical <= 0 && result.horizontal <= 0 && !result.clipped, JSON.stringify(result))
      await page.getByText('Stay still. Never use while walking or driving.', { exact:true }).waitFor()
    }
    const keys = page.keyboard
    await layout()
    assert.equal(await heading(), 'Scam check')
    await screenshot(page, touch ? 'touch-start' : 'start')
    if (touch) {
      await page.getByRole('button', { name:'Start practice' }).tap()
      await layout()
      await page.getByRole('button', { name:'Close the message' }).tap()
      assert.equal(await page.locator('.kicker').textContent(), 'Safer choice')
      await page.getByRole('button', { name:'Next decision' }).tap()
      await page.getByRole('button', { name:'Stop practice' }).tap()
      assert.equal(await heading(), 'Scam check')
    } else {
      assert.equal(await current(), 'Start practice')
      await keys.press('Enter')
      assert.equal(await heading(), 'Recovery words')
      assert.equal(await current(), 'Share the words')
      await layout()
      await keys.press('ArrowUp')
      assert.equal(await current(), 'Stop practice')
      await keys.press('ArrowLeft')
      assert.equal(await current(), 'Close the message')
      assert.equal(await page.evaluate(()=>getComputedStyle(document.activeElement).outlineWidth),'3px')
      await screenshot(page, 'choice')
      await keys.press('Enter')
      assert.equal(await page.locator('.kicker').textContent(), 'Safer choice')
      await layout()
      await keys.press('Enter')
      assert.equal(await heading(), 'The payment receipt')
      await layout()
      await keys.press('ArrowDown')
      assert.equal(await current(), 'Release the item now')
      await keys.press('Enter')
      assert.equal(await page.locator('.kicker').textContent(), 'Pause and check')
      await screenshot(page, 'feedback')
      await keys.press('Enter')
      assert.equal(await heading(), 'A last-minute reward')
      await keys.press('ArrowRight')
      assert.equal(await current(), 'Open the official site yourself')
      await keys.press('Enter')
      assert.equal(await page.locator('.kicker').textContent(), 'Safer choice')
      await keys.press('Enter')
      assert.equal(await heading(), '2 of 3 safer choices')
      await layout()
      await screenshot(page, 'result')
      await keys.press('Enter')
      assert.equal(await heading(), 'Scam check')
    }
    assert.deepEqual(errors, [])
    assert.deepEqual(new Set(requests.map(url=>new URL(url).pathname)), paths)
    assert(requests.every(url => new URL(url).origin === origin))
    assert.deepEqual(await page.evaluate(()=>[localStorage.length,sessionStorage.length,document.cookie]), [0,0,''])
    console.log(touch ? '320 × 568 touch: safe cue, 44px controls, two decisions and stop' :
      '600 × 600 D-pad: all directions, Enter, decisions and feedback, score and replay; no overflow or network beyond static files')
  } finally { await c.close() }
}
try { await test(); await test(true) } finally { await browser.close(); await vite.close() }
