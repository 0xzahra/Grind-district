import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { realpathSync } from 'node:fs'
import { createServer } from 'vite'
const { chromium } = createRequire(import.meta.url)('playwright')
const server = await createServer({configFile:false,server:{host:'127.0.0.1',port:0,fs:{allow:[process.cwd(),realpathSync('node_modules')]}}})
await server.listen()
const origin = 'http://127.0.0.1:' + server.httpServer.address().port
const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--disable-dev-shm-usage','--mute-audio']})
try {
  for (const [width, theme] of [[320,'dark'],[390,'light']]) {
    const context = await browser.newContext({viewport:{width,height:720},hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block'})
    const page = await context.newPage()
    const errors = []
    page.on('pageerror',e=>errors.push(e.message))
    await context.route('**/*',r=>{
      const u = new URL(r.request().url())
      if (u.origin !== origin || r.request().method() !== 'GET' || (u.pathname.startsWith('/api/') && !u.pathname.endsWith('.ts'))) return r.abort()
      if (u.pathname === '/venue-fixture') return r.fulfill({contentType:'text/html',body:`<!doctype html><html data-ui="${theme}"><meta name="viewport" content="width=device-width, initial-scale=1"><button id="open">Playground</button><script type="module">import {runLab} from '/src/practiceLab.ts'; document.getElementById('open').onclick=()=>void runLab('risk',true); window.fixtureReady=true</script>`})
      return r.continue()
    })
    await page.goto(origin + '/venue-fixture')
    await page.waitForFunction(() => window.fixtureReady === true)
    await page.getByRole('button',{name:'Playground'}).click()
    const lab = page.getByRole('dialog',{name:'Trading & DeFi'})
    const link = lab.getByRole('button',{name:'Order book vs pool'})
    await link.click()
    const exercise = page.getByRole('dialog',{name:'Order book vs pool'})
    await exercise.getByText('DIST / USD', {exact:false}).waitFor()
    assert.ok((await exercise.innerText()).includes('1 price level'))
    await exercise.getByRole('button',{name:'100 units'}).tap()
    assert.ok((await exercise.innerText()).includes('3 price levels'))
    assert.match(await exercise.getByRole('status').innerText(), /\$1,000.00/)
    assert.equal(await exercise.evaluate(d=>d.scrollWidth > d.clientWidth + 1), false)
    await exercise.getByRole('button',{name:'Close'}).click()
    await exercise.waitFor({state:'detached'})
    assert.equal(await link.evaluate(b=>b === document.activeElement),true)
    assert.deepEqual(errors, [])
    await context.close()
    console.log('PASS:', width, theme, 'opens, changes both estimates and restores focus')
  }
} finally {
  await browser.close()
  await server.close()
}
