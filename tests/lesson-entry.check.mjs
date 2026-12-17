// Run after npm run build, with Playwright and Chromium. All traffic stays local.
// CHROMIUM_PATH=/path/to/chromium node tests/lesson-entry.check.mjs
// Optional: EXPECT_PREVIEW_ID=1 after building with a Vercel preview SHA, or 0 for a normal build.
import { createRequire } from 'node:module'
import { preview } from 'vite'
import assert from 'node:assert/strict'

const { chromium } = createRequire(import.meta.url)('playwright')
const server = await preview({ configFile: false, preview: { host: '127.0.0.1', port: 0, open: false } })
const origin = 'http://127.0.0.1:' + server.httpServer.address().port
let browser
try {
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH,
    args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--enable-webgl', '--mute-audio'] })
  for (const route of ['demo', 'guide', 'shared', 'tour', 'junior', 'teen']) {
    const mobile = route !== 'shared'
    const c = await browser.newContext({
      viewport: mobile ? { width: 390, height: 844 } : { width: 1024, height: 768 },
      isMobile: mobile, hasTouch: mobile, serviceWorkers: 'block', reducedMotion: 'reduce',
    })
    await c.route('**/*', r => {
      const url = new URL(r.request().url())
      return url.origin === origin && r.request().method() === 'GET' && !url.pathname.startsWith('/api/')
        ? r.continue() : r.abort()
    })
    await c.routeWebSocket('**/*', ws => ws.close())
    const p = await c.newPage()
    p.setDefaultTimeout(65000)
    const errors = []
    p.on('pageerror', e => errors.push(e.message))
    // Observe only; do not advance the game clock or synthesize any game events.
    await p.addInitScript(() => {
      window.entryTrace = []
      let framesAfterReveal = 0
      for (const name of ['gd:revealed','gd:course']) addEventListener(name, e => {
        if (name === 'gd:revealed') requestAnimationFrame(() => framesAfterReveal++)
        window.entryTrace.push({ name, course: e.detail, framesAfterReveal, at: performance.now(),
          titleHidden: document.querySelector('#menu')?.hidden, loaderHidden: document.querySelector('#boot')?.classList.contains('hidden') })
      })
    })
    const trace = () => p.evaluate(() => window.entryTrace)
    const use = el => mobile ? el.tap() : el.click()
    if (route === 'demo') {
      await p.goto(origin+'/demo.html')
      await use(p.getByRole('link',{name:'First lesson',exact:true}))
    } else if (route === 'guide') {
      await p.goto(origin+'/how-it-works.html')
      await use(p.locator('summary').filter({hasText:'Take a Campus lesson'}))
      await use(p.getByRole('link',{name:'Start the first lesson',exact:true}))
    } else if (route === 'shared') {
      await p.goto(origin+'/?lesson=internet')
      if (['0','1'].includes(process.env.EXPECT_PREVIEW_ID)) {
        const expectId = process.env.EXPECT_PREVIEW_ID === '1'
        const release = await p.evaluate(() => fetch('/release.json').then(r => r.json()))
        if (expectId) assert.match(release.id, /^[a-f0-9]{12}$/)
        for (const reload of [false, true]) {
          if (reload) await p.reload()
          const more = p.locator('#entry .en-more')
          await more.waitFor()
          if (!(await more.evaluate(el => el.open))) await use(more.locator('summary'))
          assert.equal(await more.locator('.en-release').count(), expectId ? 1 : 0)
          if (expectId) assert.equal(await more.locator('.en-release').innerText(), 'Preview · ' + release.id.slice(0, 7))
          await use(more.locator('summary'))
        }
        console.log('PASS', expectId ? 'preview ID on load and reload' : 'no preview label outside test builds')
      }
      await use(p.locator('#play'))
    } else {
      await p.goto(origin+'/?lesson=internet&src=demo&guided=1'+(route === 'tour' ? '&tour=zahra' : ''))
    }
    const age = p.locator('#age-choice')
    await age.waitFor()
    assert.deepEqual(await trace(), [], 'wait for a path before launching')
    if (route === 'teen' || route === 'junior') {
      await use(age.getByRole('button',{name:route === 'teen' ? /Teen Campus/ : /Junior Campus/}))
      await p.locator('#junior-campus').waitFor()
      assert.deepEqual(await trace(), [], 'a lesson link must not force the full city')
    } else {
      await use(age.getByRole('button',{name:/18\+/}))
      if (route === 'tour') await p.locator('#city-guide').waitFor()
      else await p.locator('#sheet .studio .st-controls').waitFor()
      assert.ok(await p.evaluate(() => {
        const gl = document.querySelector('#view')?.getContext('webgl2')
        return gl && !gl.isContextLost() && gl.drawingBufferWidth > 100
      }), 'must be the real WebGL 2 city')
      const events = await trace()
      assert.deepEqual(events.map(e => e.name), route === 'tour' ? ['gd:revealed'] : ['gd:revealed','gd:course'])
      if (route !== 'tour') {
        assert.equal(events[1].course, 'internet')
        assert.equal(events[1].framesAfterReveal, 0, 'request the lesson in the reveal frame, with no fixed timer')
        assert.ok(events[1].titleHidden && events[1].loaderHidden, 'do not narrate below the loading screen')
        assert.match(await p.locator('#sheet .studio .st-title').innerText(), /What the internet is/i)
        assert.equal(await p.locator('#sheet .studio').count(), 1)
        console.log(route, 'first frame to lesson request (ms)', (events[1].at - events[0].at).toFixed(1))
      }
    }
    assert.deepEqual(errors, [])
    console.log('PASS', route)
    await c.close()
  }
} finally {
  await browser?.close()
  await server.close()
}
