// Real city WebGL; no external service, account, purchase or production request.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {preview} from 'vite'
import {createSave} from '../src/logic.ts'
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH||'playwright')
const server=await preview({configFile:false,build:{outDir:process.env.BUILD_DIR||'dist'},preview:{host:'127.0.0.1',port:0}})
const origin='http://127.0.0.1:'+server.httpServer.address().port
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--enable-webgl','--mute-audio']})
const baseline=process.env.HUD_BASELINE==='1'
const median=(item)=>(item.y+item.h/2)
const modeBoxes=(p,modes=[])=>p.evaluate(modes=>{
  const added=modes.filter(mode=>!document.body.classList.contains(mode)); document.body.classList.add(...added)
  try {
    return ['#cam-toggle','#shot','#rail-toggle','#stick','#cam-panel'].map(selector=>{
      const el=document.querySelector(selector)
      const r=el.getBoundingClientRect()
      return {x:r.x,y:r.y,w:r.width,h:r.height,hit:!!r.width&&el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}
    })
  } finally {document.body.classList.remove(...added)}
},modes)
function aligned(boxes,{hit=true,hiddenCamera=false}={}){
  const [camera,gallery,menu]=boxes
  const row=hiddenCamera?[gallery,menu]:[camera,gallery,menu]
  const y=row.map(median)
  assert(Math.max(...y)-Math.min(...y)<=1,'one row '+JSON.stringify(boxes))
  for(const [i,b] of row.entries()) {
    assert(b.w>=43&&b.h>=43,'44px hit area '+JSON.stringify(b))
    if(hit)assert(b.hit,'unobstructed button '+JSON.stringify(b))
    if(i>0)assert(b.x>=row[i-1].x+row[i-1].w+5,'readable spacing')
  }
  return row.map(({x,y,w,h})=>[x,y,w,h])
}
try {
 for(const touch of [false,true]){
  if(process.env.HUD_TOUCH!==undefined&&(process.env.HUD_TOUCH==='1')!==touch)continue
  const size=touch?{width:320,height:700}:{width:1280,height:850}
  const ctx=await browser.newContext({viewport:size,hasTouch:touch,isMobile:touch,deviceScaleFactor:1,serviceWorkers:'block',reducedMotion:'reduce'})
  try {
    await ctx.route('**/*',r=>r.request().url().startsWith(origin+'/')&&!r.request().url().startsWith(origin+'/api/')?r.continue():r.abort())
    await ctx.routeWebSocket('**/*',s=>s.close())
    await ctx.addInitScript(save=>{
      for(const [k,v] of Object.entries({'gd.guestId':'hud-row-fixture','gd.guest.path':'city','gd.lang':'en-GB','gd.lite':'on','gd.tour.v1':'1','gd.introSeen':'1','gd.voices':'off','gd.music':'off'})) localStorage.setItem(k,v)
      localStorage.setItem('gd.save.v1.guest-hud-row-fixture',JSON.stringify({...save,seenIntro:true}))
      sessionStorage.setItem('gd.guest.path','city')
      window.requestAnimationFrame=cb=>window.setTimeout(()=>cb(performance.now()),document.getElementById('menu')?.hidden?350:40)
      window.cancelAnimationFrame=id=>clearTimeout(id)
    },createSave(new Date(),{graphics:'low'}))
    const p=await ctx.newPage();p.setDefaultTimeout(75_000)
    const $=s=>p.locator(s)
    const errors=[];p.on('pageerror',e=>errors.push(e.message))
    await p.goto(origin,{waitUntil:'domcontentloaded'})
    await $('#play').click()
    const adult=$('#age-route-city')
    if(await adult.isVisible())await adult.click()
    await $('#menu').waitFor({state:'hidden'})
    await $('#cam-toggle').waitFor({state:'visible'})
    assert(await p.evaluate(()=>!document.body.classList.contains('flat')&&!!document.querySelector('#view')?.getContext('webgl2')))
    if(baseline){
      const [cam,shot]=await modeBoxes(p,['car-drive'])
      assert(median(cam)-median(shot)>20,'baseline visibly staggers the four-way icon in driving layout')
      console.log('REPRO baseline four-way lower than Gallery in driving layout',median(cam)-median(shot))
      continue
    }
    const before=aligned(await modeBoxes(p))
    assert.equal(await $('#city-quick-dock > :is(#cam-dock,#shot,#rail-toggle)').count(),3)
    // Represent the real body classes here without starting a paid in-game ride.
    for(const mode of ['car-drive','riding','on-metro','touch','in-room']){
      const active=await modeBoxes(p,[mode])
      assert.deepEqual(aligned(active,{hit:false}),before,mode+' cannot trigger old independent offsets')
    }
    for(const mode of ['flat','cab-ride','sheet-open','mentor-on','online-open']){
      const active=await modeBoxes(p,[mode])
      assert.deepEqual(aligned(active,{hit:false,hiddenCamera:true}),before.slice(1),mode+' keeps Gallery and Menu in their own slots')
    }
    await $('#cam-toggle').click();await $('#cam-panel').waitFor({state:'visible'})
    const open=await modeBoxes(p)
    assert.deepEqual(aligned(open),before,'opening camera leaves its row unchanged')
    const panel=open[4]
    assert(panel.x>=0&&panel.x+panel.w<=size.width+1&&panel.y>=0&&panel.y+panel.h<open[0].y,'drawer fits above the dock')
    await $('#cam-zoom-in').click()
    await $('#cam-toggle').click();await $('#cam-panel').waitFor({state:'hidden'})
    assert.deepEqual(aligned(await modeBoxes(p)),before)
    await $('#shot').click()
    const gallery=p.getByRole('dialog',{name:'My Gallery'});await gallery.waitFor()
    await gallery.getByRole('button',{name:'Close',exact:true}).click();await gallery.waitFor({state:'hidden'})
    await $('#rail-toggle').click();await $('#cc-dismiss').waitFor({state:'visible'})
    await $('#city-quick-dock').waitFor({state:'hidden'})
    await $('#cc-dismiss').click()
    assert.deepEqual(aligned(await modeBoxes(p)),before)
    for(const [width,height] of (touch?[[390,844],[640,360]]:[[800,640],[420,580],[1280,850]])){
      await p.setViewportSize({width,height})
      await p.waitForFunction(w=>document.documentElement.clientWidth===w,width)
      const next=aligned(await modeBoxes(p))
      assert(next.every(([x,y,w,h])=>x>=0&&y>=0&&x+w<=width+1&&y+h<=height+1),'fits viewport after rotation or resizing')
    }
    if(!touch){
      const cdp=await ctx.newCDPSession(p)
      await cdp.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1})
      aligned(await modeBoxes(p))
      await cdp.send('Emulation.setTouchEmulationEnabled',{enabled:false})
      aligned(await modeBoxes(p))
    }
    await p.evaluate(()=>document.documentElement.style.zoom='1.25')
    aligned(await modeBoxes(p))
    await p.evaluate(()=>document.documentElement.style.zoom='')
    assert.deepEqual(errors,[])
    console.log('PASS',touch?'phone portrait/landscape':'PC / compact PC / hybrid','real WebGL, camera + gallery + menu actions; stable row under app modes, resize and 125% zoom')
  } finally {await ctx.close()}
 }
} finally {await browser.close();await server.close()}
