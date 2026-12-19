import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {preview} from 'vite'
import {filmFor} from '../src/studio.ts'
import {lessonOpenings} from '../src/lessonOpenings.ts'
import {createSave,SAVE_KEY} from '../src/logic.ts'
import {WORLDS} from '../src/worlds.ts'
import {narration} from '../src/studioVideo.ts'
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH||'playwright-core')
const server=await preview({configFile:false,build:{outDir:process.env.BUILD_DIR||'dist'},preview:{host:'127.0.0.1',port:0}})
const origin='http://127.0.0.1:'+server.httpServer.address().port
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio']})
const out=process.env.QA_OUT
async function context(width,reduced='reduce',lang='en',sound=false,save=null){
 const phone=width<650,ctx=await browser.newContext({viewport:{width,height:844},hasTouch:phone,isMobile:phone,reducedMotion:reduced,serviceWorkers:'block'})
 await ctx.route('**/*',r=>{const u=new URL(r.request().url());return u.origin===origin&&r.request().method()==='GET'&&!u.pathname.startsWith('/api/')?r.continue():r.abort()})
 await ctx.routeWebSocket('**/*',ws=>ws.close())
 await ctx.addInitScript(({lang,sound,entry})=>{
  localStorage.setItem('gd.lang',lang);localStorage.setItem('gd.music','off')
  localStorage.setItem('gd.voices',sound?'on':'off');localStorage.setItem('gd.lessonVoice',sound?'on':'off')
  if(entry){
   localStorage.setItem(entry.key,JSON.stringify(entry.save));localStorage.setItem('gd.tour.v1','1')
   localStorage.setItem('grind-district-ambient','off')
   window.requestAnimationFrame=cb=>window.setTimeout(()=>cb(performance.now()),document.querySelector('#sheet .studio')?170:65)
   window.cancelAnimationFrame=id=>window.clearTimeout(id)
  }
  window.openingAttempts=[]
  const play=HTMLMediaElement.prototype.play
  HTMLMediaElement.prototype.play=function(){window.openingAttempts.push({src:new URL(this.src,location.href).pathname,cover:!!this.parentElement?.querySelector('.st-opening')});return play.call(this)}
 },{lang,sound,entry:save?{key:SAVE_KEY,save}:null})
 const p=await ctx.newPage();p.setDefaultTimeout(25000)
 const errors=[];p.on('pageerror',e=>errors.push(e.message))
 return {ctx,p,errors,act:c=>phone?c.tap():c.click()}
}
const go=(page,id,extra='')=>page.goto(origin+'/watch.html?lesson='+id+extra,{waitUntil:'domcontentloaded'})
const assertOpening=async(page,id,reduce)=>{
 const expect=lessonOpenings[id],f=page.locator('.st-opening')
 await f.waitFor()
 assert.equal(await f.getAttribute('data-scene'),expect.scene)
 assert.equal(await f.locator('figcaption').textContent(),expect.decision+(expect.status??''))
 assert.deepEqual(await f.locator('.st-opening-value').allTextContents(),[expect.subject,expect.change])
 assert.equal(await f.locator('button').count(),0)
 const box=await f.boundingBox()
 assert(box.width>0&&box.width<=page.viewportSize().width,JSON.stringify(box))
 if(reduce)assert.equal(await f.evaluate(el=>el.getAnimations({subtree:true}).length),0)
}
await (async()=>{
 try{
  for(const width of [320,390,1280]){
   const {ctx,p,errors,act}=await context(width)
   try{
    await go(p,'layers');await p.locator('.st-story').waitFor()
    if(process.env.PROD_ONLY==='1'){
     assert.equal(await p.locator('.st-opening').count(),0)
     await go(p,'internet','&mentorClipPilot=1');await p.locator('.st-mentor-video').waitFor()
     assert.equal(await p.locator('.st-opening').count(),0)
     console.log('PASS production unchanged, opens original artwork only',width);continue
    }
    await assertOpening(p,'layers',true)
    const title=filmFor('layers').title, first=filmFor('layers').beats[0].text
    assert.equal(await p.locator('.st-title').textContent(),title)
    assert.equal(await p.locator('.st-copy > p').first().textContent(),first)
    assert(await p.getByRole('button',{name:'Play',exact:true}).isEnabled())
    assert(await p.getByRole('button',{name:'Next',exact:true}).isEnabled())
    if(out)await p.locator('.st-opening').screenshot({path:out+'/legacy-'+width+'.png'})
    await act(p.getByRole('button',{name:'Play',exact:true}))
    await p.locator('canvas.st-art').waitFor()
    assert.equal(await p.locator('.st-opening').count(),0)
    await act(p.getByRole('button',{name:'Next',exact:true}))
    assert.equal(await p.locator('.st-opening').count(),0)
    for(const ext of ['&clip=1','&clip=2','&lessonOpening=0','&mentorClipPilot=0']){
     await go(p,'layers',ext);await p.locator('.st-story').waitFor()
     assert.equal(await p.locator('.st-opening').count(),0,ext)
    }
    await go(p,'internet');await assertOpening(p,'internet',true)
    const v=p.locator('video.st-mentor-video')
    const cover=p.locator('.st-opening'),button=p.getByRole('button',{name:'Play clip',exact:true})
    assert(await button.isEnabled())
    assert.equal(await cover.evaluate(el=>getComputedStyle(el).pointerEvents),'none')
    assert(await v.evaluate(el=>el.controls))
    const b=await v.boundingBox(),c=await cover.boundingBox()
    assert(c.y+c.height<b.y+b.height,'native control strip remains visually uncovered')
    if(out)await cover.screenshot({path:out+'/mentor-'+width+'.png'})
    await act(button)
    await p.waitForFunction(()=>{const v=document.querySelector('video.st-mentor-video');return v&&!v.paused&&v.currentTime>.08})
    assert.equal(await cover.count(),0)
    const startup=await p.evaluate(()=>window.openingAttempts.filter(x=>x.src.endsWith('.mp4')))
    assert.equal(startup.length,1,JSON.stringify(startup));assert.equal(startup[0].cover,false)
    assert.equal(await v.evaluate(el=>el.getAttribute('src')), '/demo/campus-mentor-intro.mp4')
    await go(p,'internet','&clip=1');await v.waitFor();assert.equal(await cover.count(),0)
    await go(p,'earnWays');await assertOpening(p,'earnWays',true)
    await act(p.getByRole('button',{name:'Use original lesson',exact:true}))
    await p.locator('canvas.st-art').waitFor();assert.equal(await cover.count(),0)
    assert.deepEqual(errors,[])
    console.log('PASS',width,'legacy and native English first art; existing Play/Next, same media and one attempt; deep links, explicit original fallback, reduced motion')
   }finally{await ctx.close()}
  }
  if(process.env.PROD_ONLY==='1')return
  {
   const {ctx,p,errors}=await context(390,'no-preference','en',true)
   try{
    await go(p,'layers');await assertOpening(p,'layers',false)
    const f=p.locator('.st-opening')
    assert(await f.evaluate(el=>el.getAnimations({subtree:true}).some(a=>a.playState==='running')),'motion animates a prop')
    assert.equal(await p.evaluate(()=>window.openingAttempts.length),0,'no voice attempt over the lead')
    await p.locator('canvas.st-art').waitFor()
    const src=narration(filmFor('layers').beats[0].text)
    if(src)await p.waitForFunction(url=>window.openingAttempts.some(x=>x.src===url&&!x.cover),src)
    assert.deepEqual(errors,[])
   }finally{await ctx.close()}
  }
  for(const lang of ['ha','yo']){
   const {ctx,p,errors}=await context(390,'reduce',lang)
   try{
    await go(p,'layers');await p.locator('.st-story').waitFor();assert.equal(await p.locator('.st-opening').count(),0)
    await go(p,'earnWays');await p.locator('.st-story').waitFor();assert.equal(await p.locator('.st-opening').count(),0)
    assert.deepEqual(errors,[])
   }finally{await ctx.close()}
  }
  console.log('PASS one visual-first passive lead; original legacy voice attempt follows; Hausa/Yorùbá unchanged')
  if(process.env.QA_CITY==='1'){
   const save=createSave(new Date(),{graphics:'low'})
   save.skills=Object.fromEntries(WORLDS.slice(0,3).flatMap(w=>[...w.missions,...(w.boss?[w.boss]:[])]).map(id=>[id,{passed:true,tries:1}]))
   const {ctx,p,errors}=await context(390,'reduce','en',false,save)
   try{
    await p.goto(origin+'/?lesson=layers',{waitUntil:'domcontentloaded'})
    await p.locator('#play').tap()
    await p.locator('#age-choice').getByRole('button',{name:/18\+/}).tap()
    await p.locator('#sheet .studio').waitFor({timeout:70000})
    await assertOpening(p,'layers',true)
    assert(await p.evaluate(()=>!!document.querySelector('#view')?.getContext('webgl2')&&!document.body.classList.contains('flat')))
    if(out)await p.locator('#sheet .st-opening').screenshot({path:out+'/actual-campus-390.png'})
    const play=p.locator('#sheet').getByRole('button',{name:'Play',exact:true})
    await play.waitFor()
    const target=await play.evaluate(el=>{el.scrollIntoView({block:'nearest'});const b=el.getBoundingClientRect(),x=b.x+b.width/2,y=b.y+b.height/2;return{x,y,match:el.contains(document.elementFromPoint(x,y))}})
    assert(target.match,JSON.stringify(target));await p.touchscreen.tap(target.x,target.y)
    await p.locator('#sheet canvas.st-art').waitFor();assert.equal(await p.locator('#sheet .st-opening').count(),0)
    assert.deepEqual(errors,[])
    console.log('PASS signed-out 390 real WebGL Campus launch and trusted Play retains the authored chapter')
   }finally{await ctx.close()}
  }
 }finally{await browser.close();await server.close()}
})()
