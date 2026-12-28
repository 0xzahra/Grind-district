import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
import {preview} from 'vite'
const dir=process.env.STUDIO_BROWSER_DIR,req=createRequire(import.meta.url),{chromium:pw}=req(dir+'/playwright-core')
const chrome=(await import(pathToFileURL(dir+'/@sparticuz/chromium/build/index.js').href)).default
const app=await preview({configFile:false,build:{outDir:'dist'},preview:{host:'127.0.0.1',port:0}})
const origin='http://127.0.0.1:'+app.httpServer.address().port,b=await pw.launch({executablePath:await chrome.executablePath(),args:[...chrome.args,'--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio']})
try{for(const w of (process.env.WIDTH?process.env.WIDTH.split(',').map(Number):[390,1280])){
  const mobile=w<600,cx=await b.newContext({viewport:{width:w,height:844},isMobile:mobile,hasTouch:mobile,serviceWorkers:'block',reducedMotion:'reduce'})
  await cx.route('**/*',r=>{const u=new URL(r.request().url());if(u.origin!==origin||r.request().method()!=='GET')return r.abort();return u.pathname.startsWith('/api/')?r.abort():r.continue()})
  await cx.routeWebSocket('**/*',s=>s.close())
  await cx.addInitScript(()=>{for(const [k,v] of Object.entries({'gd.tour.v1':'1','gd.introSeen':'1','gd.lite':'on','gd.voices':'off','gd.music':'off','gd.lang':'en-GB','gd.ui':'light','gd.guestId':'isolated-celestial-qa','gd.save.v1.guest-isolated-celestial-qa.studioLearningPath':'browse','gd.clock':'hold'}))localStorage.setItem(k,v);window.requestAnimationFrame=cb=>window.setTimeout(()=>cb(performance.now()),190);window.cancelAnimationFrame=id=>window.clearTimeout(id)})
  const p=await cx.newPage(),errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log('PAGE ERROR',e.message)});p.on('console',m=>{if(m.type()==='error'&&/THREE.WebGLProgram|shader error|GL_INVALID|VALIDATE_STATUS/i.test(m.text())){console.log('SHADER ERROR',m.text());errors.push(m.text())}});p.setDefaultTimeout(120000)
  const hit=async l=>{await l.waitFor({state:'visible'});await l.evaluate(e=>e.click())}
  await p.goto(origin+'/?at=0,0',{waitUntil:'domcontentloaded'});console.log(w,'title');await hit(p.locator('#play'))
  const guest=p.getByRole('button',{name:'Continue as guest',exact:true}),adult=p.getByRole('button',{name:/18\+.*Full city/});await Promise.any([guest.waitFor(),adult.waitFor()]);if(await guest.isVisible())await hit(guest);await hit(adult);console.log(w,'guest confirmed')
  await p.waitForFunction(()=>performance.getEntriesByName('gd:revealed').length>0,undefined,{timeout:240000});console.log(w,'city revealed')
  if(await p.locator('.studio-arrival[open] .studio-skip').isVisible())await hit(p.locator('.studio-arrival[open] .studio-skip'))
  assert.ok(await p.evaluate(()=>!document.body.classList.contains('flat')&&!!document.querySelector('#view')?.getContext('webgl2')))
  const settings=async()=>{await hit(p.locator('#rail-toggle'));await hit(p.locator(mobile?'[data-spm=settings]':'#nav-settings'));const group=p.locator('#sheet details[data-setting="city"]');await group.waitFor();if(!await group.evaluate(e=>e.open))await hit(group.locator(':scope > summary'));return group}
  for(const [label,name] of [['GN night','night'],['Dusk','dusk'],['GM day','day']]){await settings();await hit(p.getByRole('button',{name:label,exact:true}));const group=p.locator('#sheet details[data-setting="city"]');if(!await group.evaluate(e=>e.open))await hit(group.locator(':scope > summary'));await p.getByRole('button',{name:label,exact:true}).waitFor();assert.ok(await p.getByRole('button',{name:label,exact:true}).evaluate(e=>e.classList.contains('primary')));await hit(p.getByRole('button',{name:'Close',exact:true}).first());await p.waitForTimeout(1800);await p.screenshot({path:`/tmp/gd-sky-game-${name}-${w}.png`,timeout:90000});console.log('PASS settings phase',w,label)}
  assert.deepEqual(errors,[]);assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),w);console.log('PASS actual city night/dusk/day switch',w);await cx.close()
}}finally{await b.close();app.httpServer.close()}
