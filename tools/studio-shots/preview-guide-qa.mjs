import {createRequire} from 'node:module'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
const dir=process.env.STUDIO_BROWSER_DIR,req=createRequire(import.meta.url),pw=req(dir+'/playwright-core')
const c=(await import(pathToFileURL(dir+'/@sparticuz/chromium/build/index.js').href)).default
const browser=await pw.chromium.launch({executablePath:await c.executablePath(),args:[...c.args,'--disable-dev-shm-usage'],headless:true})
const base=process.env.BASE_URL||'http://127.0.0.1:4252'
try{
 for(const [w,h,data] of [[390,844,false],[390,844,true],[1280,800,false]]){
  const cx=await browser.newContext({viewport:{width:w,height:h},isMobile:w===390,hasTouch:w===390,serviceWorkers:'block'})
  await cx.addInitScript(saveData=>Object.defineProperty(navigator,'connection',{value:{saveData,effectiveType:'4g'},configurable:true}),data)
  await cx.route('**/*',r=>{const u=new URL(r.request().url());return u.origin===base&&r.request().method()==='GET'&&!u.pathname.startsWith('/api/')?r.continue():r.abort()})
  const p=await cx.newPage(),errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  const layout=w===390?'phone':'desktop'
  assert.equal((await p.goto(base+'/demo.html')).status(),200)
  await p.waitForFunction(()=>document.documentElement.dataset.studioPreview==='true'&&document.querySelector('#screen')?.naturalWidth>0)
  assert.match(await p.locator('#screen').getAttribute('src'),new RegExp('premium-opening-'+layout))
  await p.screenshot({path:'../studio-shots/demo-'+w+(data?'-data':'')+'.png'})
  await p.goto(base+'/demo.html#walk')
  await p.waitForFunction(()=>document.querySelector('#screen')?.naturalWidth>0&&document.querySelector('#screen')?.src.includes('premium-walk-'))
  assert.match(await p.locator('#screen').getAttribute('src'),new RegExp('premium-walk-'+layout))
  await p.goto(base+'/demo.html#mentor')
  await p.waitForFunction(()=>document.querySelector('#mentor-film')?.getAttribute('src'))
  assert.match(await p.locator('#mentor-film').getAttribute('src'),data?/campus-mentor-studio-preview/:/campus-studio-hd-mentor-intro/)
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),w)
  assert.equal((await p.goto(base+'/how-it-works.html')).status(),200)
  assert(await p.locator('#studio-visual-title').isVisible())
  await p.locator('#studio-visual-title').scrollIntoViewIfNeeded()
  await p.waitForFunction(()=>Array.from(document.querySelectorAll('.studio-visual-grid img')).every(e=>e.naturalWidth>0))
  assert.equal(await p.locator('.studio-visual-grid img').count(),6)
  const wallet=p.locator('#studio-wallet-guide');assert(await wallet.isVisible());await wallet.scrollIntoViewIfNeeded();await wallet.locator('img').evaluate(e=>e.decode());assert.match(await wallet.innerText(),/10,000 non-withdrawable/);assert.match(await wallet.innerText(),/test checkout/)
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),w)
  assert.deepEqual(errors,[])
  await p.screenshot({path:'../studio-shots/guide-'+w+(data?'-data':'')+'.png'})
  console.log(w,h,data?'Data Saver':'HD','PASS live preview replay, new screenshots, quality route and responsive guide')
  await cx.close()
 }
}finally{await browser.close()}
