import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {preview} from 'vite'
const require=createRequire(import.meta.url),{chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright')
const app=await preview({configFile:false,preview:{host:'127.0.0.1',port:0}}), origin='http://127.0.0.1:'+app.httpServer.address().port
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage','--mute-audio']})
try{for(const [w,h] of [[360,800],[390,844],[412,915],[1280,800]]){
 const ctx=await browser.newContext({viewport:{width:w,height:h},isMobile:w<600,hasTouch:w<600,serviceWorkers:'block',reducedMotion:'reduce'})
 const loaded=new Set();await ctx.route('**/*',r=>{const u=new URL(r.request().url());if(u.origin!==origin||r.request().method()!=='GET'||u.pathname.startsWith('/api/'))return r.abort();if(u.pathname.startsWith('/coins/')||u.pathname.startsWith('/campus/brands/'))loaded.add(u.pathname);return r.continue()})
 const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message))
 for(let clip=1;clip<=5;clip++){
 await page.goto(origin+'/watch.html?lesson=chainTypes&clip='+clip+'&lessonOpening=0',{waitUntil:'domcontentloaded'});
 await page.locator('.st-campus-cutout-scene .st-cutout-art').waitFor();
 await page.waitForTimeout(200);const a=await page.evaluate(()=>{const c=document.querySelector('.st-cutout-art'),label=document.querySelector('.st-campus-host-name'),performance=document.querySelector('.st-campus-host video'),h=c.parentElement.getBoundingClientRect(),r=c.getBoundingClientRect(),cap=document.querySelector('.st-campus-kinetic').getBoundingClientRect(),g=c.getContext('2d'),px=g.getImageData(0,0,c.width,c.height).data;let transparent=0,opaque=0;for(let i=3;i<px.length;i+=4){if(px[i]===0)transparent++;if(px[i]>245)opaque++}return {hasActor:!!performance,noName:!label,location:performance.poster,inside:r.top>=h.top&&r.bottom<=h.bottom+1,caption:cap.top>=r.bottom-1&&cap.bottom<=h.bottom+1&&cap.top>=h.top,transparent,opaque,scroll:document.documentElement.scrollWidth}})
 assert(a.hasActor&&a.noName&&a.inside&&a.caption&&a.scroll===w,a);assert(a.transparent>cFloor()&&a.opaque>100,'need true cutout pixels');console.log(w,clip,a)
 if(clip===1&&w===390){await page.waitForTimeout(1300);await page.screenshot({path:'/tmp/gd-chainTypes-cutout-390.png',fullPage:true})}
 }
 for(const coin of ['btc','eth','ltc','xmr'])assert(loaded.has('/coins/'+coin+'.png'),coin+' did not load');for(const brand of ['fabric','energyweb','corda','dragonchain'])assert(loaded.has('/campus/brands/'+brand+'.png'),brand+' did not load');assert.deepEqual(errors,[]);await ctx.close()
}}finally{await browser.close();app.httpServer.closeAllConnections();await new Promise(r=>app.httpServer.close(r))}
function cFloor(){return 720*540*.25}
