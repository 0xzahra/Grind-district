import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH||'playwright')
const origin=process.env.TEST_ORIGIN || 'http://127.0.0.1:5181'
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--enable-webgl','--mute-audio']})
try {
 for(const viewport of [{width:390,height:844},{width:1280,height:800}]) {
  const mobile=viewport.width<600
  const ctx=await b.newContext({viewport,isMobile:mobile,hasTouch:mobile,locale:'en-GB',serviceWorkers:'block',acceptDownloads:true})
  await ctx.route('**/*',r=>{const u=new URL(r.request().url());return ['blob:','data:'].includes(u.protocol)||(u.origin===origin&&r.request().method()==='GET'&&!u.pathname.startsWith('/api/'))?r.continue():r.abort()})
  await ctx.routeWebSocket('**/*',r=>r.close())
  const p=await ctx.newPage(),errors=[]
  p.setDefaultTimeout(45000)
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  await p.addInitScript(isMobile=>{
   for (const [k,v] of Object.entries({'gd.guestId':'meme-verification','gd.lang':'en-GB','gd.lite':'on','gd.ui':isMobile?'light':'dark','gd.voices':'off','gd.music':'off'})) localStorage.setItem(k,v)
   Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{window.testCaption=text}}})
   Object.defineProperty(navigator,'canShare',{value:isMobile ? data=>data.files?.[0]?.type==='image/jpeg' : undefined})
   Object.defineProperty(navigator,'share',{value:isMobile ? async data=>{window.testShare={text:data.text,file:data.files[0].name}} : undefined})
  },mobile)
  const hit=l=>mobile?l.tap():l.click()
  await p.goto(origin+'/',{waitUntil:'domcontentloaded'})
  await p.locator('#play').waitFor({timeout:20000}).catch(async e=>{console.error((await p.locator('body').innerText()).slice(0,1000));throw e})
  await hit(p.locator('#play'))
  await hit(p.getByRole('button',{name:/18\+.*Full city/}))
  await p.locator('#menu').waitFor({state:'hidden'})
  assert.ok(await p.evaluate(()=>{const gl=document.querySelector('#view')?.getContext('webgl2');return gl&&!gl.isContextLost()}))
  await hit(p.locator('#rail-toggle'))
  await hit(p.locator('#cc-quests'))
  const quest=p.locator('.qs-row').filter({hasText:'Post a meme'})
  await hit(quest.getByRole('button',{name:'Go'}))
  const sheet=p.locator('#cc-sheet')
  await sheet.getByRole('button',{name:'Visit Meme Gallery'}).waitFor()
  assert.equal(await sheet.getByRole('button',{name:'Templates'}).getAttribute('aria-pressed'),'true')
  assert.equal(await sheet.getByText(/Influencer Row|Post a bounty/).count(),0)
  const tiles=sheet.locator('.gd-meme-tile')
  assert.equal(await tiles.count(),24)
  const tile=tiles.first()
  await p.waitForFunction(()=>{const img=document.querySelector('.gd-meme-tile img');return img?.complete&&img.naturalWidth===1080&&img.naturalHeight===1350})
  await hit(tile.getByRole('button',{name:'Copy caption'}))
  assert.match(await p.evaluate(()=>window.testCaption),/grinddistrict\.app/)
  if(mobile){
    await hit(tile.getByRole('button',{name:'Share meme'}))
    await p.waitForFunction(()=>window.testShare)
    assert.equal((await p.evaluate(()=>window.testShare)).file,'grind-district-one-lesson.jpg')
  }
  const dl=p.waitForEvent('download')
  await hit(tile.getByText('Download',{exact:true}))
  assert.equal((await dl).suggestedFilename(),'grind-district-one-lesson.jpg')
  const geometry=await tile.evaluate(e=>({width:e.clientWidth,scroll:e.scrollWidth}))
  assert(geometry.scroll<=geometry.width+1,JSON.stringify(geometry))
  if(process.env.CAPTURE_DIR){await tile.scrollIntoViewIfNeeded();await p.screenshot({path:process.env.CAPTURE_DIR+'/post-a-meme-'+viewport.width+'.png'})}
  await hit(sheet.getByRole('button',{name:'Meme history'}))
  assert.equal(await sheet.locator('.mh-library .mh-panel').count(),19)
  assert.equal(await sheet.getByText('Internet classics',{exact:true}).count(),0)
  const logoCheck = await sheet.locator('.mh-logo').evaluateAll(async logos => {
    await Promise.all(logos.map(img => { img.loading = 'eager'; return img.decode() }))
    return logos.length
  })
  assert.equal(logoCheck,19)
  const search = sheet.getByRole('searchbox',{name:'Search by coin, ticker or chain'})
  await search.fill('cardano snek')
  assert.equal(await sheet.locator('.mh-panel:visible').count(),1)
  const snek = sheet.locator('[data-meme-history="snek"]')
  await hit(snek.locator('summary').first())
  await hit(snek.getByText('Verified networks & addresses',{exact:true}))
  assert.match(await snek.locator('.mh-chain-list').innerText(), /Cardano.*Asset ID/s)
  await search.fill('')
  const doge=sheet.locator('[data-meme-history="doge"]')
  await hit(doge.locator('summary').first())
  assert.match(await doge.textContent(),/Native coin/)
  await hit(sheet.getByRole('button',{name:'Templates'}))
  await hit(sheet.getByRole('button',{name:'Visit Meme Gallery'}))
  await p.getByText(/You are at Meme Gallery|Travel to Meme Gallery|Walking to Meme Gallery/).first().waitFor()
  assert.deepEqual(errors,[])
  console.log(JSON.stringify({...viewport,webgl:true,templates:24,nativeShare:mobile,copy:true,download:true,overflow:false,galleryExhibits:5}))
  await ctx.close()
 }
}finally{await b.close()}
