// Local UI regression. Requires Playwright with Chromium. No API, identity or wallet calls.
// CHROMIUM_PATH=/path/to/chromium node tests/lesson-transport.check.mjs
import { createRequire } from 'node:module'
import { mkdtempSync, realpathSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import assert from 'node:assert/strict'
import { createServer } from 'vite'
const { chromium } = createRequire(import.meta.url)('playwright')
const dir = mkdtempSync(join(tmpdir(), 'gd-transport-'))
const server = await createServer({
  cacheDir: join(dir, 'vite'),
  server: { host: '127.0.0.1', port: 0, fs: { allow: [process.cwd(), realpathSync('node_modules')] } },
})
let browser
try {
  await server.listen()
  const origin = 'http://127.0.0.1:' + server.httpServer.address().port
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, headless: true })
  const cases = [
    [320, 568, 'dark', 'internet'], [390, 844, 'light', 'internet'],
    [375, 680, 'dark', 'junior'], [1280, 800, 'dark', 'listening'],
    [360, 640, 'light', 'marketing'], [844, 390, 'light', 'shared'],
  ]
  for (const [width, height, theme, mode] of cases) {
    const ctx = await browser.newContext({ viewport: { width, height }, isMobile: width < 900, hasTouch: true,
      colorScheme: theme, serviceWorkers: 'block', reducedMotion: 'reduce' })
    const p = await ctx.newPage()
    const errors = []
    p.on('pageerror', e => errors.push(e.message))
    p.setDefaultTimeout(9000)
    await ctx.route('**/*', route => {
      const req = route.request(), u = new URL(req.url())
      return req.method() === 'GET' && u.origin === origin && (!u.pathname.startsWith('/api/') || u.pathname.endsWith('.ts'))
        ? route.continue() : route.abort()
    })
    const find = q => p.locator(q)
    const summary = find('.st-tools > summary')
    const buttons = find('.st-controls button')
    const speed = p.getByLabel('Playback speed', { exact: true })
    const seek = p.getByLabel('Seek in clip', { exact: true })
    const capture = async key => {
      if (process.env.CAPTURE_DIR) await p.screenshot({ path: join(process.env.CAPTURE_DIR, mode+'-'+width+'-'+key+'.png') })
    }
    if (mode === 'shared') {
      await p.goto(origin + '/watch.html?lesson=internet')
    } else {
      await p.goto(origin + '/tests/mentor.check.html?theme=' + theme)
      await p.waitForFunction(() => window.ready)
      await p.evaluate(async mode => {
        const options = { junior: mode === 'junior', finish: () => {}, leave: () => {}, back: () => {},
          certificate: () => {}, group: () => {} }
        const player = mode === 'marketing'
          ? (await import('/src/marketing/studioPlayer.ts')).studio(options)
          : (await import('/src/studioPlayer.ts')).studio(
            (await import('/src/studio.ts')).filmFor(mode === 'junior' ? 'internet' : mode), options)
        document.querySelector('#root').replaceChildren(player)
      }, mode)
    }
    await buttons.first().waitFor()
    await p.evaluate(() => document.fonts.ready)
    const fits = async () => {
      const issues = await p.evaluate(() => Array.from(document.querySelectorAll(
        '.studio, .st-dock, .st-controls, .st-timeline, .st-tools, .st-play-settings, .st-foot, .st-social'
      )).filter(e => e.clientWidth && e.scrollWidth > e.clientWidth+1).map(e => [e.className,e.clientWidth,e.scrollWidth]))
      assert.deepEqual(issues, [], mode + ' horizontal overflow: ' + JSON.stringify(issues))
    }
    await fits()
    if (mode !== 'shared') {
      const contrast = await find('.studio').evaluate(el => {
        const lightness = rgb => {
          const [r, g, b] = rgb.match(/\d+/g).map(v => {
            const c = Number(v) / 255
            return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
          })
          return r * .2126 + g * .7152 + b * .0722
        }
        const paper = lightness(getComputedStyle(el).backgroundColor)
        const title = lightness(getComputedStyle(el.querySelector('.st-title')).color)
        return { isLight:paper > .5, ratio:(Math.max(paper,title)+.05)/(Math.min(paper,title)+.05) }
      })
      assert.equal(contrast.isLight, theme === 'light', 'The reader must follow the city theme')
      assert.ok(contrast.ratio >= 4.5, 'The title must be readable over the current theme')
    }
    if (mode === 'internet' && width === 320) {
      for (const lang of ['ig','fuv','sw','ar','he','en-GB']) {
        await p.evaluate(async lang => (await import('/src/i18n.ts')).setLang(lang), lang)
        await fits()
        if (['ig','fuv','sw'].includes(lang)) {
          assert.notEqual((await summary.innerText()).trim(), 'Tools')
          assert.notEqual((await find('.st-counter span').innerText()).toLowerCase(), 'clip')
        }
        assert.equal(await find('.st-counter bdi').getAttribute('dir'), 'ltr')
        assert.equal(await find('.st-copy p').first().getAttribute('dir'), 'auto')
        await capture('locale-' + lang)
      }
    }
    await capture('closed')
    assert.equal(await buttons.count(), 3)
    assert.equal(await buttons.first().innerText(), 'Back')
    assert.equal(await buttons.first().getAttribute('aria-label'),mode === 'shared' ? 'Previous clip' : 'Back to your path')
    assert.equal(await find('.st-timeline').getAttribute('dir'),'ltr')
    assert.equal(await find('.st-copy > p').first().getAttribute('dir'),'auto')
    assert.equal(await buttons.first().isDisabled(), mode === 'shared')
    assert.equal(await buttons.nth(1).innerText(), 'Play')
    assert.equal(await buttons.nth(1).getAttribute('data-state'),'play')
    assert.ok(await buttons.evaluateAll(els => els.every(el => el.getBoundingClientRect().height >= 44)))
    assert.equal(await speed.isVisible(), false)
    assert.ok(await seek.isVisible())
    const pos = (await seek.boundingBox())
    assert.ok(pos.width >= 150, mode+' seek bar too narrow: '+pos.width)
    await buttons.nth(1).tap()
    assert.equal(await buttons.nth(1).innerText(), 'Pause')
    assert.equal(await buttons.nth(1).getAttribute('data-state'),'pause')
    await summary.tap()
    await p.waitForFunction(() => document.querySelector('.st-controls button:nth-child(2)').textContent === 'Play')
    await fits()
    await capture('open')
    assert.ok(await speed.isVisible())
    assert.equal(await find('.st-social').count(), mode === 'junior' ? 0 : 1)
    if (mode === 'internet') {
      for (const name of ['Group','Notes','Share','Download','Certificate','Try in the city']) {
        assert.ok(await find('.st-tools').getByText(name, { exact: true }).isVisible(), name)
      }
    }
    await speed.selectOption('1.75')
    await speed.press('ArrowDown')
    assert.equal(await speed.inputValue(), '2')
    await p.getByLabel('Forward 5 seconds').tap()
    assert.ok(Number(await seek.inputValue()) > 0)
    await seek.press('Home')
    assert.equal(await seek.inputValue(), '0')
    await seek.press('ArrowRight')
    assert.ok(Number(await seek.inputValue()) > 0)
    const voice = find('.st-play-settings button').first()
    if (await voice.isEnabled()) {
      await voice.tap()
      assert.equal(await voice.getAttribute('aria-pressed'), 'false')
      await voice.tap()
      assert.equal(await voice.getAttribute('aria-pressed'), 'true')
      assert.equal(await summary.evaluate(el => el.parentElement.open), false)
      await buttons.nth(1).tap()
    } else await summary.tap()
    await buttons.last().tap()
    if (mode === 'internet' || mode === 'shared') {
      assert.equal(await speed.inputValue(), '2')
      await buttons.first().tap()
      assert.equal(await find('.st-counter bdi').innerText(), '01 / 07')
      await buttons.last().tap()
      await buttons.last().tap()
      assert.ok(await find('.st-choice').first().isVisible(), 'Next still lands on the required check')
    } else if (mode === 'marketing') assert.ok(await find('.st-choice').first().isVisible())
    assert.deepEqual(errors, [])
    console.log('PASS', mode, width, height, theme, 'navigation, settings, layout')
    await ctx.close()
  }
} finally {
  await browser?.close()
  await server.close()
  rmSync(dir, { recursive: true, force: true })
}
