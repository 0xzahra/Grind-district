// After npm run build: CHROMIUM_PATH=/path/to/chromium node tests/demo-journey.browser.mjs
// Set BROWSER=webkit (and WEBKIT_PATH if needed) to check a second engine. The replay and guide stay offline from external services.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { mkdir } from 'node:fs/promises'
import { preview } from 'vite'
const engines = createRequire(import.meta.url)('playwright')
const name = process.env.BROWSER || 'chromium', engine = engines[name]
const server = await preview({
  configFile:false, preview:{ host:'127.0.0.1', port:0 },
  plugins:[{ name:'test-clean-links', configurePreviewServer(s) {
    const aliases = {'/demo':'/demo.html','/how-it-works':'/how-it-works.html','/certificates':'/certificates.html'}
    s.middlewares.use((req, res, next) => {
      const u = new URL(req.url, 'http://localhost')
      if (aliases[u.pathname]) req.url = aliases[u.pathname] + u.search
      next()
    })
  }}],
})
const origin = 'http://127.0.0.1:' + server.httpServer.address().port
const shots = process.env.DEMO_SHOTS
if (shots) await mkdir(shots,{recursive:true})
const browser = await engine.launch(name==='chromium' ? { executablePath:process.env.CHROMIUM_PATH,args:['--disable-dev-shm-usage'] } : { executablePath:process.env.WEBKIT_PATH ?? engine.executablePath() })
const steps = ['enter','path','walk','lesson','mentor','practice','creator','proof','cv']
const viewportMatrix = [[320,568,'light'],[320,568,'dark'],[390,844,'light'],[390,844,'dark'],[844,390,'dark']]
try {
  for (const [width,height,colorScheme] of viewportMatrix) {
    const context = await browser.newContext({viewport:{width,height},colorScheme,
      isMobile:true,hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce'})
    const outside = [], errors = []
    await context.route('**/*', r => {
      const req = r.request(), u = new URL(req.url())
      if (u.origin !== origin || req.method() !== 'GET' || u.pathname.startsWith('/api/')) {
        outside.push(req.method()+' '+u.pathname)
        return r.abort()
      }
      return r.continue()
    })
    const page=await context.newPage()
    page.on('pageerror',e=>errors.push(e.message))
    page.setDefaultTimeout(7000)
    const q = s => page.locator(s)
    const tap = s => q(s).tap()
    const tapHotspot = async () => {
      const spot=q('#spot')
      await spot.waitFor()
      const b=await spot.boundingBox()
      assert.ok(b && b.x>=0 && b.y>=0 && b.x+b.width<=width+1 && b.y+b.height<=height+1)
      await page.touchscreen.tap(b.x+b.width/2,b.y+b.height/2)
    }
    const shot = async id => { if(shots) await page.screenshot({path:join(shots,[name,width,height,colorScheme,id].join('-')+'.png'),animations:'disabled'}) }
    function swipe(delta) {
      return q('#phone').evaluate((el,dx) => {
        const start=new Event('touchstart'), end=new Event('touchend',{cancelable:true})
        Object.defineProperty(start,'touches',{value:[{clientX:100,clientY:100}]})
        Object.defineProperty(end,'changedTouches',{value:[{clientX:100+dx,clientY:102}]})
        el.dispatchEvent(start); el.dispatchEvent(end)
      },delta)
    }
    async function check(id) {
      await page.waitForFunction(expected => {
        const img=document.querySelector('#screen')
        return img && img.src.endsWith('/demo/replay-'+expected+'.webp') && img.complete && img.naturalWidth===585 && img.naturalHeight===1266
      },id)
      assert.equal(await q('#phone').getAttribute('data-view'),id)
      assert.equal(await q('#count').textContent(),steps.indexOf(id)+1+' of '+steps.length)
      assert.ok((await q('#screen').getAttribute('alt')).length>20)
      assert.equal(await q('#stamp').isVisible(),id==='proof'||id==='cv')
      assert.equal(await q('.replay-chapters [aria-current=step]').count(),1)
      assert.deepEqual(await page.evaluate(() => {
        return [...document.querySelectorAll('header,#phone,.copy,.controls,.replay-chapters, .controls button,.replay-chapters a,.copy .actions a')]
          .filter(el=>el.getClientRects().length)
          .map(el=>[el.getAttribute('class')||el.id,el.getBoundingClientRect(),el.scrollWidth,el.clientWidth,el.matches('button,a')])
          .filter(([_,r,sw,cw,key])=>r.left<-.5||r.right>innerWidth+.5||sw>cw+2||(key&&r.height<43.5)).map(([cls])=>cls)
      }),[],'phone controls fit: '+id)
    }
    try {
      await page.goto(origin+'/demo')
      await check('enter')
      assert.equal(await q('html').getAttribute('data-ui'),colorScheme==='light'?'light':null)
      assert.ok(await q('#back').isDisabled())
      assert.equal(await q('.copy a').filter({hasText:'First lesson'}).getAttribute('href'),'/?lesson=internet&src=demo&guided=1')
      assert.equal(await q('.copy a').filter({hasText:'Try the 3D tour'}).getAttribute('href'),'/?src=demo&tour=zahra')
      await shot('enter')
      await tapHotspot()
      await check('path')
      await tapHotspot()
      await check('walk')
      await swipe(-60); await check('lesson')
      await swipe(60); await check('walk')
      await q('#next').press('Enter'); await check('lesson')
      await tapHotspot(); await check('mentor')
      await tap('#back'); await check('lesson')
      await q('#next').press('Space'); await check('mentor')
      await tap('[data-demo-step=practice]'); await check('practice')
      assert.equal(new URL(page.url()).hash,'#practice')
      await shot('practice')
      await q('#next').press('ArrowRight'); await check('creator')
      await page.clock.install()
      await tap('#auto')
      assert.equal(await q('#auto').getAttribute('aria-pressed'),'true')
      await page.clock.runFor(7250)
      await check('proof')
      await tap('#auto')
      await page.clock.runFor(7300)
      await check('proof')
      await tap('#next'); await check('cv')
      await shot('cv')
      assert.ok(!await q('#auto').isVisible())
      assert.equal(await q('#next').innerText(),'Watch again')
      await tap('#next'); await check('enter')
      await page.goto(origin+'/demo#8'); await check('proof')
      await page.goto(origin+'/demo#11'); await check('practice')
      await context.route('**/demo/replay-mentor.webp',r=>r.abort())
      // Clear cached image routes before injecting a missing asset.
      await page.goto(origin+'/demo?asset-fixture=missing#mentor')
      await q('#missing').waitFor()
      assert.ok(!await q('#spot').isVisible())
      await tap('#next'); await check('practice')
      await page.goto(origin+'/how-it-works?src=telegram')
      assert.match(await q('h1').innerText(),/Learn it\. Try it\. Prove it\./)
      await shot('guide')
      const practice=q('details').filter({hasText:'04 · Practise in the sandbox'})
      await practice.locator('summary').tap()
      const modes=await practice.innerText()
      for(const phrase of ['Web3 experience doesn’t decide how you practise','without writing code','formulas or mock tools','Free practice doesn’t replace it']) assert.ok(modes.includes(phrase))
      const role=q('details').filter({hasText:'What if I already have a CV?'})
      await role.locator('summary').press('Enter')
      assert.match(await role.innerText(),/doesn’t upload, save or share the excerpt/)
      await Promise.all([page.waitForURL('**/demo?src=telegram#practice'), practice.getByRole('link',{name:'See Chart Lab'}).tap()])
      await check('practice')
      assert.equal(new URL(page.url()).searchParams.get('src'),'telegram')
      assert.deepEqual(await page.evaluate(()=>[localStorage.length,sessionStorage.length]),[0,0])
      assert.deepEqual(outside,[])
      assert.deepEqual(errors,[])
      console.log('PASS',name,width,height,colorScheme,'all captures; tap, keyboard, swipe handler, autoplay/pause, missing image recovery, old and new links, guide and privacy')
    } finally {await context.close()}
  }
  const nojs = await browser.newContext({javaScriptEnabled:false})
  const p = await nojs.newPage()
  await p.goto(origin+'/demo')
  assert.equal(await p.getByRole('link',{name:'First lesson',exact:true}).count(),1)
  assert.ok(await p.locator('noscript').isVisible())
  assert.ok(!await p.locator('.replay-chapters').isVisible())
  await nojs.close()
} finally {
  await browser.close()
  server.httpServer.closeAllConnections()
  await new Promise(resolve=>server.httpServer.close(resolve))
}
