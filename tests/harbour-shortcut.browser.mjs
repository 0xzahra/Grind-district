import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'
const { chromium } = createRequire(import.meta.url)('playwright')
const app = await preview({configFile:false,build:{outDir:process.env.BUILD_DIR || 'dist'},preview:{host:'127.0.0.1',port:0}})
const origin = 'http://127.0.0.1:' + app.httpServer.address().port
const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio']})
try {
  const context = await browser.newContext({viewport:{width:1120,height:760},reducedMotion:'reduce',serviceWorkers:'block'})
  await context.route('**/*',route => {
    const req=route.request(), url=new URL(req.url())
    return url.origin===origin&&req.method()==='GET'&&!url.pathname.startsWith('/api/') ? route.continue() : route.abort()
  })
  await context.routeWebSocket('**/*',socket=>socket.close())
  const page=await context.newPage()
  page.setDefaultTimeout(90000)
  await page.addInitScript(() => {
    for (const [k,v] of Object.entries({'gd.tour.v1':'1','gd.introSeen':'1','gd.lite':'on','gd.voices':'off','gd.music':'off','gd.lang':'en-GB','gd.travelBy':'premium'})) localStorage.setItem(k,v)
    window.requestAnimationFrame=cb=>window.setTimeout(()=>cb(performance.now()),80)
    window.cancelAnimationFrame=id=>window.clearTimeout(id)
  })
  await page.goto(origin+'/?debugmap',{waitUntil:'domcontentloaded'})
  await page.locator('#play').click()
  await page.getByRole('button',{name:/18\+.*Full city/}).click()
  await page.locator('#menu').waitFor({state:'hidden'})
  await page.waitForFunction(()=>typeof window.__pos==='function' && performance.getEntriesByName('gd:revealed').length)
  assert(await page.evaluate(()=> !document.body.classList.contains('flat')))
  await page.evaluate(()=>window.__tp(0,25))
  const open = async () => {
    await page.locator('#rail-toggle').click()
    await page.locator('#nav-boutique').click()
    await page.getByRole('button',{name:'Liabilities',exact:true}).click()
    await page.getByRole('button',{name:/Ships and cruises/}).click()
  }
  await open()
  await page.waitForFunction(()=>Math.hypot(window.__pos().x-36,window.__pos().z+45.2)<2.4)
  await page.getByRole('button',{name:'Cast off',exact:true}).waitFor()
  assert.equal(await page.getByRole('dialog',{name:/Travel to Harbour/}).count(),0)
  assert.equal(await page.evaluate(()=> document.body.classList.contains('cab-ride')),false)
  assert.equal(await page.evaluate(()=> localStorage.getItem('gd.travelBy')),'premium')
  console.log('PASS: Boutique Liabilities opens the actual 3D harbour launch on foot, Cast off is reachable and no saved travel preference or fare changes.')
} finally {
  await browser.close()
  await app.close()
}
