import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
import {preview} from 'vite'
const dir=process.env.STUDIO_BROWSER_DIR,req=createRequire(import.meta.url),pw=req(dir+'/playwright-core')
const chrome=(await import(pathToFileURL(dir+'/@sparticuz/chromium/build/esm/index.js').href)).default
const app=await preview({configFile:false,build:{outDir:'dist'},preview:{host:'127.0.0.1',port:0}})
const base='http://127.0.0.1:'+app.httpServer.address().port
const b=await pw.chromium.launch({executablePath:await chrome.executablePath(),args:[...chrome.args,'--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio']})
try{
 const w=Number(process.env.WIDTH||390),h=w<600?844:800,mobile=w<600
 const cx=await b.newContext({viewport:{width:w,height:h},isMobile:mobile,hasTouch:mobile,serviceWorkers:'block',reducedMotion:'reduce'})
 let delayed=false
 await cx.route('**/*',async r=>{
  const u=new URL(r.request().url())
  if(u.origin!==base||r.request().method()!=='GET'||u.pathname.startsWith('/api/'))return r.abort()
  // Simulate a slow mobile city bundle, longer than the previous fixed 45s watchdog.
  if(process.env.SLOW==='1'&&!delayed&&/^\/assets\/main-[^/]+\.js$/.test(u.pathname)){delayed=true;console.log('delaying city import by 50s');await new Promise(resolve=>setTimeout(resolve,50000))}
  return r.continue()
 })
 await cx.routeWebSocket('**/*',s=>s.close())
 await cx.addInitScript(()=>{for(const [k,v] of Object.entries({'gd.ui':'light','gd.lite':'on','gd.introSeen':'1','gd.tour.v1':'1','gd.music':'off','gd.voices':'off'}))localStorage.setItem(k,v)})
 const p=await cx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(120000)
 await p.goto(base);await p.locator('#play').click()
 await p.getByRole('button',{name:'Continue as guest',exact:true}).click();await p.getByRole('button',{name:/18\+.*Full city/}).click()
 await p.waitForFunction(()=>performance.getEntriesByName('gd:revealed').length>0,undefined,{timeout:240000})
 if(process.env.SLOW==='1')assert(delayed)
 assert(!await p.locator('#menu').isVisible());assert.equal(await p.evaluate(()=>document.body.classList.contains('flat')),false)
 if(await p.locator('.studio-arrival[open] .studio-skip').isVisible())await p.locator('.studio-arrival[open] .studio-skip').click()
 if(mobile)await p.locator('#studio-hud-dock').getByRole('button',{name:'Profile',exact:true}).click();else{await p.locator('#rail-toggle').click();await p.locator('#nav-profile').click()}
 const card=p.locator('#sheet .profile-folio');await card.waitFor()
 assert.equal(await card.getByRole('button',{name:'Account',exact:true}).count(),0)
 const gear=card.getByRole('button',{name:'Settings',exact:true});await gear.waitFor()
 const rect=await gear.evaluate(e=>({w:e.getBoundingClientRect().width,h:e.getBoundingClientRect().height,radius:getComputedStyle(e).borderTopLeftRadius,label:e.getAttribute('aria-label'),icons:e.querySelectorAll('svg').length,stroke:getComputedStyle(e.querySelector('svg path')).stroke}))
 console.log('PROFILE',w,rect);assert(rect.w>=43&&rect.h>=43&&rect.icons===1&&rect.label==='Settings');assert(rect.w<=46&&rect.h<=46);assert.equal(rect.stroke,'rgb(245, 233, 203)')
 await p.screenshot({path:'../gd-settings-gear-'+w+'.png'})
 await gear.click();const account=p.locator('#sheet details[data-setting="account"]');await account.waitFor();assert.equal(await account.evaluate(e=>e.open),false)
 await account.locator(':scope > summary').click();assert.equal(await account.evaluate(e=>e.open),true)
 await p.getByRole('button',{name:'Back to Profile',exact:true}).click();await card.waitFor()
 assert.deepEqual(errors,[]);assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),w)
 console.log('PASS',w,process.env.SLOW==='1'?'delayed city import':'normal entry','actual 3D city and compact gear, account remains reachable, profile return')
}finally{await b.close();app.httpServer.closeAllConnections();await new Promise(r=>app.httpServer.close(r))}
