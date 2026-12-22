import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
const dir=process.env.STUDIO_BROWSER_DIR,req=createRequire(import.meta.url),pw=req(dir+'/playwright-core')
const c=(await import(pathToFileURL(dir+'/@sparticuz/chromium/build/index.js').href)).default
const browser=await pw.chromium.launch({executablePath:await c.executablePath(),args:[...c.args,'--disable-dev-shm-usage'],headless:true})
const base=process.env.BASE_URL||'http://127.0.0.1:4250'
try{
 for(const [w,h,saveData] of [[390,844,false],[390,844,true],[1280,800,false]]){
  const page=await browser.newPage({viewport:{width:w,height:h},isMobile:w===390,hasTouch:w===390}),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.addInitScript(data=>{Object.defineProperty(navigator,'connection',{value:{saveData:data,effectiveType:'4g'},configurable:true})},saveData)
  await page.route('**/*',r=>{const u=new URL(r.request().url());return u.origin===base&&r.request().method()==='GET'&&!u.pathname.startsWith('/api/')?r.continue():r.abort()})
  await page.goto(base+'/tools/studio-shots/study-test.html')
  await page.waitForFunction('window.ready',undefined,{timeout:120000})
  await page.locator('.lx-feature').evaluate(e=>e.click())
  const video=page.locator('video.st-mentor-video')
  await video.waitFor()
  const path=()=>video.evaluate(e=>e.getAttribute('src'))
  const initial=await path()
  assert.match(initial,saveData?/studio-portrait-mentor-intro/:/studio-hd-mentor-intro/)
  await page.waitForFunction(async ()=>{const v=document.querySelector('video.st-mentor-video');if(!v?.poster)return false;const i=new Image();i.src=v.poster;try{await i.decode();return i.naturalWidth>0}catch{return false}})
  await page.screenshot({path:'../studio-shots/quality-initial-'+w+(saveData?'-data':'')+'.png'})
  const size=await video.boundingBox()
  const guide=await page.locator('.gd-lesson-bubble').boundingBox()
  if(guide)assert(guide.y>=size.y+size.height||guide.x>=size.x+size.width||guide.x+guide.width<=size.x,'guide obstructs portrait playback')
  assert(size.width>180&&size.height>320,'Frame not readable: '+JSON.stringify(size))
  if(w===1280){
    const actions=await page.locator('.st-mentor-video-actions').boundingBox()
    const foot=await page.locator('.studio-study-foot').boundingBox()
    assert(actions&&foot&&actions.y+actions.height<=foot.y+1,'Film actions must be above footer: '+JSON.stringify({actions,foot}))
  }
  const options=page.locator('.st-film-options summary')
  await options.evaluate(e=>e.click())
  const quality=page.getByRole('button',{name:saveData?/switch to 1080p HD/:/switch to Data Saver/})
  await quality.evaluate(e=>e.click())
  assert.match(await path(),saveData?/studio-hd-mentor-intro/:/studio-portrait-mentor-intro/)
  if(saveData){
    await video.evaluate(e=>e.dispatchEvent(new Event('error')))
    assert.match(await path(),/studio-portrait-mentor-intro/)
    assert.equal(await page.locator('.st-internet-quiz').count(),0)
  }
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),w)
  assert.deepEqual(errors,[])
  console.log('PASS native HD preference, data saver, switch and safe fallback',w,h,saveData,initial,size)
  await page.screenshot({path:'../studio-shots/quality-'+w+(saveData?'-data':'')+'.png'})
  await page.close()
 }
}finally{await browser.close()}
