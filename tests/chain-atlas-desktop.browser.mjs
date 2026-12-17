// NODE_ENV=development VERCEL_ENV=preview vite build --outDir dist
// CHROMIUM_PATH=... NODE_PATH=... [BUILD_DIR=dist] [CAPTURE_DIR=...] node tests/chain-atlas-desktop.browser.mjs
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { preview } from 'vite'
const { chromium } = createRequire(import.meta.url)('playwright')
const vite = await preview({ configFile: false, build: { outDir: process.env.BUILD_DIR || 'dist' }, preview: { host: '127.0.0.1', port: 0 } })
const origin = 'http://127.0.0.1:' + vite.httpServer.address().port
const mapOnly = Boolean(process.env.ATLAS_MAP_ONLY)
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH,
  args: ['--disable-dev-shm-usage', '--mute-audio', ...(mapOnly ? ['--disable-webgl'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'])] })
const card = page => page.locator('#gd-modal .ch-card')
const dialog = page => page.locator('#gd-modal')
const measure = page => card(page).evaluate(panel => {
  const dom = selector => panel.querySelector(selector)
  const bounds = node => {
    const r = node.getBoundingClientRect()
    return [r.x, r.y, r.width, r.height].map(Math.round)
  }
  const signature = () => {
    const body = dom('.an-body'), grid = dom('.ch-grid'), facts = dom('.ch-facts'), live = dom('.ch-livebox')
    return {
      panel: bounds(panel), body: bounds(body), head: bounds(dom('.gm-head')), mentor: bounds(dom('.gd-guide-rail')),
      item: bounds(grid?.firstElementChild || dom('.an-sec')),
      grid: grid ? getComputedStyle(grid).gridTemplateColumns.split(/\s+/).length : null,
      rowPairs: facts && !!live ? Math.abs(facts.getBoundingClientRect().top - live.getBoundingClientRect().top) < 1 : null,
      facts: facts ? getComputedStyle(facts).gridTemplateColumns.split(/\s+/).length : null,
      scroll: [panel.scrollHeight > panel.clientHeight, body.scrollHeight > body.clientHeight],
      overflowX: panel.scrollWidth > panel.clientWidth + 1 || body.scrollWidth > body.clientWidth + 1,
      heightSafe: panel.getBoundingClientRect().bottom <= innerHeight + 1,
    }
  }
  const style = [...document.styleSheets].find(s => s.href?.includes('/chains-') && s.href.endsWith('.css'))
  if (!style) throw Error('Could not isolate the compiled Atlas layout stylesheet')
  const after = signature()
  style.disabled = true
  const before = signature()
  style.disabled = false
  return { before, after }
})
const capture = async (page, name) => {
  if (process.env.CAPTURE_DIR) await page.screenshot({ path: join(process.env.CAPTURE_DIR, (mapOnly ? 'map-' : '') + name + '.png') })
}
const open = async (page, touch) => {
  const press = sel => touch ? page.locator(sel).tap() : page.locator(sel).click()
  if (mapOnly) {
    // Same authored lesson link in the real map fallback, which lacks the 3D HUD's direct Atlas action.
    await page.evaluate(() => window.dispatchEvent(new CustomEvent('gd:follow', { detail: 'chains' })))
  } else {
    if (await page.evaluate(() => document.body.classList.contains('rail-shut'))) await press('#rail-toggle')
    await press('#nav-chains')
  }
  await page.getByRole('dialog', { name: 'Chain Atlas', exact: true }).waitFor()
  await page.getByText('BTC $42,000 · +1.2%', { exact: true }).waitFor()
}
const pick = (page, name) => {
  const title = page.getByText(name, { exact: true })
  return dialog(page).locator('.ch-cell').filter({ has: title }).click()
}
try {
  for (const touch of [false, true]) {
    const context = await browser.newContext({ viewport: touch ? { width: 390, height: 844 } : { width: 1024, height: 600 },
      isMobile: touch, hasTouch: touch, serviceWorkers: 'block', reducedMotion: 'reduce' })
    const seen = new Set()
    await context.route('**/*', async route => {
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
    await context.routeWebSocket('**/*', ws => ws.close())
    await context.addInitScript(touch => {
      localStorage.setItem('gd.ui', touch ? 'light' : 'dark')
      localStorage.setItem('gd.lite', 'on')
      localStorage.setItem('gd.voices', 'off')
      localStorage.setItem('gd.tour.v1', '1')
      // Same WebGL scene with fewer software-rendered frames; panels remain interactive.
      window.requestAnimationFrame = cb => window.setTimeout(() => cb(performance.now()), window.__atlasPaintDelay ?? 66)
      window.cancelAnimationFrame = id => window.clearTimeout(id)
    }, touch)
    const page = await context.newPage()
    page.setDefaultTimeout(90000)
    const errors = []; page.on('pageerror', e => errors.push(e.message))
    await page.goto(origin + '/', { waitUntil: 'domcontentloaded' })
    await page.locator('#play').click()
    await page.getByRole('button', { name: /18\+.*Full city/ }).click()
    await page.locator('#menu').waitFor({ state: 'hidden' })
    if (mapOnly) assert(await page.evaluate(() => document.body.classList.contains('flat')), 'actual map fallback game')
    else assert(await page.evaluate(() => { const gl = document.getElementById('view')?.getContext('webgl2'); return !document.body.classList.contains('flat') && gl && !gl.isContextLost() }), 'actual local WebGL game')
    await page.evaluate(() => { window.__atlasPaintDelay = 200 })
    for (const width of touch ? [390] : [1024, 1440]) {
      console.log((mapOnly ? 'Actual map fallback' : 'Actual WebGL') + ' Atlas at ' + width + 'px')
      if (width === 1440) {
        await page.setViewportSize({ width, height: 900 })
        await page.evaluate(() => { document.documentElement.dataset.ui = 'light' })
      }
      await open(page, touch)
      await page.evaluate(() => document.fonts.ready)
      assert.equal(await card(page).locator('.ch-cell').count(), 17)
      await card(page).getByText('$9M locked in apps', { exact: true }).waitFor()
      const list = await measure(page)
      console.log('List', { width, before: list.before.panel[2], after: list.after.panel[2], cols: list.after.grid })
      assert(!list.after.overflowX && list.after.heightSafe)
      if (touch) assert.deepEqual(list.before, list.after, 'phone list matches unmodified geometry')
      else {
        assert.equal(list.before.panel[2], 560)
        assert(list.after.panel[2] >= 940 && list.after.panel[2] <= 1120)
        assert.equal(list.after.grid, width === 1024 ? 3 : 4)
        assert.deepEqual(list.after.scroll, [false, true], 'only the list body scrolls')
        await card(page).locator('.an-body').evaluate(el => { el.scrollTop = el.scrollHeight })
        const scrolled = await measure(page)
        assert.deepEqual(scrolled.after.head, list.after.head, 'close stays in place')
        assert.deepEqual(scrolled.after.mentor, list.after.mentor, 'mentor stays in place')
        await card(page).locator('.an-body').evaluate(el => { el.scrollTop = 0 })
      }
      await capture(page, 'chain-atlas-list-' + width)
      await pick(page, 'Bitcoin')
      await page.getByRole('dialog', { name: 'Bitcoin', exact: true }).waitFor()
      await card(page).getByText('#883,001', { exact: true }).waitFor()
      assert(await card(page).getByText('How it works', { exact: true }).isVisible())
      const detail = await measure(page)
      console.log('Detail', { width, before: detail.before.panel[2], after: detail.after.panel[2], sideBySide: detail.after.rowPairs })
      assert(!detail.after.overflowX && detail.after.heightSafe)
      if (touch) assert.deepEqual(detail.before, detail.after, 'phone detail matches unmodified geometry')
      else {
        assert.equal(detail.before.panel[2], 560)
        assert(detail.after.panel[2] >= 940 && detail.after.panel[2] <= 1040 && detail.after.rowPairs)
        const fills = await card(page).locator('.ch-learn').evaluate(el => {
          const keys = [...el.querySelectorAll('.ch-lesson')].map(b => b.getBoundingClientRect())
          const rowWidth = el.clientWidth - Number.parseFloat(getComputedStyle(el).paddingLeft) - Number.parseFloat(getComputedStyle(el).paddingRight)
          return keys.every(r => r.top === keys[0].top) && keys.at(-1).right - keys[0].left >= rowWidth - 2
        })
        assert(fills, 'lesson buttons fill their complete row')
        const overlaps = await card(page).locator('.an-body').evaluate(el => {
          const blocks = [...el.querySelectorAll(':scope > .an-sec')]
          return blocks.some((box, i) => {
            const next = blocks[i + 2]
            if (!next) return false
            const bottom = Math.max(...[box, ...box.querySelectorAll('p')].map(b => b.getBoundingClientRect().bottom))
            return next.getBoundingClientRect().top < bottom - 1
          })
        })
        assert(!overlaps, 'expanded accordion content stays above the row below it')
      }
      await capture(page, 'chain-atlas-bitcoin-' + width)
      const face = card(page).locator('.gd-coach button[aria-expanded]')
      await face.click()
      assert.equal(await face.getAttribute('aria-expanded'), 'true')
      await face.click()
      await card(page).getByText('Risks to know', { exact: true }).click()
      assert(await card(page).getByText('Big price swings', { exact: false }).isVisible())
      await dialog(page).getByRole('button', { name: '‹ Atlas', exact: true }).click()
      await page.getByRole('dialog', { name: 'Chain Atlas', exact: true }).waitFor()
      console.log('Mentor, Risks and Back passed at ' + width + 'px')
      if (width === 1024) {
        await pick(page, 'Robinhood Chain')
        await page.getByRole('dialog', { name: 'Robinhood Chain', exact: true }).waitFor()
        assert.equal(await card(page).locator('.ch-livebox').count(), 0)
        const noStats = await measure(page)
        assert.equal(noStats.after.facts, 4)
        assert(!noStats.after.overflowX && noStats.after.heightSafe)
        await dialog(page).getByRole('button', { name: '‹ Atlas', exact: true }).click()
        await pick(page, 'Base')
        await page.getByRole('dialog', { name: 'Base', exact: true }).waitFor()
        await card(page).getByText('#883,001', { exact: true }).waitFor()
        const desk = card(page).locator('.ch-keys > button')
        await desk.waitFor()
        assert.match(await desk.textContent(), /Practi[cs]e on Base/i)
        console.log('Base desk button present and non-live Robinhood facts fit')
      }
      if (width === 1440) {
        await pick(page, 'Bitcoin')
        await card(page).locator('button[data-lesson="money"]').click()
        await dialog(page).waitFor({ state: 'hidden' })
        await page.locator('#sheet:not([hidden]) .studio[aria-label="What money is"]').waitFor()
        assert.equal(await page.locator('#sheet-title').textContent(), 'Campus')
      } else {
        await dialog(page).getByRole('button', { name: 'Close', exact: true }).click()
        await dialog(page).waitFor({ state: 'hidden' })
      }
    }
    assert(seen.has('cg-prices') && seen.has('chain-tvl') && seen.has('chain-live:bitcoin'))
    if (!touch) assert(seen.has('chain-live:base'))
    assert.deepEqual(errors, [])
    await context.close()
  }
} finally {
  await browser.close()
  await vite.close()
}
