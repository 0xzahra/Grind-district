import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || 'playwright')
const base = process.env.BASE_URL || 'http://127.0.0.1:4173'
assert(['localhost','127.0.0.1'].includes(new URL(base).hostname), 'Use a local isolated preview only')
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: ['--no-sandbox'] })
try {
  for (const width of [360, 390, 1280]) {
    const context = await browser.newContext({ viewport: { width, height: 800 }, reducedMotion: 'reduce', serviceWorkers: 'block' })
    await context.route('**/*', route => {
      const req = route.request(), url = new URL(req.url())
      return req.method() === 'GET' && url.origin === new URL(base).origin && !url.pathname.startsWith('/api/')
        ? route.continue() : route.abort()
    })
    const page = await context.newPage()
    await page.goto(base)
    await page.locator('#play').focus()
    await page.keyboard.press('Enter')
    const admission = page.locator('dialog.en-admission[open]')
    if (await admission.count()) {
      assert(await admission.getAttribute('aria-labelledby'))
      await page.keyboard.press('Escape')
      assert.equal(await admission.count(), 0)
      assert.equal(await page.evaluate(() => document.activeElement?.id), 'play')
      await page.locator('#play').focus()
      await page.keyboard.press('Enter')
      await page.getByRole('button', { name: 'Continue as guest' }).focus()
      await page.keyboard.press('Enter')
    }
    const age = page.locator('#age-choice[open]')
    await age.waitFor()
    assert(await age.getAttribute('aria-labelledby'))
    for (let n = 0; n < 8; n++) {
      await page.keyboard.press('Tab')
      assert(await age.evaluate(el => el.contains(document.activeElement)), 'Focus escaped age dialog')
    }
    await page.keyboard.press('Escape')
    assert.equal(await age.count(), 0)
    await page.goto(new URL('/privacy-safety.html', base).href)
    assert.equal(await page.locator('main h1').count(), 1)
    assert(await page.locator('nav[aria-label]').count())
    await context.close()
    console.log('Keyboard and privacy landmarks checked at', width)
  }
} finally { await browser.close() }
