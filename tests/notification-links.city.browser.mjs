// Local/preview guest browser: no private accounts, API traffic, or socket writes.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'
import { preview } from 'vite'
import { createSave } from '../src/logic.ts'
const { chromium }=createRequire(import.meta.url)('playwright')
const releases=JSON.parse(readFileSync(new URL('../public/updates.json',import.meta.url))).updates
const server=process.env.GAME_ORIGIN ? null : await preview({configFile:false,build:{outDir:process.env.BUILD_DIR||'dist'},preview:{host:'127.0.0.1',port:0}})
const origin=process.env.GAME_ORIGIN??'http://127.0.0.1:'+server.httpServer.address().port
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
  proxy:process.env.QA_PROXY?{server:process.env.QA_PROXY}:undefined,
  args:['--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio','--disable-gpu-compositing','--disable-zero-copy','--renderer-process-limit=1']})
try {
  const width=Number(process.env.WIDTH||390), theme=process.env.TEST_THEME??'light', reduced=process.env.REDUCED!=='0'
  const context=await browser.newContext({
    viewport:{width,height:width===320?568:844},isMobile:true,hasTouch:true,deviceScaleFactor:.6,
    reducedMotion:reduced?'reduce':'no-preference',serviceWorkers:'block'
  })
  await context.route('**/*',r=>{
    const u=new URL(r.request().url())
    return u.origin===origin&&r.request().method()==='GET'&&!u.pathname.startsWith('/api/')?r.continue():r.abort()
  })
  await context.routeWebSocket('**/*',ws=>ws.close())
  await context.addInitScript(({save,theme,daybook,publicCopy})=>{
    if(location.origin==='null')return
    localStorage.setItem('gd.guestId','note-route-check')
    localStorage.setItem('gd.save.v1.guest-note-route-check',JSON.stringify(save))
    localStorage.setItem('gd.lite','on');localStorage.setItem('gd.music','off');localStorage.setItem('gd.voices','off')
    localStorage.setItem('gd.tour.v1','1');localStorage.setItem('gd.introSeen','1');localStorage.setItem('gd.welcomed','1')
    localStorage.setItem('gd.ui',theme)
    localStorage.setItem('gd.dawnGreeting',new Date().toLocaleDateString('en-CA'))
    const at=Date.now()
    const [chart, cards, generic]=publicCopy
    const legacy=[
      {id:'old-chart',title:chart.title,body:chart.body,at,read:false},
      {id:'old-cards',title:cards.title,body:cards.body,at,read:false},
      {id:'generic',title:generic.title,body:generic.body,at,read:false},
      {id:'unknown-private',title:'Message from @previous-account',body:'Private to an unknown account',go:'dm:previous-account',at,read:false},
    ]
    const personal=[
      {id:'outside',title:'A local-only note',body:'The supplied destination is not an in-game action.',go:'https://example.invalid/',at,read:false},
      {id:'private-owned',title:'Current guest-only note',body:'Do not show under a different login.',at,read:false},
    ]
    if(daybook)personal.splice(0,0,{id:'new-daybook',title:'Your private Daybook',body:'Open your own saved activity.',go:'profile:daybook',at,read:false})
    localStorage.setItem('gd.notes.v1',JSON.stringify(legacy))
    localStorage.setItem('gd.save.v1.guest-note-route-check.notifications.v2',JSON.stringify(personal))
    for(const n of [chart,cards,generic])localStorage.setItem('gd.note.once.'+n.release,'1')
    sessionStorage.setItem('qa.legacy.notifications.exact',JSON.stringify(legacy))
    window.requestAnimationFrame=fn=>setTimeout(()=>fn(performance.now()),document.getElementById('menu')?.hidden?300:75)
    window.cancelAnimationFrame=clearTimeout
  },{theme,daybook:process.env.CHECK_DAYBOOK==='1',publicCopy:['u1218-chart-lab-reading','u1218-profile-my-cards','u1125-city-stats-card'].map(id=>{const r=releases.find(u=>u.id===id);return {release:id,title:r.title,body:r.body}}),save:{...createSave(new Date(),{graphics:'low'}),seenIntro:true,posX:0,posZ:25}})
  const page=await context.newPage()
  page.setDefaultTimeout(90000)
  await page.goto(origin,{waitUntil:'load'})
  await page.locator('#play').click();await page.getByRole('button',{name:/18\+.*Full city/}).click()
  await page.locator('#menu').waitFor({state:'hidden'})
  await page.waitForFunction(()=>performance.getEntriesByName('gd:revealed').length)
  assert(await page.evaluate(()=>!document.body.classList.contains('flat')&&!!document.querySelector('#view')?.getContext('webgl2')),'entered real 3D city')
  const sheet=page.locator('#cc-sheet'), menu=page.locator('#rail-toggle'), bell=page.locator('#cc-bell')
  async function notificationInbox(){
    if(await menu.getAttribute('aria-expanded')!=='true')await menu.dispatchEvent('click')
    await bell.dispatchEvent('click')
    await sheet.getByRole('heading',{name:'Notifications',exact:true}).waitFor()
  }
  await notificationInbox()
  const chartButton=sheet.getByRole('button',{name:'A clearer Chart Lab Open Chart Lab',exact:true})
  const cardsButton=sheet.getByRole('button',{name:'Find your pictures in My cards Open My cards',exact:true})
  const generic=sheet.getByRole('button',{name:'A tidier city stats card Read update',exact:true})
  const outside=sheet.getByRole('button',{name:'A local-only note Read notification',exact:true})
  const book=sheet.getByRole('button',{name:'Your private Daybook Open Daybook',exact:true})
  const initial=page.url()
  const header=await sheet.locator('#cc-sheet-title').evaluate(e=>({visible:e.scrollWidth<=e.clientWidth,text:e.textContent,focus:document.activeElement===e}))
  assert.deepEqual(header,{visible:true,text:'Notifications',focus:true})
  const geometry=await sheet.evaluate(e=>({overflow:e.scrollWidth>e.clientWidth+1,
    bodyOverflow:e.querySelector('#cc-sheet-body').scrollWidth>e.querySelector('#cc-sheet-body').clientWidth+1,
    fits:e.getBoundingClientRect().width<=innerWidth}))
  assert.deepEqual(geometry,{overflow:false,bodyOverflow:false,fits:true})
  if(reduced)assert.equal(await chartButton.evaluate(e=>getComputedStyle(e).transitionDuration),'0s')
  await chartButton.waitFor()
  assert.equal(await chartButton.locator('.cc-note-state').innerText(),'Unread')
  assert.equal(await sheet.getByText('@previous-account',{exact:false}).count(),0)
  if(process.env.CAPTURE_DIR)await page.screenshot({path:process.env.CAPTURE_DIR+'/notifications-'+width+'-'+theme+'.png'})
  await chartButton.locator('strong').tap() // tap the headline, not a small CTA
  const chart=page.getByRole('dialog',{name:'Chart Lab',exact:true})
  await chart.waitFor()
  assert.equal(await chart.locator('.cl-practice').innerText(),'Practice only · Play money')
  await chart.getByRole('button',{name:'Close Chart Lab',exact:true}).press('Enter')
  await chart.waitFor({state:'detached'})
  assert.equal(await menu.evaluate(e=>document.activeElement===e),true)
  await notificationInbox()
  assert.equal(await chartButton.locator('.cc-note-state').innerText(),'Read')
  assert.equal(await chartButton.count(),1,'old card stays single')
  await cardsButton.press('Enter')
  const cards=page.locator('#sheet details[data-profile-section="cards"]')
  await cards.waitFor()
  await page.waitForFunction(()=>document.activeElement===document.querySelector('#sheet details[data-profile-section="cards"]>summary'))
  assert.equal(await cards.evaluate(e=>e.open),true)
  assert.match(await cards.locator(':scope > summary').innerText(),/My cards/)
  await page.locator('#sheet .sheet-head').getByRole('button',{name:'Close',exact:true}).dispatchEvent('click')
  await notificationInbox()
  assert.equal(await cardsButton.locator('.cc-note-state').innerText(),'Read')
  if(process.env.CHECK_DAYBOOK==='1'){
    await book.press('Enter')
    const daybook=page.locator('#sheet details[data-profile-section="daybook"]')
    await daybook.waitFor()
    await page.waitForFunction(()=>document.activeElement===document.querySelector('#sheet details[data-profile-section="daybook"]>summary'))
    assert.equal(await daybook.evaluate(e=>e.open),true)
    await page.locator('#sheet .sheet-head').getByRole('button',{name:'Close',exact:true}).dispatchEvent('click')
    await notificationInbox()
  }
  await generic.press('Space')
  const article=sheet.locator('.cc-notice-detail')
  await article.waitFor()
  assert.ok((await article.innerText()).includes(releases.find(u=>u.id==='u1125-city-stats-card').body))
  assert.equal(await article.locator('h3').evaluate(e=>document.activeElement===e),true)
  await article.getByRole('button',{name:'Back to notifications',exact:true}).press('Enter')
  assert.equal(await generic.evaluate(e=>document.activeElement===e),true)
  assert.equal(await generic.locator('.cc-note-state').innerText(),'Read')
  await outside.press('Enter')
  assert.equal(page.url(),initial)
  assert.equal(await context.pages().length,1)
  assert.equal(await article.locator('a').count(),0)
  await sheet.locator('#cc-sheet-back').press('Enter')
  assert.equal(await outside.evaluate(e=>document.activeElement===e),true)
  const all=sheet.getByRole('button',{name:'Mark all read',exact:true})
  await all.press('Enter')
  assert.equal(await all.evaluate(e=>document.activeElement===e),true)
  assert.equal(await all.getAttribute('aria-disabled'),'true')
  const owned=sheet.getByRole('button',{name:'Current guest-only note Read notification',exact:true})
  await owned.waitFor()
  await page.evaluate(()=>{
    localStorage.setItem('gd.privy.userId','fictional-other-account')
    window.dispatchEvent(new Event('gd-auth-changed'))
  })
  await owned.waitFor({state:'detached'})
  assert.equal(await outside.count(),0)
  assert.equal(await chartButton.count(),1)
  assert.equal(await page.evaluate(()=>sessionStorage.getItem('qa.legacy.notifications.exact')===localStorage.getItem('gd.notes.v1')),true)
  await page.evaluate(()=>{
    localStorage.removeItem('gd.privy.userId')
    window.dispatchEvent(new StorageEvent('storage',{key:'gd.privy.userId'}))
  })
  await owned.waitFor()
  assert.equal(await owned.locator('.cc-note-state').innerText(),'Read')
  console.log('PASS',width,theme,'WebGL2 guest, full heading/no spill, chart title tap, My cards keyboard deep link, read/focus/invalid-action fallback, same-tab hide and cross-tab scope restore',reduced?'reduce':'default-motion')
} finally {
  await browser.close()
  if(server){server.httpServer.closeAllConnections();await new Promise(r=>server.httpServer.close(r))}
}
