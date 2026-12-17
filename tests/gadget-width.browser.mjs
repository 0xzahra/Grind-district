// CHROMIUM_PATH=/path/to/chromium BASELINE_DIR=/built/revision CAPTURE_DIR=/dir node tests/gadget-width.browser.mjs
// Both desktop sizes reuse one real 3D city; mobile checks the overhead fallback at 390px.
// FORCE_OVERHEAD=1 checks layout/geometry in browsers with no GPU, or when GPU resources are constrained.
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { preview } from 'vite'
import { createSave, DRONES, money, SAVE_KEY, VEHICLES } from '../src/logic.ts'

const { chromium } = createRequire(import.meta.url)('playwright')
const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:[
  '--use-angle=swiftshader','--enable-webgl','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--mute-audio',
]})
const serve = outDir => preview({configFile:false,build:{outDir},preview:{host:'127.0.0.1',port:0,open:false}})
const before = process.env.BASELINE_DIR ? await serve(process.env.BASELINE_DIR) : null
const after = await serve(process.env.BUILD_DIR || 'dist')
const shots = process.env.CAPTURE_DIR
if(shots)await mkdir(shots,{recursive:true})
const catalog = [...DRONES,...VEHICLES.filter(x=>['phone','laptop','accessory'].includes(x.kind))]
const widths = [[1440,900,'dark'],[1024,720,'light']]
const geometry = locator => locator.evaluate(el=>{
  const rect = e => {
    const {x,y,width:w,height:h} = e.getBoundingClientRect()
    return [x,y,w,h].map(n=>Math.round(100*n)/100)
  }
  return {sheet:rect(el),heading:rect(el.querySelector('.sheet-head')),overflow:el.scrollWidth-el.clientWidth,
    categories:[...el.querySelectorAll('.kicker')].map(rect),
    items:[...el.querySelectorAll('.gadget-card')].map(rect),pictures:[...el.querySelectorAll('.gadget-portrait')].map(rect),
    buttons:[...el.querySelectorAll('.gadget-acts button')].map(rect)}
})

async function run(server,desktop,phase) {
  const origin='http://127.0.0.1:'+server.httpServer.address().port
  const expectWebgl=desktop&&process.env.FORCE_OVERHEAD!=='1'
  const cases=desktop?widths:[[390,844,'dark']]
  const [[width,height,theme]]=cases
  const ctx=await browser.newContext({viewport:{width,height},isMobile:!desktop,hasTouch:!desktop,
    serviceWorkers:'block',reducedMotion:'reduce',colorScheme:theme})
  await ctx.route('**/*',r=>{
    const req=r.request(),u=new URL(req.url())
    if(u.origin!==origin||req.method()!=='GET')return r.abort()
    return u.pathname.startsWith('/api/')?r.fulfill({json:{}}):r.continue()
  })
  await ctx.routeWebSocket('**/*',ws=>ws.close())
  const page=await ctx.newPage(),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.setDefaultTimeout(desktop?65000:15000)
  await page.addInitScript(({key,save,expectWebgl,theme})=>{
    localStorage.setItem(key,JSON.stringify(save))
    localStorage.setItem('gd.lite','on')
    localStorage.setItem('gd.ui',theme)
    localStorage.setItem('gd.voices','off')
    if(!expectWebgl){
      const getContext=HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext=function(type,...args){return type.startsWith('webgl')?null:getContext.call(this,type,...args)}
    }
  },{key:SAVE_KEY,save:{...createSave(new Date(),{graphics:'low'}),seenIntro:true,ledger:240},expectWebgl,theme})
  const click=loc=>desktop?loc.click():loc.tap()
  const shop=page.locator('#sheet > .bt-shop')
  const gadgets=page.locator('#sheet > .sheet-card').filter({has:page.getByRole('heading',{name:'Gadgets',exact:true})})
  const results=[]
  try{
    await page.goto(origin+'/',{waitUntil:'domcontentloaded'})
    await click(page.locator('#play'))
    await click(page.getByRole('button',{name:/18\+.*Full city/}))
    await page.locator('#menu').waitFor({state:'hidden'})
    const webgl=await page.evaluate(()=>!document.body.classList.contains('flat')&&!!document.querySelector('#view')?.getContext('webgl2'))
    assert.equal(webgl,expectWebgl)
    const nav=page.locator('#nav-boutique')
    if(!await nav.isVisible())await click(page.locator('#rail-toggle'))
    await click(nav)
    await shop.waitFor()
    console.log(phase,webgl?'WebGL 2 Boutique':'Overhead Boutique','opened')
    for(const [width,height,theme] of cases) {
      await page.setViewportSize({width,height})
      await page.evaluate(theme=>{document.documentElement.dataset.ui=theme},theme)
      await page.evaluate(()=>document.fonts.ready)
      const shirt=await geometry(shop)
      await click(shop.getByRole('button',{name:'Liabilities',exact:true}))
      await shop.locator('.shop-category').first().waitFor()
      const liabilities=await geometry(shop)
      await click(shop.getByRole('button',{name:'Gadgets',exact:true}))
      await gadgets.waitFor()
      const scout=gadgets.locator('.gadget-portrait[data-gadget=scout] img')
      await scout.scrollIntoViewIfNeeded()
      await page.waitForFunction(()=>document.querySelector('.gadget-portrait[data-gadget=scout] img')?.naturalWidth===640)
      await gadgets.evaluate(el=>{el.scrollTop=0})
      const layout=await geometry(gadgets)
      assert.deepEqual(await gadgets.locator('.gadget-head b').allTextContents(),catalog.map(x=>x.label))
      assert.deepEqual(await gadgets.locator('.gadget-head small').allTextContents(),catalog.map(x=>money(x.price)))
      assert.equal(layout.overflow,0)
      assert.ok(layout.items.every(([x,,w])=>x>=layout.sheet[0]&&x+w<=layout.sheet[0]+layout.sheet[2]))
      assert.equal(layout.items.length,15)
      assert.ok(layout.pictures.every(([,,w,h])=>Math.abs(w/h-2)<0.02))
      const cols=new Set(layout.items.slice(0,3).map(([x])=>x)).size
      assert.equal(cols,desktop&&phase==='after'?3:1)
      console.log(phase,width,'Boutique clothes / liabilities / gadgets:',shirt.sheet[2],liabilities.sheet[2],layout.sheet[2],'px;',cols,'columns')
      if(desktop&&phase==='after'){
        assert.equal(layout.sheet[2],shirt.sheet[2])
        assert.equal(layout.sheet[2],liabilities.sheet[2])
        assert.equal(layout.sheet[2],Math.min(1040,width-48))
        assert.ok(Math.abs(layout.sheet[0]+layout.sheet[2]/2-width/2)<=1)
        assert.equal(new Set(layout.items.slice(0,3).map(([,y])=>y)).size,1)
        assert.equal(new Set(layout.items.slice(3,6).map(([x])=>x)).size,3)
        assert.ok(layout.buttons.every(([,,,h])=>h>=44))
        const sw=await gadgets.evaluate(el=>{el.scrollTop=300;return el.scrollTop})
        assert.ok(sw>=280)
        const scrolled=await geometry(gadgets)
        assert.ok(Math.abs(scrolled.heading[1]-layout.heading[1])<=1,'header stays visible while scrolling the shelf')
        await gadgets.evaluate(el=>{el.scrollTop=0})
      }
      if(shots)await page.screenshot({path:join(shots,phase+'-'+width+'-'+theme+'.png'),animations:'disabled'})
      results.push({width,shop:shirt.sheet[2],liabilities:liabilities.sheet[2],gadgets:layout.sheet[2],x:layout.sheet[0],cols,layout})
      await click(gadgets.getByRole('button',{name:'Back to Boutique'}))
      await shop.waitFor()
    }
    assert.deepEqual(errors,[])
    return results
  }finally{await ctx.close()}
}
try{
  const result=[...await run(after,true,'after'),...await run(after,false,'after')]
  const pre=before?[...await run(before,true,'before'),...await run(before,false,'before')]:null
  if(pre){
    const normalize = ({x,sheet,heading,items,pictures,buttons,categories,overflow}) => {
      const top=sheet[1]
      const offset = ([x,y,w,h])=>[x,Math.round((y-top)*100)/100,w,h]
      return [sheet,offset(heading),items.map(offset),pictures.map(offset),buttons.map(offset),categories.map(offset),overflow]
    }
    assert.deepEqual(normalize(result.at(-1).layout),normalize(pre.at(-1).layout),'same 390px sheet, categories, cards and actions')
    assert.ok(result.slice(0,2).every((r,i)=>r.gadgets>=pre[i].gadgets+250))
  }
  const report=xs=>xs?.map(({layout,...x})=>x)
  console.log(JSON.stringify({before:report(pre),after:report(result)},null,2))
  console.log('PASS: 1440/1024 desktop Boutique parity, three-column catalog, sticky header; 390px mobile fallback.')
}finally{
  await browser.close()
  for(const x of [before,after])if(x){x.httpServer.closeAllConnections();await new Promise(resolve=>x.httpServer.close(resolve))}
}
