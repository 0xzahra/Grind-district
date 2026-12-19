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
    return ['#cam-toggle','#shot','#rail-toggle','#stick','#cam-panel','#ask-zahra'].map(selector=>{
      const el=document.querySelector(selector)
      const r=el.getBoundingClientRect()
      return {x:r.x,y:r.y,w:r.width,h:r.height,hit:!!r.width&&el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}
    })
  } finally {document.body.classList.remove(...added)}
},modes)
function aligned(boxes,{hit=true,hiddenCamera=false,anchor=true}={}){
  const [camera,gallery,menu,stick,,mentor]=boxes
  const shown=hiddenCamera?[gallery,menu]:[camera,gallery,menu]
  assert(Math.abs(median(gallery)-median(menu))<=1,'Gallery and Menu keep their original row '+JSON.stringify(boxes))
  assert(menu.x>=gallery.x+gallery.w+5,'Gallery and Menu keep readable spacing')
  for(const b of shown){
    assert(b.w>=43&&b.h>=43,'44px hit area '+JSON.stringify(b))
    if(hit)assert(b.hit,'unobstructed button '+JSON.stringify(b))
  }
  if(!hiddenCamera){
    const centerX=b=>b.x+b.w/2
    const distance=(a,b)=>Math.hypot(centerX(a)-centerX(b),median(a)-median(b))
    assert(centerX(camera)<centerX(gallery),'Camera stays on the left of Gallery')
    assert(median(camera)>median(gallery)+28&&median(camera)<median(gallery)+55,'Camera steps down from Gallery onto the curve '+JSON.stringify(boxes))
    assert(distance(camera,gallery)>=(camera.w+gallery.w)/2+4,'Camera and Gallery have separate touch targets')
    if(anchor&&stick.w>0&&stick.h>0){
      assert(centerX(camera)<centerX(stick)&&median(camera)<median(stick),'Camera is on the joystick’s upper-left curve')
      assert(distance(camera,stick)>=(camera.w+stick.w)/2+4,'Camera leaves room to drag the joystick')
      assert(Math.abs(menu.x+menu.w-stick.x-stick.w)<=1,'Menu right edge is still aligned with the stick')
    }
    if(anchor&&mentor.w>0){
      assert(centerX(camera)>centerX(mentor)&&median(camera)<median(mentor),'Camera is between Gallery and Mentor')
      assert(distance(camera,mentor)>=(camera.w+mentor.w)/2+4,'Camera and Mentor have separate touch targets')
    }
  }
  return shown.map(({x,y,w,h})=>[x,y,w,h])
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
    console.log('entered 3D',touch?'phone':'PC')
    await $('#cam-toggle').waitFor({state:'visible'})
    assert(await p.evaluate(()=>!document.body.classList.contains('flat')&&!!document.querySelector('#view')?.getContext('webgl2')))
    if(baseline){
      const [cam,shot]=await modeBoxes(p)
      assert(Math.abs(median(cam)-median(shot))<=1,'baseline puts Camera on the straight top row')
      console.log('REPRO baseline Camera is in a straight row with Gallery')
      continue
    }
    const before=aligned(await modeBoxes(p))
    assert.equal(await $('#city-quick-dock > :is(#cam-dock,#shot,#rail-toggle)').count(),3)
    // Represent the real body classes here without starting a paid in-game ride.
    for(const mode of ['car-drive','riding','on-metro','touch','in-room']){
      const active=await modeBoxes(p,[mode])
      assert.deepEqual(aligned(active,{hit:false,anchor:false}),before,mode+' cannot trigger old independent offsets')
    }
    for(const mode of ['flat','cab-ride','sheet-open','mentor-on','online-open']){
      const active=await modeBoxes(p,[mode])
      assert.deepEqual(aligned(active,{hit:false,hiddenCamera:true}),before.slice(1),mode+' keeps Gallery and Menu in their own slots')
    }
    await $('#cam-toggle').click();await $('#cam-panel').waitFor({state:'visible'})
    const open=await modeBoxes(p)
    assert.deepEqual(aligned(open),before,'opening camera leaves its row unchanged')
    const panel=open[4]
    assert(panel.x>=0&&panel.x+panel.w<=size.width+1&&panel.y>=0&&panel.y+panel.h<open[1].y,'drawer fits above the dock')
    const zoom=$('#cam-zoom-in')
    await zoom.waitFor({state:'visible',timeout:6000})
    const hit=await zoom.evaluate(el=>{
      const r=el.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,at=document.elementFromPoint(x,y)
      return {x,y,hit:el.contains(at),target:at?.id}
    })
    assert(hit.hit,'camera drawer Zoom has a real click target: '+JSON.stringify(hit))
    if(touch)await p.touchscreen.tap(hit.x,hit.y);else await p.mouse.click(hit.x,hit.y)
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
      const cdp=await ctx.newCDPSession(p), beforeHybrid=aligned(await modeBoxes(p))
      await cdp.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1})
      await p.waitForFunction(()=>window.matchMedia('(pointer:coarse)').matches)
      const hybrid=aligned(await modeBoxes(p))
      assert.deepEqual(aligned(await modeBoxes(p)),hybrid,'settled hybrid controls do not jump')
      await cdp.send('Emulation.setTouchEmulationEnabled',{enabled:false})
      // In headless Chromium dropping emulation can report pointer:none rather than fine;
      // it still must keep the controls stable and never overlap visible neighbors.
      const returned=aligned(await modeBoxes(p))
      assert.deepEqual(aligned(await modeBoxes(p)),returned,'settled controls remain stable after leaving touch')
      if(await p.evaluate(()=>window.matchMedia('(pointer:fine)').matches))
        assert.deepEqual(returned,beforeHybrid,'returning to fine pointer restores the same desktop positions')
    }
    await p.evaluate(()=>document.documentElement.style.zoom='1.25')
    aligned(await modeBoxes(p))
    await p.evaluate(()=>document.documentElement.style.zoom='')
    assert.deepEqual(errors,[])
    console.log('PASS',touch?'phone portrait/landscape':'PC / compact PC / hybrid','real WebGL, Camera follows the joystick curve; Gallery/Menu remain still; mode changes, resize and 125% zoom')
  } finally {await ctx.close()}
 }
} finally {await browser.close();await server.close()}
