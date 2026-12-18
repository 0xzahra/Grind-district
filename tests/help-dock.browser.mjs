// Preview-mode development bundle exposes read-only position checks and room entry:
// NODE_ENV=development VERCEL_ENV=preview ./node_modules/.bin/vite build --outDir /tmp/gd-help-dock-build
// BUILD_DIR=/tmp/gd-help-dock-build CHROMIUM_PATH=... NODE_PATH=... node tests/help-dock.browser.mjs
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { preview } from 'vite'
const { chromium } = createRequire(import.meta.url)('playwright')
const vite = await preview({ configFile: false, build: { outDir: process.env.BUILD_DIR || 'dist' }, preview: { host: '127.0.0.1', port: 0 } })
const origin = 'http://127.0.0.1:' + vite.httpServer.address().port
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: ['--disable-dev-shm-usage', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] })
const choose = async (page) => {
  await page.locator('#play').click()
  await page.getByRole('button', { name: /18\+.*Full city/ }).click()
  await page.locator('#menu').waitFor({ state: 'hidden' })
}
const layouts = async (page, label, size, nubSize, camSize, shot = false) => {
  const bounds = await page.evaluate(() => {
    const visible = (el) => el?.getClientRects().length && getComputedStyle(el).visibility === 'visible'
    const rect = (el) => {
      if (!visible(el)) return null
      const { left, right, top, bottom, width, height } = el.getBoundingClientRect()
      const shell = document.elementFromPoint(left + width / 2, top + height / 2)
      return { left, right, top, bottom, width, height, hit: el.contains(shell) }
    }
    const find = (id) => document.getElementById(id)
    return {
      viewport: { width: innerWidth, height: innerHeight },
      count: document.querySelectorAll('#ask-zahra').length,
      help: rect(find('ask-zahra')), stick: rect(find('stick')), nub: rect(find('nub')),
      neighbors: ['cam-toggle', 'shot', 'rail-toggle', 'act'].map(id => [id, rect(find(id))]),
    }
  })
  const { viewport, count, help, stick, nub, neighbors } = bounds
  assert.equal(count, 1)
  assert(help && stick && help.hit && stick.hit, label + ' hit targets: ' + JSON.stringify(bounds))
  assert(stick.width === size && stick.height === size, label + ' walking joystick size')
  assert(nub.width === nubSize && nub.height === nubSize, label + ' thumb key size: ' + JSON.stringify(nub))
  const cam = neighbors.find(([id]) => id === 'cam-toggle')?.[1]
  assert(cam && cam.width === camSize && cam.height === camSize && cam.hit, label + ' camera key size/hit target')
  assert(help.width >= 44 && help.height >= 44, label + ' Help target ≥44px')
  assert(help.left >= 0 && help.top >= 0 && help.right <= viewport.width && help.bottom <= viewport.height)
  assert.equal(stick.left - help.right, 10, label + ' gap')
  assert.equal((help.top + help.bottom) / 2, (stick.top + stick.bottom) / 2, label + ' row')
  const separate = (a, b) => a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom
  for (const [id, other] of neighbors) if (other) {
    assert(separate(help, other), label + ' Help does not overlap ' + id)
    if (size > 116) assert(separate(stick, other), label + ' joystick does not overlap ' + id)
  }
  console.log(label, { gap: stick.left - help.right, help: [help.left, help.top, help.width, help.height], stick: [stick.left, stick.top, stick.width, stick.height], camera: [cam.left, cam.top, cam.width, cam.height], nub: nub.width })
  if (shot && process.env.CAPTURE_DIR) await page.screenshot({ path: join(process.env.CAPTURE_DIR, label + '.png') })
  return bounds
}
const ensureGuide = async (page, mobile) => {
  const help = page.locator('#ask-zahra')
  assert.equal(await help.getAttribute('aria-controls'), 'city-mentor')
  assert.equal(await help.getAttribute('aria-expanded'), 'false')
  if (mobile) await help.tap()
  else { await help.focus(); await page.keyboard.press('Enter') }
  await page.locator('#city-mentor').waitFor({ state: 'visible' })
  assert.equal(await help.getAttribute('aria-expanded'), 'true')
  await page.getByRole('button', { name: 'Close guide' }).click()
  await page.locator('#city-mentor').waitFor({ state: 'hidden' })
  assert.equal(await help.getAttribute('aria-expanded'), 'false')
  assert.equal(await page.evaluate(() => document.activeElement?.id), 'ask-zahra')
}
const actualMove = async (page, move, end) => {
  const prev = await page.evaluate(() => window.__pos())
  try {
    await move()
    await page.waitForFunction((p) => {
      const n = window.__pos()
      return Math.hypot(n.x - p.x, n.z - p.z) > 0.055
    }, prev, { timeout: 25000 })
  } finally { await end() }
}
const joystick = async (context, page, stick, mobile) => {
  const x = stick.left + stick.width / 2, y = stick.top + stick.height / 2
  if (!mobile) return actualMove(page, async () => { await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x, y - 26) }, () => page.mouse.up())
  const cdp = await context.newCDPSession(page)
  const touch = (type, points) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points })
  await actualMove(page, async () => { await touch('touchStart', [{ x, y }]); await touch('touchMove', [{ x, y: y - 27 }]) }, () => touch('touchEnd', []))
  await cdp.detach()
}
const cameraPanel = async page => {
  const button = page.locator('#cam-toggle')
  const panel = page.locator('#cam-panel')
  await button.click()
  await panel.waitFor()
  assert.equal(await button.getAttribute('aria-expanded'), 'true')
  assert(await panel.evaluate(el => {
    const r = el.getBoundingClientRect()
    return r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight
  }), 'camera controls open inside the viewport')
  await button.click()
  await panel.waitFor({ state: 'hidden' })
  await page.locator('#ask-zahra').waitFor({ state: 'visible' })
}
const drive = async page => {
  await page.evaluate(() => window.dispatchEvent(new CustomEvent('gd:ride', {
    detail: { kind: 'car', model: 'tourer', label: 'Local preview test car', mode: 'free', temp: true },
  })))
  await page.waitForFunction(() => document.body.classList.contains('car-drive') && window.__ride?.()?.driving)
  await page.locator('#drive-pedals').waitFor()
  const dims = await page.evaluate(() => ['stick','nub','cam-toggle'].map(id => document.getElementById(id).getBoundingClientRect().width))
  assert.deepEqual(dims, [104, 48, 44], 'driving retains compact steering and camera targets')
  assert(await page.locator('#ask-zahra').isHidden(), 'walking Help does not collide with driving controls')
  await actualMove(page, () => page.keyboard.down('w'), () => page.keyboard.up('w'))
  await page.getByRole('button', { name: 'Get out', exact: true }).click()
  await page.waitForFunction(() => !document.body.classList.contains('car-drive'))
  console.log('actual private test car: compact controls, W accelerated and Get out recovered walking')
}
try {
  for (const mobile of [false, true]) {
    const context = await browser.newContext({ viewport: mobile ? { width: 390, height: 844 } : { width: 1024, height: 640 }, isMobile: mobile, hasTouch: mobile, reducedMotion: 'reduce', serviceWorkers: 'block' })
    await context.route('**/*', r => {
      const url = new URL(r.request().url())
      return url.origin === origin && r.request().method() === 'GET' && !url.pathname.startsWith('/api/') ? r.continue() : r.abort()
    })
    await context.routeWebSocket('**/*', ws => ws.close())
    const page = await context.newPage()
    page.setDefaultTimeout(90000)
    await page.addInitScript(ui => {
      localStorage.setItem('gd.ui', ui)
      localStorage.setItem('gd.lite', 'on')
      localStorage.setItem('gd.voices', 'off')
      localStorage.setItem('gd.tour.v1', '1')
      // Keep the real scene while lowering the load of software WebGL in CI.
      window.requestAnimationFrame = cb => window.setTimeout(() => cb(performance.now()), window.__helpPaintDelay ?? 32)
      window.cancelAnimationFrame = id => window.clearTimeout(id)
    }, mobile ? 'light' : 'dark')
    await page.goto(origin + '/?debugmap', { waitUntil: 'domcontentloaded' })
    await choose(page)
    await page.waitForFunction(() => typeof window.__pos === 'function' && performance.getEntriesByName('gd:revealed').length > 0)
    assert(await page.evaluate(() => !!document.querySelector('#view').getContext('webgl2')))
    await page.evaluate(() => { window.__helpPaintDelay = 90 })
    for (const room of ['street', 'trade']) {
      if (room !== 'street') {
        assert(await page.evaluate(() => window.__enter('trade')))
        await page.waitForFunction(() => document.body.classList.contains('in-room') && window.__bounds?.()?.x === 460)
      }
      const widths = mobile ? [[390, 844, 116, 48, 44]] : [[1024, 640, 144, 56, 52], [1440, 900, 156, 60, 52]]
      for (const [width, height, size, nub, cam] of widths) {
        await page.setViewportSize({ width, height })
        const snap = room === 'street' ? width !== 1440 : width === 1440
        const { stick } = await layouts(page, 'movement-desktop-' + room + '-' + width, size, nub, cam, snap)
        if (width !== 1440) {
          await ensureGuide(page, mobile)
          await cameraPanel(page)
          if (!mobile) await actualMove(page, () => page.keyboard.down('w'), () => page.keyboard.up('w'))
          await joystick(context, page, stick, mobile)
        }
        assert(await page.locator('#city-mentor').isHidden(), room + ' movement does not open Help')
      }
      if (room === 'street' && !mobile) {
        await page.setViewportSize({ width: 1024, height: 640 })
        await page.evaluate(() => {
          document.documentElement.style.setProperty('--gd-right', '23px')
          document.documentElement.style.setProperty('--gd-bottom', '12px')
        })
        await layouts(page, 'movement-desktop-safe-area-1024', 144, 56, 52)
        await page.evaluate(() => {
          document.documentElement.style.removeProperty('--gd-right')
          document.documentElement.style.removeProperty('--gd-bottom')
        })
        await drive(page)
        await layouts(page, 'movement-desktop-walking-restored-1024', 144, 56, 52)
      }
    }
    await context.close()
  }
} finally {
  await browser.close()
  await vite.close()
}
