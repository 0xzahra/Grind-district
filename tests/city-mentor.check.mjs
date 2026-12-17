// Preview build on localhost only. No account, API, microphone or player data.
// NODE_PATH=... CHROMIUM_PATH=... [CAPTURE_DIR=...] node tests/city-mentor.check.mjs [map|city]
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { preview } from 'vite'
const { chromium } = createRequire(import.meta.url)('playwright')
const server = await preview({configFile:false,build:{outDir:process.env.BUILD_DIR || 'dist'}, preview:{host:'127.0.0.1',port:0}})
const origin = 'http://127.0.0.1:' + server.httpServer.address().port
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH,
  args:['--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--enable-webgl','--mute-audio'] })
async function run(mode) {
  const map = mode === 'map'
  const c = await browser.newContext({viewport:map?{width:320,height:568}:{width:390,height:844},
    isMobile:true,hasTouch:true,colorScheme:map?'light':'dark',reducedMotion:'reduce',serviceWorkers:'block'})
  const p = await c.newPage()
  p.setDefaultTimeout(60000)
  const errors = []
  p.on('pageerror', err => errors.push(err.message))
  await c.route('**/*', r => {
    const req = r.request(), url = new URL(req.url())
    return url.origin === origin && req.method() === 'GET' && !url.pathname.startsWith('/api/') ? r.continue() : r.abort()
  })
  await c.routeWebSocket('**/*',w=>w.close())
  await p.addInitScript(map => {
    localStorage.setItem('gd.ui',map?'light':'dark')
    if (map) {
      const original = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = function(type,...args) {
        return type.startsWith('webgl') ? null : original.call(this,type,...args)
      }
    }
    window.citySpeech = { began:0, glow:false, stopped:false }
    window.addEventListener('gd:voice', e => {
      if (e.detail?.who !== 'zahra') return
      const on = e.detail.on
      if (on) window.citySpeech.began++
      else window.citySpeech.stopped = true
      queueMicrotask(() => {
        if (on && document.querySelector('#ask-zahra.gd-city-speaking')) window.citySpeech.glow = true
      })
    })
  }, map)
  const delayed = map && process.env.DELAY_CITY_CUE === '1'
  let release, held = 0
  if (delayed) await c.route(origin + '/assets/voice/zahra/*.mp3', async r => {
    if (++held > 2) return r.continue()
    await new Promise(resolve => { release = resolve })
    await r.continue().catch(() => {}) // a closed guide aborts its pending download
  })
  const face = p.locator('#ask-zahra'), guide = p.locator('#city-mentor')
  const capture = label => process.env.CAPTURE_DIR ? p.screenshot({path:join(process.env.CAPTURE_DIR,mode+'-'+label+'.png')}) : Promise.resolve()
  const check = async () => {
    const issues = await p.evaluate(()=>{
      const fail=[]
      for (const key of document.querySelectorAll('#ask-zahra,#city-mentor button:not([hidden])')) {
        if (!key.offsetWidth) continue
        const {width,height,x,y}=key.getBoundingClientRect()
        if (width<44 || height<44 || x<0 || y<0 || x+width>innerWidth || y+height>innerHeight ||
            !key.contains(document.elementFromPoint(x+width/2,y+height/2))) fail.push(key.getAttribute('aria-label'))
      }
      return fail
    })
    assert.deepEqual(issues,[])
  }
  try {
    await p.goto(origin + '/', {waitUntil:'domcontentloaded'})
    await p.locator('#play').tap()
    await p.getByRole('button',{name:/18\+.*Full city/}).click()
    await p.locator('#menu').waitFor({state:'hidden'})
    await face.waitFor()
    assert.equal(await p.evaluate(()=>document.body.classList.contains('flat')),map)
    if (!map) assert.ok(await p.evaluate(()=>{const gl=document.querySelector('#view').getContext('webgl2');return gl&&!gl.isContextLost()}))
    await p.waitForFunction(()=>!document.getElementById('toast')?.offsetWidth || getComputedStyle(document.getElementById('toast')).opacity==='0')
    await check()
    await face.tap()
    await guide.waitFor()
    await check()
    assert.match(await guide.innerText(),map ? /City map/ : /In the city/)
    assert.equal(await p.evaluate(()=>window.citySpeech.began),0)
    console.log(mode, 'entry, portrait and default silence passed')
    await capture('start')
    await guide.getByRole('button',{name:/Read this tip|Speak on room/}).tap()
    if (delayed) {
      await guide.getByText('Loading voice…').waitFor()
      await p.waitForTimeout(7000) // 1.5s notice + 7s held request exceeds old 8s cutoff
      assert.equal(await guide.getByText('Loading voice…').isVisible(),true)
      assert.equal(await p.evaluate(()=>window.citySpeech.began),0)
      release()
    }
    await p.waitForFunction(()=>window.citySpeech.glow)
    assert.equal(await face.evaluate(el=>getComputedStyle(el,'::after').animationName),'none')
    if (!map) {
      await p.locator('#rail-toggle').tap()
      await face.waitFor({state:'hidden'})
    } else await guide.getByRole('button',{name:'Close guide'}).tap()
    await p.waitForFunction(()=>window.citySpeech.stopped)
    if (delayed) {
      await face.tap()
      await guide.getByRole('button',{name:'Another tip'}).tap()
      await guide.getByRole('button',{name:'Read this tip aloud'}).tap()
      await guide.getByText('Loading voice…').waitFor()
    }
    await p.locator('#go-home').tap()
    if (delayed) {
      release()
      await p.waitForTimeout(500)
      assert.equal(await p.evaluate(()=>window.citySpeech.began),1)
      assert.equal(await guide.isVisible(),false)
      console.log('Slow cue survived 8s and next pending cue cancelled on home transition')
    }
    if (map) {
      await p.locator('#sheet #ask-zahra').waitFor()
      await face.tap()
    } else {
      await p.waitForFunction(()=>document.body.classList.contains('in-room'))
    }
    await guide.waitFor()
    assert.match(await guide.innerText(),map ? /Desk opens your profile/ : /Grind desk/)
    await check()
    if (!map) {
      await p.waitForFunction(()=>window.citySpeech.began>=2)
      await p.setViewportSize({width:320,height:568})
      await check()
    }
    console.log(mode, 'speech, reduced-motion halo and home passed')
    await capture('home')
    await guide.getByRole('button',{name:'Close guide'}).tap()
    await guide.waitFor({state:'hidden'})
    if (map) await p.locator('#sheet .sheet-head > button.ghost').tap()
    else {
      await p.locator('#rail-toggle').tap()
      await p.locator('#go-home').tap()
      await p.waitForFunction(()=>!document.body.classList.contains('in-room'))
    }
    await face.tap()
    assert.match(await guide.innerText(),map ? /City map/ : /In the city/)
    await p.evaluate(()=>localStorage.setItem('gd.lessonVoice','off'))
    await guide.getByRole('button',{name:/Read this tip|Speak on room/}).tap()
    assert.match(await guide.innerText(),/Text only/)
    assert.equal(await face.evaluate(el=>el.classList.contains('gd-city-speaking')),false)
    await p.evaluate(()=>window.dispatchEvent(new CustomEvent('gd:course',{detail:'internet'})))
    await p.locator('#sheet:not([hidden])').waitFor()
    await face.waitFor({state:'hidden'})
    assert.equal(await guide.isVisible(),false)
    assert.deepEqual(errors,[])
    console.log(mode,'return, mute and lesson handoff passed')
  } catch(error) {
    console.error(mode, await p.evaluate(()=>[document.body.className, window.citySpeech, document.getElementById('city-mentor')?.innerText]))
    await capture('error')
    throw error
  } finally { await c.close() }
}
try {
  if (process.argv[2]!=='city') await run('map')
  if (process.argv[2]!=='map') await run('city')
} finally { await browser.close(); await server.close() }
