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
 const cx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce'})
 await cx.addInitScript(()=>{
  Object.defineProperty(navigator,'connection',{value:{saveData:true,effectiveType:'4g',downlink:.8},configurable:true})
  for(const [k,v] of Object.entries({'gd.ui':'dark','gd.lite':'on','gd.introSeen':'1','gd.tour.v1':'1','gd.music':'off','gd.voices':'off'}))localStorage.setItem(k,v)
  // Compress only the slow-entry watchdog for the browser test. Keep the
  // original in-flight import alive well beyond the synthetic deadline.
  const set=window.setTimeout.bind(window);window.setTimeout=(fn,ms,...args)=>set(fn,ms===120000||ms===90000?350:ms,...args)
 })
 let delayed=false
 await cx.route('**/*',async r=>{const u=new URL(r.request().url());if(u.origin!==base||r.request().method()!=='GET'||u.pathname.startsWith('/api/'))return r.abort();if(!delayed&&/^\/assets\/main-[^/]+\.js$/.test(u.pathname)){delayed=true;await new Promise(resolve=>setTimeout(resolve,6500))}return r.continue()})
 await cx.routeWebSocket('**/*',s=>s.close())
 const p=await cx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(45000)
 await p.goto(base);await p.locator('#play').click();await p.getByRole('button',{name:'Continue as guest',exact:true}).click();await p.getByRole('button',{name:/18\+.*Full city/}).click()
 await p.getByText('City still loading.',{exact:false}).waitFor();assert(delayed)
 if(await p.getByRole('button',{name:'Reject optional',exact:true}).isVisible())await p.getByRole('button',{name:'Reject optional',exact:true}).click()
 assert.equal(await p.locator('#play').innerText(),'Try again')
 assert.equal(await p.getByRole('link',{name:'watch the first lesson.'}).getAttribute('href'),'/watch.html?lesson=internet')
 await p.evaluate(()=>window.dispatchEvent(new Event('gd-auth-changed')))
 assert.equal(await p.locator('#play').innerText(),'Try again','auth refresh must not restore stale Enter label')
 assert(!new URL(p.url()).searchParams.has('gdRetry'),'waiting does not reload')
 const boxes=await p.evaluate(()=>{const rect=s=>{const {top,bottom}=document.querySelector(s).getBoundingClientRect();return {top,bottom}};return {title:rect('.en-title'),head:rect('.en-head'),actions:rect('.en-actions'),sub:rect('.en-sub'),note:rect('#menu-note'),play:rect('#play'),width:document.documentElement.scrollWidth,viewport:innerWidth}});assert(boxes.head.top>=boxes.title.bottom-2,JSON.stringify(boxes));assert(boxes.sub.top>=boxes.head.bottom+4,JSON.stringify(boxes));assert(boxes.actions.top>=boxes.sub.bottom-2,JSON.stringify(boxes));assert(boxes.note.top>=boxes.play.bottom);assert(boxes.width<=boxes.viewport+1)
 await p.screenshot({path:'/tmp/gd-slow-entry-recovery.png'})
 await p.waitForFunction(()=>performance.getEntriesByName('gd:revealed').length>0,undefined,{timeout:120000});assert(!await p.locator('#menu').isVisible());assert.equal(await p.evaluate(()=>document.body.classList.contains('flat')),false)
 assert(!new URL(p.url()).searchParams.has('gdRetry'));assert.deepEqual(errors,[])
 console.log('PASS delayed download outlives deadline: recovery label survives account refresh; lesson link available, in-flight 3D reveal completes without reload')
}finally{await b.close();app.httpServer.closeAllConnections();await new Promise(r=>app.httpServer.close(r))}
