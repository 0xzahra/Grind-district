import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
const req=createRequire(import.meta.url),dir=process.env.STUDIO_BROWSER_DIR||'/tmp/gd-browser/node_modules',pw=req(dir+'/playwright-core')
const chromium=(await import(dir+'/@sparticuz/chromium/build/index.js')).default
const b=await pw.chromium.launch({executablePath:await chromium.executablePath(),args:[...chromium.args,'--disable-dev-shm-usage'],headless:true})
const base=process.env.BASE_URL||'http://127.0.0.1:47321'
try{
 for(const [name,w,h,saveData,reducedMotion,full] of [['phone',390,844,false,'no-preference',true],['desktop',1280,800,false,'no-preference',true],['save-data phone',390,844,true,'no-preference',false],['reduced-motion phone',390,844,false,'reduce',false]]){
 const cx=await b.newContext({viewport:{width:w,height:h},isMobile:w===390,hasTouch:w===390,reducedMotion,serviceWorkers:'block'})
 await cx.route('**/*',r=>{const u=new URL(r.request().url());return u.origin===base&&r.request().method()==='GET'&&!u.pathname.startsWith('/api/')?r.continue():r.abort()})
 await cx.addInitScript(({saveData,full})=>{if(saveData)Object.defineProperty(navigator,'connection',{value:{saveData:true,effectiveType:'2g'}});if(full){const st=window.setTimeout;window.setTimeout=(fn,ms,...a)=>st(fn,[3000,3500,4500,6500].includes(ms)?220:ms,...a)}},{saveData,full})
 const p=await cx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message))
 const seen=new Set();await p.goto(base+'/');await p.locator('#entry.en-studio').waitFor()
 const record=async()=>{const imgs=await p.locator('#menu-poster img.is-current').evaluateAll(es=>es.map(e=>({src:e.getAttribute('src'),opacity:getComputedStyle(e).opacity,w:e.naturalWidth})));for(const im of imgs)if(im.w>0)seen.add(im.src)}
 await p.waitForFunction(()=>Array.from(document.querySelectorAll('#menu-poster img.is-current')).some(e=>e.naturalWidth>0),{},{timeout:24000});await record()
 if(full){const stop=Date.now()+15000;while(Date.now()<stop&&!Array.from(seen).some(x=>x.includes('metro-cabin-resting'))){await new Promise(r=>setTimeout(r,120));await record()};assert.ok(Array.from(seen).some(x=>x.includes('metro-cabin-resting')),name+' full rotation');assert.ok(seen.size>=9,JSON.stringify([...seen]));}
 await p.locator('.en-more summary').click();const toggle=p.locator('#studio-slideshow-toggle');await toggle.click();assert.equal(await toggle.textContent(),'Play slideshow');await toggle.click();assert.equal(await toggle.textContent(),'Pause slideshow');
 if(reducedMotion==='reduce')assert.equal(await p.locator('#menu-poster img.is-current').last().evaluate(e=>getComputedStyle(e).transitionDuration),'0s')
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),w);assert.deepEqual(errors,[])
 console.log(name,'PASS',seen.size,'decoded frames; pause/resume and no overflow/errors');await cx.close()
 }
}finally{await b.close()}
