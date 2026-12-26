// Run locally after production-flag Vite build. STUDIO_BROWSER_DIR points to a node_modules containing playwright-core and @sparticuz/chromium. BUILD_DIR defaults to dist. Real site is never contacted.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
import {preview} from 'vite'
import {mkdirSync} from 'node:fs'
const dir=process.env.STUDIO_BROWSER_DIR, req=createRequire(import.meta.url)
const {chromium:pw}=req(dir+'/playwright-core')
const chromium=(await import(pathToFileURL(dir+'/@sparticuz/chromium/build/index.js').href)).default
const app=await preview({configFile:false,build:{outDir:process.env.BUILD_DIR||'dist'},preview:{host:'127.0.0.1',port:0}})
const base='http://127.0.0.1:'+app.httpServer.address().port
const browser=await pw.launch({executablePath:await chromium.executablePath(),args:[...chromium.args,'--disable-dev-shm-usage'],headless:true})
mkdirSync('../studio-shots/qa-media',{recursive:true})
try {
 for(const [w,h,network,breakHD] of [[390,844,'3g',false],[1280,800,'4g',false],[360,740,'4g',true]]){
  const cx=await browser.newContext({viewport:{width:w,height:h},isMobile:w<600,hasTouch:w<600,serviceWorkers:'block'})
  const p=await cx.newPage(),errors=[],mediaRequests=[];p.on('pageerror',e=>errors.push(e.message))
  await cx.addInitScript(({network})=>{Object.defineProperty(navigator,'connection',{configurable:true,value:{saveData:network==='3g',effectiveType:network,addEventListener(){},removeEventListener(){}}})},{network})
  await cx.route('**/*',r=>{const u=new URL(r.request().url());if(u.origin!==base||r.request().method()!=='GET'||u.pathname.startsWith('/api/'))return r.abort();if(u.pathname.endsWith('.mp4')){mediaRequests.push(u.pathname);if(breakHD&&u.pathname.includes('campus-studio-hd'))return new Promise(resolve=>setTimeout(()=>resolve(r.abort()),1500))}return r.continue()})
  p.setDefaultTimeout(20000)
  assert.equal((await p.goto(base+'/watch.html?lesson=internet',{waitUntil:'domcontentloaded'})).status(),200)
  await p.locator('.studio').waitFor()
  const video=p.locator('video').first()
  await video.waitFor({state:'attached'})
  const play=p.getByRole('button',{name:'Play clip',exact:true})
  if(await play.isVisible())await play.click()
  else if(await video.isVisible())await video.click()
  console.log(w,'start',await video.evaluate(v=>({src:v.currentSrc||v.src,ready:v.readyState,paused:v.paused,error:v.error?.message,codec:v.canPlayType('video/mp4; codecs="avc1.42E01E, mp4a.40.2"')})))
  try{await p.waitForFunction(()=>[...document.querySelectorAll('video')].some(v=>v.readyState>=2&&v.currentTime>.5&&!v.paused),undefined,{timeout:35000})}
  catch(e){console.log('MEDIA FAILURE',w,await p.locator('.studio').innerText(),await video.evaluate(v=>({src:v.currentSrc||v.src,ready:v.readyState,paused:v.paused,time:v.currentTime,error:v.error?.message})),mediaRequests);await p.screenshot({path:'../studio-shots/qa-media/'+w+'-failed.png'});throw e}
  const info=await video.evaluate(v=>({src:v.currentSrc,time:v.currentTime,duration:v.duration,tracks:[...v.textTracks].map(t=>({label:t.label,mode:t.mode,cues:t.cues?.length})),muted:v.muted,decoded:v.webkitAudioDecodedByteCount}))
  assert(info.duration>1)
  assert(info.tracks.some(t=>t.mode==='showing'&&t.cues>0))
  if(network==='3g'||breakHD)assert(!info.src.includes('campus-studio-hd'))
  else assert(info.src.includes('campus-studio-hd'))
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),w)
  assert.deepEqual(errors,[])
  await p.screenshot({path:'../studio-shots/qa-media/'+w+'-'+network+'.png'})
  console.log('PASS MEDIA',w,network,breakHD,info,mediaRequests)
  await cx.close()
 }
}finally{await browser.close();app.httpServer.closeAllConnections();await new Promise(r=>app.httpServer.close(r))}
