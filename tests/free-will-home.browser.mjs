// NODE_ENV=development VERCEL_ENV=preview vite build
// CHROMIUM_PATH=… NODE_PATH=… node --experimental-strip-types tests/free-will-home.browser.mjs
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { preview } from 'vite'
import { createSave } from '../src/logic.ts'
const { chromium } = createRequire(import.meta.url)('playwright')
const vite = await preview({ configFile: false, build: { outDir: process.env.BUILD_DIR || 'dist' }, preview: { host: '127.0.0.1', port: 0 } })
const origin = 'http://127.0.0.1:' + vite.httpServer.address().port
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: ['--disable-dev-shm-usage', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] })
const slot = 'gd.save.v1.guest-freewill-smoke'
const widths = process.env.WIDTH ? [Number(process.env.WIDTH)] : [320, 390]
const stationary = (a, b) => Math.hypot(a.x - b.x, a.z - b.z) < 0.035
async function trial(width, owned) {
  const context = await browser.newContext({ viewport: { width, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce', serviceWorkers: 'block', locale: 'en-GB' })
  await context.route('**/*', r => {
    const u = new URL(r.request().url())
    return u.origin === origin && r.request().method() === 'GET' && !u.pathname.startsWith('/api/') ? r.continue() : r.abort()
  })
  await context.routeWebSocket('**/*', socket => socket.close())
  const page = await context.newPage()
  page.setDefaultTimeout(75000)
  page.on('pageerror', e => console.warn('Game page:', e.message))
  await page.addInitScript(({ initial, slot, owned }) => {
    localStorage.setItem('gd.lite', 'on')
    localStorage.setItem('gd.voices', 'off')
    localStorage.setItem('gd.introSeen', '1')
    localStorage.setItem('gd.tour.v1', '1')
    localStorage.setItem('gd.travelBy', 'walk')
    localStorage.setItem('gd.guestId', 'freewill-smoke')
    localStorage.setItem(slot, JSON.stringify(initial))
    localStorage.setItem(slot + '.lastSeen', String(Date.now()))
    if (owned) localStorage.setItem(slot + '.freewill', '1')
  }, { initial: { ...createSave(new Date(), { graphics: 'low' }), seenIntro: true, ledger: 300, posX: -27.4, posZ: 24.3 }, slot, owned })
  const pos = () => page.evaluate(() => window.__pos())
  const snapshot = () => page.evaluate(key => {
    const { ledger, toppedUp, xp, reputation, skills, activities, houseClaimed } = JSON.parse(localStorage.getItem(key))
    return { ledger, toppedUp, xp, reputation, skills, activities, houseClaimed, owned: localStorage.getItem(key + '.freewill') }
  }, slot)
  const openCityMenu = () => page.locator('#rail-toggle').evaluate(button => button.click())
  const chooseHomeWalk = async () => {
    await openCityMenu()
    await page.locator('#go-home').evaluate(button => button.click())
    const ride = page.getByRole('dialog', { name: /Getting to/ })
    await ride.getByRole('button', { name: /Walk there/ }).evaluate(button => button.click())
    const start = await pos()
    await page.waitForFunction(at => Math.hypot(window.__pos().x - at.x, window.__pos().z - at.z) > 0.4, start)
  }
  const openLesson = async () => {
    // The same existing event as the user-facing Campus and Featured lesson buttons.
    await page.evaluate(() => window.dispatchEvent(new CustomEvent('gd:course', { detail: 'internet' })))
    const studio = page.locator('#sheet .studio')
    await studio.waitFor()
    assert.match(await studio.locator('.st-place').textContent(), /Campus/i)
    return studio
  }
  try {
    await page.goto(origin + '/?debugmap&time=day', { waitUntil: 'domcontentloaded' })
    await page.locator('#play').tap()
    await page.getByRole('button', { name: /18\+.*Full city/ }).tap()
    await page.waitForFunction(() => performance.getEntriesByName('gd:revealed').length && window.__info?.()?.triangles > 1000 && !document.body.classList.contains('flat'))
    console.log(width + 'px city ready, Free Will ' + (owned ? 'on' : 'off'))
    const before = await snapshot()
    if (width === 320 && owned) {
      await chooseHomeWalk()
      // Add a closed, test-only collision ring around the avatar after taking the real Home route.
      // It changes no game state beyond temporary collision targets in this blocked-network browser.
      const fence = await page.evaluate(() => {
        const { x, z } = window.__pos()
        const blockers = window.__obs()
        const size = 2.9, t = 0.35
        const box = [
          { kind: 'box', x: x - size, z, hx: t, hz: size + t }, { kind: 'box', x: x + size, z, hx: t, hz: size + t },
          { kind: 'box', x, z: z - size, hx: size + t, hz: t }, { kind: 'box', x, z: z + size, hx: size + t, hz: t },
        ]
        window.__freeWillFence = box
        blockers.push(...box)
        return { x, z, size }
      })
      const blockerLesson = await openLesson()
      await page.waitForTimeout(11000)
      const blocked = await pos()
      assert(Math.hypot(blocked.x - fence.x, blocked.z - fence.z) > 0.25, 'avatar should approach the fence')
      assert(Math.abs(blocked.x - fence.x) < fence.size && Math.abs(blocked.z - fence.z) < fence.size, 'the blocked Home path must not teleport')
      assert.deepEqual(await snapshot(), before, 'no paid fallback, reward or progress on a blocked route')
      assert(await blockerLesson.isVisible(), 'a blocked route must not dismiss the current lesson')
      await blockerLesson.locator('.st-exit').evaluate(button => button.click())
      await page.evaluate(() => {
        const blockers = window.__obs()
        for (const proofObstacle of window.__freeWillFence) {
          const index = blockers.indexOf(proofObstacle)
          if (index >= 0) blockers.splice(index, 1)
        }
        delete window.__freeWillFence
        window.__tp(-27.4, 24.3)
      })
      // Start a fresh real walk rather than testing manual input on a route the blockade already stopped.
      await chooseHomeWalk()
      await page.keyboard.down('KeyW')
      await page.waitForTimeout(450)
      await page.keyboard.up('KeyW')
      const pausedLesson = await openLesson()
      const heldByPlayer = await pos()
      await page.waitForTimeout(700)
      assert(stationary(heldByPlayer, await pos()), 'manual takeover must not silently restart the old Home route')
      await pausedLesson.locator('.st-exit').evaluate(button => button.click())
      // Reset only the test player's position to start the complete route from its original place.
      await page.evaluate(() => window.__tp(-27.4, 24.3))
      console.log(width + 'px blocked route had no teleport or charges; player takeover holds the old walk')
    }
    await chooseHomeWalk()
    console.log(width + 'px explicitly chose the free Home route')
    if (owned) {
      await openCityMenu()
      const inControls = await pos()
      await page.waitForFunction(start => Math.hypot(window.__pos().x - start.x, window.__pos().z - start.z) > 0.35, inControls)
      assert.equal(await page.locator('#rail-toggle').getAttribute('aria-expanded'), 'true', 'controls stay open while walking')
    }
    const studio = await openLesson()
    const sheet = page.locator('#sheet')
    const closeLesson = studio.locator('.st-exit')
    console.log(width + 'px lesson opened while moving')
    const inLesson = await pos()
    if (!owned) {
      await page.waitForTimeout(1200)
      assert(stationary(inLesson, await pos()), 'without Free Will the panel must still freeze the city')
      assert.deepEqual(await snapshot(), before, 'unowned fixture gained no rewards or upgrade')
      console.log(width + 'px Free Will off: original pause, no purchase, earnings or progress changes')
      return
    }
    await page.waitForFunction(start => Math.hypot(window.__pos().x - start.x, window.__pos().z - start.z) > 0.35, inLesson)
    assert(await sheet.isVisible(), 'lesson stayed open on the route')
    await closeLesson.focus()
    const arrowReachedCity = await page.evaluate(() => {
      let reachedWindow = false
      const heard = () => { reachedWindow = true }
      window.addEventListener('keydown', heard)
      document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowDown', key: 'ArrowDown', bubbles: true, cancelable: true }))
      window.removeEventListener('keydown', heard)
      return reachedWindow
    })
    assert.equal(arrowReachedCity, false, 'the studio retains its own clip navigation keys')
    await closeLesson.focus()
    await page.keyboard.press('KeyM')
    assert(await studio.isVisible(), 'focused lesson must not switch to City map')
    // Synthetic visibility guard check: not a claim that hidden browser tabs are simulated.
    const hiddenAt = await page.evaluate(() => {
      Object.defineProperty(document, 'hidden', { configurable: true, value: true })
      return window.__pos()
    })
    await page.waitForTimeout(400)
    assert(stationary(hiddenAt, await pos()), 'the route must not move while the page is hidden')
    await page.evaluate(() => { delete document.hidden })
    await closeLesson.evaluate(button => button.click())
    await openCityMenu()
    // Production already exposes this native practice lab through About; do not pull in preview-only menus.
    await page.locator('#nav-settings').evaluate(button => button.click())
    const settings = sheet.locator('details[data-setting=support]')
    await settings.locator('summary').evaluate(button => button.click())
    await settings.getByRole('button', { name: 'About this city' }).evaluate(button => button.click())
    await sheet.getByRole('button', { name: /^Playground/ }).evaluate(button => button.click())
    const playground = page.locator('dialog.gd-lab[open]')
    await playground.waitFor()
    const slider = playground.locator('input[type="range"]').first()
    const sliderBefore = Number(await slider.inputValue())
    await slider.focus()
    await page.keyboard.press('ArrowRight')
    assert(Number(await slider.inputValue()) > sliderBefore, 'the native Playground range keeps its own arrow keys')
    await page.keyboard.press('KeyM')
    assert(await playground.isVisible(), 'city shortcuts may not close the native Playground')
    console.log(width + 'px native Playground open; awaiting house and chair pose')
    const duringPractice = await pos()
    await page.waitForFunction(start => Math.hypot(window.__pos().x - start.x, window.__pos().z - start.z) > 0.35, duringPractice)
    await page.waitForFunction(() => window.__pos().x > 390 && window.__pos().sitting, undefined, { timeout: 210000 })
    assert(await playground.isVisible(), 'arrival and quiet home pose must leave Playground open')
    assert.equal(await page.locator('.room-fade').count(), 0, 'no transition veil may cover the open Playground')
    assert.deepEqual(await snapshot(), before, 'home arrival may not buy, earn, grant progress or unlock anything')
    if (process.env.CAPTURE_DIR) await page.screenshot({ path: join(process.env.CAPTURE_DIR, `free-will-${width}-home-with-playground.png`) })
    await playground.locator('.gd-lab-close').evaluate(button => button.click())
    await playground.waitFor({ state: 'detached' })
    await sheet.getByRole('button', { name: 'Close', exact: true }).first().evaluate(button => button.click())
    const sitting = await pos()
    await page.keyboard.down('KeyW')
    await page.waitForFunction(() => !window.__pos().sitting)
    await page.keyboard.up('KeyW')
    assert(sitting.sitting, 'player control stood the avatar up from the actual starter armchair')
    console.log(width + 'px Free Will on: actual WebGL street/lesson/Playground/home and sitting; no automatic ledger or progress changes')
  } catch (error) {
    if (process.env.CAPTURE_DIR) await page.screenshot({ path: join(process.env.CAPTURE_DIR, `free-will-${width}-${owned}-failure.png`), timeout: 3500 }).catch(() => undefined)
    console.warn('Last city position:', await pos().catch(() => null))
    throw error
  } finally { await context.close() }
}
try {
  for (const width of widths) {
    await trial(width, true)
    if (process.env.ONLY_OWNED !== '1') await trial(width, false)
  }
} finally {
  await browser.close()
  await vite.close()
}
