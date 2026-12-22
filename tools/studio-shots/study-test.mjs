import assert from 'node:assert/strict'
import {createRequire} from 'node:module';import {pathToFileURL} from 'node:url';import {mkdirSync} from 'node:fs'
const base=process.env.BASE_URL,dir=process.env.STUDIO_BROWSER_DIR,req=createRequire(import.meta.url),pw=req(dir+'/playwright-core')
const chromium=(await import(pathToFileURL(dir+'/@sparticuz/chromium/build/index.js').href)).default
const browser=await pw.chromium.launch({executablePath:await chromium.executablePath(),args:[...chromium.args,'--disable-dev-shm-usage'],headless:true})
mkdirSync('../studio-shots',{recursive:true})
try{
 for(const [width,height] of [[1280,800],[390,844]]){
  const cx=await browser.newContext({viewport:{width,height},isMobile:width===390,hasTouch:width===390,serviceWorkers:'block'})
  await cx.route('**/*',r=>{const u=new URL(r.request().url());return u.origin===base&&r.request().method()==='GET'&&!u.pathname.startsWith('/api/')?r.continue():r.abort()})
  const p=await cx.newPage(),errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log('PAGEERROR',e.message)});p.on('console',m=>{if(m.type()==='error'||m.type()==='log')console.log('CONSOLE',m.text())})
  assert.equal((await p.goto(base+'/tools/studio-shots/study-test.html',{waitUntil:'domcontentloaded',timeout:120000})).status(),200)
  await p.waitForFunction('window.ready',undefined,{timeout:120000})
  const desk=p.locator('#sheet .studio-study-desk')
  await desk.waitFor()
  const rail=desk.locator('.studio-study-rail')
  assert.equal(await rail.isVisible(),width===1280)
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
  if(width===1280){
   const cols=await desk.evaluate(e=>getComputedStyle(e).gridTemplateColumns);assert.match(cols,/210px /)
   const active=rail.locator('[aria-current=page]');assert.equal((await active.innerText()).trim(),'Campus')
   await desk.locator('.studio-study-toggle').getByRole('button',{name:'Dark'}).evaluate(e=>e.click())
   assert.equal(await desk.getAttribute('data-study-tone'),'dark')
   await desk.locator('.studio-study-toggle').getByRole('button',{name:'Light'}).evaluate(e=>e.click())
   // final screenshots deferred
   await rail.getByRole('button',{name:'Playground',exact:true}).click()
   const lab=p.locator('dialog.gd-pg[open].studio-study-desk')
   await lab.waitFor({timeout:30000})
   assert.equal(await lab.locator('.studio-study-rail [aria-current=page]').innerText(),'Playground')
   await lab.locator('.studio-study-toggle').getByRole('button',{name:'Dark'}).evaluate(e=>e.click())
   assert.equal(await lab.getAttribute('data-study-tone'),'dark')
   assert.equal(await lab.evaluate(e=>getComputedStyle(e).getPropertyValue('--pg-3d-lip').trim()),'#051610')
   await lab.locator('.studio-study-toggle').getByRole('button',{name:'Light'}).evaluate(e=>e.click())
   assert.equal(await lab.evaluate(e=>getComputedStyle(e).getPropertyValue('--pg-3d-lip').trim()),'#aec0b4')
   // final screenshots deferred
   await lab.locator('.studio-study-rail').getByRole('button',{name:'Trading Lab'}).click()
   assert.equal(await lab.locator('.studio-study-rail [aria-current=page]').innerText(),'Trading Lab')
   // final screenshots deferred
   await lab.locator('.studio-study-rail').getByRole('button',{name:'Certificates'}).click()
   await desk.waitFor({timeout:30000})
   assert.equal(await desk.locator('.studio-study-rail [aria-current=page]').innerText(),'Certificates')
   await desk.locator('.studio-study-rail').getByRole('button',{name:'Campus'}).click()
   assert.equal(await desk.locator('.studio-study-rail [aria-current=page]').innerText(),'Campus')
  }
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
  assert.deepEqual(errors,[])
  console.log(width,'actual UI mounted; responsive campus, desktop navigation and theme assertions passed')
  await cx.close()
 }
}finally{await browser.close()}
