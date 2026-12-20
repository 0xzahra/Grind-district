// Exact game route, with an isolated guest and no network beyond the local static preview.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'
import { join } from 'node:path'
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH||'playwright')
const server=await preview({configFile:false,build:{outDir:process.env.BUILD_DIR||'dist'},preview:{host:'127.0.0.1',port:0}})
const origin='http://127.0.0.1:'+server.httpServer.address().port
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--enable-webgl','--mute-audio']})
const slot='gd.day.v1.gd.save.v1.guest-wrapped-verification'
const dims=process.env.TEST_WIDTH?[[Number(process.env.TEST_WIDTH),844]]:[[390,844],[1280,800]]
try{
 for(const [w,h] of dims){
  const mobile=w<600,context=await browser.newContext({viewport:{width:w,height:h},hasTouch:mobile,isMobile:mobile,locale:'en-GB',timezoneId:'Africa/Lagos',reducedMotion:mobile?'reduce':'no-preference',serviceWorkers:'block',acceptDownloads:true})
  try {
   await context.route('**/*',r=>{const u=new URL(r.request().url());return ['blob:','data:'].includes(u.protocol)||(u.origin===origin&&r.request().method()==='GET'&&!u.pathname.startsWith('/api/'))?r.continue():r.abort()})
   await context.routeWebSocket('**/*',r=>r.close())
   const p=await context.newPage(),errors=[]
   p.setDefaultTimeout(45000)
   p.on('pageerror',e=>errors.push(e.message))
   await p.clock.setFixedTime(new Date('2026-12-20T12:00:00+01:00'))
   await p.addInitScript((k)=>{
    localStorage.setItem('gd.guestId','wrapped-verification')
    localStorage.setItem('gd.lang','en-GB')
    localStorage.setItem('gd.lite','on')
    localStorage.setItem('gd.ui','light')
    localStorage.setItem('gd.voices','off')
    localStorage.setItem('gd.music','off')
    const through=Date.now()
    localStorage.setItem(k,JSON.stringify({all:7200000,through,days:{
      '2025-12-31':{ms:9000000,counts:{wallet:99},lessons:['spot']},
      '2026-02-14':{ms:5400000,counts:{wallet:4,purchase:75,interaction:90},lessons:['internet']},
      '2026-11-08':{ms:1800000,counts:{risk:2},lessons:['wallets']},
      '2026-12-23':{ms:9000000,counts:{wallet:99},lessons:['spot']},
    }}))
    localStorage.setItem('gd.day.v1.gd.save.v1.guest-other-private-account',JSON.stringify({all:35100000,through,days:{
      '2026-11-08':{ms:35100000,counts:{wallet:999},lessons:['spot','scams']},
    }}))
   },slot)
   const hit=el=>mobile?el.tap():el.click()
   await p.goto(origin+'/',{waitUntil:'domcontentloaded'})
   await hit(p.locator('#play'))
   await hit(p.getByRole('button',{name:/18\+.*Full city/}))
   await p.locator('#menu').waitFor({state:'hidden'})
   assert.ok(await p.evaluate(()=>{const gl=document.querySelector('#view')?.getContext('webgl2');return gl&&!gl.isContextLost()}))
   await hit(p.locator('#rail-toggle'))
   await hit(p.locator('#nav-profile'))
   const profile=p.locator('.profile-folio')
   const wrapped=profile.getByRole('button',{name:'2026 Wrapped',exact:true})
   await hit(wrapped)
   const box=p.getByRole('dialog',{name:'2026 Wrapped'})
   await box.getByRole('heading',{name:'Your year in the city'}).waitFor()
   assert.equal(await box.getAttribute('data-motion'),mobile?'off':'on')
   assert.equal(await box.locator('.gd-w26-avatar').count(),0)
   await hit(box.getByRole('button',{name:'Next →',exact:true}))
   const stats=await box.locator('.gd-w26-stat').allTextContents()
   assert.deepEqual(stats.map(s=>s.match(/Campus lessons completed2|Active time recorded2h|Playground practice actions6/)?.[0]),['Campus lessons completed2','Active time recorded2h','Playground practice actions6'])
   assert.doesNotMatch(stats.join(' '),/guest|99|spot|purchase/i)
   assert.equal(await box.evaluate(e=>e.scrollWidth>e.clientWidth),false)
   await hit(box.getByRole('button',{name:/Your year, kept/}))
   await box.getByLabel('Include my game avatar').check()
   const avatar=box.getByRole('img',{name:'Your in-game avatar'})
   await p.waitForFunction(()=>{const i=document.querySelector('.gd-w26-avatar');return i?.complete&&i.naturalWidth>100})
   assert.match(await avatar.getAttribute('src'),/^data:image\/png;base64,/)
   await hit(box.getByRole('button',{name:'Make summary picture'}))
   const pic=box.getByRole('img',{name:'Your finished 2026 Wrapped summary'})
   await pic.waitFor()
   assert.deepEqual(await pic.evaluate(async i=>{await i.decode();return [i.naturalWidth,i.naturalHeight]}),[1080,1350])
   const dl=p.waitForEvent('download');await hit(box.getByRole('link',{name:'Download PNG'}))
   assert.equal((await dl).suggestedFilename(),'grind-district-2026-wrapped.png')
   if(process.env.CAPTURE_DIR)await p.screenshot({path:join(process.env.CAPTURE_DIR,'wrapped-city-'+w+'.png')})
   await hit(box.getByRole('button',{name:'Close 2026 Wrapped'}))
   assert.equal(await wrapped.evaluate(e=>document.activeElement===e),true)
   const myCard=profile.locator('details[data-profile-section="cards"]')
   await hit(myCard.locator(':scope > summary'))
   await myCard.getByRole('button',{name:'Preview my card',exact:true}).waitFor()
   const diary=profile.locator('details[data-profile-section="daybook"]')
   await diary.getByText('Diary',{exact:true}).waitFor()
   assert.deepEqual(errors,[])
   console.log(JSON.stringify({w,h,webgl:true,scopedStats:[2,'2 hours',6],cityAvatar:true,png:[1080,1350],reducedMotion:mobile,profileFocusRestored:true,originalMyCardAndDiary:true,pageErrors:errors}))
  }finally{await context.close()}
 }
}finally{await browser.close();await server.close()}
