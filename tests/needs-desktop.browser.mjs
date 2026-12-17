// Real city browser regression; run against a local built preview, no API or account.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { preview } from 'vite'
import { createSave, money } from '../src/logic.ts'

const { chromium } = createRequire(import.meta.url)('playwright')
const server = await preview({ configFile: false, build: { outDir: process.env.BUILD_DIR || 'dist' }, preview: { host: '127.0.0.1', port: 0 } })
const origin = 'http://127.0.0.1:' + server.httpServer.address().port
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH,
  args: ['--disable-dev-shm-usage', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--enable-webgl', '--mute-audio'] })
const sizes = [[1024, 600, 'dark'], [1440, 900, 'light'], [390, 844, 'light']]
try {
  for (const [width, height, theme] of sizes) {
    if (process.env.NEEDS_WIDTH && width !== Number(process.env.NEEDS_WIDTH)) continue
    const touch = width < 800
    const context = await browser.newContext({ viewport: { width, height }, isMobile: touch, hasTouch: touch,
      colorScheme: theme, reducedMotion: 'reduce', serviceWorkers: 'block' })
    try {
      const errors = []
      await context.route('**/*', route => {
        const req = route.request(), url = new URL(req.url())
        return url.origin === origin && req.method() === 'GET' && !url.pathname.startsWith('/api/') ? route.continue() : route.abort()
      })
      await context.routeWebSocket('**/*', socket => socket.close())
      await context.addInitScript(({ save, theme, hungry }) => {
        localStorage.setItem('gd.ui', theme)
        localStorage.setItem('gd.lang', 'en-GB')
        localStorage.setItem('gd.voices', 'off')
        localStorage.setItem('gd.music', 'off')
        localStorage.setItem('gd.tour.v1', '1')
        localStorage.setItem('gd.lite', 'on')
        localStorage.setItem('gd.guestId', 'needs-browser-fixture')
        const key = 'gd.save.v1.guest-needs-browser-fixture'
        localStorage.setItem(key, JSON.stringify(save))
        localStorage.setItem(key + '.needs', JSON.stringify({ v: { energy: 90, hunger: hungry ? 22 : 86, hygiene: 83, social: 78 }, at: Date.now() }))
        // Reduce load, not rendering fidelity or control behavior, on software GL.
        window.requestAnimationFrame = cb => window.setTimeout(() => cb(performance.now()), 60)
        window.cancelAnimationFrame = id => window.clearTimeout(id)
      }, { save: createSave(new Date(), { graphics: 'low' }), theme, hungry: width === 1024 })
      const page = await context.newPage(), $ = selector => page.locator(selector)
      page.setDefaultTimeout(60000)
      page.on('pageerror', e => errors.push(e.message))
      const press = locator => touch ? locator.tap() : locator.click()
      const capture = async name => {
        if (process.env.CAPTURE_DIR) await page.screenshot({ path: join(process.env.CAPTURE_DIR, width + '-' + theme + '-' + name + '.png') })
      }
      await page.goto(origin, { waitUntil: 'domcontentloaded' })
      await press($('#play'))
      await press(page.getByRole('button', { name: /18\+.*Full city/ }))
      await $('#menu').waitFor({ state: 'hidden' })
      assert.ok(await page.evaluate(() => {
        const gl = document.querySelector('#view')?.getContext('webgl2')
        return !document.body.classList.contains('flat') && gl && !gl.isContextLost()
      }), 'real 3D city')
      await press($('#rail-toggle'))
      await press($('#cc-needs'))
      const panel = $('#cc-sheet:not([hidden])')
      await panel.locator('.nd-hero').waitFor()
      await page.evaluate(() => document.fonts.ready)
      assert.equal(await panel.locator('#cc-sheet-title').textContent(), 'Needs & mood')
      assert.equal(await panel.locator('.nd-words > strong').textContent(), width === 1024 ? 'Hungry' : 'Inspired')
      assert.deepEqual(await panel.locator('.nd-ttop b').allTextContents(), ['Energy', 'Hunger', 'Hygiene', 'Social'])
      assert.deepEqual(await panel.locator('.mz-khead b').allTextContents(), ['Self-transcendence', 'Self-actualisation', 'Esteem', 'Love and belonging', 'Safety', 'Physiological'])
      assert.equal(await panel.locator('.fw-card strong').textContent(), 'Free Will · ' + money(100) + ' in-game')
      assert.match(await panel.locator('.fw-card').textContent(), /Paid from your in-game balance/)
      assert.equal(await panel.getByRole('button', { name: 'Unlock for ' + money(100) + ' in-game', exact: true }).count(), 1)
      if (width === 1024) assert.equal(await panel.getByRole('button', { name: 'Go home', exact: true }).count(), 1)
      else assert.match(await panel.locator('.nd-hero').textContent(), /\+3 reputation/)
      const measure = () => panel.evaluate(el => {
        const body = el.querySelector('#cc-sheet-body'), tiles = [...el.querySelectorAll('.nd-tile')]
        const b = el.getBoundingClientRect(), picture = el.querySelector('.mz-svg').getBoundingClientRect(), key = el.querySelector('.mz-key').getBoundingClientRect()
        const rect = e => { const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(Math.round) }
        return { box: rect(el), hero: rect(el.querySelector('.nd-hero')), tiles: tiles.map(rect),
          key: rect(el.querySelector('.mz-key')), picture: rect(el.querySelector('.mz-svg')),
          contentHeight: body.scrollHeight, xOverflow: body.scrollWidth > body.clientWidth + 1,
          center: Math.round((b.left + b.right) / 2), bottom: Math.round(b.bottom), sideBySide: picture.right < key.left || key.right < picture.left,
          controls: [...el.querySelectorAll('button')].map(e => Math.round(e.getBoundingClientRect().height)) }
      })
      const updated = await measure()
      await capture('after')
      // Reconstruct the baseline without rebuilding or modifying any live files: only
      // the Needs matches in the shared desktop reader media rule are omitted.
      const count = await page.evaluate(() => {
        const replacements = []
        const walk = (parent, desktop = false) => [...parent.cssRules].forEach(rule => {
          if (desktop && rule.selectorText?.includes('.nd-hero')) {
            replacements.push([rule, rule.selectorText])
            rule.selectorText = rule.selectorText.replaceAll('.nd-hero', '.nd-fixture-no-desktop')
          } else if ('cssRules' in rule && rule.cssRules.length) {
            walk(rule, desktop || (!!rule.conditionText?.includes('50rem') && !!rule.conditionText?.includes('64rem')))
          }
        })
        for (const node of document.querySelectorAll('style,link[rel=stylesheet]')) if (node.sheet) walk(node.sheet)
        window.restoreDesktopNeedsFixture = () => replacements.forEach(([r, selector]) => { r.selectorText = selector })
        return replacements.length
      })
      assert.ok(count >= 12, 'removed the exact desktop Needs rules for the comparison')
      const before = await measure()
      await capture('before')
      await page.evaluate(() => window.restoreDesktopNeedsFixture())
      const after = await measure()
      assert.deepEqual(after, updated)
      if (touch) assert.deepEqual(after, before, 'phone geometry unchanged')
      else {
        assert.equal(before.box[2], 360)
        assert.equal(after.box[2], 800)
        assert.equal(after.center, width / 2)
        assert.ok(after.controls.every(h => h >= 44))
        assert.equal(new Set(after.tiles.map(r => r[1])).size, 1)
        assert.ok(after.tiles.every(r => r[2] >= 150))
        assert.ok(after.sideBySide)
        assert.ok(Math.abs(after.picture[1] - after.key[1]) <= 1, 'pyramid and legend begin together')
        assert.ok(after.contentHeight < before.contentHeight, 'desktop pyramid and legend remove vertical stacking')
      }
      assert.ok(!after.xOverflow && after.bottom < height)
      console.log('PASS Needs layout', width, height, theme, JSON.stringify({ before, after }))
      await panel.locator('.nd-foot').scrollIntoViewIfNeeded()
      const visible = await panel.evaluate(el => {
        const outer = el.getBoundingClientRect()
        const back = el.querySelector('#cc-sheet-back').getBoundingClientRect()
        const foot = el.querySelector('.nd-foot').getBoundingClientRect()
        return back.top >= outer.top && back.bottom < outer.bottom && foot.bottom <= outer.bottom + 1
      })
      assert.equal(visible, true, 'end of content and persistent header are both reachable')
      const back = panel.locator('#cc-sheet-back')
      if (touch) await back.tap()
      else { await back.focus(); await back.press('Enter') }
      await panel.waitFor({ state: 'hidden' })
      await press($('#cc-quests'))
      await panel.locator('.qs-list').waitFor()
      assert.equal(Math.round((await panel.boundingBox()).width), touch ? 358 : 704, 'Daily quests did not inherit Needs width')
      assert.equal(await page.evaluate(() => localStorage.getItem('gd.privy.userId')), null)
      assert.deepEqual(errors, [])
      console.log('PASS Needs controls', width, height, theme)
    } finally { await context.close() }
  }
} finally {
  await browser.close()
  server.httpServer.closeAllConnections()
  await new Promise(resolve => server.httpServer.close(resolve))
}
