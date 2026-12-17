// Local, built app. CHROMIUM_PATH=/path/to/chromium CAPTURE_DIR=/dir node tests/gadget-catalog.browser.mjs
// Use BASELINE_DIR for matching before screens, or ONLY_WEBGL=1 for just desktop 3D.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'
import { preview } from 'vite'
import { createSave, DRONES, VEHICLES, money, SAVE_KEY } from '../src/logic.ts'
import { GADGET_CATALOG } from '../src/gadgetCatalogIds.ts'

const {chromium}=createRequire(import.meta.url)('playwright')
const desktopOnly=process.env.ONLY_WEBGL==='1'
const shots=process.env.CAPTURE_DIR
if(shots)await mkdir(shots,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:[
  '--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--mute-audio'
]})
const start=dir=>preview({configFile:false,build:{outDir:dir},preview:{host:'127.0.0.1',port:0,open:false}})
const after=await start(process.env.BUILD_DIR??'dist')
const before=process.env.BASELINE_DIR?await start(process.env.BASELINE_DIR):null
const cases=[[320,568,'light',false],[390,844,'dark',false],[1280,800,'dark',true]]
const items=[...DRONES,...VEHICLES.filter(x=>['phone','laptop','accessory'].includes(x.kind))]

async function run(server,width,height,theme,webgl,phase){
  const origin='http://127.0.0.1:'+server.httpServer.address().port
  const context=await browser.newContext({viewport:{width,height},isMobile:!webgl,hasTouch:!webgl,
    serviceWorkers:'block',reducedMotion:'reduce',colorScheme:theme})
  const failures=[],requests=[],errors=[]
  await context.route('**/*',route=>{
    const req=route.request(),url=new URL(req.url())
    requests.push(url.pathname)
    if(url.origin!==origin || req.method()!=='GET')return route.abort()
    if(url.pathname.startsWith('/api/'))return route.fulfill({json:{}})
    if(phase==='after'&&width===320&&url.pathname==='/assets/gadget-catalog/v1/vrset.webp'){
      failures.push(url.pathname);return route.abort()
    }
    return route.continue()
  })
  await context.routeWebSocket('**/*',ws=>ws.close())
  const page=await context.newPage()
  page.setDefaultTimeout(webgl?50000:15000)
  page.on('pageerror',err=>errors.push(err.message))
  await page.addInitScript(({theme,key,data,webgl})=>{
    localStorage.setItem('gd.ui',theme)
    localStorage.setItem('gd.lite','on')
    localStorage.setItem('gd.voices','off')
    localStorage.setItem(key,JSON.stringify(data))
    if(!webgl){
      const context=HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext=function(type,...args){return type.startsWith('webgl')?null:context.call(this,type,...args)}
    }
  },{theme,key:SAVE_KEY,webgl,data:{...createSave(new Date(),{graphics:'low'}),seenIntro:true,ledger:410}})
  const press=loc=>webgl?loc.click():loc.tap()
  const capture=async(label)=>{if(shots)await page.screenshot({path:join(shots,[phase,width,theme,label].join('-')+'.png'),animations:'disabled'})}
  try{
    await page.goto(origin+'/',{waitUntil:'domcontentloaded'})
    await press(page.locator('#play'))
    await press(page.getByRole('button',{name:/18\+.*Full city/}))
    await page.locator('#menu').waitFor({state:'hidden'})
    if(webgl)assert.ok(await page.evaluate(()=>!document.body.classList.contains('flat')&&!!document.querySelector('#view').getContext('webgl2')))
    if(!await page.locator('#nav-boutique').isVisible())await press(page.locator('#rail-toggle'))
    await press(page.locator('#nav-boutique'))
    const shop=page.locator('#sheet .bt-shop')
    await shop.waitFor()
    assert.equal(requests.filter(x=>x.includes('/gadget-catalog/')).length,0)
    await press(shop.getByRole('button',{name:'Gadgets',exact:true}))
    const cards=page.locator('#sheet .gadget-card')
    await cards.first().waitFor()
    const art=(id)=>phase==='before' ? cards.nth(GADGET_CATALOG.indexOf(id)).locator('.shop-pic') : cards.locator('.gadget-portrait[data-gadget="'+id+'"]')
    const row=(id)=>cards.filter({has:page.locator('[data-gadget="'+id+'"]')})
    assert.equal(await cards.count(),items.length)
    assert.deepEqual(await cards.locator('.gadget-head b').allTextContents(),items.map(x=>x.label))
    assert.deepEqual(await cards.locator('.gadget-head small').allTextContents(),items.map(x=>money(x.price)))
    const show=async(id)=>{
      await art(id).scrollIntoViewIfNeeded()
      if(phase==='before'){await art(id).waitFor();return}
      if(width===320&&id==='vrset'){await art(id).locator('.shop-pic svg').waitFor();return}
      await art(id).locator('img').evaluate(async img=>{await img.decode()})
      assert.equal(await art(id).locator('img').evaluate(i=>i.naturalWidth),640)
    }
    // Real shop screens, in the same viewport and scroll anchors before and after.
    for(const id of ['scout','phonepro','ultrabook','watch']){
      await show(id)
      await capture(id)
    }
    if(phase==='before')return
    for(const id of GADGET_CATALOG)await show(id)
    assert.deepEqual(failures,width===320?['/assets/gadget-catalog/v1/vrset.webp']:[])
    assert.ok(await cards.evaluateAll(els=>els.every(el=>{
      const stage=el.querySelector('.gadget-portrait')
      return el.scrollWidth<=el.clientWidth+1&&stage.clientWidth>125&&stage.clientHeight>60&&
        [...el.querySelectorAll('.gadget-acts button')].every(b=>b.getBoundingClientRect().height>=36)
    })))
    assert.equal(await cards.locator('.gadget-portrait img[loading=lazy]').count(),items.length-failures.length)
    const state=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),SAVE_KEY)
    const buy=async(id,price)=>{
      const ledger=(await state()).ledger
      await press(row(id).getByRole('button',{name:'Buy · '+money(price),exact:true}))
      await row(id).getByText('Yours',{exact:true}).waitFor()
      const s=await state()
      assert.equal(s.ledger,ledger-price)
      assert.ok(s.ownedVehicles.includes(id))
    }
    // The phones, PC and tablet still invoke the original owned-device launch path.
    for(const [id,price,layout] of [['phone',40,'phone'],['desktop',160,'desktop'],['tablet',130,'desktop']]){
      await buy(id,price)
      await press(row(id).locator('[data-launch='+layout+']'))
      const launcher=page.locator('dialog.gd-device[open]')
      await launcher.waitFor()
      assert.equal(await launcher.getAttribute('data-device'),layout)
      await page.keyboard.press('Escape');await launcher.waitFor({state:'detached'})
      await row(id).waitFor()
    }
    await buy('earbuds',15)
    await press(row('earbuds').getByRole('button',{name:'Wear the wireless earbuds',exact:true}))
    await row('earbuds').getByRole('button',{name:'Take off the wireless earbuds',exact:true}).waitFor()
    await press(row('earbuds').getByRole('button',{name:'Take off the wireless earbuds',exact:true}))
    await row('earbuds').getByRole('button',{name:'Wear the wireless earbuds',exact:true}).waitFor()
    const ledger=(await state()).ledger
    await press(row('scout').getByRole('button',{name:'Buy Scout · $18.00',exact:true}))
    await row('scout').getByText('Flying beside you',{exact:true}).waitFor()
    assert.equal((await state()).ledger,ledger-18)
    await press(row('scout').getByRole('button',{name:'Pocket Scout',exact:true}))
    await row('scout').getByText('Yours · in your pocket',{exact:true}).waitFor()
    await press(row('scout').getByRole('button',{name:'Equip Scout',exact:true}))
    await row('scout').getByText('Flying beside you',{exact:true}).waitFor()
    assert.equal((await state()).ledger,ledger-18)
    assert.deepEqual(errors,[])
    console.log('PASS',width,height,theme,webgl?'WebGL 2 city':'overhead map','15 photos/prices, original phone/PC/tablet, wardrobe and drone actions, image fallback and no overflow')
  }finally{await context.close()}
}
try{
  for(const c of cases.filter(c=>!desktopOnly||c[3])){
    if(before)await run(before,...c,'before')
    await run(after,...c,'after')
  }
}finally{
  await browser.close()
  for(const x of [after,before])if(x){
    x.httpServer.closeAllConnections()
    await new Promise(resolve=>x.httpServer.close(resolve))
  }
}
