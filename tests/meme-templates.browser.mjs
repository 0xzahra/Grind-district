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
  p.on('pageerror',e=>errors.push(e.message))
  await p.addInitScript(isMobile=>{
   for (const [k,v] of Object.entries({'gd.guestId':'meme-verification','gd.lang':'en-GB','gd.lite':'on','gd.ui':isMobile?'light':'dark','gd.voices':'off','gd.music':'off'})) localStorage.setItem(k,v)
   Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{window.testCaption=text}}})
   Object.defineProperty(navigator,'canShare',{value:isMobile ? data=>data.files?.[0]?.type==='image/jpeg' : undefined})
   Object.defineProperty(navigator,'share',{value:isMobile ? async data=>{window.testShare={text:data.text,file:data.files[0].name}} : undefined})
  },mobile)
  const hit=l=>mobile?l.tap():l.click()
  await p.goto(origin+'/',{waitUntil:'domcontentloaded'})
  await hit(p.locator('#play'))
  await hit(p.getByRole('button',{name:/18\+.*Full city/}))
  await p.locator('#menu').waitFor({state:'hidden'})
  assert.ok(await p.evaluate(()=>{const gl=document.querySelector('#view')?.getContext('webgl2');return gl&&!gl.isContextLost()}))
  await hit(p.locator('#rail-toggle'))
  await hit(p.locator('#nav-profile'))
  const activity=p.locator('.profile-folio details').filter({has:p.getByText('Activity & rank',{exact:true})})
  await hit(activity.locator(':scope > summary'))
  const bounty=activity.locator('.td-quest').filter({hasText:'Post a bounty'})
  await hit(bounty.locator('.gd-meme-kit summary'))
  const tiles=bounty.locator('.gd-meme-tile')
  assert.equal(await tiles.count(),4)
  assert.deepEqual(await tiles.locator('img').evaluateAll(async list=>Promise.all(list.map(async i=>{i.loading='eager';await i.decode();return [i.naturalWidth,i.naturalHeight]}))),Array(4).fill([1080,1350]))
  const tile=tiles.first()
  await hit(tile.getByRole('button',{name:'Copy caption'}))
  assert.match(await p.evaluate(()=>window.testCaption),/Campus lesson.*\n\nhttps:\/\/www\.grinddistrict\.app\//s)
  if(mobile){
    await hit(tile.getByRole('button',{name:'Share meme'}))
    await p.waitForFunction(()=>window.testShare)
    assert.equal((await p.evaluate(()=>window.testShare)).file,'grind-district-one-lesson.jpg')
  } else assert.equal(await tile.getByRole('button',{name:'Share meme'}).count(),0)
  const dl=p.waitForEvent('download')
  await hit(tile.getByRole('link',{name:'Download'}))
  assert.equal((await dl).suggestedFilename(),'grind-district-one-lesson.jpg')
  assert.equal(await bounty.locator('.gd-meme-kit').evaluate(e=>e.scrollWidth>e.clientWidth),false)
  assert.equal(await bounty.getByText('Done today',{exact:true}).count(),0)
  if(process.env.CAPTURE_DIR){await bounty.locator('.gd-meme-kit summary').scrollIntoViewIfNeeded();await p.screenshot({path:process.env.CAPTURE_DIR+'/bounty-memes-'+viewport.width+'.png'})}
  await hit(bounty.getByRole('button',{name:'Write a bounty'}))
  await p.getByText('Influencer row · bounty board',{exact:true}).waitFor()
  await p.getByRole('textbox').filter({visible:true}).first().waitFor()
  assert.deepEqual(errors,[])
  console.log(JSON.stringify({...viewport,webgl:true,images:4,nativeShare:mobile,copy:true,download:true,overflow:false,rewardUnchanged:true,originalBountyAvailable:true}))
  await ctx.close()
 }
}finally{await b.close()}
