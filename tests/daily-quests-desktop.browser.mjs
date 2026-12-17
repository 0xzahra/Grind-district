// Optional Playwright check on a local preview build. No external requests or real account.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { preview } from 'vite'
import { createSave, SAVE_KEY } from '../src/logic.ts'

const { chromium } = createRequire(import.meta.url)('playwright')
const server = await preview({ configFile: false, build: { outDir: process.env.BUILD_DIR || 'dist' }, preview: { host: '127.0.0.1', port: 0, open: false } })
const origin = 'http://127.0.0.1:' + server.httpServer.address().port
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH,
  args: ['--disable-dev-shm-usage', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--enable-webgl', '--mute-audio'] })
try {
  for (const [width, height, theme] of [[1024, 720, 'dark'], [1440, 900, 'light'], [390, 844, 'light']]) {
    const touch = width < 800
    console.log('Checking', width, height, theme)
    const context = await browser.newContext({ viewport: { width, height }, isMobile: touch, hasTouch: touch,
      colorScheme: theme, reducedMotion: 'reduce', serviceWorkers: 'block' })
    try {
      const errors = []
      await context.route('**/*', route => {
        const req = route.request(), url = new URL(req.url())
        return url.origin === origin && req.method() === 'GET' && !url.pathname.startsWith('/api/') ? route.continue() : route.abort()
      })
      await context.routeWebSocket('**/*', ws => ws.close())
      const save = createSave(new Date(), { graphics: 'low' })
      save.dailies.lesson = true
      save.streak = 3
      await context.addInitScript(({ key, save, theme }) => {
        localStorage.setItem('gd.ui', theme)
        localStorage.setItem('gd.lang', 'en-GB')
        localStorage.setItem('gd.voices', 'off')
        localStorage.setItem('gd.music', 'off')
        localStorage.setItem(key, JSON.stringify(save))
        localStorage.setItem('gd.tour.v1', '1')
        // Software-rendered CI: run the same 3D city at a reduced frame rate.
        // DOM interactions, quest progress and navigation still run normally.
        window.requestAnimationFrame = cb => window.setTimeout(() => cb(performance.now()), 60)
        window.cancelAnimationFrame = id => window.clearTimeout(id)
      }, { key: SAVE_KEY, save, theme })
      const page = await context.newPage()
      page.setDefaultTimeout(60000)
      page.on('pageerror', error => errors.push(error.message))
      const press = locator => touch ? locator.tap() : locator.click()
      const $ = sel => page.locator(sel)
      await page.goto(origin + '/', { waitUntil: 'domcontentloaded' })
      await press($('#play'))
      await press(page.getByRole('button', { name: /18\+.*Full city/ }))
      await $('#menu').waitFor({ state: 'hidden' })
      assert.equal(await page.evaluate(() => document.body.classList.contains('flat')), false, 'actual 3D city')
      assert.ok(await page.evaluate(() => { const gl = document.querySelector('#view')?.getContext('webgl2'); return gl && !gl.isContextLost() }))
      await press($('#rail-toggle'))
      await press($('#cc-quests'))
      const panel = $('#cc-sheet:not([hidden])')
      await panel.locator('.qs-list').waitFor()
      await page.evaluate(() => document.fonts.ready)
      assert.equal(await panel.locator('#cc-sheet-title').textContent(), 'Daily quests')
      assert.deepEqual(await panel.locator('.qs-text b').allTextContents(),
        ['Pass a course', 'Read the McGrind board', 'Post a bounty', 'Visit the Chain Atlas'])
      assert.match(await panel.locator('.qs-head').textContent(), /1 of 4 done today.*3-day streak/)
      assert.equal(await panel.locator('.qs-bar i').evaluate(el => el.style.width), '25%')
      assert.match(await panel.locator('.qs-row.done').textContent(), /Pass a course.*Done today/)
      assert.equal(await panel.locator('button.qs-go').count(), 3)
      assert.match(await panel.locator('.cc-ctl-note').textContent(), /come back at midnight/)
      const box = await panel.evaluate(el => {
        const rect = el.getBoundingClientRect()
        const list = el.querySelector('.qs-list'), body = el.querySelector('#cc-sheet-body')
        const controls = Array.from(el.querySelectorAll('button'))
        return {
          width: Math.round(rect.width), height: Math.round(rect.height),
          x: Math.round(rect.x), y: Math.round(rect.y),
          columns: getComputedStyle(list).gridTemplateColumns.trim().split(/\s+/).length,
          rows: list.children.length,
          horizontalOverflow: body.scrollWidth > body.clientWidth + 1 || rect.left < 0 || rect.right > innerWidth + 1,
          bottomSafe: rect.bottom <= innerHeight + 1,
          targets: controls.map(b => Math.round(b.getBoundingClientRect().height)),
        }
      })
      if (process.env.CAPTURE_DIR) await page.screenshot({ path: join(process.env.CAPTURE_DIR, width + '-' + theme + '.png') })
      if (!touch && !process.env.GD_CAPTURE_BASELINE) {
        assert.ok(box.width >= 690 && box.width <= 770, 'desktop sheet width')
        assert.equal(box.columns, 2)
        assert.ok(box.height <= 420, 'desktop sheet wraps its content')
        assert.ok(box.targets.every(h => h >= 44), 'desktop Back/Go targets: ' + box.targets.join(', '))
      } else {
        assert.equal(box.columns, 1)
        assert.ok(box.width <= 360, 'phone and baseline retain the compact layout')
      }
      assert.deepEqual([box.horizontalOverflow, box.bottomSafe], [false, true])
      console.log('PASS layout', width, height, theme, JSON.stringify(box))
      await press(panel.locator('#cc-sheet-back'))
      await panel.waitFor({ state: 'hidden' })
      await $('#cc-quests').waitFor()
      await press($('#cc-needs'))
      await panel.locator('.nd-hero').waitFor()
      const needsWidth = (await panel.boundingBox()).width
      if (touch || process.env.GD_CAPTURE_BASELINE) assert.ok(needsWidth <= 360, 'phone and baseline Needs stay compact')
      else assert.ok(needsWidth >= 760 && needsWidth <= 810, 'Desktop Needs has its own dashboard width')
      await press(panel.locator('#cc-sheet-back'))
      await press($('#cc-quests'))
      await panel.locator('.qs-row').first().waitFor()
      if (!process.env.GD_CAPTURE_BASELINE) {
        if (!touch) {
          const go = panel.locator('.qs-row').nth(1).getByRole('button',{ name: 'Go', exact: true })
          await go.focus()
          assert.equal(await go.evaluate(el => el === document.activeElement), true)
          await go.press('Enter')
        } else {
          await press(panel.locator('.qs-row').nth(1).getByRole('button',{ name: 'Go', exact: true }))
        }
        await panel.waitFor({ state: 'hidden' })
        await page.waitForFunction(() => document.body.classList.contains('rail-shut'))
        await page.getByText('You are at McGrind.', { exact: true })
          .or(page.getByRole('dialog', { name: 'Getting to McGrind', exact: true })).first().waitFor()
      }
      console.log('PASS navigation', width)
      assert.deepEqual(errors, [])
    } finally { await context.close() }
  }
} finally {
  await browser.close()
  server.httpServer.closeAllConnections()
  await new Promise(resolve => server.httpServer.close(resolve))
}
