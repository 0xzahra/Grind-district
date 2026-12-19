// Use a local build and synthetic guest wallet only; every external and API request is blocked.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {preview} from 'vite'
import {createSave,DRONES,VEHICLES,money} from '../src/logic.ts'
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH||'playwright-core')
const web=await preview({configFile:false,build:{outDir:process.env.BUILD_DIR||'dist'},preview:{host:'127.0.0.1',port:0}})
const origin='http://127.0.0.1:'+web.httpServer.address().port
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--enable-webgl','--mute-audio']})
const list=[...DRONES,...VEHICLES.filter(v=>['phone','laptop','accessory'].includes(v.kind))]
const slot='gd.save.v1.guest-gadget-label-qa'
const out=process.env.QA_OUT
try{for(const [width,height,flat] of [[390,844,false],[1440,900,false],[320,568,true]]){
 if(process.env.QA_WIDTH&&width!==Number(process.env.QA_WIDTH))continue
 const mobile=width<750
 const ctx=await browser.newContext({viewport:{width,height},hasTouch:mobile,isMobile:mobile,colorScheme:width===1440?'dark':'light',reducedMotion:'reduce',serviceWorkers:'block'})
 const page=await ctx.newPage(),errors=[];page.setDefaultTimeout(62000);page.on('pageerror',e=>errors.push(e.message))
 await ctx.route('**/*',r=>{const u=new URL(r.request().url());return u.origin===origin&&!u.pathname.startsWith('/api/')&&r.request().method()==='GET'?r.continue():r.abort()})
 await ctx.routeWebSocket('**/*',ws=>ws.close())
 const fixture={...createSave(new Date(),{graphics:'low'}),ledger:500,seenIntro:true}
 await ctx.addInitScript(({fixture,flat,slot})=>{
  for(const [k,v] of Object.entries({'gd.guestId':'gadget-label-qa','gd.lang':'en-GB','gd.lite':'on','gd.tour.v1':'1','gd.introSeen':'1','gd.voices':'off','gd.music':'off'}))localStorage.setItem(k,v)
  localStorage.setItem(slot,JSON.stringify(fixture))
  if(flat){
   const get=HTMLCanvasElement.prototype.getContext
   HTMLCanvasElement.prototype.getContext=function(key,...args){return key.startsWith('webgl')?null:get.call(this,key,...args)}
  }else{
   window.requestAnimationFrame=cb=>window.setTimeout(()=>cb(performance.now()),document.querySelector('#sheet .gadget-display')?130:75)
   window.cancelAnimationFrame=id=>window.clearTimeout(id)
  }
 },{fixture,flat,slot})
 const hit=async control=>{
  await control.waitFor({state:'visible'})
  const xy=await control.evaluate(el=>{
   el.scrollIntoView({block:'center',inline:'nearest'});const r=el.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2
   const element=document.elementFromPoint(x,y)
   return {x,y,good:el.contains(element),target:element?.outerHTML.slice(0,130)}
  })
  assert(xy.good,JSON.stringify(xy))
  if(mobile)await page.touchscreen.tap(xy.x,xy.y);else await page.mouse.click(xy.x,xy.y)
 }
 try{
  await page.goto(origin,{waitUntil:'domcontentloaded'})
  await hit(page.locator('#play'))
  await hit(page.locator('#age-choice').getByRole('button',{name:/18\+.*Full city/}))
  await page.locator('#menu').waitFor({state:'hidden',timeout:78000})
  assert.equal(await page.evaluate(()=>document.body.classList.contains('flat')),flat)
  if(!flat)assert(await page.evaluate(()=>{const gl=document.querySelector('#view')?.getContext('webgl2');return gl&&!gl.isContextLost()}))
  const boutique=page.locator('#nav-boutique')
  if(!await boutique.isVisible())await hit(page.locator('#rail-toggle'))
  await hit(boutique)
  const sheet=page.locator('#sheet')
  await hit(sheet.getByRole('button',{name:'Gadgets',exact:true}))
  const panel=sheet.locator('.gadget-display');await panel.waitFor()
  const card=name=>panel.locator('.gadget-card').filter({has:page.getByText(name,{exact:true})})
  console.log('Opened Gadgets in City',width,flat?'fallback':'3D')
  assert.equal(await panel.locator('.shop-pic').count(),list.length)
  assert.equal(await panel.locator('.shop-tag').count(),0)
  assert.equal(await panel.locator('.gadget-card .gadget-head > b').count(),list.length)
  for(const item of list){
   const row=card(item.label),photo=row.locator('.shop-pic')
   assert.equal(await row.count(),1,item.label)
   assert.equal(await photo.getAttribute('aria-label'),item.label)
   assert.equal(await row.locator('.gadget-head > b').textContent(),item.label)
   assert.equal(await row.locator('.gadget-head > small').textContent(),money(item.price))
   assert.equal(await row.locator('.gadget-acts button').count(),1)
   assert(await photo.evaluate(el=>{const b=el.getBoundingClientRect();return b.width>=35&&b.height>0&&!!el.querySelector('svg,img')}),item.label)
  }
  if(flat){
   assert.equal(await panel.locator('.shop-pic > svg').count(),list.length)
   assert.equal(await panel.locator('.shop-pic > img').count(),0)
  }else{
   await page.waitForFunction(n=>[...document.querySelectorAll('.gadget-display .shop-pic > img')].filter(img=>img.complete&&img.naturalWidth===480&&img.naturalHeight===240&&img.src.startsWith('data:image/png')).length===n,list.length,{timeout:55000})
   assert.equal(await panel.locator('.shop-tag').count(),0,'the original 3D models replace their fallbacks without adding a plaque')
  }
  console.log('Confirmed clean thumbnail generation',width)
  if(out){
   const scout=card('Scout')
   await scout.evaluate(el=>el.scrollIntoView({block:'start'}))
   await page.screenshot({path:out+'/'+width+(flat?'-fallback':'-3d')+'.png',animations:'disabled'})
  }
  if(width===390){
   const save=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),slot)
   const pre=await save()
   await hit(card('Scout').getByRole('button',{name:'Buy Scout · '+money(18),exact:true}))
   await card('Scout').getByText('Flying beside you',{exact:true}).waitFor()
   const owned=await save();assert.equal(owned.ledger,pre.ledger-18);assert.equal(owned.drone,'scout')
   await hit(card('Scout').getByRole('button',{name:'Pocket Scout',exact:true}))
   await card('Scout').getByText('Yours · in your pocket',{exact:true}).waitFor()
   assert.equal((await save()).drone,'none')
   await hit(card('Scout').getByRole('button',{name:'Equip Scout',exact:true}))
   await card('Scout').getByText('Flying beside you',{exact:true}).waitFor()
   assert.equal((await save()).ledger,owned.ledger,'re-equipping costs nothing')
   await hit(card('Smartphone').getByRole('button',{name:'Buy · '+money(40),exact:true}))
   await card('Smartphone').getByText('Yours',{exact:true}).waitFor()
   const got=await save();assert(got.ownedVehicles.includes('phone'));assert.equal(got.ledger,owned.ledger-40)
   assert.equal(await panel.locator('.shop-tag').count(),0)
  }
  if(width===1440){
   await hit(sheet.getByRole('button',{name:'Back to Boutique'}))
   await hit(sheet.getByRole('button',{name:'Liabilities',exact:true}))
   await hit(sheet.getByRole('button',{name:/Cars and planes/}))
   await sheet.getByRole('heading',{name:'Auto dealership',exact:true}).waitFor()
   assert.equal(await sheet.locator('.shop-tag').first().textContent(),'City hatch')
  }
  assert.deepEqual(errors,[])
  console.log('PASS',width,flat?'SVG fallback':'real 3D catalogue',list.length,'unnamed images, exact existing headings/actions and access labels')
 }finally{await ctx.close()}
}}finally{await browser.close();await web.close()}
