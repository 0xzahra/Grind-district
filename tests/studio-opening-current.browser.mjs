import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
import {createServer} from 'vite'
import {studioScenes} from '../src/studioSlideshow.ts'
const dir=process.env.STUDIO_BROWSER_DIR,req=createRequire(import.meta.url),{chromium:pw}=req(dir+'/playwright-core')
const chrome=(await import(pathToFileURL(dir+'/@sparticuz/chromium/build/index.js').href)).default
const app=await createServer({server:{host:'127.0.0.1',port:0},define:{__STUDIO_TITLE__:'true',__PREVIEW__:'true'}})
await app.listen()
const origin='http://127.0.0.1:'+app.httpServer.address().port
try {
 for(const [width,height,suffix] of [[390,844,'p'],[1280,800,'l']]){
  const b=await pw.launch({executablePath:await chrome.executablePath(),args:[...chrome.args,'--disable-dev-shm-usage'],headless:true})
  try{
  const cx=await b.newContext({viewport:{width,height},isMobile:width<600,hasTouch:width<600,serviceWorkers:'block',reducedMotion:'reduce'})
  const errors=[],requests=[],p=await cx.newPage()
  await cx.route('**/*',r=>{const u=new URL(r.request().url());return u.origin===origin&&r.request().method()==='GET'&&!u.pathname.startsWith('/api/')?r.continue():r.abort()})
  await cx.addInitScript(()=>{window.webglStarts=0;const set=window.setTimeout;window.setTimeout=(fn,ms,...a)=>set(fn,[3000,3500,4500,6500].includes(ms)?450:ms,...a);const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(kind,...a){if(String(kind).startsWith('webgl'))window.webglStarts++;return get.call(this,kind,...a)}})
  p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(r.url().includes('/screens/studio/hd/'))requests.push(new URL(r.url()).pathname)})
  assert.equal((await p.goto(origin+'/')).status(),200);await p.locator('#entry.en-studio').waitFor()
  const expected=studioScenes.map(s=>suffix==='p'?s.portrait:s.src)
  const seen=new Set();let captured=false
  const stop=Date.now()+45000
  while(Date.now()<stop&&seen.size<expected.length){
   const imgs=await p.locator('#menu-poster img.is-current').evaluateAll(nodes=>nodes.map(e=>({src:e.getAttribute('src'),w:e.naturalWidth,h:e.naturalHeight,opacity:getComputedStyle(e).opacity})))
   for(const im of imgs)if(im.w>0&&im.opacity==='1'){
    assert.equal(im.w,suffix==='p'?1080:1920);assert.equal(im.h,suffix==='p'?1920:1080);seen.add(im.src)
   }
   if(process.env.CAPTURE_OPENING&&!captured&&imgs.some(im=>im.src.includes('current-aurora')&&im.opacity==='1')){await p.screenshot({path:'/tmp/gd-opening-title-'+suffix+'.png'});captured=true}
   await p.waitForTimeout(100)
  }
  assert.deepEqual([...seen].sort(),[...expected].sort())
  assert.equal(await p.evaluate(()=>window.webglStarts),0)
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
  assert.ok(!requests.some(x=>x.endsWith('-'+(suffix==='p'?'l':'p')+'.webp')))
  await p.locator('.en-more summary').click();const toggle=p.locator('#studio-slideshow-toggle');await toggle.click();assert.equal(await toggle.textContent(),'Play slideshow');const pausedRequests=requests.length;await p.waitForTimeout(900);assert.equal(requests.length,pausedRequests)
  await toggle.click();assert.equal(await toggle.textContent(),'Pause slideshow')
  assert.deepEqual(errors,[])
  console.log('PASS complete scene rotation',width,seen.size,'all decoded at native dimensions, no WebGL startup, no opposite-size pulls; pause/resume')
  await cx.close()
  }finally{await b.close()}
 }
}finally{await app.close()}
