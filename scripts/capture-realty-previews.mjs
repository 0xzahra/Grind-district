// Build first: NODE_ENV=development VERCEL_ENV=preview vite build --outDir dist
// CHROMIUM_PATH=... NODE_PATH=... [BUILD_DIR=dist] [CAPTURE_DIR=public/assets/realty] node scripts/capture-realty-previews.mjs
// Uses the real local WebGL guest tour and its cinematic camera. No generated/replacement art.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'
import sharp from 'sharp'
import { preview } from 'vite'
const { chromium } = createRequire(import.meta.url)('playwright')
const output = process.env.CAPTURE_DIR || 'public/assets/realty'
await mkdir(output, { recursive: true })
const vite = await preview({ configFile: false, build: { outDir: process.env.BUILD_DIR || 'dist' }, preview: { host: '127.0.0.1', port: 0 } })
const origin = 'http://127.0.0.1:' + vite.httpServer.address().port
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: ['--disable-dev-shm-usage', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] })
const homes = [
  { id: 'duplex', title: 'Garden duplex', yard: [155, 104], views: [
    [[164, 8.7, 111], [149, 2.3, 95.7]], [[137, 9.0, 109], [149, 2.6, 96]],
  ] },
  { id: 'mansion', title: 'Hillside mansion', yard: [153, 160], views: [
    [[128, 18, 172], [150, 5, 149]], [[176, 19, 178], [150, 5.6, 149]],
  ] },
  { id: 'penthouse', title: 'Crown penthouse', views: [
    [[39.5, 31.5, -23], [50, 27, -33.5]], [[36.5, 33, -43], [51, 27.2, -32]],
  ] },
  { id: 'skyhouse', title: 'Sky house', lift: true, views: [
    [[-60, 119, -33], [-78, 109.8, -18]], [[-58, 122, -4], [-77.5, 109.8, -18]],
  ] },
]
try {
  const c = await browser.newContext({ viewport: { width: 768, height: 432 }, reducedMotion: 'reduce', serviceWorkers: 'block' })
  await c.route('**/*', r => {
    const url = new URL(r.request().url())
    return url.origin === origin && r.request().method() === 'GET' && !url.pathname.startsWith('/api/') ? r.continue() : r.abort()
  })
  await c.routeWebSocket('**/*', ws => ws.close())
  const page = await c.newPage()
  page.setDefaultTimeout(90000)
  await page.addInitScript(() => { localStorage.setItem('gd.lite','on'); localStorage.setItem('gd.voices','off') })
  await page.goto(origin + '/?debugmap&time=day', { waitUntil: 'domcontentloaded' })
  await page.locator('#play').click()
  await page.getByRole('button', { name: /18\+.*Full city/ }).click()
  await page.waitForFunction(() => performance.getEntriesByName('gd:revealed').length > 0 && typeof window.__tp === 'function')
  await page.evaluate(() => window.__setGraphics('medium'))
  for (const { id, title, yard, lift, views } of homes) {
    if (process.env.HOME_ONLY && process.env.HOME_ONLY !== id) continue
    console.log('Entering ' + title + ' through Grind Realty…')
    await page.evaluate(() => window.__tp(40, -27.1))
    await page.getByRole('button', { name: 'Browse homes', exact: true }).click()
    await page.getByRole('heading', { name: 'Grind Realty', exact: true }).waitFor()
    await page.locator('.home-card').filter({ hasText: title }).getByRole('button', { name: 'Free viewing' }).click()
    await page.waitForFunction(id => {
      const h = window.__homes?.()
      return h?.inside === id && h.viewing && document.body.classList.contains('in-room') &&
        !document.querySelector('.ride-fade') && !!window.__bounds()
    }, id)
    if (yard) {
      await page.evaluate(([x, z]) => window.__tp(x, z), yard)
      await page.waitForFunction(() => window.__homes().group.children[1].visible)
    }
    if (lift) {
      assert(await page.evaluate(() => {
        const home = window.__homes()
        const use = home.uses().find(h => h.id === 'home-lift-0')?.use
        if (use) { home.turbo = 10; use() }
        return !!use
      }))
      await page.waitForFunction(() => window.__pos().y > 112.5)
      await page.evaluate(() => { window.__homes().turbo = 1 })
    }
    const hud = await page.addStyleTag({ content: 'body > :not(#app), #app > :not(#view) { visibility:hidden!important }' })
    try {
      for (const [i, [position, target]] of views.entries()) {
        if (i > 0 && !process.env.CAPTURE_ALTERNATES) continue
        await page.evaluate(([p,t]) => window.__view(p,t), [position, target])
        await page.waitForFunction(([x,y,z]) => {
          const [cx,cy,cz] = window.__campos()
          return Math.hypot(cx-x,cy-y,cz-z) < 0.04
        }, position)
        const frame = await page.locator('#view').screenshot()
        await sharp(frame).resize(640, 360).webp({ quality: 77, effort: 6 }).toFile(join(output, id + (i ? '-alt' : '') + '.webp'))
        console.log(title + ': actual WebGL view ' + (i + 1))
      }
    } finally {
      await hud.evaluate(el => el.remove())
      await page.evaluate(() => window.__view())
    }
    await page.evaluate(() => document.getElementById('go-home').click())
    await page.waitForFunction(() => window.__homes()?.inside === null && !document.querySelector('.ride-fade'))
  }
} finally {
  await browser.close()
  await vite.close()
}
