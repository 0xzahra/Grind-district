// Run against a local build: CHROMIUM_PATH=... NODE_PATH=... [BUILD_DIR=dist] [CAPTURE_DIR=...] node tests/notifications-desktop.browser.mjs
// Fresh guest contexts with authored sample notifications. No account, wallet, server writes or external network.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { preview } from 'vite'
const { chromium } = createRequire(import.meta.url)('playwright')
const vite = await preview({ configFile: false, build: { outDir: process.env.BUILD_DIR || 'dist' }, preview: { host: '127.0.0.1', port: 0 } })
const origin = 'http://127.0.0.1:' + vite.httpServer.address().port
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: ['--disable-dev-shm-usage', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] })
const sample = [
  { title: 'Welcome to Grind District', body: 'Head to Campus for your first lesson. You can learn as a guest, with no wallet, and see your progress on your CV.' },
  { title: 'Good morning', body: 'Sunrise over the Plaza. The district is waking up with you.', read: true },
  { title: 'Trading practice is ready', body: 'Compare a quote with the actual fill, using virtual funds only.' },
  { title: 'Wallet shortcut', body: 'Open your in-game balance to review your play-money history.', go: 'balance' },
  { title: 'City updates', body: 'The archive groups changes by date so you can get back to an earlier update quickly.' },
  { title: 'Builder roles', body: 'Choose a role and find a practical project that fits what you want to learn.' },
  { title: 'Music controls', body: 'Your background music stays separate from lesson narration.' },
  { title: 'Playground practice', body: 'Choose a lab, try a plan and compare your results without risking real money.' },
  { title: 'Final example notification', body: 'This last item proves the list can be scrolled all the way through on a short laptop.', read: true }
].map((v,i) => ({ id: 'synthetic-note-' + i, at: Date.UTC(2026,11,17,9) - i * 3600_000, read: false, ...v }))

async function test(mobile) {
  const c = await browser.newContext({
    viewport: mobile ? { width: 390, height: 844 } : { width: 1024, height: 600 },
    isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 1, colorScheme: mobile ? 'light' : 'dark', reducedMotion: 'reduce', serviceWorkers: 'block',
  })
  try {
    await c.route('**/*', r => {
      const u = new URL(r.request().url())
      return u.origin === origin && r.request().method() === 'GET' && !u.pathname.startsWith('/api/') ? r.continue() : r.abort()
    })
    await c.routeWebSocket('**/*', ws => ws.close())
    await c.addInitScript(({ mobile, sample }) => {
      localStorage.setItem('gd.ui', mobile ? 'light' : 'dark')
      localStorage.setItem('gd.lite', 'on')
      localStorage.setItem('gd.voices', 'off')
      localStorage.setItem('gd.welcomed', '1')
      localStorage.setItem('gd.dawnGreeting', new Date().toLocaleDateString('en-CA'))
      localStorage.setItem('gd.notes.v1', JSON.stringify(sample))
    }, { mobile, sample })
    const p = await c.newPage()
    p.setDefaultTimeout(85000)
    const errors = []
    p.on('pageerror', e => errors.push(e.message))
    const hit = selector => mobile ? p.locator(selector).tap() : p.locator(selector).click()
    const save = label => process.env.CAPTURE_DIR ? p.screenshot({ path: join(process.env.CAPTURE_DIR, label + '.png') }) : Promise.resolve()
    await p.goto(origin + '/', { waitUntil: 'domcontentloaded' })
    await hit('#play')
    await p.getByRole('button',{name: /18\+.*Full city/}).click()
    await p.locator('#menu').waitFor({state:'hidden'})
    assert(await p.evaluate(() => { const gl=document.getElementById('view').getContext('webgl2'); return gl && !gl.isContextLost() && !document.body.classList.contains('flat') }))
    await hit('#rail-toggle')
    await hit('#cc-bell')
    await p.locator('#cc-sheet-title').getByText('Notifications', { exact: true }).waitFor()
    assert(await p.locator('.cc-note-list > li').count() >= sample.length)
    const measure = () => p.evaluate(() => {
      const $ = s => document.querySelector(s)
      const rect = s => { const r = $(s).getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, bottom: r.bottom } }
      const px = s => parseFloat(getComputedStyle($(s)).fontSize)
      return { panel: rect('#cc-sheet'), header: rect('#cc-sheet > header'), heading: px('#cc-sheet-title'),
        body: px('.cc-row p'), item: px('.cc-row strong'), date: px('.cc-row time'), back: rect('#cc-sheet-back').h,
        action: rect('.cc-link').h, overflow: $('#cc-sheet-body').scrollWidth - $('#cc-sheet-body').clientWidth }
    })
    for (const [width, height] of mobile ? [[390,844]] : [[1024,600],[1440,900]]) {
      await p.setViewportSize({width,height})
      await p.locator('.cc-note-list').evaluate(list => list.classList.remove('cc-note-list'))
      const before = await measure()
      await save('notifications-' + width + '-before')
      await p.locator('#cc-sheet-body > .cc-list').evaluate(list => list.classList.add('cc-note-list'))
      const after = await measure()
      await save('notifications-' + width + '-after')
      console.log(width + ' × ' + height, { mobile, oldWidth: before.panel.w, newWidth: after.panel.w, bodyPx: after.body,
        titlePx: after.heading, itemPx: after.item, datePx: after.date, backPx: after.back, markReadPx: after.action })
      if (mobile) assert.deepEqual(after, before, 'mobile layout matches the existing mobile stylesheet')
      else {
        assert.equal(before.panel.w, 360)
        assert.equal(after.panel.w, 720)
        assert(after.heading >= 24 && after.item >= 18 && after.date >= 14 && after.body >= 16)
        assert(after.back >= 44 && after.action >= 44)
        assert(after.panel.x >= 24 && after.panel.bottom <= height - 20 && after.overflow <= 0)
        await p.locator('#cc-sheet-body').evaluate(body => { body.scrollTop = body.scrollHeight })
        assert(await p.locator('#cc-sheet-body').evaluate(body => body.scrollTop) > 0)
        const last = await p.getByText('Final example notification', { exact: true }).boundingBox()
        assert(last.y + last.height <= after.panel.bottom && last.y >= after.header.bottom)
        assert.equal((await measure()).header.y, after.header.y, 'header stays put while the list scrolls')
        await p.locator('#cc-sheet-body').evaluate(body => { body.scrollTop = 0 })
      }
    }
    await hit('.cc-link')
    assert.equal(await p.locator('.cc-note-list .unread').count(), 0)
    assert(await p.evaluate(() => JSON.parse(localStorage.getItem('gd.notes.v1')).filter(n => n.id.startsWith('synthetic-note-')).every(n => n.read)))
    await p.locator('.cc-note-list .cc-row').filter({ hasText: 'Wallet shortcut' }).click()
    await p.locator('#cc-sheet-title').getByText('Balance', { exact: true }).waitFor()
    assert.equal((await p.locator('#cc-sheet').boundingBox()).width, mobile ? 374 : 408, 'the Wallet retains its dedicated override')
    await save(mobile ? 'notifications-scope-wallet-mobile' : 'notifications-scope-wallet-desktop')
    await hit('#cc-sheet-back')
    await p.locator('#cc-sheet').waitFor({state:'hidden'})
    if (!mobile) {
      await p.setViewportSize({width:1024,height:600})
      await p.evaluate(()=>window.dispatchEvent(new CustomEvent('gd:career',{detail:'courses'})))
      await p.locator('#cc-sheet-title').getByText('Career',{exact:true}).waitFor()
      let card = await p.locator('#cc-sheet').boundingBox()
      assert.equal(card.width,768)
      assert(card.y >= 24 && card.y + card.height <= 580)
      assert(await p.locator('.cr-tabs > .cr-tab').first().evaluate(el=>el.offsetHeight) >= 44)
      assert.equal(await p.locator('.cr-tabs').evaluate(el=>getComputedStyle(el).maskImage),'none')
      await save('notifications-scope-career-desktop')
      await hit('#cc-sheet-back')
      await p.evaluate(()=>window.dispatchEvent(new CustomEvent('gd:follow',{detail:'feed'})))
      await p.locator('#cc-sheet-title').getByText('City Feed',{exact:true}).waitFor()
      assert.equal((await p.locator('#cc-sheet').boundingBox()).width,672)
      assert((await p.locator('#cc-sheet-back').boundingBox()).y >= 24)
      await hit('#cc-sheet-back')
      await hit('#cc-keys')
      await p.locator('#cc-sheet-title').getByText('Shortcuts',{exact:true}).waitFor()
      card = await p.locator('#cc-sheet').boundingBox()
      assert.equal(card.width,608)
      assert(card.y >= 24 && card.y + card.height <= 580)
      assert.equal(await p.locator('#nav').evaluate(el=>el.scrollTop), 0, 'a previously scrolled menu cannot hide Back')
      assert.equal(await p.locator('.cc-keys-sheet').evaluate(el=>getComputedStyle(el).fontSize),'16px')
      await save('notifications-scope-shortcuts-desktop')
      await hit('#cc-sheet-back')
      await hit('#cc-msg')
      await p.locator('#cc-sheet-title').getByText('Messages',{exact:true}).waitFor()
      await p.locator('#cc-sheet-body').getByRole('button',{name:/sign in/i}).waitFor()
      assert.equal((await p.locator('#cc-sheet').boundingBox()).width,360,'guest sign-in prompt stays compact')
      await hit('#cc-sheet-back')
      console.log('Short desktop: Career, City Feed and Shortcuts widened; guest sign-in and Wallet unchanged.')
    }
    assert.deepEqual(errors, [])
  } finally { await c.close() }
}

try {
  if (process.env.LAYOUT !== 'mobile') await test(false)
  if (process.env.LAYOUT !== 'desktop') await test(true)
} finally {
  await browser.close()
  await vite.close()
}
