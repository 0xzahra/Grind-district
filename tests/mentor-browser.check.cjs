// Optional local test. Requires Playwright and its Chromium binary (or CHROMIUM_BIN).
// Run from the project root: node tests/mentor-browser.check.cjs
// The harness deliberately blocks remote traffic and server writes.
const { chromium } = require('playwright')
const assert = require('node:assert/strict')

async function check(browser, local, width, height, theme) {
  const mobile = width < 500
  const context = await browser.newContext({
    viewport: { width, height }, isMobile: mobile, hasTouch: mobile, colorScheme: theme,
    reducedMotion: 'reduce', serviceWorkers: 'block',
  })
  await context.route('**/*', route => {
    const url = new URL(route.request().url())
    if (url.origin !== local || route.request().method() !== 'GET') return route.abort()
    if (url.pathname === '/api/track' && url.search === '?op=features') return route.fulfill({json:{askZahra:false}})
    if (url.pathname.startsWith('/api/') && !url.pathname.endsWith('.ts')) return route.abort()
    return route.continue()
  })
  await context.addInitScript(() => {
    window.spoken = []
    window.addEventListener('gd:voice', ev => { if (ev.detail.who === 'zahra') window.spoken.push(ev.detail.on) })
  })
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', err => errors.push(err.message))
  page.setDefaultTimeout(12000)
  await page.goto(local + '/tests/mentor.check.html?theme=' + theme)
  await page.waitForFunction(() => window.ready === true)
  const find = selector => page.locator(selector)
  const tap = target => mobile ? target.tap() : target.click()
  const dialog = find('dialog.gd-lab[open]')
  const primary = dialog.locator('footer button').first()
  const numeric = dialog.locator('[type=number]')
  const guard = dialog.locator('[type=checkbox]').last()
  const tech = dialog.locator('.gd-mode-tech')
  const plain = dialog.locator('.gd-mode-plain')
  const mode = button => button.getAttribute('aria-pressed')
  const checkSize = async () => {
    assert.ok(await dialog.evaluate(el => {
      const board = el.querySelector('.gd-lab-body')
      const heading = board.querySelector('.gd-lab-title')
      const brief = board.querySelector(':scope > p')
      return [el, board, el.querySelector('footer')].every(node => node.scrollWidth <= node.clientWidth + 1)
        && el.getBoundingClientRect().height <= innerHeight
        && [...el.querySelectorAll('.gd-coach-key, .gd-modes button, footer button')]
          .filter(b => b.offsetWidth).every(b => b.getBoundingClientRect().height >= 44)
        && (!heading || heading.getBoundingClientRect().bottom <= brief.getBoundingClientRect().top)
    }), 'A lab overflows the viewport or its heading overlaps the brief')
  }
  const rail = find('.gd-guide-rail')
  assert.equal(await rail.locator('.gd-coach-copy').isVisible(), true)
  const coachKey = rail.locator('.gd-guide-face')
  assert.equal(await coachKey.getAttribute('aria-expanded'),'false')
  assert.ok((await rail.boundingBox()).height < 85,'folded mentor should leave the Campus in view')
  assert.equal(await rail.locator('.gd-coach-mute').isVisible(),false)
  assert.equal(await rail.locator('.zahra-guide > summary').isVisible(),false)
  assert.ok(await rail.getByRole('button',{name:'Playground'}).isVisible())
  await coachKey.focus()
  await page.keyboard.press('Enter')
  assert.equal(await coachKey.getAttribute('aria-expanded'),'true')
  assert.ok(await rail.locator('.gd-coach-mute').isVisible())
  assert.ok(await rail.locator('.zahra-guide > summary').isVisible())
  await page.keyboard.press('Escape')
  assert.equal(await coachKey.getAttribute('aria-expanded'),'false')
  assert.ok(await coachKey.evaluate(el=>el===document.activeElement))
  assert.deepEqual(await page.evaluate(() => window.spoken), [], 'no guide sound before a gesture')
  const voiceUrl = local + '/assets/voice/zahra/*.mp3'
  if (width === 375) {
    // The preview returned a valid clip after the old 8s deadline.
    await page.route(voiceUrl, async route => {
      await new Promise(resolve => setTimeout(resolve, 9300))
      await route.continue()
    }, {times:1})
  }
  await tap(rail.locator('.gd-coach-labs'))
  await dialog.waitFor()
  const voice = dialog.locator('.gd-coach')
  if (width === 375) {
    await voice.locator('.gd-coach-note').filter({hasText:'Loading voice'}).waitFor()
    assert.ok(await voice.getByRole('button',{name:'Stop Zahra’s voice'}).isVisible())
  }
  await page.waitForFunction(() => window.spoken.includes(true), null, {timeout:14000})
  assert.equal(await voice.locator('.gd-coach-note').textContent(), '')
  const controls = voice.locator('.gd-guide-face')
  const cue = await voice.locator('.gd-coach-copy').innerText()
  await tap(controls)
  assert.equal(await voice.locator('.gd-coach-copy').innerText(),cue)
  assert.equal(await controls.getAttribute('aria-expanded'),'true')
  await tap(voice.getByRole('button', {name:'Mute guidance'}))
  assert.equal(await page.evaluate(() => window.spoken.at(-1)), false)
  const before = await page.evaluate(() => window.spoken.length)
  await page.keyboard.press('Escape')
  assert.ok(await dialog.isVisible())
  assert.equal(await controls.getAttribute('aria-expanded'),'false')
  assert.ok(await controls.evaluate(el=>el===document.activeElement))
  await tap(tech)
  await tap(plain)
  assert.equal(await page.evaluate(() => window.spoken.length),before)
  await tap(voice.getByRole('button', {name:'Unmute guidance'}))
  await page.waitForFunction(n => window.spoken.length > n && window.spoken.at(-1),before)
  await dialog.locator('.gd-lab-title select').selectOption('risk')
  await dialog.waitFor()
  assert.equal(await dialog.locator('.gd-lab-title select').inputValue(), 'risk')
  await page.keyboard.press('Escape')
  await dialog.waitFor({state:'hidden'})
  assert.equal(await rail.isVisible(), true)
  if (width === 375) {
    // Hold one real audio response until the player cancels or replaces it.
    for (const action of ['stop','close','mute','mode']) {
      let release
      const gate = new Promise(resolve => { release = resolve })
      await page.route(voiceUrl, async route => { await gate; await route.continue() }, {times:1})
      const count = () => page.evaluate(() => window.spoken.filter(Boolean).length)
      const previous = await count()
      const requested = page.waitForRequest(voiceUrl)
      await tap(rail.locator('.gd-coach-labs'))
      await requested
      assert.equal(await voice.locator('.gd-coach-note').textContent(), '')
      try {
        if (action === 'stop') await tap(voice.getByRole('button',{name:'Stop Zahra’s voice'}))
        if (action === 'close') await page.keyboard.press('Escape')
        if (action === 'mute') {
          await tap(controls)
          await tap(voice.getByRole('button',{name:'Mute guidance'}))
          await tap(controls)
        }
        if (action === 'mode') await tap(tech)
      } finally { release() }
      if (action === 'mode') await page.waitForFunction(n => window.spoken.filter(Boolean).length > n,previous)
      await page.waitForTimeout(350)
      assert.equal(await count(),previous + Number(action === 'mode'),action + ': stale cue played')
      if (action === 'mute') {
        await tap(voice.getByRole('button',{name:'Unmute guidance'}))
        await page.waitForFunction(n => window.spoken.filter(Boolean).length > n,previous)
      }
      if (action !== 'close') await page.keyboard.press('Escape')
      await dialog.waitFor({state:'hidden'})
    }
    console.log('PASS delayed recording, stop, exit, mute and replacement cue')
  }
  await tap(coachKey)
  await tap(find('.zahra-guide > summary'))
  await page.evaluate(() => window.switchDesk('perps'))
  assert.equal(await find('.gd-lab-picker select').inputValue(), 'risk')
  const ids = await page.evaluate(() => window.checkIds)
  assert.equal(ids.length, 9)
  for (const id of ids) {
    await find('.gd-lab-picker select').selectOption(id)
    await tap(find('.gd-lab-picker button'))
    await dialog.waitFor()
    await checkSize()
    assert.equal(await mode(tech), 'false')
    assert.equal(await numeric.isVisible(), false)
    assert.equal(await mode(plain), 'true')
    assert.equal(await dialog.locator('.gd-mode-note:visible').count(), 2)
    const old = await dialog.locator('aside [role=status]').innerText()
    await tap(primary)
    assert.notEqual(await dialog.locator('aside [role=status]').innerText(), old)
    assert.equal(await dialog.locator('aside').getAttribute('data-result'),'retry')
    assert.equal(await dialog.locator('.gd-guard.gd-focus-step').isVisible(),true)
    assert.equal(await dialog.locator('.gd-field').evaluate(el => el.open), false)
    await tap(dialog.locator('.gd-field > summary'))
    const outcomes = new Set()
    for (let variant = 0; variant < 3; variant++) {
      await tap(dialog.locator('.gd-field-picks button').nth(variant))
      outcomes.add(await dialog.locator('.gd-field-outcome').innerText())
    }
    assert.equal(outcomes.size, 3)
    await tap(tech)
    assert.ok(await numeric.isVisible())
    assert.equal(await mode(tech),'true')
    const scale = dialog.locator('.gd-lab-meter')
    const fraction = () => scale.evaluate(el => el.style.getPropertyValue('--fill'))
    const target = await scale.evaluate(el => el.style.getPropertyValue('--target'))
    assert.match(target, /^\d+(?:\.\d+)?%$/)
    const initial = await fraction()
    await numeric.fill('3')
    assert.notEqual(await fraction(), initial)
    assert.equal(await scale.evaluate(el => el.style.getPropertyValue('--target')), target)
    const value = dialog.locator('.gd-lab-form output strong')
    const result = await value.textContent()
    assert.ok(result && result !== '—', 'The live result needs a readable value')
    await tap(plain)
    assert.equal(await dialog.locator('[type=range]').inputValue(),'3')
    assert.equal(await value.textContent(),result,'Both modes should show the same result')
    await tap(tech)
    assert.equal(await numeric.inputValue(),'3')
    await numeric.fill('11')
    assert.ok(await scale.isHidden(), 'An invalid attempt must conceal the old marker')
    assert.equal(await value.textContent(),'—','Do not leave a stale result for invalid input')
    await tap(primary)
    assert.equal(await numeric.evaluate(input => input.validity.valid), false)
    await tap(guard)
    await numeric.fill('10')
    await numeric.press('Tab')
    await checkSize()
    const valid = await page.evaluate(async key => {
      const { validPractice } = await import('/api/_practice.ts')
      return Array.from({length:10}, (_, i) => i + 1).find(units => validPractice(key, {units, control:true}))
    }, id)
    await numeric.fill(String(valid))
    await tap(primary)
    assert.equal(await primary.innerText(), 'Done')
    assert.ok(await dialog.locator('.gd-safety').isVisible())
    if (id === 'builderPaths') assert.ok(await dialog.getByRole('button', {name:'Open my CV'}).isVisible())
    if (id === 'risk') {
      await tap(dialog.getByRole('button', {name:'Start over'}))
      await dialog.waitFor()
      assert.equal(await mode(tech), 'false')
      await tap(dialog.getByRole('button', {name:'Close'}))
    } else await tap(primary)
    await dialog.waitFor({state:'hidden'})
    await page.evaluate(key => { void window.checkPractical(key) }, id)
    await dialog.waitFor()
    assert.equal(await dialog.locator('.gd-field').evaluate(el => el.open), false)
    await tap(primary)
    assert.equal(await primary.innerText(), 'Test my plan')
    await dialog.locator('input[type=range]').evaluate((el, n) => {
      el.value = n
      el.dispatchEvent(new Event('input'))
    }, valid)
    await tap(guard)
    await tap(primary)
    assert.equal(await primary.innerText(), 'See my certificate')
    await tap(primary)
    await dialog.waitFor({state:'hidden'})
    await page.waitForFunction(() => document.querySelector('#root>output')?.textContent === 'Valid')
  }
  await tap(find('.zahra-guide > summary'))
  await tap(coachKey)
  await page.evaluate(() => {
    const button = document.createElement('button')
    document.querySelector('#root').append(button)
    button.click()
    button.click()
    button.remove()
  })
  assert.ok(await find('.zahra-guide.gd-has-cue').isVisible())
  await tap(find('.zahra-guide > summary'))
  await page.waitForFunction(() => document.querySelector('.zahra-guide details').open)
  await tap(find('.zahra-guide > summary'))
  await tap(page.getByRole('button', {name:'Open lesson'}))
  await find('.gd-lesson-guide').focus()
  await page.keyboard.press('Enter')
  assert.equal(await find('.gd-lesson-guide').getAttribute('aria-expanded'),'true')
  await page.keyboard.press('Escape')
  assert.equal(await find('.gd-lesson-guide').getAttribute('aria-expanded'),'false')
  await tap(find('.gd-lesson-guide'))
  assert.equal(await find('dialog[open]').count(),0)
  assert.ok(await find('.gd-lesson-guide + .gd-lesson-advice').isVisible())
  assert.ok(await find('.studio .st-controls').isVisible())
  assert.equal(await find('.studio .gd-guide-face').count(),1)
  assert.ok(await find('.gd-lesson-advice .gd-coach-key').evaluateAll(keys =>
    keys.length === 4 && keys.every(key=> key.getAttribute('aria-label') && key.querySelector('svg[aria-hidden=true]') &&
      key.offsetWidth >= 44 && key.offsetHeight >= 44)))
  assert.equal(await find('.gd-coach-photo').evaluate(el=>getComputedStyle(el).animationName),'none')
  await tap(find('.gd-lesson-advice').getByRole('button',{name:'Try a skill'}))
  const example = find('.gd-lesson-advice .gd-field')
  assert.ok(await example.isVisible())
  assert.match(await example.innerText(), /timetable link on your phone/)
  assert.match(await example.innerText(), /server timed out/)
  assert.ok(await example.locator('.gd-safety > p').isHidden())
  await tap(example.locator('.gd-safety > summary'))
  assert.match(await example.locator('.gd-safety > p').innerText(), /unfamiliar site/)
  assert.ok(await example.locator('.gd-safety details p').isHidden())
  await tap(find('.gd-lesson-advice').getByRole('button',{name:'Hide', exact:true}))
  assert.equal(await find('.gd-lesson-advice').count(),0)
  await tap(find('.st-controls button').last())
  assert.ok(await find('.gd-lesson-guide').isVisible())
  await tap(find('.gd-lesson-guide'))
  await page.evaluate(() => document.querySelector('#root').replaceChildren())
  assert.equal(await find('.gd-lesson-advice').count(),0)
  await dialog.waitFor({state:'hidden'})
  // Browsers without a device voice can switch from a bundled recording
  // to a caption-only step. The stale speaker and recording must both stop.
  await page.evaluate(async () => {
    Object.defineProperty(window, 'SpeechSynthesisUtterance', { value: undefined, configurable: true })
    const { coachBar } = await import('/src/coachBar.ts')
    const { areaCues } = await import('/src/coachCues.ts')
    window.stepGuide = coachBar(areaCues.creator)
    document.querySelector('#root').append(window.stepGuide.bar)
  })
  await tap(find('.gd-listen'))
  await find('.gd-coach.gd-speaking').waitFor()
  await page.evaluate(() => window.stepGuide.say('A caption-only step for this local test.'))
  assert.equal(await page.evaluate(() => window.spoken.at(-1)), false)
  assert.equal(await find('.gd-coach.gd-speaking,.gd-coach.gd-buffering').count(), 0)
  assert.match(await find('.gd-coach-note').innerText(), /Voice unavailable/)
  assert.match(await find('.gd-coach-copy').innerText(), /caption-only step/)
  assert.deepEqual(errors, [])
  console.log('PASS', width, theme, 'nine labs × three scenarios, challenge, replay, guide and safety cue')
  await context.close()
}

async function main() {
  const { createServer } = await import('vite')
  const server = await createServer({cacheDir:'tests/.out/mentor-browser', server:{host:'127.0.0.1', port:4832, fs:{allow:[process.cwd(), require('node:fs').realpathSync('node_modules')]}}})
  await server.listen()
  let browser
  try {
    browser = await chromium.launch({headless:true, executablePath:process.env.CHROMIUM_BIN, args:['--mute-audio']})
    const local = new URL(server.resolvedUrls.local[0]).origin
    for (const [w, h, theme] of [[375,720,'light'], [1280,840,'dark'], [320,620,'dark']]) {
      await check(browser, local, w, h, theme)
    }
  } finally {
    await browser?.close()
    await server.close()
  }
}
main().catch(err => { console.error(err); process.exitCode = 1 })
