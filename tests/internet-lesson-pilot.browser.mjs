// Local preview QA. The build and every browser request stay local; no auth, API or wallet use.
// NODE_ENV=development VERCEL_ENV=preview ./node_modules/.bin/vite build --outDir /tmp/gd-internet-pilot
// BUILD_DIR=/tmp/gd-internet-pilot CHROMIUM_PATH=... NODE_PATH=... node --import ./scripts/ts-hooks.mjs tests/internet-lesson-pilot.browser.mjs
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { preview } from 'vite'
import { filmFor } from '../src/studio.ts'
import { clipKey } from '../src/speech.ts'
import { quizPrompt, questionLine } from '../src/mentorLines.ts'
const { chromium } = createRequire(import.meta.url)('playwright')
const film = filmFor('internet')
assert.deepEqual(film.anchors, [1, 2, 3, 6], 'the original assessment anchors stay fixed')
assert.equal(film.checks.length, 4, 'the original number of decisions stays fixed')
const server = await preview({ configFile: false, build: { outDir: process.env.BUILD_DIR || 'dist' }, preview: { host: '127.0.0.1', port: 0 } })
const origin = 'http://127.0.0.1:' + server.httpServer.address().port
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: ['--disable-dev-shm-usage', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--enable-webgl', '--mute-audio'] })
const shot = async (page, name) => { if (process.env.CAPTURE_DIR) await page.screenshot({ path: join(process.env.CAPTURE_DIR, name + '.png') }) }
try {
  for (const [width, height, theme, game] of [[320, 623, 'dark', false], [390, 844, 'light', false], [390, 844, 'dark', true]]) {
    const ctx = await browser.newContext({ viewport: { width, height }, isMobile: true, hasTouch: true, reducedMotion: 'reduce', serviceWorkers: 'block' })
    const p = await ctx.newPage()
    p.setDefaultTimeout(65000)
    const errors = [], resources = []
    p.on('pageerror', e => errors.push(e.message))
    p.on('request', r => resources.push(r.url()))
    await ctx.route('**/*', r => {
      const u = new URL(r.request().url())
      return u.origin === origin && r.request().method() === 'GET' && !u.pathname.startsWith('/api/') ? r.continue() : r.abort()
    })
    await ctx.routeWebSocket('**/*', ws => ws.close())
    await ctx.addInitScript(({ theme, game, saveData }) => {
      localStorage.setItem('gd.ui', theme)
      localStorage.setItem('gd.music', 'off')
      localStorage.setItem('gd.tour.v1', '1')
      localStorage.setItem('grind-district-ambient', 'off')
      if (saveData) Object.defineProperty(navigator, 'connection', { value: { saveData: true, effectiveType: '4g' } })
      if (game) {
        window.requestAnimationFrame = cb => window.setTimeout(() => cb(performance.now()), 60)
        window.cancelAnimationFrame = id => window.clearTimeout(id)
      }
      window.__playedLessonClips = []
      const play = HTMLMediaElement.prototype.play
      HTMLMediaElement.prototype.play = function() {
        if (this.getAttribute('src')?.startsWith('/assets/voice/zahra/')) {
          window.__playedLessonClips.push(this.getAttribute('src'))
          window.__lastLessonTrack = this
        }
        return play.call(this)
      }
    }, { theme, game, saveData: !game && width === 390 })
    await p.goto(origin + (game ? '/?lesson=internet&src=demo&guided=1' : '/watch.html?lesson=internet'), { waitUntil: 'domcontentloaded' })
    if (game) {
      const gate = p.locator('#age-choice')
      await gate.getByRole('button', { name: /18\+/ }).tap()
      await p.locator('#sheet .studio').waitFor()
      assert(await p.evaluate(() => !!document.querySelector('#view')?.getContext('webgl2') && !document.body.classList.contains('flat')))
    }
    const studio = p.locator(game ? '#sheet .studio' : '#screening .studio')
    await studio.locator('.st-copy h3').waitFor()
    assert.equal(await studio.locator('.st-copy h3').innerText(), 'Your phone joins a network')
    assert.equal(await studio.locator('.st-copy p').first().innerText(), film.beats[0].text, 'first caption remains identical')
    assert.equal(await studio.locator('.st-controls button').nth(1).innerText(), 'Play', 'reduced-motion mode does not autoplay')
    const next = () => studio.locator('.st-controls button').last().tap()
    if (!game) {
      await studio.locator('.st-controls button').nth(1).tap()
      await p.waitForFunction(() => window.__lastLessonTrack?.currentTime > 0.12)
      const original = await p.evaluate(() => window.__playedLessonClips[0])
      assert.equal(original, '/assets/voice/zahra/af4f75bd.mp3', 'uses the bundled narration')
      if (width === 320) await p.waitForFunction(() => performance.getEntriesByType('resource').some(r => r.name.endsWith('/assets/voice/zahra/1d8bc0a3.mp3') && r.initiatorType === 'fetch'))
      else assert(!resources.some(u => u.endsWith('/assets/voice/zahra/1d8bc0a3.mp3')), 'Data Saver does not prefetch the next clip')
      assert(!resources.some(u => u.includes('elevenlabs')), 'no ElevenLabs runtime request')
      await studio.locator('.st-controls button').nth(1).tap()
      await shot(p, width + '-pilot-clip')
    }
    await next()
    assert.equal(await studio.locator('.st-copy p').first().innerText(), film.beats[1].text, 'second caption remains unchanged')
    await next()
    const feedback = studio.locator('.st-guided-feedback')
    const choices = studio.locator('.st-choice')
    const firstPrompt = await studio.locator('.st-panel h3').innerText()
    assert.match(firstPrompt, /open a website/i)
    assert.match(await studio.locator('.st-guided-lead').innerText(), /follow the request yourself/)
    // This is the public shared-player route and the in-city Campus route, not a mock player.
    await p.waitForFunction(() => window.__playedLessonClips.includes('/assets/voice/zahra/30f18613.mp3'))
    await studio.getByRole('button',{name:'Stop reading the quiz'}).waitFor()
    const questionAudio = await p.evaluate(() => window.__lastLessonTrack.getAttribute('src'))
    assert.equal(questionAudio, '/assets/voice/zahra/'+clipKey(questionLine({ prompt:quizPrompt(film.checks[0].prompt), choices:film.checks[0].choices }))+'.mp3', 'reads the actual question and numbered choices after the intro')
    const cont = studio.getByRole('button', { name: 'Continue', exact: true })
    assert(await cont.isHidden(), 'cannot advance a wrong answer as a pass')
    await choices.nth(0).tap()
    assert.match(await feedback.innerText(), /Not quite.*Choose another answer/)
    assert(!await studio.locator('.st-copy').count(), 'a miss does not restart the movie')
    await p.waitForFunction(() => window.__playedLessonClips.includes('/assets/voice/zahra/bc73b7f8.mp3'))
    assert.equal(await feedback.getAttribute('role'), 'status')
    assert(!/A server that holds the page/i.test(await feedback.textContent()), 'hint does not disclose the choice')
    const overflow = await studio.evaluate(el => el.scrollWidth > el.clientWidth + 1)
    assert(!overflow, 'retry view does not overflow narrow phone')
    await shot(p, width + '-' + (game ? 'game' : 'watch') + '-retry')
    await studio.getByRole('button', { name: 'Replay clue', exact: true }).tap()
    assert.match(await studio.locator('.st-copy small').innerText(), /Replay/i)
    assert.match(await studio.locator('.st-counter').innerText(), /02 \/ 07/)
    assert.equal(await studio.locator('.st-copy p').first().innerText(), film.beats[1].text, 'optional replay uses the same video caption')
    await studio.getByRole('button', { name: 'Retry', exact: true }).tap()
    assert.equal(await studio.locator('.st-panel h3').innerText(), firstPrompt)
    await choices.nth(film.checks[0].answer).tap()
    await cont.waitFor()
    assert.match(await feedback.innerText(), /Correct.*1 of 4 solved/)
    await p.waitForFunction(() => window.__playedLessonClips.includes('/assets/voice/zahra/bf4cedd6.mp3'))
    await studio.locator('.st-art').waitFor() // no further tap needed; reduced-motion pause still applies
    assert.equal(await studio.locator('.st-copy p').first().innerText(), film.beats[2].text)
    const visual = studio.locator('.st-art')
    assert.match(await visual.getAttribute('aria-label'), /^Your phone makes a request/)
    assert.equal(await studio.locator('.st-mini').count(), 0)
    const frame = () => visual.evaluate(canvas => canvas.toDataURL())
    const requestFrame = await frame()
    const seekTo = seconds => studio.getByLabel('Seek in clip').evaluate((slider, seconds) => {
      slider.value=String(seconds);slider.dispatchEvent(new Event('input',{bubbles:true}))
    }, seconds)
    await seekTo(4.1)
    assert.match(await visual.getAttribute('aria-label'), /^The reply travels in packets/)
    assert.notEqual(await frame(), requestFrame, 'seeking reveals a different frame that matches the audio beat')
    await shot(p, width + '-' + (game ? 'game' : 'watch') + '-packets')
    await seekTo(8)
    assert.match(await visual.getAttribute('aria-label'), /^Shared rules keep it moving/)
    await seekTo(0)
    assert.equal(await frame(), requestFrame, 'rewinding recreates exactly the same first frame')
    console.log('PASS', game ? 'Campus real WebGL guest' : 'shared lesson', width, theme, 'narration, optional retry, unchanged anchor and answer, progress')
    if (!game) {
      await next()
      await choices.nth(film.checks[1].answer).tap(); assert.match(await feedback.innerText(), /2 of 4 solved/)
      await cont.tap(); await next()
      await choices.nth(film.checks[2].answer).tap(); assert.match(await feedback.innerText(), /3 of 4 solved/)
      await cont.tap(); await next(); await next(); await next()
      await choices.nth(film.checks[3].answer).tap(); assert.match(await feedback.innerText(), /4 of 4 solved/)
      await cont.tap()
      assert.match(await studio.locator('.st-panel strong').first().innerText(), /4 \/ 4 decisions solved/)
    }
    assert.deepEqual(errors, [])
    await ctx.close()
  }
} finally {
  await browser.close()
  await server.close()
}
