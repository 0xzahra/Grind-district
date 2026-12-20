// Exact local build: npm run build, then CHROMIUM_PATH=... node tests/panels-desktop-width.browser.mjs.
// Use PANELS_ATLAS_FALLBACK=1 to check the Atlas route shared by the overhead map.
// A synthetic local guest, intercepted read-only ticker responses, and no live API or WebSocket traffic.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { preview } from 'vite'
import { createSave, money, todayTasks } from '../src/logic.ts'
import { CAFE_NAME } from '../src/cafeFlag.ts'

const { chromium } = createRequire(import.meta.url)('playwright')
const server = await preview({ configFile: false, build: { outDir: process.env.BUILD_DIR || 'dist' }, preview: { host: '127.0.0.1', port: 0, open: false } })
const origin = 'http://127.0.0.1:' + server.httpServer.address().port
const mapOnly = process.env.PANELS_ATLAS_FALLBACK === '1'
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH,
  args: ['--disable-dev-shm-usage', '--mute-audio', ...(mapOnly ? ['--disable-webgl'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--enable-webgl'])] })
const context = await browser.newContext({ viewport: { width: 1024, height: 600 },
  reducedMotion: 'reduce', colorScheme: 'dark', serviceWorkers: 'block' })
const seen = new Set(), errors = []
const save = createSave(new Date(), { graphics: 'low' })
save.dailies.lesson = true
save.streak = 3
try {
  await context.route('**/*', route => {
    const req = route.request(), url = new URL(req.url())
    if (url.origin !== origin || req.method() !== 'GET') return route.abort()
    if (url.pathname === '/api/track') {
      const op = url.searchParams.get('op')
      if (op === 'cg-prices') { seen.add(op); return route.fulfill({ json: { prices: { bitcoin: { usd: 42000, chg: 1.2 } } } }) }
      if (op === 'chain-tvl') { seen.add(op); return route.fulfill({ json: { tvl: { bitcoin: 9000000 } } }) }
      if (op === 'chain-live') { seen.add(op + ':' + url.searchParams.get('c')); return route.fulfill({ json: { height: 883001, at: 1730000000 } }) }
    }
    return url.pathname.startsWith('/api/') ? route.abort() : route.continue()
  })
  await context.routeWebSocket('**/*', socket => socket.close())
  await context.addInitScript(save => {
    for (const [key, value] of Object.entries({ 'gd.ui': 'dark', 'gd.lang': 'en-GB', 'gd.voices': 'off',
      'gd.music': 'off', 'gd.tour.v1': '1', 'gd.lite': 'on', 'gd.guestId': 'panel-width-fixture' })) localStorage.setItem(key, value)
    const key = 'gd.save.v1.guest-panel-width-fixture'
    localStorage.setItem(key, JSON.stringify(save))
    localStorage.setItem(key + '.needs', JSON.stringify({ v: { energy: 90, hunger: 22, hygiene: 83, social: 78 }, at: Date.now() }))
    // Keep the same WebGL render and interaction paths at a CI-friendly frame rate.
    window.requestAnimationFrame = cb => window.setTimeout(() => cb(performance.now()), window.panelPaintDelay ?? 80)
    window.cancelAnimationFrame = id => window.clearTimeout(id)
  }, save)
  const page = await context.newPage()
  const devtools = await context.newCDPSession(page)
  page.setDefaultTimeout(60000)
  page.on('pageerror', e => errors.push(e.message))
  const $ = s => page.locator(s), sheet = $('#cc-sheet:not([hidden])'), atlas = $('#gd-modal .ch-card')
  const dialog = name => page.getByRole('dialog', { name, exact: true })
  const enter = async (selector, marker) => {
    if (mapOnly && selector === '#nav-chains') {
      // Same authored Atlas link from Campus lessons in the overhead map.
      await page.evaluate(() => window.dispatchEvent(new CustomEvent('gd:follow', { detail: 'chains' })))
    } else {
      if (await page.evaluate(() => document.body.classList.contains('rail-shut'))) await $('#rail-toggle').click()
      await $(selector).click()
    }
    await $(marker).waitFor()
  }
  const capture = async (size, name) => {
    if (process.env.CAPTURE_DIR) await page.screenshot({ path: join(process.env.CAPTURE_DIR, (mapOnly ? 'map-' : '') + size + '-' + name + '.png'), timeout: 60000 })
  }
  const measure = (loc, type) => loc.evaluate((el, type) => {
    const $ = s => el.querySelector(s)
    const rect = n => {
      const r = n.getBoundingClientRect()
      return [r.x, r.y, r.width, r.height].map(Math.round)
    }
    const columns = n => getComputedStyle(n).gridTemplateColumns.trim().split(/\s+/).length
    const sample = () => {
      const body = $('#cc-sheet-body, .an-body'), grid = $('.qs-list, .nd-tiles, .ch-grid, .ch-facts')
      const h = $('header, .gm-head'), back = $('#cc-sheet-back, .gm-key'), pic = $('.mz-svg'), legend = $('.mz-key')
      const bounds = el.getBoundingClientRect(), controls = el.querySelectorAll(type === 'quests' ? 'button' : '#cc-sheet-back, .nd-go, .fw-card button, .gm-head button')
      return { box: rect(el), head: rect(h), back: rect(back), grid: rect(grid), columns: columns(grid),
        body: rect(body), contentHeight: body.scrollHeight, vertical: body.scrollHeight > body.clientHeight,
        outerScroll: el.scrollHeight > el.clientHeight, safe: bounds.left >= 0 && bounds.right <= innerWidth + 1 && bounds.bottom <= innerHeight + 1,
        overflow: el.scrollWidth > el.clientWidth + 1 || body.scrollWidth > body.clientWidth + 1,
        firstTile: rect(grid.firstElementChild), targets: [...controls].map(n => rect(n)[3]),
        pair: pic ? pic.getBoundingClientRect().right < legend.getBoundingClientRect().left : $('.ch-livebox') ? rect($('.ch-livebox'))[1] === rect(grid)[1] : null,
      }
    }
    const after = sample()
    const replaced = []
    const atlasCss = type.startsWith('atlas') ? [...document.styleSheets].find(s => s.href?.includes('/chains-') && s.href.endsWith('.css')) : null
    if (type.startsWith('atlas')) {
      assertStyle(atlasCss, 'compiled Chain Atlas stylesheet')
      atlasCss.disabled = true
    } else {
      // Temporarily neutralise only the newly added desktop panel rules, not the whole stylesheet.
      for (const s of document.styleSheets) for (const rule of s.cssRules) {
        if (!rule.conditionText?.includes('50rem') || !rule.conditionText.includes('any-pointer')) continue
        if (![...rule.cssRules].some(r => r.style?.getPropertyValue('--wellness-sheet-width'))) continue
        for (const r of rule.cssRules) if (/\.qs-|\.nd-hero/.test(r.selectorText || '')) {
          replaced.push([r, r.selectorText])
          r.selectorText = ':not(*)'
        }
      }
      assertStyle(replaced.length >= 15, 'compiled Daily quests/Needs desktop rules')
    }
    const before = sample()
    if (atlasCss) atlasCss.disabled = false
    else for (const [rule, selector] of replaced) rule.selectorText = selector
    return { before, after }
    function assertStyle(ok, name) { if (!ok) throw Error('Cannot isolate ' + name) }
  }, type)
  console.log('Opening the exact local build', origin)
  await page.goto(origin, { waitUntil: 'domcontentloaded' })
  await $('#play').click()
  await page.getByRole('button', { name: /18\+.*Full city/ }).click()
  await $('#menu').waitFor({ state: 'hidden' })
  if (mapOnly) assert(await page.evaluate(() => document.body.classList.contains('flat')), 'real overhead fallback city')
  else assert(await page.evaluate(() => {
    const gl = document.querySelector('#view')?.getContext('webgl2')
    return !document.body.classList.contains('flat') && gl && !gl.isContextLost()
  }), 'real WebGL city')
  await page.evaluate(() => { window.panelPaintDelay = 150 })
  for (const [width, height, theme] of [[1024, 600, 'dark'], [1440, 900, 'light'], [390, 844, 'light']]) {
    const mobile = width < 800
    const done = width === 1024 ? 1 : 2
    console.log('Measuring the rendered city panels at', width, height, theme)
    await page.setViewportSize({ width, height })
    if (mobile) {
      await devtools.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 })
      assert(await page.evaluate(() => matchMedia('(pointer: coarse)').matches), 'touch emulation is active')
    }
    await page.evaluate(theme => { document.documentElement.dataset.ui = theme }, theme)
    let quests, needs
    if (!mapOnly) {
      await enter('#cc-quests', '#cc-sheet:not([hidden]) .qs-list')
      await page.evaluate(() => document.fonts.ready)
      assert.equal(await sheet.locator('#cc-sheet-title').textContent(), 'Daily quests')
      assert.deepEqual(await sheet.locator('.qs-text b').allTextContents(), todayTasks(save).map(x => x.label))
      assert.match(await sheet.locator('.qs-head').textContent(), new RegExp(done + ' of .* done today.*3-day streak'))
      assert.equal(await sheet.locator('.qs-bar i').evaluate(el => el.style.width), Math.round(100 * done / todayTasks(save).length) + '%')
      assert.match(await sheet.locator('.qs-row.done').first().textContent(), /Pass a course.*Done today/)
      quests = await measure(sheet, 'quests')
      verify(quests, { before: 360, after: 704, columns: 2 })
      assert.equal(await sheet.locator('.qs-row').filter({ hasText: CAFE_NAME }).getByRole('button', { name: 'Go', exact: true }).count(), 1)
      console.log('Verified quests', width, quests.before.box[2], quests.after.box[2])
      await capture(width, 'quests')
      await closeSheet()
      await enter('#cc-needs', '#cc-sheet:not([hidden]) .nd-hero')
      assert.equal(await sheet.locator('#cc-sheet-title').textContent(), 'Needs & mood')
      assert.equal(await sheet.locator('.nd-words > strong').textContent(), 'Hungry')
      assert.deepEqual(await sheet.locator('.nd-ttop b').allTextContents(), ['Energy', 'Hunger', 'Hygiene', 'Social'])
      assert.equal(await sheet.getByRole('button', { name: 'Unlock for ' + money(100) + ' in-game', exact: true }).count(), 1)
      assert.equal(await sheet.getByRole('button', { name: 'Go home', exact: true }).count(), 1)
      needs = await measure(sheet, 'needs')
      verify(needs, { before: 360, after: 800, columns: 4 })
      if (!mobile) assert(needs.after.pair && needs.after.contentHeight < needs.before.contentHeight, 'pyramid and legend share a row')
      const back = await sheet.locator('#cc-sheet-back').boundingBox()
      await sheet.locator('.nd-foot').scrollIntoViewIfNeeded()
      assert.deepEqual(await sheet.locator('#cc-sheet-back').boundingBox(), back, 'back remains fixed while Needs scrolls')
      console.log('Verified Needs', width, needs.before.box[2], needs.after.box[2])
      await capture(width, 'needs')
      await closeSheet()
    }

    await enter('#nav-chains', '#gd-modal .ch-card .ch-grid')
    await dialog('Chain Atlas').waitFor()
    await atlas.getByText('BTC $42,000 · +1.2%', { exact: true }).waitFor()
    await atlas.getByText('$9M locked in apps', { exact: true }).waitFor()
    assert.equal(await atlas.locator('.ch-cell').count(), 17)
    const list = await measure(atlas, 'atlas-list')
    verify(list, { before: 560, after: width === 1024 ? 992 : 1120, columns: width === 1024 ? 3 : 4 })
    if (!mobile) {
      assert(list.after.vertical && !list.after.outerScroll)
      await atlas.locator('.an-body').evaluate(el => { el.scrollTop = el.scrollHeight })
      assert.deepEqual((await measure(atlas, 'atlas-list')).after.head, list.after.head, 'Atlas close remains fixed on scroll')
      await atlas.locator('.an-body').evaluate(el => { el.scrollTop = 0 })
    }
    console.log('Verified Atlas list', width, list.before.box[2], list.after.box[2])
    await capture(width, 'atlas-list')
    await atlas.locator('.ch-cell').filter({ has: page.getByText('Bitcoin', { exact: true }) }).click()
    await dialog('Bitcoin').waitFor()
    await atlas.getByText('#883,001', { exact: true }).waitFor()
    await atlas.getByText('Risks to know', { exact: true }).click()
    assert(await atlas.getByText('Big price swings', { exact: false }).isVisible())
    const detail = await measure(atlas, 'atlas-detail')
    verify(detail, { before: 560, after: width === 1024 ? 992 : 1040, columns: 2 })
    if (!mobile) {
      assert(detail.after.pair, 'live blocks and facts align')
      const noOverlap = await atlas.locator('.an-body').evaluate(el => [...el.querySelectorAll(':scope > .an-sec')].every((n, i, ns) =>
        !ns[i + 2] || n.getBoundingClientRect().bottom <= ns[i + 2].getBoundingClientRect().top + 1))
      assert(noOverlap, 'expanded detail text does not overlap the next row')
    }
    const mentor = atlas.locator('.gd-coach button[aria-expanded]')
    const expanded = await mentor.getAttribute('aria-expanded')
    await mentor.click()
    assert.notEqual(await mentor.getAttribute('aria-expanded'), expanded)
    await mentor.click()
    assert.equal(await mentor.getAttribute('aria-expanded'), expanded)
    await capture(width, 'atlas-detail')
    await atlas.getByRole('button', { name: '‹ Atlas', exact: true }).click()
    await dialog('Chain Atlas').waitFor()
    console.log('PASS', width, height, theme, { quests: pair(quests), needs: pair(needs), atlas: pair(list), detail: pair(detail) })
    if (width === 1440) {
      await atlas.locator('.ch-cell').filter({ has: page.getByText('Bitcoin', { exact: true }) }).click()
      await atlas.locator('button[data-lesson=money]').click()
      await dialog('Bitcoin').waitFor({ state: 'hidden' })
      await $('#sheet:not([hidden]) .studio[aria-label="What money is"]').waitFor()
      await $('#sheet .studio').getByRole('button', { name: 'Exit lesson', exact: true }).click()
      await $('#sheet').waitFor({ state: 'hidden' })
    } else await atlas.getByRole('button', { name: 'Close', exact: true }).click()

    function verify(result, expected) {
      const { before, after } = result
      assert(!after.overflow && after.safe, JSON.stringify(result))
      if (mobile) assert.deepEqual(after, before, 'phone geometry is unchanged')
      else {
        assert.equal(before.box[2], expected.before)
        assert.equal(after.box[2], expected.after)
        assert.equal(after.columns, expected.columns)
        assert(after.targets.every(h => h >= 44), JSON.stringify(after))
      }
    }
    function pair(result) { return result && [result.before.box[2], result.after.box[2], result.after.columns] }
    async function closeSheet() {
      const back = sheet.locator('#cc-sheet-back')
      if (mobile) await back.click()
      else { await back.focus(); await back.press('Enter') }
      await sheet.waitFor({ state: 'hidden' })
    }
  }
  if (!mapOnly) {
    await enter('#cc-quests', '#cc-sheet:not([hidden]) .qs-list')
    await sheet.locator('.qs-row').filter({ hasText: CAFE_NAME }).getByRole('button', { name: 'Go', exact: true }).click()
    await sheet.waitFor({ state: 'hidden' })
    await page.waitForFunction(() => document.body.classList.contains('rail-shut'))
    await page.getByText('You are at ' + CAFE_NAME + '.', { exact: true })
      .or(page.getByRole('dialog', { name: 'Getting to ' + CAFE_NAME, exact: true }))
      .or($('#sheet:not([hidden])').getByRole('button', { name: 'I’ve read today’s board', exact: true })).first().waitFor()
  }
  assert(seen.has('cg-prices') && seen.has('chain-tvl') && seen.has('chain-live:bitcoin'))
  assert.equal(await page.evaluate(() => localStorage.getItem('gd.privy.userId')), null)
  assert.deepEqual(errors, [])
  console.log('PASS ' + (mapOnly ? 'overhead Atlas lesson route' : 'quest Go destination and Atlas lesson route') + '; isolated guest/API fixture only')
} finally {
  await context.close()
  await browser.close()
  await server.close()
}
