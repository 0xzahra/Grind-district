// Local browser-only test: no real accounts, network APIs or production writes.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {preview} from 'vite'
const require=createRequire(import.meta.url)
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright')
const app=await preview({configFile:false,build:{outDir:process.env.BUILD_DIR||'dist'},preview:{host:'127.0.0.1',port:0}})
const origin='http://127.0.0.1:'+app.httpServer.address().port
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio']})
try {
 for(const [w,h] of [[360,800],[390,844],[412,915],[1280,800]]){
   const ctx=await browser.newContext({viewport:{width:w,height:h},isMobile:w<600,hasTouch:w<600,serviceWorkers:'block',reducedMotion:'reduce'})
   await ctx.route('**/*',r=>{const u=new URL(r.request().url());return u.origin===origin&&r.request().method()==='GET'&&!u.pathname.startsWith('/api/')?r.continue():r.abort()})
   const p=await ctx.newPage();let errors=[];p.on('pageerror',e=>errors.push(e.message))
   for(const lesson of ['chainBlocks','chainTraits','tradeFoundations','aiReview','corporateRecords','listening']){
    await p.goto(origin+'/watch.html?lesson='+lesson+'&lessonOpening=0',{waitUntil:'domcontentloaded'})
    const cap=p.locator('.st-campus-kinetic');await cap.waitFor()
    const info=await p.evaluate(()=>{const q=s=>document.querySelector(s);const box=s=>{const r=q(s).getBoundingClientRect();return {top:r.top,bottom:r.bottom,left:r.left,right:r.right}};return {native:q('.st-campus-presenter').dataset.nativePortrait,shot:q('.st-campus-presenter').dataset.campusShot,scenery:q('.st-campus-host video').poster,mentor:q('.st-campus-host video')!==null,label:q('.st-campus-host-name')!==null,actor:box('.st-campus-host'),cap:box('.st-campus-kinetic'),art:box('.st-campus-presenter .st-art'),text:q('.st-campus-kinetic').textContent,transcript:q('.st-copy p').textContent,ink:getComputedStyle(q('.st-campus-kinetic span')).color,scroll:document.documentElement.scrollWidth}})
    assert.equal(info.ink,'rgb(255, 249, 236)');
    const expected=lesson==='chainBlocks'?'walking':['chainTraits','tradeFoundations'].includes(lesson)?'standing':'seated'
    assert.equal(info.native,'true');assert.equal(info.shot,expected);assert(info.mentor&&!info.label);assert.match(info.scenery,/\/campus\/presenter\//); assert(info.text.length>0&&info.transcript.includes(info.text))
    assert(info.art.top>=info.actor.top&&info.art.bottom<=info.cap.top+1&&info.cap.bottom<=info.actor.bottom+1,'Cutout and transparent caption occupy nonoverlapping regions inside the scene')
    assert(info.scroll===w&&info.cap.left>=0&&info.cap.right<=w+1,'No horizontal clipping')
    console.log('PASS',w,lesson,info.text)
    if(lesson==='chainTraits'&&w===390)await p.screenshot({path:'/tmp/lesson-chainTraits-390.png',fullPage:true})
   }
   // Existing recorded masterclasses remain intact.
   await p.goto(origin+'/watch.html?lesson=internet',{waitUntil:'domcontentloaded'})
   await p.locator('video.st-mentor-video').waitFor({state:'attached'})
   assert.equal(await p.locator('.st-clean-film').count(),0);assert(await p.locator('video.st-mentor-video').isVisible())
   assert.deepEqual(errors,[])
   await ctx.close()
 }
}finally{await browser.close();app.httpServer.closeAllConnections();await new Promise(r=>app.httpServer.close(r))}
