// Built development-preview only. Synthetic 3D guest placed near the real restaurant kitchen; all network writes blocked.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { preview } from 'vite'
import { createSave, SAVE_KEY } from '../src/logic.ts'
const { chromium } = createRequire(import.meta.url)('playwright')
const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio']})
const server = await preview({configFile:false,build:{outDir:process.env.BUILD_DIR||'dist'},preview:{host:'127.0.0.1',port:0,open:false}})
const origin='http://127.0.0.1:'+server.httpServer.address().port
const mobile=process.env.DEVICE!=='desktop'
const viewport=mobile?{width:390,height:844}:{width:1280,height:760}
const context=await browser.newContext({viewport,isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1,reducedMotion:'reduce',serviceWorkers:'block'})
const page=await context.newPage(),errors=[],writes=[]
page.setDefaultTimeout(65000)
page.on('pageerror',e=>{ errors.push(e.message); console.log('Browser error:',e.message) })
await context.route('**/*',r=>{
  const q=r.request(), u=new URL(q.url())
  if(u.origin!==origin) return r.abort()
  if(u.pathname.startsWith('/api/')){
    if(q.method()!=='GET' && !/event|track|funnel/.test(u.pathname)) writes.push(q.method()+' '+u.pathname)
    return r.fulfill({status:503,contentType:'application/json',body:'{}'})
  }
  return q.method()==='GET'?r.continue():r.abort()
})
await context.routeWebSocket('**/*',r=>r.close())
await page.addInitScript(({key,save})=>{
  localStorage.setItem('gd.ui','dark')
  localStorage.setItem('gd.lite','on')
  localStorage.setItem('gd.voices','off')
  localStorage.setItem(key,JSON.stringify(save))
},{key:SAVE_KEY,save:{...createSave(new Date(),{graphics:'low'}),seenIntro:true,ledger:85,body:'zuri'}})
const press=(l,position)=>mobile?l.tap({position}):l.click({position})
const shot=label=>process.env.CAPTURE_DIR?page.screenshot({path:join(process.env.CAPTURE_DIR,(mobile?'phone-':'pc-')+label+'.png')}):Promise.resolve()
const shift=page.locator('#mg-shift'), cards=shift.locator('.mg-st')
const active=id=>cards.filter({has:page.locator('[data-hit]')}).and(shift.locator(`[data-station="${id}"]`))
const stage=id=>active(id).locator('.mg-pad')
const button=(part,name)=>part.getByRole('button',{name,exact:true})
const cook=async (part,name)=>{
  const b=button(part,name)
  await b.waitFor()
  const dims=await b.boundingBox()
  assert.ok(dims.width>=44&&dims.height>=44,JSON.stringify(dims))
  // Press the art high above the caption, not the small text strip at the bottom.
  await press(b,{x:Math.floor(dims.width/2),y:Math.round(dims.height*0.44)})
}
const inBand=async (b,keyboard=false)=>{
  await b.evaluate(n=>n.scrollIntoView({block:'center',behavior:'instant'}))
  if(keyboard) await b.focus()
  // Observe the exact cue in the renderer; locator polling can miss the short (0.24s) pour band.
  const point=await b.evaluate(n=>new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>{ observer.disconnect();reject(new Error('Original timing cue did not appear')) },20000)
    function ready(){
      if(!n.classList.contains('mg-tap-now')) return
      const r=n.getBoundingClientRect()
      const x=Math.round(r.left+r.width*.5),y=Math.round(r.top+r.height*.5)
      observer.disconnect();clearTimeout(timer)
      if(document.elementFromPoint(x,y)!==n) reject(new Error('Equipment tap was not visible'))
      else resolve({x,y})
    }
    const observer=new MutationObserver(ready);observer.observe(n,{attributes:true,attributeFilter:['class']});ready()
  }))
  if(keyboard) await page.keyboard.press('Space')
  else if(mobile) await page.touchscreen.tap(point.x,point.y)
  else await page.mouse.click(point.x,point.y)
}
const ledger=async ()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)).ledger,SAVE_KEY)
try {
  console.log(mobile?'Phone touch':'PC mouse + keyboard','(real 3D restaurant)')
  await page.goto(origin+'/?debugmap',{waitUntil:'domcontentloaded'})
  await press(page.locator('#play'))
  await press(page.getByRole('button',{name:/18\+.*Full city/}))
  await page.locator('#menu').waitFor({state:'hidden'})
  await page.waitForFunction(()=>window.__enter&&performance.getEntriesByName('gd:revealed').length)
  console.log('Real WebGL city loaded')
  assert.ok(await page.evaluate(()=>!document.body.classList.contains('flat')&&!!document.querySelector('#view')?.getContext('webgl2')))
  assert.equal(await page.evaluate(()=>window.__enter('mcgrind')),true)
  await page.waitForFunction(()=>document.body.classList.contains('in-room')&&window.__bounds?.()?.x===520)
  // Use the real room/kitchen action after moving the synthetic guest close enough to see it.
  await page.evaluate(()=>{const r=window.__bounds();window.__tp(r.x+2.35,r.z-5.9);Math.random=()=>0.35})
  await page.waitForFunction(()=>window.__near?.().some(x=>x.id==='mcgrind-shift'))
  console.log('Inside the real restaurant with kitchen interaction in range')
  const interact=page.locator('#act').filter({hasText:'Work a shift'})
  await interact.waitFor()
  const initial=await ledger()
  await press(interact)
  await shift.waitFor()
  await page.evaluate(()=>{
    window.__kitchenGestures=[]
    document.addEventListener('click',e=>{
      const b=e.target.closest?.('#mg-shift button')
      if(b) window.__kitchenGestures.push({label:b.textContent,t:Math.round(performance.now()),tone:b.classList.contains('mg-tap-now')})
    },true)
  })
  await shift.getByText(/needs burger.*Grill/i).waitFor()
  assert.equal(await cards.count(),5)
  assert.ok(await shift.evaluate(n=>n.scrollWidth-n.clientWidth<=1),'no horizontal spill')
  const visible=await cards.filter({visible:true}).count()
  assert.equal(visible,mobile?1:5)
  const grill=stage('grill')
  await shot('grill-ready')
  if(mobile){
    const b=await button(grill,'Patty on').boundingBox(), cd=await context.newCDPSession(page)
    const x=Math.round(b.x+b.width/2), y=Math.round(b.y+b.height/2)
    await cd.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]})
    await cd.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-78}]})
    await cd.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
    await button(grill,'Patty on').waitFor()
  }
  await cook(grill,'Patty on')
  await inBand(button(grill,'Flip'),!mobile)
  console.log('Actual grill tap/keyboard activates in the original flip window.')
  if(!mobile) assert.equal(await page.evaluate(()=>document.activeElement.dataset.hit),'grill')
  const take=button(grill,'Take off & build')
  await inBand(take)
  const steps=await page.evaluate(()=>window.__kitchenGestures)
  assert.deepEqual(steps.map(x=>x.label),['Patty on','Flip','Take off & build'])
  assert.deepEqual(steps.map(x=>x.tone),[false,true,true])
  console.log('Cooking action trace',steps)

  await shift.getByText(/Ready for .*Tap their Serve button/).waitFor({timeout:25000})
  const topServe=shift.locator('.mg-serves .mg-sv.primary').first()
  const servingPoint=await topServe.boundingBox()
  await press(topServe)
  if(servingPoint && servingPoint.y + servingPoint.height/2<viewport.height) {
    const x=servingPoint.x+servingPoint.width/2, y=servingPoint.y+servingPoint.height/2
    if(mobile) await page.touchscreen.tap(x,y); else await page.mouse.click(x,y)
  }
  await shift.locator('.mg-till').filter({hasText:/1 served/}).waitFor()
  console.log('One burger was cooked, placed on pass, and served; no duplicate tap or credit.')
  if(mobile) {
    await press(button(shift.locator('.mg-station-keys'),'Drinks'))
    const drinks=stage('drinks')
    await cook(drinks,'Cold drink')
    await cook(drinks,'Start pouring')
    await inBand(button(drinks,'Stop pouring'))
    const stopped=(await page.evaluate(()=>window.__kitchenGestures)).findLast(x=>x.label==='Stop pouring')
    assert.ok(stopped?.tone,JSON.stringify(stopped))
    await button(drinks,'Cold drink').waitFor()
    await cook(drinks,'Boba')
    await button(drinks,'Add pearls').waitFor()
    await cook(drinks,'Add pearls')
    await button(drinks,'Start pouring').waitFor()
    await press(button(active('drinks'),'Cancel drink'))
    await button(drinks,'Cold drink').waitFor()
    console.log('Touch pours with two taps; boba requires pearls and can be cancelled; no second order paid.')
    await shot('drinks')
  } else {
    const cafeKey=button(shift.locator('.mg-station-keys'),'Coffee & oven')
    await cafeKey.focus(); await page.keyboard.press('Enter')
    assert.equal(await page.evaluate(()=>document.activeElement.dataset.hit),'coffee')
    await shot('stations')
  }
  if(mobile) await press(button(shift,'End shift'))
  else await page.keyboard.press('Escape')
  await shift.getByText('Shift ended early',{exact:true}).waitFor()
  assert.match(await shift.locator('.mg-sum').innerText(),/Served 1/)
  const payment=(await shift.locator('.mg-sum').innerText()).match(/paid \$(\d+\.\d{2})/)
  assert.ok(payment && Number(payment[1])>0)
  assert.equal(await ledger(),Math.round((initial+Number(payment[1]))*100)/100)
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('gd.mcgrind.day')).n),1)
  const done=button(shift,'Done')
  await press(done)
  await shift.waitFor({state:'detached'})
  assert.deepEqual(writes,[])
  assert.deepEqual(errors,[])
  console.log('PASS',viewport,'actual WebGL room','same timings, one simulated pay '+payment[1]+', and close.')
} catch(e) {console.log('Page errors',errors);console.log('Last kitchen state',await page.evaluate(()=>({gestures:window.__kitchenGestures,now:document.querySelector('.mg-shift')?.innerText?.slice(0,700)})).catch(()=>null));await shot('failed').catch(()=>{});throw e}
finally {await context.close();await browser.close();await server.close()}
