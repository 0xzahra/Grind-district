// Build locally with NODE_ENV=development VERCEL_ENV=preview vite build before running this 3D smoke.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { preview } from 'vite'
const { chromium } = createRequire(import.meta.url)('playwright')
const vite = await preview({ configFile: false, build: { outDir: process.env.BUILD_DIR || 'dist' }, preview: { host: '127.0.0.1', port: 0 } })
const origin = 'http://127.0.0.1:' + vite.httpServer.address().port
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: ['--disable-dev-shm-usage', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] })
const before = process.env.EXPECT_BASELINE === '1'
const slot = 'gd.save.v1.guest-realty-fixture'
const storeKey = slot + '.homes'
const widths = process.env.WIDTH ? [Number(process.env.WIDTH)] : [320, 390]
const categories = ['Homes', 'Styles', 'Floors', 'Furniture', 'Luxury']
try {
  for (const width of widths) {
    const context = await browser.newContext({ viewport: { width, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce', serviceWorkers: 'block' })
    await context.route('**/*', r => {
      const url = new URL(r.request().url())
      return url.origin === origin && r.request().method() === 'GET' && !url.pathname.startsWith('/api/') ? r.continue() : r.abort()
    })
    await context.routeWebSocket('**/*', ws => ws.close())
    const page = await context.newPage()
    page.on('pageerror', error => console.warn('Game page error: ' + error.message))
    page.setDefaultTimeout(60000)
    await page.addInitScript(({ width }) => {
      localStorage.setItem('gd.ui', width === 320 ? 'dark' : 'light')
      localStorage.setItem('gd.lite', 'on')
      localStorage.setItem('gd.voices', 'off')
      localStorage.setItem('gd.guestId', 'realty-fixture')
    }, { width })
    try {
      await page.goto(origin + '/?debugmap&time=day', { waitUntil: 'domcontentloaded' })
      await page.locator('#play').tap()
      await page.getByRole('button', { name: /18\+.*Full city/ }).tap()
      await page.waitForFunction(() => performance.getEntriesByName('gd:revealed').length && typeof window.__tp === 'function' && window.__info?.()?.triangles > 1000)
      const sheet = page.locator('#sheet .realty-sheet')
      const tabs = sheet.locator('.homes-tabs')
      const section = label => tabs.getByRole('button', { name: label, exact: true })
      const goRealty = async () => {
        await page.evaluate(() => window.__tp(40, -27.1))
        await page.getByRole('button', { name: 'Browse homes', exact: true }).evaluate(button => button.click())
        await sheet.getByRole('heading', { name: 'Grind Realty', exact: true }).waitFor()
      }
      const visit = async (id, name, viewing) => {
        await sheet.locator('.home-card').filter({ has: page.getByText(name, { exact: true }) }).getByRole('button', { name: viewing ? 'Free viewing' : 'Go home', exact: true }).evaluate(button => button.click())
        await page.waitForFunction(({ id, viewing }) => window.__homes?.()?.inside === id && window.__homes().viewing === viewing && document.body.classList.contains('in-room') && window.__info?.()?.triangles > 1000, { id, viewing })
        // Invoke the actual city and HUD controls after entering the 3D rooms. Playwright's
        // compositor-based actionability checks can stall over the SwiftShader canvas.
        const homeStyle = page.locator('#home-hud').getByRole('button', { name: viewing ? 'Try a look' : 'Styles', exact: true })
        await homeStyle.waitFor()
        await homeStyle.evaluate(el => el.click())
        await sheet.waitFor()
      }
      const take = async suffix => {
        if (process.env.CAPTURE_DIR) await page.screenshot({ path: join(process.env.CAPTURE_DIR, `realty-${width}-${suffix}.png`) })
      }
      const layout = () => tabs.evaluate(row => {
        const box = row.getBoundingClientRect()
        const buttons = [...row.querySelectorAll('button')].map(el => {
          const b = el.getBoundingClientRect()
          const text = document.createRange(); text.selectNodeContents(el)
          return { label: el.textContent, h: b.height, y: b.top, inside: b.left >= box.left - 1 && b.right <= box.right + 1,
            wholeLabel: text.getBoundingClientRect().height < 18 && text.getBoundingClientRect().width <= b.width }
        })
        return { buttons, scrolls: row.scrollWidth > row.clientWidth }
      })
      const verifyTabs = async (outside, selected) => {
        const geometry = await layout()
        assert.deepEqual(geometry.buttons.map(b => b.label), outside ? [...categories, 'Outside'] : categories)
        assert(!geometry.scrolls, JSON.stringify(geometry))
        assert(geometry.buttons.every(b => b.h >= 44 && b.inside && b.wholeLabel), JSON.stringify(geometry))
        assert.equal(new Set(geometry.buttons.map(b => b.y)).size, width === 320 && outside ? 2 : 1)
        assert.equal(await section(selected).getAttribute('aria-pressed'), 'true')
        assert.equal(await tabs.getByRole('button', { pressed: true }).count(), 1)
      }
      await goRealty()
      if (before) {
        const box = await layout()
        assert(box.scrolls && box.buttons.some(b => !b.inside), JSON.stringify(box))
        await section('Outside').tap()
        await sheet.getByText(/The outside kit is for the garden duplex/).waitFor()
        assert.equal(await sheet.locator('.kit-row').count(), 0)
        await take('before')
        console.log(width + 'px baseline: category row overflows and unowned Outside opens no options')
        continue
      }
      console.log(width + 'px guest categories')
      await verifyTabs(false, 'Homes')
      await sheet.getByText(/Outside kit is available once you own/).waitFor()
      await section('Furniture').focus()
      await section('Furniture').press('Enter')
      assert(await section('Furniture').evaluate(el => document.activeElement === el))
      for (const item of ['Styles', 'Floors', 'Furniture', 'Luxury', 'Homes']) {
        await section(item).tap()
        await verifyTabs(false, item)
      }
      // Only fixture state changes ownership, never the purchase path or any user/account save.
      console.log(width + 'px fixture ownership')
      await page.waitForFunction(slot => typeof JSON.parse(localStorage.getItem(slot) || '{}').ledger === 'number', slot)
      await page.evaluate(({ storeKey, slot }) => {
        localStorage.setItem(storeKey, JSON.stringify({ owned: ['duplex', 'mansion', 'penthouse'], out: {} }))
        window.__realtyBefore = JSON.parse(localStorage.getItem(slot) || '{}').ledger
      }, { storeKey, slot })
      await section('Styles').tap()
      await section('Homes').tap()
      await verifyTabs(true, 'Homes')
      console.log(width + 'px duplex')
      await visit('duplex', 'Garden duplex', false)
      await section('Outside').tap()
      await verifyTabs(true, 'Outside')
      await sheet.getByText(/Your garden duplex/).waitFor()
      assert.equal(await sheet.locator('.kit-row').count(), 2, 'the duplex retains wall finishes and roof choices')
      await sheet.getByRole('button', { name: /^wall colou?r: sage$/i }).evaluate(button => button.click())
      assert(await sheet.locator('.lamp-dot.on[aria-label$=": Sage"]').isVisible())
      assert.deepEqual(await page.evaluate(key => JSON.parse(localStorage.getItem(key)).out, storeKey), {
        duplex: { finish: 'plaster', colour: 0xb9c7ae, roof: 'flat', glass: false },
      })
      if (process.env.CAPTURE_DIR) await take('duplex')
      await section('Homes').tap()
      console.log(width + 'px mansion')
      await visit('mansion', 'Hillside mansion', false)
      await section('Outside').tap()
      await sheet.getByText(/Your hillside mansion/).waitFor()
      assert.equal(await sheet.locator('.kit-row').count(), 1, 'the mansion retains only its genuine options')
      assert(await sheet.getByText(/roof is its terrace/).isVisible())
      await section('Homes').tap()
      console.log(width + 'px penthouse')
      await visit('penthouse', 'Crown penthouse', false)
      await verifyTabs(false, 'Homes')
      await sheet.getByText(/This home has a fixed exterior/).waitFor()
      assert.equal(await sheet.locator('.kit-row').count(), 0, 'the eligible fallback must not be edited from an ineligible home')
      await take('ineligible')
      console.log(width + 'px sky house')
      await visit('skyhouse', 'Sky house', true)
      await verifyTabs(false, 'Homes')
      const saved = await page.evaluate(({ storeKey, slot }) => ({
        owned: JSON.parse(localStorage.getItem(storeKey)).owned,
        out: Object.keys(JSON.parse(localStorage.getItem(storeKey)).out),
        ledger: JSON.parse(localStorage.getItem(slot) || '{}').ledger,
        original: window.__realtyBefore,
      }), { storeKey, slot })
      assert.deepEqual(saved.owned, ['duplex', 'mansion', 'penthouse'])
      assert.deepEqual(saved.out, ['duplex'])
      assert.equal(saved.ledger, saved.original)
      console.log(width + 'px: real WebGL city/access; compact categories, valid duplex/mansion kit, fixed penthouse/sky house, free swatch retained')
    } catch (err) {
      if (process.env.CAPTURE_DIR) await page.screenshot({ path: join(process.env.CAPTURE_DIR, `realty-${width}-failure.png`), timeout: 3000 }).catch(() => undefined)
      throw err
    } finally { await context.close() }
  }
} finally {
  await browser.close()
  await vite.close()
}
