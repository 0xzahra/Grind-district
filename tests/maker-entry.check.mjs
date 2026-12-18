// NODE_PATH=/path/to/playwright/node_modules CHROMIUM_PATH=/path/to/chromium node tests/maker-entry.check.mjs
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'
import { createSave, SAVE_KEY } from '../src/logic.ts'
const { chromium } = createRequire(import.meta.url)('playwright')
const server = await preview({ configFile: false, build: { outDir:'dist' }, preview:{host:'127.0.0.1',port:0} })
const origin = 'http://127.0.0.1:' + server.httpServer.address().port
const browser = await chromium.launch({ executablePath:process.env.CHROMIUM_PATH,args:['--disable-dev-shm-usage','--mute-audio'] })
try {
  for (const [width,theme] of [[320,'dark'],[390,'light']]) {
    const ctx = await browser.newContext({ viewport:{width,height:740},isMobile:true,hasTouch:true,reducedMotion:'reduce',colorScheme:theme,serviceWorkers:'block' })
    try {
      const seenWrites = [], errs = []
      await ctx.route('**/*',r=>{
        const req=r.request(), url=new URL(req.url())
        if(req.method()!=='GET') seenWrites.push(req.method()+' '+url.pathname)
        return req.method()==='GET' && url.origin===origin && !url.pathname.startsWith('/api/') ? r.continue():r.abort()
      })
      // This integration smoke runs through guest city entry with the supported overhead map.
      await ctx.addInitScript(({theme,key,data})=>{
        localStorage.setItem('gd.ui',theme)
        localStorage.setItem(key,JSON.stringify(data))
        const gc=HTMLCanvasElement.prototype.getContext
        HTMLCanvasElement.prototype.getContext=function(t,...args){return t.startsWith('webgl')?null:gc.call(this,t,...args)}
      },{theme,key:SAVE_KEY,data:{...createSave(),ledger:17.25}})
      await ctx.routeWebSocket('**/*',w=>w.close())
      const p=await ctx.newPage(), q=sel=>p.locator(sel)
      p.on('pageerror',e=>errs.push(e.message))
      await p.goto(origin,{waitUntil:'domcontentloaded'})
      await q('#play').tap()
      await p.getByRole('button',{name:/18\+.*Full city/}).click()
      await q('#nav #cc-playground').tap()
      const lab=q('dialog.gd-lab[open]')
      await lab.waitFor()
      const balance=() => lab.locator('.gd-maker-budget').innerText()
      const course=lab.getByRole('combobox',{name:'Choose a playground'})
      await course.selectOption('nfts')
      assert.equal(await balance(),'Practice wallet $17.25')
      await lab.getByRole('button',{name:'Open creator launchpad'}).tap()
      const marketplace=q('dialog.gd-marketplace[open]')
      await marketplace.waitFor()
      assert.ok(await marketplace.evaluate(n=>n.scrollWidth<=n.clientWidth+1))
      await p.keyboard.press('Escape')
      await marketplace.waitFor({state:'hidden'})
      assert.ok(await lab.getByRole('button',{name:'Open creator launchpad'}).evaluate(el=>document.activeElement===el))
      await lab.getByRole('button',{name:'Open creator launchpad'}).tap()
      const mpButton = name => marketplace.getByRole('button',{name,exact:true})
      for (const label of ['Sign up for practice','Fill a sample profile','Create practice profile']) await mpButton(label).tap()
      await marketplace.getByLabel('Collection name').fill('Kano in colour')
      for (const label of ['Create collection','Add first item','Use sample art']) await mpButton(label).tap()
      await marketplace.getByRole('checkbox').check()
      for (const label of ['Preview item','Review mint','Confirm mint · $3.50']) await mpButton(label).tap()
      assert.match(await marketplace.innerText(), /\$13\.75/)
      await p.keyboard.press('Escape')
      await marketplace.waitFor({state:'hidden'})
      assert.equal(await balance(),'Practice wallet $13.75')
      await lab.locator('.gd-maker-entry summary').tap()
      await lab.getByRole('button',{name:'Use a sample $20 budget'}).tap()
      assert.equal(await balance(),'Practice wallet $20.00')
      for(const [key,label,start,end] of [['agents','Open agent studio','$20.00','$18.00']]){
        await course.selectOption(key)
        assert.equal(await balance(),'Practice wallet '+start)
        const launch=lab.getByRole('button',{name:label})
        await launch.tap()
        const maker=q('dialog.gd-maker-shell[open]')
        await maker.waitFor()
        assert.ok(await maker.evaluate(n=>n.scrollWidth<=n.clientWidth+1))
        const manage = maker.locator('.gd-maker-manage')
        await manage.locator('summary').tap()
        assert.equal(await manage.evaluate(e=>e.open),true)
        await manage.locator('summary').tap()
        await maker.locator('.gd-maker-head').getByRole('button',{name:'Close',exact:true}).click()
        await maker.waitFor({state:'hidden'})
        assert.ok(await launch.evaluate(el=>document.activeElement===el))
        await launch.tap()
        const button=name=>maker.getByRole('button',{name,exact:true})
        await button('Use example').tap()
        for (const action of key==='agents'?['Review agent','Create agent · $2.00','Finish without a token']:['Review token','Mint token · $3.00','Finish practice']) await button(action).tap()
        await maker.waitFor({state:'hidden'})
        assert.equal(await balance(),'Practice wallet '+end)
      }
      // Supply/allocation is now under token creation, not the DAO exercise.
      await course.selectOption('token')
      const studio=q('dialog.pws[open]'),studioButton=name=>studio.getByRole('button',{name,exact:true})
      await studioButton('Practise supply and allocation').tap()
      await studioButton('Use example').tap()
      for(const action of ['Review token','Mint token · $3.00','Finish practice']) await studioButton(action).tap()
      assert.match(await studio.innerText(),/Practice budget: \$15\.00/)
      await studioButton('Close').click();await studio.waitFor({state:'detached'})
      await course.selectOption('daos')
      assert.equal(await lab.getByRole('button',{name:'Open token studio'}).count(),0)
      assert.equal(await p.evaluate(key=>JSON.parse(localStorage.getItem(key)).ledger,SAVE_KEY),17.25)
      // Existing city telemetry is intercepted; actual studio mutations must not emit any write.
      assert.deepEqual(seenWrites.filter(w=>!w.endsWith(' /api/track')),[])
      assert.deepEqual(errs,[])
      console.log('PASS',width,theme,'real guest entry, NFT/agent/token receipts, exact practice fees and no city-balance writes')
    } finally { await ctx.close() }
  }
} finally { await browser.close(); server.httpServer.closeAllConnections(); await new Promise(resolve=>server.httpServer.close(resolve)) }
