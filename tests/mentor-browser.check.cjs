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
  const tech = dialog.locator('[type=checkbox]').first()
  const checkSize = async () => {
    assert.ok(await dialog.evaluate(el => {
      const board = el.querySelector('.gd-lab-body')
      const heading = board.querySelector('.gd-lab-title')
      const brief = board.querySelector(':scope > p')
      return [el, board, el.querySelector('footer')].every(node => node.scrollWidth <= node.clientWidth + 1)
        && el.getBoundingClientRect().height <= innerHeight
        && (!heading || heading.getBoundingClientRect().bottom <= brief.getBoundingClientRect().top)
    }), 'A lab overflows the viewport or its heading overlaps the brief')
  }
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
    assert.equal(await tech.isChecked(), false)
    assert.equal(await numeric.isVisible(), false)
    const outcomes = new Set()
    for (let variant = 0; variant < 3; variant++) {
      await tap(dialog.locator('.gd-field-picks button').nth(variant))
      outcomes.add(await dialog.locator('.gd-field-outcome').innerText())
    }
    assert.equal(outcomes.size, 3)
    await tap(tech)
    assert.ok(await numeric.isVisible())
    await numeric.fill('11')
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
      assert.equal(await tech.isChecked(), false)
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
  await tap(find('.gd-lesson-guide'))
  await checkSize()
  await tap(primary)
  await tap(find('.st-controls button').last())
  assert.ok(await find('.gd-lesson-guide').isVisible())
  await tap(find('.gd-lesson-guide'))
  await page.evaluate(() => document.querySelector('#root').replaceChildren())
  await dialog.waitFor({state:'hidden'})
  assert.deepEqual(errors, [])
  console.log('PASS', width, theme, 'nine labs × three scenarios, challenge, replay, guide and safety cue')
  await context.close()
}

async function main() {
  const { createServer } = await import('vite')
  const server = await createServer({cacheDir:'tests/.out/mentor-browser', server:{host:'127.0.0.1', port:4832}})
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
