// Build both revisions with NODE_ENV=development VERCEL_ENV=preview; the
// dev-only position reader confirms a real room. Uses synthetic guest data.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { preview } from 'vite'
import { createSave, SAVE_KEY } from '../src/logic.ts'
import { PIECES } from '../src/wardrobe.ts'
const { chromium } = createRequire(import.meta.url)('playwright')
const browser = await chromium.launch({ executablePath:process.env.CHROMIUM_PATH,
  args:['--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio'] })
const opts = { host:'127.0.0.1',port:0,open:false }
const after = await preview({configFile:false,build:{outDir:process.env.BUILD_DIR||'dist'},preview:opts})
const before = process.env.BASELINE_DIR
  ? await preview({configFile:false,build:{outDir:process.env.BASELINE_DIR},preview:opts}) : undefined
const captures = process.env.CAPTURE_DIR
const measure = page => page.evaluate(() => {
  const shop=document.querySelector('#sheet > .bt-shop'), body=shop.querySelector('.bt-clothes')
  const grid=body.querySelector('.bt-grid'), fit=body.querySelector('.bt-fit'), portrait=fit.querySelector('canvas')
  const dims=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}}
  return { shop:dims(shop), fit:dims(fit), grid:dims(grid), portrait:dims(portrait),
    spill:shop.scrollWidth-shop.clientWidth, scroll:shop.scrollHeight-shop.clientHeight,
    columns:getComputedStyle(grid).gridTemplateColumns.split(' ').length,
    rows:getComputedStyle(grid).gridTemplateRows.split(' ').length,
    ids:[...grid.children].map(e=>e.dataset.piece) }
})
async function run(server, desktop, stage) {
  const label=stage+'-'+(desktop?'desktop':'mobile')
  const origin='http://127.0.0.1:'+server.httpServer.address().port
  const context=await browser.newContext({viewport:desktop?{width:1280,height:720}:{width:390,height:844},
    isMobile:!desktop,hasTouch:!desktop,deviceScaleFactor:1,reducedMotion:'reduce',serviceWorkers:'block'})
  const page=await context.newPage(), errors=[]
  const click=loc=>desktop?loc.click():loc.tap()
  const shot=name=>captures?page.screenshot({path:join(captures,label+'-'+name+'.png')}):Promise.resolve()
  page.setDefaultTimeout(65000)
  page.on('pageerror',e=>errors.push(e.message))
  await context.route('**/*',r=>{
    const req=r.request(), u=new URL(req.url())
    if(u.origin!==origin)return r.abort()
    if(u.pathname.startsWith('/api/'))return r.fulfill({status:200,contentType:'application/json',body:'{}'})
    return req.method()==='GET'?r.continue():r.abort()
  })
  await context.routeWebSocket('**/*',ws=>ws.close())
  try {
    const save={...createSave(new Date(),{graphics:'low'}),seenIntro:true,body:'zuri',ledger:85}
    await page.addInitScript(({key,save})=>{
      localStorage.setItem('gd.ui','dark')
      localStorage.setItem('gd.lite','on')
      localStorage.setItem('gd.voices','off')
      localStorage.setItem(key,JSON.stringify(save))
    },{key:SAVE_KEY,save})
    await page.goto(origin+'/?debugmap',{waitUntil:'domcontentloaded'})
    await click(page.locator('#play'))
    await click(page.getByRole('button',{name:/18\+.*Full city/}))
    await page.locator('#menu').waitFor({state:'hidden'})
    await page.waitForFunction(()=>typeof window.__pos==='function'&&performance.getEntriesByName('gd:revealed').length)
    assert.ok(await page.evaluate(()=>!document.body.classList.contains('flat')&&!!document.querySelector('#view')?.getContext('webgl2')))
    if(desktop) {
      await page.keyboard.press('Home')
      await page.waitForFunction(()=>document.body.classList.contains('in-room')&&!!window.__bounds?.())
      console.log(label,'real WebGL starter home',await page.evaluate(()=>({room:window.__bounds(),position:window.__pos()})))
    }
    if(desktop && stage==='after') {
      // The actual home closet uses the same sheet. Put the isolated guest
      // beside it and activate the existing keyboard interaction.
      await page.evaluate(()=>window.__tp(398.55,4.4))
      await page.waitForFunction(()=>window.__near?.().some(x=>x.id==='closet'))
      await page.keyboard.press('e')
    } else {
      const rail=page.locator('#rail-toggle')
      if(await page.locator('body').evaluate(e=>e.classList.contains('rail-shut')))await click(rail)
      await click(page.locator('#nav-boutique'))
    }
    const shop=page.locator('#sheet > .bt-shop')
    await shop.waitFor()
    await page.evaluate(()=>document.fonts.ready)
    await page.waitForFunction(()=>document.querySelectorAll('.bt-grid .photo img').length>=5)
    const metrics=await measure(page)
    assert.equal(metrics.columns,5)
    assert.ok(metrics.rows<=5&&metrics.ids.length<=25&&metrics.ids.length>4)
    assert.ok(metrics.spill<=1&&metrics.scroll>0,JSON.stringify(metrics))
    assert.ok(Math.abs(metrics.portrait.w/metrics.portrait.h-176/293)<0.02)
    await shot('wardrobe')
    console.log(label,JSON.stringify(metrics))
    if(stage==='before')return metrics
    if(desktop){
      assert.ok(metrics.shop.w>=940&&metrics.shop.w<=1040)
      assert.ok(Math.abs(metrics.shop.x+metrics.shop.w/2-640)<4)
      assert.ok(metrics.grid.x>=metrics.fit.x+metrics.fit.w&&metrics.fit.y<metrics.grid.y)
      assert.ok(metrics.portrait.w>=155)
      assert.ok(await shop.evaluate(el=>{el.scrollTop=220;return el.scrollTop>180}))
      const scroll=await measure(page)
      assert.ok(scroll.portrait.y>=metrics.shop.y+62&&scroll.portrait.y+scroll.portrait.h<=metrics.shop.y+metrics.shop.h)
      assert.ok((await shop.locator('.sheet-head').boundingBox()).y>=metrics.shop.y-1)
      await shop.evaluate(el=>{el.scrollTop=0})
      await page.setViewportSize({width:1024,height:640})
      await page.evaluate(()=>{document.documentElement.dataset.ui='light'})
      const laptop=await measure(page)
      assert.ok(laptop.shop.w>=905&&laptop.shop.x>0&&laptop.shop.y>=15&&laptop.spill<=1)
      await shot('compact-light')
    }
    const browse=section=>click(shop.locator('.bt-tabs [data-section="'+section+'"]'))
    const comparePages=async paid=>{
      const ids=[]
      const next=shop.getByRole('button',{name:'Next page',exact:true})
      for(let i=0;i<12;i++){
        const m=await measure(page)
        assert.equal(m.columns,5);assert.ok(m.rows<=5&&m.ids.length<=25&&m.spill<=1)
        ids.push(...m.ids)
        if(await next.isDisabled())break
        await click(next)
      }
      const expected=PIECES.filter(p=>(!p.for||p.for==='lady')&&Boolean(p.usd)===paid).map(p=>p.id).sort()
      assert.deepEqual(ids.sort(),expected,'all original items reachable with no duplicates')
    }
    await comparePages(false)
    await browse('Premium')
    await comparePages(true)
    const balance=()=>page.evaluate(k=>[JSON.parse(localStorage.getItem(k)).ledger,localStorage.getItem('gd.wardrobe.v1')],SAVE_KEY)
    const pre=await balance()
    await click(shop.locator('.bt-grid button').first())
    const item=shop.locator('.bt-item[open]')
    await item.waitFor()
    assert.match(await item.innerText(),/\$\d.*play money/is)
    assert.ok(await item.getByRole('button',{name:'Buy & wear'}).isVisible())
    await shot('details')
    await click(item.getByRole('button',{name:'Cancel'}))
    assert.deepEqual(await balance(),pre,'cancel does not buy or dress')
    await browse('Style')
    assert.ok(await shop.locator('.bt-customise .swatches').first().isVisible())
    await click(shop.locator('.boutique-tabs').getByRole('button',{name:'Gadgets',exact:true}))
    await page.getByRole('button',{name:'Back to Boutique'}).waitFor()
    assert.ok(await shop.isHidden())
    await click(page.getByRole('button',{name:'Back to Boutique'}))
    await shop.waitFor()
    await click(shop.locator('.boutique-tabs').getByRole('button',{name:'Liabilities',exact:true}))
    assert.ok(!await shop.locator('.bt-clothes').isVisible())
    assert.ok(await shop.locator('.shop-category').first().isVisible())
    assert.deepEqual(errors,[])
    return metrics
  } catch(e) {await shot('failed').catch(()=>{});throw e}
  finally {await context.close()}
}
try {
  const mobileBefore=before&&!process.env.DESKTOP_ONLY?await run(before,false,'before'):undefined
  if(before)await run(before,true,'before')
  const mobile=process.env.DESKTOP_ONLY?undefined:await run(after,false,'after')
  if(mobileBefore&&mobile) {
    assert.ok(Math.abs(mobile.shop.w-mobileBefore.shop.w)<1)
    assert.ok(Math.abs(mobile.portrait.w-mobileBefore.portrait.w)<1)
    assert.ok(Math.abs(mobile.grid.w-mobileBefore.grid.w)<1)
    assert.deepEqual(mobile.ids,mobileBefore.ids)
    console.log('Mobile layout, portrait size, grid width and first page identical.')
  }
  await run(after,true,'after')
  console.log('Boutique sizing, home entry, original pieces, page and action regressions passed.')
} finally {await browser.close();await after.close();await before?.close()}
