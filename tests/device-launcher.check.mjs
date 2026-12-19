// Use the production-built client locally. No player data, accounts, camera, transfers or external requests.
// NODE_PATH=... CHROMIUM_PATH=... [CAPTURE_DIR=...] node tests/device-launcher.check.mjs
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { preview } from 'vite'
import { createSave, SAVE_KEY } from '../src/logic.ts'
const { chromium } = createRequire(import.meta.url)('playwright')
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: ['--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--enable-webgl','--mute-audio'],
})
const server = await preview({ configFile: false, build: { outDir: process.env.BUILD_DIR || 'dist' }, preview: { host: '127.0.0.1', port: 0, open: false } })
const origin = 'http://127.0.0.1:' + server.httpServer.address().port
async function run(theme, mobile, devices, fallback = false) {
  console.log('START',theme,mobile,devices,fallback)
  const sizes = mobile ? [[390,844],[320,568],[640,360]] : [[1280,820]]
  const c = await browser.newContext({
    viewport: {width: sizes[0][0], height: sizes[0][1]}, isMobile: mobile, hasTouch: mobile,
    colorScheme: theme, reducedMotion:'reduce', serviceWorkers:'block',
  })
  const errors = []
  const page = await c.newPage(), $ = q => page.locator(q)
  const press = q => mobile ? $(q).tap() : $(q).click()
  const shot = name => process.env.CAPTURE_DIR ? page.screenshot({path:join(process.env.CAPTURE_DIR,theme+'-'+name+'.png')}) : Promise.resolve()
  try {
    await c.route('**/*', r => {
      const req = r.request(), url = new URL(req.url())
      return url.origin === origin && req.method() === 'GET' && !url.pathname.startsWith('/api/') ? r.continue() : r.abort()
    })
    await c.routeWebSocket('**/*', ws => ws.close())
    page.setDefaultTimeout(60000)
    page.on('pageerror', e => errors.push(e.message))
    await page.addInitScript(({theme,key,fixture,fallback}) => {
      localStorage.setItem('gd.ui',theme)
      // Stop the synthetic browser playing sound; verify the actual app toggles/volume state instead.
      HTMLMediaElement.prototype.play = () => Promise.resolve()
      if (fixture) localStorage.setItem(key,JSON.stringify(fixture))
      if (fallback) {
        const get = HTMLCanvasElement.prototype.getContext
        HTMLCanvasElement.prototype.getContext = function(type, ...args) {
          return type.startsWith('webgl') ? null : get.call(this, type, ...args)
        }
      }
      window.triggers = []
      for (const ev of ['gd:photo','gd:selfie','gd:skit']) window.addEventListener(ev,()=>window.triggers.push(ev))
      document.addEventListener('click',e=>{
        const b = e.target.closest?.('#nav button[id],#shot')
        if (b) window.triggers.push(b.id)
      },true)
    },{theme,key:SAVE_KEY,fixture:{...createSave(),ownedVehicles:devices===true?['phone','laptop']:devices==='phone'?['phonepro']:devices==='desktop'?['minipc']:[]},fallback})
    await page.goto(origin+'/',{waitUntil:'domcontentloaded'})
    if (devices==='phone') {
      await page.evaluate(() => sessionStorage.setItem('gd.guest.path','city'))
      await page.evaluate(() => dispatchEvent(new Event('gd:path-changed')))
      await press('#entry .en-more summary')
      assert.equal(await $('#entry .en-path').isVisible(), true)
      await page.evaluate(() => {
        localStorage.setItem('gd.privy.username','fixture-user')
        dispatchEvent(new Event('gd-auth-changed'))
      })
      assert.equal(await $('#entry .en-path').isVisible(), false)
      await page.evaluate(() => {
        localStorage.removeItem('gd.privy.username')
        sessionStorage.removeItem('gd.guest.path')
        dispatchEvent(new Event('gd-auth-changed'))
      })
      await press('#entry .en-more summary')
    }
    await press('#play')
    await page.getByRole('button',{name:/18\+.*Full city/}).click()
    await $('#menu').waitFor({state:'hidden',timeout:60000})
    assert.equal(await page.evaluate(()=>document.body.classList.contains('flat')),fallback)
    if (!fallback) {
      assert.ok(await page.evaluate(()=>{const gl=document.querySelector('#view')?.getContext('webgl2');return gl&&!gl.isContextLost()}))
      await press('#rail-toggle')
    }
    const row = $('.gd-device-row')
    await row.waitFor({state:'attached'})
    if (devices!==true) {
      assert.equal(await row.isVisible(),Boolean(devices))
      assert.deepEqual(await row.locator('button').evaluateAll(ns=>ns.map(n=>n.dataset.launch)),devices?[devices]:[])
      assert.equal(await $('#nav-boutique').isVisible(),true)
      if (devices) {
        await press('#nav [data-launch='+devices+']')
        const single = $('dialog.gd-device[open]')
        await single.waitFor()
        assert.equal(await single.getAttribute('data-device'),devices)
        assert.equal(await single.locator('.gd-device-switch').isVisible(),false)
        await press('.gd-device-close')
      }
      assert.deepEqual(errors,[])
      console.log('PASS',theme,mobile?'touch':'keyboard',devices||'no gadgets',fallback?'map':'3D')
      return
    }
    await page.evaluate(()=>document.fonts.ready)
    if (!fallback) await page.waitForFunction(()=>Number(getComputedStyle(document.getElementById("nav")).opacity)>0.99,null,{polling:100})
    await shot('menu-'+sizes[0][0]+(fallback?'-map':''))
    await press('#nav [data-launch=phone]')
    const dialog = $('dialog.gd-device[open]')
    await dialog.waitFor()
    assert.equal(await page.evaluate(()=>document.documentElement.dataset.ui || 'dark'),theme)
    const ids = () => dialog.locator('[data-app]').evaluateAll(ns=>ns.map(n=>n.dataset.app))
    const first = await ids()
    assert.equal(await dialog.locator('.gd-device-status time').textContent().then(v=>/\d/.test(v)),true)
    await press('.gd-device-controls')
    assert.equal(await dialog.locator('.gd-device-controls').getAttribute('aria-expanded'),'true')
    const controls = dialog.locator('#gd-quick-controls')
    const heading = controls.getByRole('heading',{name:/control cent(?:er|re)/i})
    await heading.waitFor()
    assert.ok(await heading.evaluate(el=>getComputedStyle(el).color===getComputedStyle(el.closest('dialog')).color),'quick-heading contrast follows the current theme')
    await controls.getByRole('button',{name:/^theme/i}).click()
    assert.equal(await page.evaluate(()=>document.documentElement.dataset.ui||'dark'),theme==='dark'?'light':'dark')
    await controls.getByRole('button',{name:/^theme/i}).click()
    assert.equal(await page.evaluate(()=>localStorage.getItem('gd.ui')),theme)
    const savedMusic = await page.evaluate(()=>localStorage.getItem('gd.music') !== 'off')
    await controls.getByRole('button',{name:/^music /i}).click()
    await page.waitForFunction(expected=>(localStorage.getItem('gd.music') !== 'off') === expected,!savedMusic)
    await controls.getByRole('button',{name:/^music /i}).click()
    await page.waitForFunction(expected=>(localStorage.getItem('gd.music') !== 'off') === expected,savedMusic)
    const slider = controls.getByRole('slider')
    await slider.press('Home')
    await page.waitForFunction(()=>localStorage.getItem('gd.music.volume') === '0')
    await slider.press('End')
    await page.waitForFunction(()=>localStorage.getItem('gd.music.volume') === '100')
    await shot('controls-'+sizes[0][0]+(fallback?'-map':''))
    await page.keyboard.press('Escape')
    assert.equal(await dialog.locator('.gd-device-controls').getAttribute('aria-expanded'),'false')
    assert.ok(await dialog.locator('.gd-device-controls').evaluate(el=>document.activeElement===el),'focus returns to the toggle')
    if (!fallback) {
      const count = $('#cc-quests-left')
      const original = await count.evaluate(b=>[b.hidden,b.textContent])
      await count.evaluate(b=>{b.hidden=false; b.textContent='7'})
      await dialog.locator('[data-app=cc-quests] [data-badge="7"]').waitFor()
      await count.evaluate(b=>{b.hidden=true})
      await dialog.locator('[data-app=cc-quests] [data-badge]').waitFor({state:'detached'})
      await count.evaluate((b,[hidden,text])=>{b.hidden=hidden; b.textContent=text},original)
    }
    assert.equal(first.length,fallback?8:20)
    assert.equal(new Set(first).size,first.length)
    assert.ok(first.every(id=>!['nav-trade','nav-courses','cc-learn','cc-feed'].includes(id)))
    for (const [width,height] of sizes) {
      await page.setViewportSize({width,height})
      for (const device of ['phone','desktop']) {
        if (await dialog.getAttribute('data-device')!==device) await press('.gd-device-switch')
        assert.deepEqual(await ids(),first)
        const fit = await dialog.evaluate(d=>{
          const body = d.querySelector('.gd-device-body')
          const rect = d.getBoundingClientRect()
          return {
            outer:[rect.left,rect.top,innerWidth-rect.right,innerHeight-rect.bottom],
            spill: [d,body,...d.querySelectorAll('button,.gd-device-label')].filter(el=>el.scrollWidth>el.clientWidth+1).map(n=>n.className),
            small: [...d.querySelectorAll('button,input')].filter(el=>el.offsetParent && (el.offsetWidth<44||el.offsetHeight<44)).map(n=>n.innerText),
            scroll: body.scrollHeight - body.clientHeight,
          }
        })
        console.log(theme,width,device,JSON.stringify(fit))
        await shot(width+'-'+device+(fallback?'-map':''))
        if (height>=568) assert.equal(fit.scroll,0,'all 20 English app targets fit portrait screens')
        assert.ok(fit.outer.every(v=>v>=0)); assert.deepEqual(fit.spill,[]); assert.deepEqual(fit.small,[])
      }
    }
    await page.setViewportSize({width:sizes[0][0],height:sizes[0][1]})
    const search = dialog.locator('input[type=search]')
    await page.keyboard.press('Control+k')
    assert.ok(await search.evaluate(el=>document.activeElement===el))
    await page.evaluate(()=>{document.querySelector('#nav-city').disabled = true})
    await press('[data-app=nav-city]')
    await dialog.waitFor()
    await page.evaluate(()=>{document.querySelector('#nav-city').disabled = false})
    await search.fill('no such app')
    await $('.gd-device-empty').waitFor()
    await page.keyboard.press('Escape')
    assert.equal(await search.inputValue(),'')
    await search.fill('pRoF')
    await press('.gd-device-switch')
    assert.equal(await search.inputValue(),'pRoF')
    assert.equal(await dialog.locator('[data-app]:visible').count(),1)
    assert.ok((await dialog.locator('[data-app=nav-profile]').boundingBox()).y < sizes[0][1]/2)
    await page.keyboard.press('Escape')
    await page.keyboard.press('Escape')
    await dialog.waitFor({state:'hidden'})
    await $('#nav .gd-device-row').waitFor()
    await page.evaluate(()=>{document.querySelector('#nav-settings').disabled=true})
    await press('#nav [data-launch=desktop]')
    assert.ok(!(await ids()).includes('nav-settings'))
    await page.evaluate(()=>{document.querySelector('#nav-settings').disabled=false})
    if (!fallback) {
      await press('[data-app=cc-career]')
      await $('#cc-sheet').waitFor()
      await press('#cc-sheet-back')
      await press('#nav [data-launch=phone]')
    }
    await press('[data-app=nav-boutique]')
    await $('#sheet').getByRole('button',{name:'Gadgets',exact:true}).click()
    await $('#sheet .gadget-card').first().waitFor()
    assert.equal(await $('#sheet [data-launch]').count(),devices?2:0)
    assert.equal(await $('#sheet .cam-row').count(),devices?2:0)
    if (devices) {
      await press('#sheet [data-launch=phone]')
      await press('.gd-device-close')
      await press('#sheet [data-launch=desktop]')
      assert.deepEqual(await ids(),first)
    } else {
      await $('#sheet .sheet-head').getByRole('button',{name:'Close',exact:true}).click()
      if (!fallback) await press('#rail-toggle')
      await press('#nav [data-launch=phone]')
    }
    await search.fill('profile')
    await search.press('Enter')
    await $('.player-profile').waitFor()
    await $('#sheet .sheet-head').getByRole('button',{name:'Close',exact:true}).click()
    if (!fallback) await press('#rail-toggle')
    await press('#nav [data-launch=desktop]')
    await press('[data-app=cc-playground]')
    await $('dialog.gd-lab[open]').waitFor()
    const fired = await page.evaluate(()=>window.triggers)
    assert.deepEqual(fired, [...(fallback?[]:['cc-career','cc-sheet-back']),'nav-boutique','nav-profile','cc-playground'])
    assert.deepEqual(errors,[])
    console.log('PASS',theme,mobile?'touch':'keyboard',devices?'with gadgets':'no gadgets',fallback?'map':'3D',fired)
  } catch (e) {
    await shot('failure')
    console.error('Page errors:',errors)
    throw e
  } finally { await c.close() }
}
try {
  await run('dark',true,true,true)
  await run('dark',true,false)
  await run('dark',true,'phone')
  await run('light',true,'desktop')
  await run('light',true,true)
  await run('dark',false,true)
  await run('light',false,false)
} finally { await browser.close(); await server.close() }
