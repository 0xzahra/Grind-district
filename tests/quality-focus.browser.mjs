import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
import {preview} from 'vite'
import {mkdirSync} from 'node:fs'
const dir=process.env.STUDIO_BROWSER_DIR,req=createRequire(import.meta.url)
const {chromium:pw}=req(dir+'/playwright-core')
const chromium=(await import(pathToFileURL(dir+'/@sparticuz/chromium/build/index.js').href)).default
const app=await preview({configFile:false,build:{outDir:process.env.BUILD_DIR||'dist-focus'},preview:{host:'127.0.0.1',port:0}})
const base='http://127.0.0.1:'+app.httpServer.address().port
const browser=await pw.launch({executablePath:await chromium.executablePath(),args:[...chromium.args,'--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader'],headless:true})
mkdirSync('../quality-shots',{recursive:true})
try {
for(const w of (process.env.WIDTH?process.env.WIDTH.split(',').map(Number):[320,390,1280])){
 const h=w===320?568:w===390?844:800,mobile=w<600
 const cx=await browser.newContext({viewport:{width:w,height:h},isMobile:mobile,hasTouch:mobile,serviceWorkers:'block',reducedMotion:'reduce',timezoneId:'Africa/Lagos'})
 await cx.route('**/*',r=>{const u=new URL(r.request().url());return u.origin===base&&r.request().method()==='GET'&&!u.pathname.startsWith('/api/')?r.continue():r.abort()})
 await cx.routeWebSocket('**/*',s=>s.close())
 await cx.addInitScript(tone=>{localStorage.setItem('gd.ui',tone);localStorage.setItem('gd.voices','off');localStorage.setItem('gd.music','off');localStorage.setItem('gd.tour.v1','1');localStorage.setItem('gd.introSeen','1');window.requestAnimationFrame=cb=>window.setTimeout(()=>cb(performance.now()),document.querySelector('dialog[open]')?100:65);window.cancelAnimationFrame=id=>window.clearTimeout(id)},process.env.TONE||(w===320?'dark':'light'))
 const p=await cx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(30000)
 const hit=loc=>mobile?loc.tap():loc.click()
 await p.goto(base,{waitUntil:'domcontentloaded'});await hit(p.locator('#play'))
 await hit(p.getByRole('button',{name:'Continue as guest',exact:true}));await hit(p.getByRole('button',{name:/18\+.*Full city/}))
 await p.locator('#rail-toggle').waitFor({state:'visible',timeout:90000})
 assert.ok(await p.evaluate(()=>!document.body.classList.contains('flat')&&!!document.querySelector('#view')?.getContext('webgl2')))
 await hit(p.locator('#rail-toggle'))
 await hit(p.locator(mobile?'[data-spm=profile]':'#nav-profile'))
 const profile=p.locator('#sheet .profile-folio');await profile.waitFor()
 const focus=()=>p.evaluate(()=>({inside:document.querySelector('#sheet').contains(document.activeElement),tag:document.activeElement.tagName,id:document.activeElement.id,label:document.activeElement.getAttribute('aria-label')||document.activeElement.textContent?.trim().slice(0,50)}))
 assert.ok((await focus()).inside,'initial modal focus')
 const forward=new Set(),backward=new Set()
 for(let k=0;k<30;k++){
  await p.keyboard.press('Tab');const f=await focus()
  assert.ok(f.inside,'Tab escaped '+JSON.stringify(f));forward.add(f.label)
 }
 for(let k=0;k<30;k++){
  await p.keyboard.press('Shift+Tab');const f=await focus()
  assert.ok(f.inside,'Shift+Tab escaped '+JSON.stringify(f));backward.add(f.label)
 }
 assert.ok(forward.size>=8&&backward.size>=8,'real focus cycle across controls')
 console.log('PASS',w,'forward/reverse tab stay in actual Profile modal',forward.size,backward.size)
 const cv=profile.locator('details[data-profile-section=cv] > summary');await cv.focus();await p.keyboard.press('Enter')
 assert.equal(await cv.evaluate(e=>e.parentElement.open),true)
 await p.keyboard.press('Tab');assert.ok((await focus()).inside)
 console.log('PASS',w,'keyboard disclosure and profile content remain accessible')
 await p.keyboard.press('Escape')
 assert.equal(await profile.isVisible(),false)
 const f=await focus();assert.equal(f.inside,false);assert.ok(f.id==='rail-toggle'||f.id==='nav-profile'||f.label==='Profile',JSON.stringify(f))
 assert.deepEqual(errors,[])
 console.log('PASS',w,'Escape closes modal and restores a visible game control',f)

 // The same custom-sheet trap also covers settings. Exercise the real settings
 // control, not a fabricated overlay or an authentication prompt.
 await hit(p.locator('#rail-toggle'))
 await hit(p.locator(mobile?'[data-spm=settings]':'#nav-settings'))
 await p.locator('#sheet #sheet-title').waitFor()
 assert.match(await p.locator('#sheet #sheet-title').textContent(),/Settings/i)
 const settingsKeys=new Set()
 for(let k=0;k<22;k++){await p.keyboard.press('Tab');const f=await focus();assert.ok(f.inside,JSON.stringify(f));settingsKeys.add(f.label)}
 assert.ok(settingsKeys.size>=4)
 await p.keyboard.press('Escape');assert.equal(await p.locator('#sheet').isVisible(),false)
 console.log('PASS',w,'real Settings sheet retains keyboard focus and Escape closes it',settingsKeys.size)
 if(mobile){
   await hit(p.locator('#studio-hud-dock').getByRole('button',{name:'Campus',exact:true}))
   await p.locator('#sheet #sheet-title').waitFor()
   assert.match(await p.locator('#sheet #sheet-title').textContent(),/Campus/i)
   const campusKeys=new Set()
   for(let k=0;k<20;k++){await p.keyboard.press('Tab');const f=await focus();assert.ok(f.inside,JSON.stringify(f));campusKeys.add(f.label)}
   assert.ok(campusKeys.size>=4)
   await p.keyboard.press('Escape');assert.equal(await p.locator('#sheet').isVisible(),false)
   console.log('PASS',w,'actual Campus opens and remains keyboard navigable',campusKeys.size)
 }

 await cx.close()
}
}finally{await browser.close();app.httpServer.closeAllConnections();await new Promise(r=>app.httpServer.close(r))}
