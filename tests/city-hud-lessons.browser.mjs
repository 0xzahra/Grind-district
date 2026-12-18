// Exercise the unchanged 3D city entry with a fresh or returning guest. Browser
// data only: no analytics, payment, wallet, or account requests are allowed.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'
import { createSave } from '../src/logic.ts'
const { chromium } = createRequire(import.meta.url)('playwright')
const target = process.env.SITE_ORIGIN
const app = target ? null : await preview({ configFile: false, build: { outDir: process.env.BUILD_DIR || 'dist' }, preview: { host: '127.0.0.1', port: 0 } })
const origin = target || 'http://127.0.0.1:' + app.httpServer.address().port
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, proxy: process.env.QA_PROXY ? { server: process.env.QA_PROXY } : undefined, args: ['--disable-dev-shm-usage', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--enable-webgl', '--mute-audio'] })
try {
  const width = Number(process.env.WIDTH || 390)
  const returning = process.env.RETURNING === '1'
  const mobile = width <= 600
  const context = await browser.newContext({ viewport: { width, height: width === 320 ? 568 : mobile ? 844 : 760 }, isMobile: mobile, hasTouch: mobile, reducedMotion: 'reduce', serviceWorkers: 'block' })
  await context.route('**/*', r => {
    const req = r.request(), url = new URL(req.url())
    return url.origin === origin && req.method() === 'GET' && !url.pathname.startsWith('/api/') ? r.continue() : r.abort()
  })
  await context.routeWebSocket('**/*', s => s.close())
  const page = await context.newPage()
  page.setDefaultTimeout(120000)
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  const save = { ...createSave(new Date(), { graphics: 'low' }), seenIntro: true, posX: 0, posZ: 25 }
  if (returning) save.skills.internet = { passed: true, tries: 1 }
  await page.addInitScript(save => {
    Object.entries({ 'gd.guestId': 'city-hud-check', 'gd.tour.v1': '1', 'gd.introSeen': '1', 'gd.lite': 'on', 'gd.voices': 'off', 'gd.music': 'off', 'gd.lang': 'en-GB' }).forEach(([k, v]) => localStorage.setItem(k, v))
    localStorage.setItem('gd.save.v1.guest-city-hud-check', JSON.stringify(save))
    window.requestAnimationFrame = cb => setTimeout(() => cb(performance.now()), document.getElementById('menu')?.hidden ? 400 : 55)
    window.cancelAnimationFrame = id => clearTimeout(id)
    window.hudCourse = []
    window.addEventListener('gd:course', e => window.hudCourse.push(e.detail))
  }, save)
  await page.goto(origin + '/', { waitUntil: 'domcontentloaded' })
  await page.locator('#play').click()
  await page.getByRole('button', { name: /18\+.*Full city/ }).click()
  await page.waitForFunction(() => performance.getEntriesByName('gd:revealed').length)
  assert(await page.evaluate(() => !document.body.classList.contains('flat') && !!document.getElementById('view')?.getContext('webgl2')))
  const noOverlay = async () => assert.equal(await page.locator('#goal, .goal-pill').count(), 0, 'No legacy floating mission card or collapsed Go button')
  await noOverlay()
  console.log('3D city and no floating mission card:', width, returning ? 'returning guest' : 'new guest')
  const lesson = page.locator('#featured-lesson')
  await lesson.waitFor({ state: 'visible' })
  assert.equal(await lesson.textContent(), 'Lessons')
  // The city cover can briefly sit above the HUD as the camera settles.
  await page.waitForFunction(() => {
    const key = document.getElementById('featured-lesson'), rect = key?.getBoundingClientRect()
    return !!rect && key.contains(document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2))
  })
  const b = await page.evaluate(() => {
    const key = document.getElementById('featured-lesson'), online = document.getElementById('online-chip')
    const r = key.getBoundingClientRect(), o = online.getBoundingClientRect()
    const x = r.x + r.width / 2, y = r.y + r.height / 2
    return { x, y, width: r.width, height: r.height, gap: o.x - r.right, right: o.right, hit: key.contains(document.elementFromPoint(x, y)) }
  })
  assert(b.width >= 44 && b.height >= 44 && b.gap >= 4 && b.right <= width + 1 && b.hit, JSON.stringify(b))
  if (mobile) await page.touchscreen.tap(b.x, b.y)
  else { await lesson.focus(); await page.keyboard.press('Enter') }
  const next = returning ? 'money' : 'internet'
  await page.waitForFunction(x => window.hudCourse.includes(x), next)
  await page.locator('#sheet .studio').waitFor({ state: 'visible' })
  assert.match(await page.locator('#sheet').innerText(), returning ? /What money is/i : /What the internet is/i)
  const egress = page.locator('#sheet .studio').getByRole('button', { name: 'Exit lesson', exact: true })
  // The actual player-entering action above uses touch or keyboard. Dispatch
  // this visible exit directly so a software renderer’s animation does not
  // interfere with testing the following Career action.
  await egress.waitFor({ state: 'visible' })
  await egress.dispatchEvent('click')
  await page.locator('#sheet').waitFor({ state: 'hidden' })
  await noOverlay()
  const skillRecord = await page.evaluate(() => JSON.parse(localStorage.getItem('gd.save.v1.guest-city-hud-check')).skills)
  assert.equal(!!skillRecord.internet?.passed, returning)
  assert.equal(!!skillRecord.money?.passed, false)
  // The Career panel still calculates and displays its next-step action on
  // demand. Force that existing route, without modifying progress or firing it.
  await page.evaluate(() => window.dispatchEvent(new CustomEvent('gd:career', { detail: 'courses' })))
  const careerAction = page.locator('#cc-sheet .cr-next')
  await careerAction.waitFor({ state: 'visible' })
  assert.match(await careerAction.innerText(), returning ? /See your course on your CV|Open your certificate/ : /Start your first lesson/)
  await noOverlay()
  assert.deepEqual(errors, [])
  console.log('PASS: Lessons opens the right course, earned progress is intact, Career still offers the next step.')
} finally {
  await browser.close()
  if (app) { app.httpServer.closeAllConnections(); await new Promise(resolve => app.httpServer.close(resolve)) }
}
