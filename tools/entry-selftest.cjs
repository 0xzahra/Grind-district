// Run with Playwright against a local Vite server, e.g. node tools/entry-selftest.cjs http://localhost:5173
const { chromium } = require('playwright')
const assert = require('node:assert/strict')

async function run() {
  const base = new URL(process.argv[2] || 'http://localhost:5173')
  assert(['localhost', '127.0.0.1'].includes(base.hostname), 'Use a local server for the returning-player fixture')
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
  try {
    for (const [suffix, returning] of [['', false], ['?ai=', false], ['', true], ['?ai=1', true], ['?classquiz', false]]) {
      const page = await browser.newPage({
        viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true,
        reducedMotion: 'reduce', serviceWorkers: 'block',
      })
      if (returning) {
        await page.route('**/api/**', r => r.abort())
        await page.addInitScript(() => {
          localStorage.setItem('gd.privy.username', 'preview')
          localStorage.setItem('gd.ui', 'light')
        })
      }
      await page.goto(new URL(suffix, base).href, { waitUntil: 'domcontentloaded' })
      if (suffix === '?ai=1') await page.locator('#menu-back-top').tap()
      if (suffix === '?classquiz') await page.locator('.tq-card .gm-head button').tap()
      const play = page.locator('#entry #play')
      await play.waitFor()
      assert.equal(await page.locator('#menu-home, .en-formats').count(), 0)
      assert.equal(await play.innerText(), returning ? 'Continue' : 'Enter the City')
      assert.equal(await page.locator('.en-signin').isVisible(), !returning)
      assert.equal(await page.locator('.en-session').isVisible(), returning)
      await page.locator('.en-more summary').tap()
      await page.locator('.en-options').waitFor()
      await page.keyboard.press('Escape')
      await page.keyboard.press('Escape')
      assert.equal(await page.locator('.en-options').isVisible(), false)
      assert.equal(await page.locator('#menu-panel').isVisible(), false)
      assert(await play.isVisible())
      const box = await play.boundingBox()
      assert(box.y >= 0 && box.y + box.height <= 568 && box.x >= 0 && box.x + box.width <= 320)
      if (!suffix && !returning) {
        await page.locator('.en-signin').tap()
        await page.locator('#login-dlg .login-x').tap()
        await play.waitFor()
        await play.tap()
        await page.waitForFunction(() => document.querySelector('#play').disabled)
      }
      await page.close()
      console.log('PASS', returning ? 'returning' : 'guest', '/' + suffix)
    }
  } finally {
    await browser.close()
  }
}
run().catch(error => { console.error(error); process.exitCode = 1 })
