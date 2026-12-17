// NODE_PATH=... CHROMIUM_PATH=... [CAPTURE_DIR=...] node tests/wallet-quick-keys.check.mjs
// Preview build only; no live accounts; intercept all API requests and writes.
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
const server = await preview({ configFile:false, build:{ outDir:process.env.BUILD_DIR || 'dist' }, preview:{ host:'127.0.0.1', port:0, open:false } })
const origin = 'http://127.0.0.1:' + server.httpServer.address().port

async function run(theme,width,height,flat) {
  const context = await browser.newContext({ viewport:{width,height}, isMobile:true, hasTouch:true, colorScheme:theme, reducedMotion:'reduce', serviceWorkers:'block' })
  const page = await context.newPage(), $ = q => page.locator(q)
  page.setDefaultTimeout(60000)
  const errors = [], moneyWrites = []
  page.on('pageerror',e => errors.push(e.message))
  await context.route('**/*',r => {
    const req=r.request(), url=new URL(req.url())
    if (url.origin!==origin) return r.abort()
    if (url.pathname.startsWith('/api/')) {
      if (req.method() !== 'GET' && (/cash-(send|request|answer)|topup-(create|confirm)/.test(url.search) || url.pathname.includes('checkout'))) moneyWrites.push(url.pathname+url.search)
      return r.fulfill({status:503,contentType:'application/json',body:'{}'})
    }
    return req.method() === 'GET' ? r.continue() : r.abort()
  })
  await context.routeWebSocket('**/*',r=>r.close())
  await page.addInitScript(({theme,key,save,flat})=>{
    localStorage.setItem('gd.ui',theme)
    localStorage.setItem('gd.voices','off')
    localStorage.setItem(key,JSON.stringify(save))
    if(flat) {
      const get=HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext=function(kind,...a){return kind.startsWith('webgl')?null:get.call(this,kind,...a)}
    }
  },{theme,key:SAVE_KEY,save:{...createSave(),ledger:85,body:'zuri'},flat})
  const pane=flat?'#wallet-dlg':'#cc-sheet-body'
  const tap=q=>$(q).tap()
  const key=name=>tap(`${pane} [data-wallet-action=${name}]`)
  const open=async()=>{
    if(!flat && await page.evaluate(()=>document.body.classList.contains('rail-shut'))) await tap('#rail-toggle')
    await $('.gd-device-row').waitFor()
    await tap('#cc-status')
    await $(`${pane} .wal-quick`).waitFor()
  }
  try {
    console.log('START',theme,width,flat?'map':'3d')
    await page.goto(origin+'/',{waitUntil:'domcontentloaded'})
    await tap('#play')
    await page.getByRole('button',{name:/18\+.*Full city/}).click()
    await $('#menu').waitFor({state:'hidden'})
    assert.equal(await page.evaluate(()=>document.body.classList.contains('flat')),flat)
    assert.equal(await page.evaluate(()=>document.documentElement.dataset.ui || 'dark'),theme)
    await open()
    const metrics=await $(pane).evaluate(p=>{
      const actions=(cls)=>[...p.querySelectorAll(cls)].map(b=>b.dataset.walletAction)
      const rects=sel=>[...p.querySelectorAll(sel)].map(b=>b.getBoundingClientRect())
      const {top,bottom}=p.getBoundingClientRect()
      const first=rects('.wal-round button'), all=rects('.wal-quick button')
      return { first:actions('.wal-round button'), second:actions('.wal-shortcuts button'),
        sameRow:first.every(b=>Math.abs(b.y-first[0].y)<1),
        minTarget:Math.min(...all.map(b=>Math.min(b.width,b.height))),
        visible:all.every(b=>b.top>=top && b.bottom<bottom),
        overflow:p.scrollWidth-p.clientWidth }
    })
    assert.deepEqual(metrics.first,['topup','send','request','receive'])
    assert.deepEqual(metrics.second,['shop','trade'])
    assert.ok(metrics.sameRow && metrics.minTarget>=44 && metrics.visible)
    assert.equal(metrics.overflow,0)
    assert.equal(await $(`${pane} .wal-quick`).getByRole('button',{name:'Watch',exact:true}).count(),0)
    console.log('Wallet keys',metrics)
    if(process.env.CAPTURE_DIR) await page.screenshot({path:join(process.env.CAPTURE_DIR,`${theme}-${width}-${flat?'map':'3d'}.png`)})
    const ledger=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)).ledger,SAVE_KEY)
    const initial=await ledger()
    for(const mode of ['send','request','receive']) {
      await key(mode)
      const overlay=flat?pane:'#cx-sheet'
      await $(overlay+' .cx-guest').waitFor()
      if(!flat) {
        assert.equal(await $(overlay+' .cx-tab[aria-pressed=true]').getAttribute('data-m'),mode)
      }
      assert.equal(await $(overlay+' .cx-in').count(),0)
      assert.match(await $(overlay+' .cx-guest').innerText(),/Sign in/)
      if(!flat) await tap(overlay+' .cx-x')
    }
    // An explicitly local dummy identity may render a form, but without a
    // real login or fee quote the existing Send/Request actions fail closed.
    await page.evaluate(()=>{
      localStorage.setItem('gd.privy.userId','did:privy:fixture-wallet-quick-keys')
      localStorage.setItem('gd.privy.username','wal_fixture')
    })
    await key('send')
    const overlay=flat?pane:'#cx-sheet'
    await $(overlay+' .cx-send input').first().waitFor()
    assert.equal(await $(overlay+' .cx-send .cx-go').isDisabled(),true)
    if(!flat) await tap(overlay+' .cx-x')
    await page.evaluate(()=>{
      localStorage.removeItem('gd.privy.userId')
      localStorage.removeItem('gd.privy.username')
    })
    if(!flat) {
      await tap('.wal-eye')
      assert.match(await $('.wal-big').innerText(),/•••/)
      assert.match(await $('.wal-assets').innerText(),/Balance hidden/)
      await tap('.wal-eye')
      const monitor=$('.wal-watch-secondary')
      assert.equal(await monitor.evaluate(n=>n.open),false)
      assert.equal(await monitor.locator('.watch-card').count(),0)
      await monitor.locator('summary').tap()
      await monitor.locator('.watch-card').waitFor()
      await monitor.locator('summary').tap()
      await $('.wal-seg').getByRole('button',{name:'Watchlist'}).tap()
      await $('.wal-hold-body .wal-chips').waitFor()
    }
    await key('topup')
    await (flat?$(pane+' .wallet-deposit'):$(pane+' .topup')).waitFor()
    await key('shop')
    assert.equal(await $('#sheet-title').innerText(),'Boutique')
    await $('#sheet .sheet-head').getByRole('button',{name:'Close',exact:true}).tap()
    await open()
    await key('trade')
    assert.equal(await $('#sheet-title').innerText(),'Trade')
    assert.deepEqual(moneyWrites,[])
    assert.equal(await ledger(),initial)
    assert.deepEqual(errors,[])
    console.log('PASS',theme,width,flat?'map':'3d')
  } catch(e) {
    console.error('Page errors',errors)
    if(process.env.CAPTURE_DIR) await page.screenshot({path:join(process.env.CAPTURE_DIR,`${theme}-${width}-${flat?'map':'3d'}-failed.png`)})
    throw e
  } finally { await context.close() }
}

try {
  if(!process.env.MAP_ONLY) {
    await run('dark',320,568,false)
    await run('light',390,844,false)
  }
  if(!process.env.CITY_ONLY) {
    await run('light',320,568,true)
    await run('dark',390,844,true)
  }
} finally { await browser.close(); await server.close() }
