// Run with Playwright + Chromium: node tests/lab-replay-browser.check.cjs
// BROWSER=webkit uses WebKit instead. No network beyond a local Vite origin.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const engine = process.env.BROWSER || 'chromium'
const browserType = require('playwright')[engine]

async function layouts(browser, local, width, theme) {
  const height = width === 320 ? 620 : 780
  const context = await browser.newContext({
    viewport:{ width,height }, isMobile:true, hasTouch:true, colorScheme:theme,
    reducedMotion:'reduce', serviceWorkers:'block',
  })
  try {
    const errors = []
    await context.route('**/*', route => {
      const url = new URL(route.request().url())
      if (url.origin !== local || route.request().method() !== 'GET') return route.abort()
      if (url.pathname === '/api/track' && url.search === '?op=features') return route.fulfill({json:{askZahra:false}})
      if (url.pathname.startsWith('/api/') && !url.pathname.endsWith('.ts')) return route.abort()
      return route.continue()
    })
    const page = await context.newPage()
    page.on('pageerror', error => errors.push(error.message))
    page.setDefaultTimeout(10000)
    await page.goto(local + '/tests/mentor.check.html?theme=' + theme)
    await page.waitForFunction(() => window.ready === true)
    const ids = await page.evaluate(() => window.checkIds)
    assert.equal(ids.length,9)
    const chosen = process.env.TRADE_ONLY === '1' ? ['risk'] : ids
    for (const id of chosen) {
      // Pass a real result from the in-game exercise through to the on-device CV.
      await page.evaluate(async key => {
        localStorage.clear()
        const game = await import('/src/state.ts')
        const { runLab } = await import('/src/practiceLab.ts')
        const { courseById } = await import('/src/courses.ts')
        const { renderCvPaper } = await import('/src/cvPaper.ts')
        const { validPractice } = await import('/api/_practice.ts')
        game.loadSave('low')
        window.visibleCourse = () => !!renderCvPaper().querySelector('[data-course="' + key + '"]')
        window.nextPlan = Array.from({length:10},(_,i)=>i+1).find(units=>validPractice(key,{units,control:true}))
        window.finished = runLab(key).then(plan => {
          if (!plan) return false
          return game.submitCourse(key,courseById(key).questions.map(q=>q.answer),undefined,plan).ok
        })
      },id)
      const dialog = page.locator('dialog.gd-lab[open]')
      await dialog.waitFor()
      const checkLayout = async () => {
        assert.ok(await dialog.evaluate(el => [el,el.querySelector('.gd-lab-body'),el.querySelector('.gd-field'),el.querySelector('.gd-field-outcome')]
          .every(box => box.scrollWidth <= box.clientWidth + 1) && el.getBoundingClientRect().height <= innerHeight
            && el.querySelector('.gd-field-replay').getBoundingClientRect().height >= 44), id + ' overflow or small target')
      }
      const toggle = dialog.locator('.gd-field-replay')
      const score = dialog.locator('.gd-lab-form output strong')
      const outcome = dialog.locator('.gd-field-outcome')
      const details = dialog.locator('.gd-field')
      const primary = dialog.locator('footer button').first()
      if (id === 'risk') {
        assert.equal(await dialog.getAttribute('aria-label'),'Trading & DeFi')
        assert.equal(await details.locator(':scope > summary').innerText(),'Fill simulator')
      }
      const move = (target) => target.tap()
      assert.equal(await page.evaluate(() => window.visibleCourse()),false)
      assert.equal(await dialog.locator('.gd-mode-plain').getAttribute('aria-pressed'),'true')
      if (!await details.evaluate(el => el.open)) await move(details.locator(':scope > summary'))
      // Check language changes on the mounted exercise as well as static keys.
      if (process.env.CHECK_LAB_LOCALES === '1') {
        for (const locale of ['ig','fuv','sw','en-GB']) {
          const labels = await page.evaluate(async ([key,lang]) => {
            const {setLang,t} = await import('/src/i18n.ts')
            const {projects} = await import('/src/labScenarios.ts')
            const {replayActions} = await import('/src/labReplay.ts')
            setLang(lang)
            const project = projects[key]
            return [project.title,...project.options,replayActions[key],'Restore first case'].map(t)
          },[id,locale])
          assert.equal(await details.locator(':scope > summary').innerText(),labels[0])
          assert.deepEqual(await details.locator('.gd-field-picks button').allTextContents(),labels.slice(1,4))
          assert.equal(await toggle.textContent(),labels[4])
          await move(toggle)
          assert.equal(await toggle.textContent(),labels[5])
          await checkLayout()
          await move(toggle)
        }
      }
      const breakdown = dialog.locator('.gd-trade-breakdown')
      assert.equal(await breakdown.isVisible(),false)
      const initialScore = await score.textContent()
      for (let i=0; i<3; i++) {
        await move(dialog.locator('.gd-field-picks button').nth(i))
        const before = await outcome.innerText()
        await move(toggle)
        assert.notEqual(await outcome.innerText(),before,id)
        assert.equal(await breakdown.isVisible(),id === 'risk')
        if (id === 'risk') {
          assert.equal(await breakdown.evaluate(el=>el.open),false)
          assert.equal(await breakdown.locator('summary').innerText(),'What changed?')
          assert.doesNotMatch(await dialog.innerText(),/quantum/i)
          await move(breakdown.locator('summary'))
          assert.equal(await breakdown.locator('dd').count(),4)
          assert.match(await breakdown.innerText(),i === 2 ? /whole swap clears/ : /Loss on fills/)
          await checkLayout()
        }
        assert.equal(await outcome.locator('code').isVisible(),false)
        assert.equal(await score.textContent(),initialScore)
        await checkLayout()
        await move(toggle)
        assert.equal(await outcome.innerText(),before)
        assert.equal(await breakdown.isVisible(),false)
      }
      await move(dialog.locator('.gd-mode-tech'))
      await move(toggle)
      assert.equal(await outcome.locator('code').isVisible(),true)
      const valid = await page.evaluate(() => window.nextPlan)
      await dialog.locator('[type=number]').fill('11')
      assert.equal(await details.isVisible(),false,'Do not display stale outcomes for an invalid size')
      await dialog.locator('[type=number]').fill(String(valid))
      assert.equal(await details.isVisible(),true)
      assert.equal(await details.evaluate(el=>el.open),true)
      await move(dialog.locator('input[type=checkbox]').last())
      assert.equal(await page.evaluate(() => window.visibleCourse()),false,'A replay cannot award CV credit')
      await checkLayout()
      if (id === 'risk') {
        await move(breakdown.locator('summary'))
        assert.match(await breakdown.innerText(),/minimum stops the swap/)
        const target = async () => {
          await breakdown.scrollIntoViewIfNeeded()
          assert.ok(await breakdown.evaluate(el => el.scrollWidth <= el.clientWidth + 1))
          await checkLayout()
        }
        await target()
        if (process.env.LAB_PROOF) await page.screenshot({path: process.env.LAB_PROOF + '/pool-' + engine + '-' + width + '-' + theme + '.png'})
        const baseScore = await score.textContent()
        await move(dialog.locator('.gd-field-picks button').nth(1))
        await target()
        assert.match(await breakdown.innerText(),/Gap below target/)
        assert.equal(await score.textContent(),baseScore)
        if (process.env.LAB_PROOF) await page.screenshot({path: process.env.LAB_PROOF + '/gap-' + engine + '-' + width + '-' + theme + '.png'})
        await dialog.locator('[type=number]').fill('8')
        assert.match(await breakdown.innerText(),/Only part of the order sold/)
        await dialog.locator('[type=number]').fill(String(valid))
        assert.equal(await score.textContent(),baseScore)
      }
      await move(primary)
      assert.equal(await primary.innerText(),'See my certificate')
      await move(primary)
      assert.equal(await page.evaluate(() => window.finished),true)
      assert.equal(await page.evaluate(() => window.visibleCourse()),true,'Missing guest CV item: ' + id)
    }
    assert.deepEqual(errors,[])
    console.log('PASS',engine,width,theme,chosen.length,'gated labs ·',chosen.length*3,'reversible cases · technical detail · trade breakdowns · on-device CV')
  } finally { await context.close() }
}

async function main() {
  const { createServer } = await import('vite')
  const server = await createServer({cacheDir:'tests/.out/lab-replay-' + engine,server:{
    host:'127.0.0.1', port:4918, fs:{allow:[process.cwd(),fs.realpathSync('node_modules')]},
  }})
  await server.listen()
  let browser
  try {
    const local = new URL(server.resolvedUrls.local[0]).origin
    browser = await browserType.launch({headless:true,executablePath:engine === 'chromium' ? process.env.CHROMIUM_BIN : browserType.executablePath()})
    for (const width of [320,390]) for (const theme of ['light','dark']) await layouts(browser,local,width,theme)
  } finally {
    await browser?.close()
    await server.close()
  }
}
main().catch(err => { console.error(err); process.exitCode = 1 })
