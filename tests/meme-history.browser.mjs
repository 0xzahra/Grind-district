// Isolated real Exchange UI. Asset history is read-only even for a rank-locked guest.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { createServer } from 'vite'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || 'playwright')
const server = await createServer({configFile:false,server:{host:'127.0.0.1',port:0,hmr:false},define:{__PREVIEW__:'true',__BUILD__:'"test"'}})
await server.listen()
const origin = 'http://127.0.0.1:' + server.httpServer.address().port
const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--disable-dev-shm-usage']})
const cases = [ ['DOGE','Dogecoin network'], ['SHIB','Ethereum'], ['PEPE','Ethereum'], ['WIF','Solana'], ['BONK','Solana'] ]
try {
  for (const width of [320, 390]) {
    const context = await browser.newContext({viewport:{width,height:740},isMobile:true,hasTouch:true,acceptDownloads:true,serviceWorkers:'block'})
    const writes = [], errors = []
    await context.route('**/*', route => {
      const request = route.request(), u = new URL(request.url())
      if (request.method() !== 'GET') { writes.push(u.pathname); return route.abort() }
      if (u.origin !== origin) return route.abort()
      if (u.pathname.startsWith('/api/') && !u.pathname.endsWith('.ts')) return route.fulfill({status:404,json:{}})
      if (u.pathname === '/meme-fixture') return route.fulfill({contentType:'text/html',body:'<!doctype html><meta charset="UTF-8"><meta name="viewport" content="width=device-width"><div id="exchange" class="sheet-card" style="width:100%;max-width:100%;position:relative;overflow:auto"></div>'})
      return route.continue()
    })
    const page = await context.newPage()
    page.on('pageerror', error => errors.push(error.message))
    await page.goto(origin + '/meme-fixture')
    await page.evaluate(async () => {
      await import('/src/style.css')
      const {renderExchange} = await import('/src/exchange.ts')
      const view = renderExchange('unit', {finish(){}}, 'spot')
      document.getElementById('exchange').append(view.el); view.paint()
    })
    const balances = () => page.evaluate(async () => { const {getSave}=await import('/src/state.ts');const {ledger,coins,xp}=getSave();return {ledger,coins,xp} })
    const before = await balances()
    const panel = page.locator('.mh-panel')
    assert.equal(await panel.count(),0,'Bitcoin does not show an unrelated history')
    for (const [symbol,network] of cases) {
      const search = page.getByRole('searchbox',{name:'Search coins'})
      await search.fill(symbol)
      await page.locator('.xch-chips').getByRole('button',{name:symbol,exact:true}).click()
      await panel.waitFor()
      const trigger = panel.locator('.mh-trigger')
      assert.match(await trigger.innerText(),new RegExp(symbol))
      assert.equal(await panel.getAttribute('open'),null,'compact until requested')
      await trigger.click()
      assert.match(await panel.innerText(),new RegExp('The internet meme.*The on-chain asset.*'+network,'s'))
      assert.equal(await panel.getByRole('heading',{name:'The physical collectible'}).count(),symbol === 'DOGE' ? 1 : 0)
      const geometry = await panel.evaluate(p => {
        const box=p.getBoundingClientRect(), button=p.querySelector('.mh-share').getBoundingClientRect()
        return {width:box.width,client:p.clientWidth,scroll:p.scrollWidth,button:button.height}
      })
      assert(geometry.width<=width+1 && geometry.scroll<=geometry.client+1 && geometry.button>=44,JSON.stringify(geometry))
      await panel.getByText('Sources',{exact:true}).click()
      const links = await panel.locator('a').evaluateAll(anchors => anchors.map(a=>[a.href,a.target,a.rel]))
      assert(links[0][0].includes('knowyourmeme.com') && links.length>=2 && links.every(([url,target,rel])=>url.startsWith('https:')&&target==='_blank'&&rel.includes('noopener')))
      if (process.env.SCREENSHOTS_DIR && symbol==='DOGE') await panel.screenshot({path:join(process.env.SCREENSHOTS_DIR,`history-${width}.png`)})
      if (width===390 || symbol==='DOGE') {
        const dl = page.waitForEvent('download')
        await panel.getByRole('button',{name:'Download PNG'}).click()
        const file=await dl; assert.equal(file.suggestedFilename(),`grind-district-meme-history-${symbol.toLowerCase()}.png`)
        const png=await readFile(await file.path())
        assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[1080,1350])
        if(process.env.SCREENSHOTS_DIR) await file.saveAs(join(process.env.SCREENSHOTS_DIR,`meme-${symbol}-${width}.png`))
      }
      if(symbol==='DOGE') {
        await panel.getByRole('button',{name:'Share history card'}).click()
        const sheet=page.getByRole('dialog',{name:'DOGE meme history'}); await sheet.waitFor()
        const picture=sheet.locator('img'); assert.deepEqual(await picture.evaluate(async img=>{await img.decode();return [img.naturalWidth,img.naturalHeight]}),[1080,1350])
        assert.match(await sheet.locator('.shr-cap').innerText(),/Know Your Meme.*ended/is)
        assert.match(await sheet.locator('.shr-cap').innerText(),/In-game trading uses play money/)
        await page.keyboard.press('Escape'); await sheet.waitFor({state:'detached'})
      }
    }
    assert.deepEqual(await balances(),before); assert.deepEqual(writes,[]); assert.deepEqual(errors,[])
    console.log('Meme history', width, ': five existing asset cards, mobile layout, links, downloads and share preview; no game writes')
    await context.close()
  }
} finally { await browser.close(); await server.close() }
