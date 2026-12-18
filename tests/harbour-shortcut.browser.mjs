import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { createSave } from '../src/logic.ts'
import { preview } from 'vite'
const { chromium } = createRequire(import.meta.url)('playwright')
const app = await preview({configFile:false,build:{outDir:process.env.BUILD_DIR || 'dist'},preview:{host:'127.0.0.1',port:0}})
const origin = 'http://127.0.0.1:' + app.httpServer.address().port
const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--enable-webgl','--mute-audio']})
try {
  const context = await browser.newContext({viewport:{width:+(process.env.WIDTH||1120),height:+(process.env.HEIGHT||760)},reducedMotion:'reduce',serviceWorkers:'block'})
  await context.route('**/*',route => {
    const req=route.request(), url=new URL(req.url())
    return url.origin===origin&&req.method()==='GET'&&!url.pathname.startsWith('/api/') ? route.continue() : route.abort()
  })
  await context.routeWebSocket('**/*',socket=>socket.close())
  const page=await context.newPage()
  page.setDefaultTimeout(60000)
  page.on('pageerror', e=>console.error('pageerror',e.message))
  await page.addInitScript(save => {
    localStorage.setItem('gd.guestId','harbour-smoke')
    localStorage.setItem('gd.save.v1.guest-harbour-smoke',JSON.stringify(save))
    for (const [k,v] of Object.entries({'gd.tour.v1':'1','gd.introSeen':'1','gd.lite':'on','gd.voices':'off','gd.music':'off','gd.lang':'en-GB','gd.travelBy':'premium'})) localStorage.setItem(k,v)
    window.requestAnimationFrame=cb=>window.setTimeout(()=>cb(performance.now()),80)
    window.cancelAnimationFrame=id=>window.clearTimeout(id)
  }, {...createSave(new Date(),{graphics:'low'}),seenIntro:true,posX:0,posZ:25})
  await page.goto(origin+'/',{waitUntil:'domcontentloaded'})
  await page.locator('#play').click()
  await page.getByRole('button',{name:/18\+.*Full city/}).click()
  await page.locator('#menu').waitFor({state:'hidden'})
  await page.waitForFunction(()=>performance.getEntriesByName('gd:revealed').length)
  assert(await page.evaluate(()=> !document.body.classList.contains('flat')))
  const hit=async locator=>{ await locator.waitFor({state:'visible'}); await locator.dispatchEvent('click') }
  const open = async () => {
    if (await page.evaluate(()=>document.body.classList.contains('rail-shut'))) await hit(page.locator('#rail-toggle'))
    console.log('menu open'); await hit(page.locator('#nav [data-launch=phone]'))
    console.log('phone open'); await hit(page.locator('dialog.gd-device[open] [data-app=nav-boutique]'))
    console.log('boutique open')
    await hit(page.getByRole('button',{name:'Liabilities',exact:true}))
    await hit(page.getByRole('button',{name:/Ships and cruises/}))
  }
  console.log('3D city loaded'); await open(); console.log('clicked Ships and cruises')
  await page.waitForFunction(()=>{const p=JSON.parse(localStorage.getItem('gd.save.v1.guest-harbour-smoke'));return Math.hypot(p.posX-36,p.posZ+45.2)<2.4})
  await page.getByRole('button',{name:'Cast off',exact:true}).waitFor()
  assert.equal(await page.getByRole('dialog',{name:/Travel to Harbour/}).count(),0)
  assert.equal(await page.evaluate(()=> document.body.classList.contains('cab-ride')),false)
  assert.equal(await page.evaluate(()=> localStorage.getItem('gd.travelBy')),'premium')
  console.log('PASS: Boutique Liabilities opens the actual 3D harbour launch on foot, Cast off is reachable and no saved travel preference or fare changes.')
} finally {
  await browser.close()
  await app.close()
}
