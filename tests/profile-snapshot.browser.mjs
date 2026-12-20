// The real guest Profile route, with deterministic on-device fixtures only.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)('playwright')
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: ['--disable-dev-shm-usage', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--enable-webgl', '--mute-audio'],
})
const server = await preview({ configFile: false, build: { outDir: process.env.BUILD_DIR || 'dist' }, preview: { host: '127.0.0.1', port: 0, open: false } })
const origin = 'http://127.0.0.1:' + server.httpServer.address().port
const slot = 'gd.save.v1.guest-profile-snapshot'
const run = async ({ w, h, mobile = false, theme, recorded }) => {
  const context = await browser.newContext({
    viewport: { width: w, height: h }, isMobile: mobile, hasTouch: mobile, colorScheme: theme,
    timezoneId: 'Africa/Lagos', locale: 'en-GB', reducedMotion: 'reduce', serviceWorkers: 'block',
  })
  const page = await context.newPage(), issues = []
  try {
    await context.route('**/*', route => {
      const req = route.request(), url = new URL(req.url())
      return req.method() === 'GET' && url.origin === origin && !url.pathname.startsWith('/api/')
        ? route.continue() : route.abort()
    })
    await context.routeWebSocket('**/*', ws => ws.close())
    await page.clock.setFixedTime(new Date('2026-12-20T12:00:00+01:00'))
    page.setDefaultTimeout(45000)
    page.on('pageerror', err => issues.push(err.message))
    await page.addInitScript(({ theme, recorded, slot }) => {
      localStorage.setItem('gd.ui', theme)
      localStorage.setItem('gd.lang', 'en-GB')
      localStorage.setItem('gd.guestId', 'profile-snapshot')
      if (recorded) {
        const hours = Array(24).fill(0); hours[14] = 20
        localStorage.setItem('gd.persona.v1:' + slot, JSON.stringify({
          v: 1, since: Date.now() - 20 * 86400000, lastSeen: Date.now(), hours,
          days: [4, 3, 3, 3, 3, 2, 2], active: ['2026-12-18', '2026-12-19'],
          spot: { buys: 18, sells: 15, sellsAtProfit: 11, sellsAtLoss: 4, dips: 6, recovered: 5, big: 16, alt: 2,
            sizes: [.2, .2, .3, .15], holds: [40, 90, 200, 240, 333, 400, 450] },
        }))
        localStorage.setItem(slot + '.birthday', '11-09')
      }
    }, { theme, recorded, slot })
    const hit = e => mobile ? e.tap() : e.click()
    await page.goto(origin + '/', { waitUntil: 'domcontentloaded' })
    await hit(page.locator('#play'))
    await hit(page.getByRole('button', { name: /18\+.*Full city/ }))
    await page.locator('#menu').waitFor({ state: 'hidden' })
    assert.ok(await page.evaluate(() => {
      const gl = document.querySelector('#view')?.getContext('webgl2')
      return gl && !gl.isContextLost()
    }), 'enter the existing 3D city')
    await hit(page.locator('#rail-toggle'))
    await hit(page.locator('#nav-profile'))
    const pane = page.locator('.profile-folio')
    const disclosure = pane.locator('details[data-profile-section="persona"]')
    await hit(disclosure.locator(':scope > summary'))
    const persona = disclosure.locator('.persona')
    const moreTraits = persona.locator('.ps-snapshot-more')
    assert.equal(await moreTraits.evaluate(e => e.open), false)
    assert.equal(await persona.locator(':scope > .ps-snapshot-list > details').count(), recorded ? 3 : 0)
    if (recorded) {
      assert.match(await persona.locator('.ps-title').innerText(), /Day trader|Practice trader|Trader/i)
      const featured = persona.locator(':scope > .ps-snapshot-list > details').first()
      assert.equal(await featured.locator('.ps-snapshot-evidence').isVisible(), false)
      assert.match(await featured.locator('.ps-snapshot-confidence').innerText(), /confidence/)
      await hit(featured.locator('summary'))
      assert.equal(await featured.evaluate(e => e.open), true)
      assert.match(await featured.locator('.ps-snapshot-evidence').innerText(), /Held through 5 dips.*of 6/i)
      await hit(featured.locator('summary'))
    } else {
      assert.equal(await persona.locator('.ps-title').innerText(), 'Your play so far')
      assert.equal(await persona.locator('.ps-snapshot-confidence:visible').count(), 0, 'never display guessed confidence')
    }
    assert.match(await persona.innerText(), /Nothing is uploaded/)
    if (process.env.CAPTURE_DIR && recorded) {
      await persona.locator('.ps-snapshot-hero').scrollIntoViewIfNeeded()
      await page.screenshot({ path: join(process.env.CAPTURE_DIR, `persona-${theme}-${w}.png`) })
    }
    await hit(moreTraits.locator(':scope > summary'))
    const unread = moreTraits.locator('details').filter({ hasText: 'Not read yet' }).first()
    await hit(unread.locator('summary'))
    assert.ok((await unread.locator('.ps-snapshot-unlock').innerText()).length > 10)
    await hit(moreTraits.locator(':scope > summary'))
    const cal = disclosure.locator('.cal-card')
    const snapshot = cal.locator('.cal-snapshot')
    await snapshot.locator('.cal-snapshot-title').waitFor()
    assert.deepEqual(await snapshot.locator(':scope > ul time').evaluateAll(rows => rows.map(row => row.dateTime)), ['2027-01-03', '2027-05-22'])
    assert.match(await snapshot.innerText(), /first block.*2009/)
    assert.match(await snapshot.innerText(), /10,000 BTC bought two pizzas/)
    assert.equal(await snapshot.getByText('Earth Day', { exact: true }).isVisible(), false)
    const other = snapshot.locator('details')
    assert.equal(await other.evaluate(e => e.open), false)
    const rows = await other.locator('time').evaluateAll(list => list.map(e => e.dateTime))
    assert.equal(rows.length, 6)
    assert.deepEqual(rows, [...rows].sort())
    if (mobile) await hit(other.locator(':scope > summary'))
    else {
      await other.locator(':scope > summary').focus()
      await page.keyboard.press('Enter')
    }
    await snapshot.getByText('Earth Day', { exact: true }).waitFor()
    assert.match(await other.innerText(), /environment/)
    await hit(other.locator(':scope > summary'))
    if (recorded) {
      assert.equal(await cal.getByRole('combobox', { name: 'Birth month' }).inputValue(), '11')
      assert.equal(await cal.getByRole('combobox', { name: 'Birth day' }).inputValue(), '9')
      await cal.getByText('For fun only.', { exact: true }).waitFor()
    }
    await cal.getByRole('combobox', { name: 'Birth month' }).selectOption('2')
    await cal.getByRole('combobox', { name: 'Birth day' }).selectOption('12')
    await hit(cal.getByRole('button', { name: recorded ? 'Update' : 'Save birthday', exact: true }))
    assert.equal(await page.evaluate(slot => localStorage.getItem(slot + '.birthday'), slot), '02-12')
    assert.equal(await cal.locator('select').count(), 2, 'no year is collected')
    for (const width of [w, ...(mobile ? [] : [1440])]) {
      await page.setViewportSize({ width, height: h })
      const fit = await pane.evaluate(root => {
        const els = [...root.querySelectorAll('.persona, .ps-snapshot-trait, .cal-snapshot, .profile-snapshot-summary')]
          .filter(e => e.getClientRects().length)
        return { over: [root, ...els].filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.className),
          tap: els.filter(e => e.tagName === 'SUMMARY').map(e => Math.round(e.getBoundingClientRect().height)) }
      })
      assert.deepEqual(fit.over, [], `no horizontal overflow at ${width} px`)
      assert.ok(fit.tap.length && fit.tap.every(height => height >= 44), 'all disclosure targets are at least 44 px')
      if (process.env.CAPTURE_DIR) {
        await snapshot.scrollIntoViewIfNeeded()
        await page.screenshot({ path: join(process.env.CAPTURE_DIR, `snapshot-${theme}-${width}.png`) })
      }
      console.log('PASS', width, h, theme, recorded ? 'real trait fixture' : 'fresh guest', fit)
    }
    assert.deepEqual(issues, [])
  } finally { await context.close() }
}

try {
  await run({ w: 320, h: 568, mobile: true, theme: 'light', recorded: false })
  await run({ w: 390, h: 844, mobile: true, theme: 'dark', recorded: true })
  await run({ w: 1024, h: 768, theme: 'light', recorded: true })
} finally {
  await browser.close()
  await server.close()
}
