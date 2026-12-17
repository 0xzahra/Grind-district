// Build the base and candidate with NODE_ENV=development VERCEL_ENV=preview.
// BASELINE_DIR, BUILD_DIR and CAPTURE_DIR refer to isolated local artifacts.
// Real WebGL and native desktop/touch controls; all remote/API writes blocked.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { preview } from 'vite'
import { createSave, SAVE_KEY } from '../src/logic.ts'

const { chromium } = createRequire(import.meta.url)('playwright')
const config = { host: '127.0.0.1', port: 0, open: false }
const before = await preview({ configFile: false, build: { outDir: process.env.BASELINE_DIR }, preview: config })
const after = await preview({ configFile: false, build: { outDir: process.env.BUILD_DIR || 'dist' }, preview: config })
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH,
  args: ['--disable-dev-shm-usage', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] })
const CAPTURE = process.env.CAPTURE_DIR
const testSizes = {
  desktop: { width: 1280, height: 720 },
  mobile: { width: 390, height: 844 }
}
const view = (page, kind) => page.evaluate(kind => {
  const card = document.querySelector('#sheet > .sheet-card')
  const gallery = card.querySelector('.rail-free > .wardrobe')
  const portrait = card.querySelector('.outfit-preview')
  const shell = kind === 'liabilities' ? card.querySelector('.shop-category')?.parentElement : card.querySelector(':scope > .stack')
  const dims = el => { const {x,y,width:w,height:h} = el.getBoundingClientRect(); return {x,y,w,h} }
  const tracks = el => getComputedStyle(el).gridTemplateColumns.split(' ').filter(x => x !== 'none').length
  const lead = gallery?.querySelector('button')
  const firstRow = [...(kind === 'clothes' ? gallery.children : card.querySelectorAll(kind === 'gadgets' ? '.gadget-card' : '.shop-category'))].slice(0,5).map(dims)
  return {
    card: dims(card), firstRow, scroll: card.scrollHeight - card.clientHeight, spill: card.scrollWidth - card.clientWidth,
    heading: dims(card.querySelector('.sheet-head')), gallery: gallery ? dims(gallery) : null,
    image: lead?.querySelector('i') ? dims(lead.querySelector('i')) : null,
    portrait: portrait ? dims(portrait) : null, columns: tracks(gallery && kind === 'clothes' ? gallery : shell),
    ...(kind === 'clothes' ? {
      cards: [...card.querySelectorAll('.wardrobe > .ward')].map(x => [x.querySelector('b').textContent, x.querySelector('small')?.textContent ?? '', x.title]),
      sections: [...card.querySelectorAll(':is(.rail-free,.rail-lux) > .kicker')].map(x => x.textContent),
    } : kind === 'gadgets' ? {
      cards: [...card.querySelectorAll('.gadget-card')].map(x => [x.querySelector('.gadget-head').textContent, x.querySelector('.gadget-acts').textContent]),
    } : {
      cards: [...card.querySelectorAll('.shop-category')].map(x => x.textContent),
    }),
  }
},kind)

async function run(server, revision, size) {
  const mobile = size === 'mobile', changed = revision === 'after'
  const name = revision + '-' + size
  const origin = 'http://127.0.0.1:' + server.httpServer.address().port
  const context = await browser.newContext({ viewport: testSizes[size], isMobile: mobile, hasTouch: mobile,
    deviceScaleFactor: 1, reducedMotion: 'reduce', serviceWorkers: 'block' })
  const page = await context.newPage(), errors = []
  const press = loc => mobile ? loc.tap() : loc.click()
  const capture = kind => CAPTURE ? page.screenshot({ path: join(CAPTURE, name + '-' + kind + '.png') }) : null
  page.setDefaultTimeout(60000)
  page.on('pageerror', err => errors.push(err.message))
  await context.route('**/*', route => {
    const req = route.request(), url = new URL(req.url())
    if (url.origin !== origin) return route.abort()
    if (url.pathname.startsWith('/api/')) return route.fulfill({ status: req.method() === 'GET' ? 200 : 404,
      contentType: 'application/json', body: '{}' })
    return req.method() === 'GET' ? route.continue() : route.abort()
  })
  await context.routeWebSocket('**/*', ws => ws.close())
  try {
    const save = { ...createSave(new Date(), { graphics: 'low' }), seenIntro: true, body: 'zuri', ledger: 85 }
    await page.addInitScript(({ key, save, theme }) => {
      localStorage.setItem('gd.ui', theme)
      localStorage.setItem('gd.lite','on')
      localStorage.setItem('gd.voices','off')
      localStorage.setItem(key, JSON.stringify(save))
    }, { key: SAVE_KEY, save, theme: mobile ? 'light' : 'dark' })
    await page.goto(origin + '/?debugmap', { waitUntil: 'domcontentloaded' })
    console.log(name, 'entry ready')
    await press(page.locator('#play'))
    await press(page.getByRole('button', { name: /18\+.*Full city/ }))
    console.log(name, 'age selected')
    await page.locator('#menu').waitFor({ state: 'hidden' })
    await page.waitForFunction(() => typeof window.__pos === 'function' && performance.getEntriesByName('gd:revealed').length)
    assert.ok(await page.evaluate(() => !document.body.classList.contains('flat') && document.querySelector('#view')?.getContext('webgl2')))
    console.log(name, 'true WebGL active')
    if (mobile) {
      if (await page.locator('body').evaluate(e => e.classList.contains('rail-shut'))) await press(page.locator('#rail-toggle'))
      await press(page.locator('#nav-boutique'))
    } else {
      await page.keyboard.press('Home')
      await page.waitForFunction(() => document.body.classList.contains('in-room') && window.__bounds?.())
      console.log(name, 'at home')
      await page.evaluate(() => window.__tp(398.55, 4.4))
      await page.waitForFunction(() => window.__near?.().some(x => x.id === 'closet'))
      await page.keyboard.press('e')
    }
    console.log(name, 'closet action fired')
    const shop = page.locator('#sheet > .sheet-card')
    const heading = page.locator('#sheet-title')
    const key = label => shop.getByRole('button', { name: label, exact: true })
    await heading.filter({ hasText: /^Boutique$/ }).waitFor()
    await page.evaluate(() => document.fonts.ready)
    console.log(name, 'Boutique is open; loading its original photos')
    await page.waitForFunction(() => document.querySelectorAll('.rail-free .photo img').length >= 5)
    const clothes = await view(page, 'clothes')
    assert.ok(clothes.scroll > 0 && clothes.spill <= 1 && clothes.cards.length > 25, JSON.stringify(clothes.card))
    assert.equal(clothes.columns, mobile ? 2 : changed ? 5 : 3)
    console.log(name, 'clothes', { ...clothes, cards: clothes.cards.length, sections: clothes.sections.length })
    if (changed && !mobile) {
      assert.ok(clothes.firstRow.every((cell, i, row) => cell.w >= 90 && Math.abs(cell.y - row[0].y) < 2 && (!i || cell.x > row[i-1].x)))
      assert.ok(clothes.card.w >= 1000 && clothes.gallery.x >= clothes.portrait.x + clothes.portrait.w)
      assert.ok(Math.abs(clothes.portrait.w / clothes.portrait.h - 176 / 293) < .02)
      assert.ok(clothes.gallery.y - clothes.heading.y < 440, 'first gallery row readily visible')
      assert.ok(clothes.card.x > 0 && clothes.card.y > 0)
      await shop.evaluate(el => { el.scrollTop = 560 })
      const scrolled = await view(page, 'clothes')
      assert.ok(scrolled.heading.y >= scrolled.card.y-1 && scrolled.heading.y <= scrolled.card.y+3)
      await capture('clothes-scroll')
      await shop.evaluate(el => { el.scrollTop = 0 })
      await page.setViewportSize({ width: 1024, height: 640 })
      await page.evaluate(() => { document.documentElement.dataset.ui = 'light' })
      const laptop = await view(page, 'clothes')
      assert.ok(laptop.card.w >= 920 && laptop.spill <= 1 && laptop.columns === 5)
      await capture('clothes-light-laptop')
      await page.setViewportSize(testSizes[size])
      await page.evaluate(() => { document.documentElement.dataset.ui = 'dark' })
    }
    await capture('clothes')
    await press(key('Liabilities'))
    const liabilities = await view(page, 'liabilities')
    assert.equal(await key('Liabilities').getAttribute('aria-pressed'), 'true')
    assert.equal(await shop.locator('.rail-free').isVisible(), false)
    assert.equal(liabilities.cards.length, 3)
    assert.equal(liabilities.columns, changed && !mobile ? 3 : 1)
    assert.ok(liabilities.spill <= 1)
    if (changed && !mobile) assert.ok(liabilities.firstRow.every(cell => Math.abs(cell.y - liabilities.firstRow[0].y) < 2))
    await capture('liabilities')
    if (changed && !mobile) {
      await press(shop.getByRole('button', { name: /^Houses/ }))
      await key('Back to Boutique').waitFor()
      await press(key('Back to Boutique'))
      assert.equal(await key('Liabilities').getAttribute('aria-pressed'), 'true')
    }
    await press(key('Gadgets'))
    await heading.filter({ hasText: /^Gadgets$/ }).waitFor()
    const gadgets = await view(page, 'gadgets')
    assert.ok(gadgets.cards.length > 4 && gadgets.spill <= 1)
    assert.equal(gadgets.columns, changed && !mobile ? 3 : 1)
    if (changed && !mobile) assert.ok(gadgets.firstRow.slice(0,3).every(cell => Math.abs(cell.y - gadgets.firstRow[0].y) < 2))
    console.log(name, 'liabilities', liabilities.card, liabilities.columns, 'gadgets', gadgets.card, gadgets.columns, gadgets.cards.length)
    await capture('gadgets')
    await press(key('Back to Boutique'))
    assert.equal(await key('Clothes').getAttribute('aria-pressed'), 'true')
    const ledger = () => page.evaluate(key => JSON.parse(localStorage.getItem(key)).ledger, SAVE_KEY)
    assert.equal(await ledger(), 85)
    if (changed && !mobile) {
      const selection = shop.locator('.rail-free > .wardrobe').first().locator('button').first()
      await selection.focus()
      await page.keyboard.press('Space')
      await shop.locator('.rail-free > .wardrobe').first().locator('button').first().getByText('Wearing', { exact:true }).waitFor()
      assert.equal(await ledger(), 85, 'free try-on must leave play money unchanged')
    }
    assert.deepEqual(errors, [])
    return { clothes, liabilities, gadgets }
  } finally {
    await context.close()
  }
}

try {
  for (const size of Object.keys(testSizes)) {
    const baseline = await run(before,'before',size), candidate = await run(after,'after',size)
    for (const key of Object.keys(baseline)) {
      assert.deepEqual(baseline[key].cards,candidate[key].cards,'every catalog label/state/price preserved in '+key)
      if (size === 'mobile') {
        for (const metric of ['card','gallery','image','portrait','firstRow','columns','spill','scroll']) {
          assert.deepEqual(baseline[key][metric],candidate[key][metric], 'mobile '+key+' '+metric+' unchanged')
        }
      }
    }
    assert.deepEqual(baseline.clothes.sections,candidate.clothes.sections)
    if (size === 'desktop') for (const key of Object.keys(baseline)) {
      assert.ok(candidate[key].card.w - baseline[key].card.w >= 300, key + ' should be materially wider')
    }
  }
  console.log('Boutique: real WebGL home-closet and touch routes passed; all tab/card/state/price comparisons passed.')
} finally {
  await browser.close()
  await new Promise(resolve => before.httpServer.close(resolve))
  await new Promise(resolve => after.httpServer.close(resolve))
}
