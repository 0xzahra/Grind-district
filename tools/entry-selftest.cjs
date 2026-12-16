// Run with Playwright against a local Vite server, e.g. node tools/entry-selftest.cjs http://localhost:5173
const { chromium } = require('playwright')
const assert = require('node:assert/strict')

async function run() {
  const base = new URL(process.argv[2] || 'http://localhost:5173')
  assert(['localhost', '127.0.0.1'].includes(base.hostname), 'Use a local server for the returning-player fixture')
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
  try {
    for (const [suffix, returning] of [['', false], ['?ai=', false], ['', true], ['?ai=1', true], ['?classquiz', false]]) {
      const page = await browser.newPage({
        viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true,
        reducedMotion: 'reduce', serviceWorkers: 'block',
      })
      await page.route('**/*', r => {
        const url = new URL(r.request().url())
        return url.origin === base.origin && !url.pathname.startsWith('/api/') && r.request().method() === 'GET'
          ? r.continue() : r.abort()
      })
      if (!returning && !suffix) {
        await page.addInitScript(() => {
          window.tracks = []
          window.Audio = class extends Audio {
            constructor(src) { super(src); if (src?.endsWith('market-velocity.mp3')) window.tracks.push(this) }
          }
        })
      }
      if (returning) {
        await page.addInitScript(() => {
          localStorage.setItem('gd.privy.username', 'preview')
          localStorage.setItem('gd.ui', 'light')
        })
      }
      await page.goto(new URL(suffix, base).href, { waitUntil: 'domcontentloaded' })
      if (suffix === '?ai=1') await page.locator('#menu-back-top').tap()
      if (suffix === '?classquiz') await page.locator('.tq-card .gm-head button').tap()
      const play = page.locator('#entry #play')
      await play.waitFor()
      assert.equal(await page.locator('#menu-home, .en-formats').count(), 0)
      assert.equal(await play.innerText(), returning ? 'Continue' : 'Enter the City')
      assert.equal(await page.locator('.en-signin').isVisible(), !returning)
      assert.equal(await page.locator('.en-session').isVisible(), returning)
      assert.equal(await page.locator('.en-motto').innerText(), 'BUILD. EARN. OWN.')
      assert.equal(await page.locator('.en-demo').getAttribute('href'), '/demo')
      if (!suffix && !returning) {
        const theme = page.locator('.en-theme')
        const music = page.locator('.en-music')
        await theme.tap()
        assert.equal(await theme.getAttribute('aria-label'), 'Switch to dark theme')
        assert.equal(await page.evaluate(() => document.documentElement.dataset.ui), 'light')
        await music.tap()
        await page.waitForFunction(() => window.tracks[0]?.currentTime > 0.3)
        assert.equal(await music.getAttribute('aria-label'), 'Pause music')
        await music.tap()
        const paused = await page.evaluate(() => window.tracks[0].currentTime)
        await page.waitForTimeout(250)
        assert.equal(await page.evaluate(() => window.tracks[0].currentTime), paused)
        assert.equal(await music.getAttribute('aria-label'), 'Play music')
        await music.tap()
        await page.waitForFunction(at => window.tracks[0].currentTime > at, paused)
        assert.equal(await page.evaluate(() => window.tracks.length), 1)
        await music.tap()
        await page.reload({ waitUntil: 'domcontentloaded' })
        await play.waitFor()
        assert.deepEqual(await page.evaluate(() => [document.documentElement.dataset.ui, localStorage.getItem('gd.music')]), ['light', 'off'])
        await theme.tap()
        assert.equal(await theme.getAttribute('aria-label'), 'Switch to light theme')
      }
      await page.locator('.en-more summary').tap()
      await page.locator('.en-options').waitFor()
      assert(await page.locator('.en-options .en-counts').isVisible())
      await page.keyboard.press('Escape')
      await page.keyboard.press('Escape')
      assert.equal(await page.locator('.en-options').isVisible(), false)
      assert.equal(await page.locator('#menu-panel').isVisible(), false)
      assert(await play.isVisible())
      const box = await play.boundingBox()
      assert(box.y >= 0 && box.y + box.height <= 568 && box.x >= 0 && box.x + box.width <= 320)
      if (!suffix && !returning) {
        await page.evaluate(() => document.fonts.ready)
        // Keep the account row above the footer, including in RTL and around the old 560px cutoff.
        const measure = async (width, height) => {
          await page.setViewportSize({ width, height })
          return page.evaluate(() => {
            const card = document.querySelector('.en-card')
            const rect = s => document.querySelector(s).getBoundingClientRect()
            if (card.scrollWidth > card.clientWidth || card.scrollHeight > card.clientHeight ||
                rect('.en-signin').bottom > rect('.en-company').top) throw Error('Opening overflows')
            for (const action of ['#play', '.en-demo']) {
              const r = rect(action)
              if (r.height < 44 || r.left < 0 || r.right > innerWidth) throw Error(action + ' does not fit')
            }
            return card.clientHeight
          })
        }
        const language = page.locator('.lang-title select')
        for (const code of ['fr', 'ar', 'en-GB']) {
          await language.selectOption(code)
          await measure(320, 568)
        }
        assert(Math.abs(await measure(360, 560) - await measure(360, 561)) < 5)
        await page.locator('.en-signin').tap()
        await page.getByText('18+ · Full city', { exact: true }).tap()
        await page.locator('#login-dlg .login-x').tap()
        await play.waitFor()
        await play.tap()
        await page.waitForFunction(() => document.querySelector('#play').disabled)
      }
      await page.close()
      console.log('PASS', returning ? 'returning' : 'guest', '/' + suffix)
    }
  } finally {
    await browser.close()
  }
}
run().catch(error => { console.error(error); process.exitCode = 1 })
