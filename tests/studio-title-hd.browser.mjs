import assert from 'node:assert/strict'
import {createRequire} from 'node:module';const req=createRequire(import.meta.url),dir=process.env.STUDIO_BROWSER_DIR||process.cwd()+'/gd-browser-persist/node_modules',pw=req(dir+'/playwright-core')
const chromium=(await import(dir+'/@sparticuz/chromium/build/index.js')).default
const b=await pw.chromium.launch({executablePath:await chromium.executablePath(),args:[...chromium.args,'--disable-dev-shm-usage'],headless:true})
const base=process.env.BASE_URL||'http://127.0.0.1:4193'
try{
 for(const [w,h,suf] of [[390,844,'p'],[1280,800,'l']]){
 const cx=await b.newContext({viewport:{width:w,height:h},isMobile:w===390,hasTouch:w===390,serviceWorkers:'block'})
 await cx.route('**/*',r=>{const u=new URL(r.request().url());return u.origin===base&&r.request().method()==='GET'&&!u.pathname.startsWith('/api/')?r.continue():r.abort()})
 await cx.addInitScript(()=>{window.webgl=0;const old=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){if(String(t).startsWith('webgl'))window.webgl++;return old.call(this,t,...a)}})
 const p=await cx.newPage(),errors=[],pics=[];p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(r.url().includes('/screens/studio/hd/'))pics.push(new URL(r.url()).pathname)})
 assert.equal((await p.goto(base+'/')).status(),200);await p.locator('#entry.en-studio').waitFor()
 const poster=p.locator('#menu-poster');assert.match(await poster.evaluate(e=>getComputedStyle(e).backgroundImage),new RegExp('populated-campus-entrance-premium-'+suf+'\\.webp'))
 await p.waitForFunction(()=>Array.from(document.querySelectorAll('#menu-poster img.is-current')).some(e=>e.naturalWidth>0),undefined,{timeout:30000})
 const seen=await p.evaluate(()=>{const e=Array.from(document.querySelectorAll('#menu-poster img.is-current')).at(-1);return {src:e.getAttribute('src'),width:e.naturalWidth,height:e.naturalHeight}})
 assert.match(seen.src,new RegExp('-'+suf+'\\.webp$'))
 assert.equal(seen.width,suf==='p'?1080:1920)
 assert.equal(seen.height,suf==='p'?1920:1080)
 await p.waitForFunction(()=>Array.from(document.querySelectorAll('#menu-poster img.is-current')).some(e=>e.getAttribute('src')?.includes('populated-mcgrind-facade')),undefined,{timeout:30000});assert.ok(pics.some(x=>x.includes('populated-mcgrind-facade-'+suf+'.webp')))
 assert.equal(await p.evaluate(()=>window.webgl),0);assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),w);assert.deepEqual(errors,[])
 assert.equal(new Set(pics.filter(x=>x.endsWith('-'+(suf==='p'?'l':'p')+'.webp'))).size,0)
 if(process.env.CAPTURE_TITLE){const still=await b.newContext({viewport:{width:w,height:h},isMobile:w===390,hasTouch:w===390,serviceWorkers:'block',reducedMotion:'reduce'});await still.route('**/*',r=>{const u=new URL(r.request().url());return u.origin===base&&r.request().method()==='GET'&&!u.pathname.startsWith('/api/')?r.continue():r.abort()});const shot=await still.newPage();await shot.goto(base+'/');await shot.locator('#entry.en-studio').waitFor();await shot.evaluate(async(suffix)=>{const img=new Image();img.src='/screens/studio/hd/populated-campus-entrance-premium-'+suffix+'.webp';await img.decode()},suf);await shot.screenshot({path:`../studio-shots/title-${w}.png`});await still.close()}
 console.log(w,'PASS native orientation, sequential slideshow, no startup WebGL or opposite orientation downloads',pics)
 await cx.close()
 }
}finally{await b.close()}
