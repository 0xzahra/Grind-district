// Target the city shortcut's semantics and responsive layout without a renderer.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {createServer} from 'vite'
const {chromium}=createRequire(import.meta.url)('playwright')
const cacheDir=mkdtempSync(join(tmpdir(),'gd-featured-check-'))
const server=await createServer({configFile:false,cacheDir,server:{host:'127.0.0.1',port:0,hmr:false},logLevel:'error'})
let browser
try{
 await server.listen();const base='http://127.0.0.1:'+server.httpServer.address().port
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 const page=await browser.newPage({reducedMotion:'reduce',serviceWorkers:'block'})
 await page.route('**/*',r=>{const url=new URL(r.request().url());if(url.origin!==base||(url.pathname.startsWith('/api/')&&!url.pathname.endsWith('.ts')))return r.abort(); if(url.pathname==='/fixture')return r.fulfill({contentType:'text/html',body:'<!doctype html><meta name="viewport" content="width=device-width"><body class="rail-shut"><button id="online-chip">2,387+</button></body>'});return r.continue()})
 page.on('requestfailed', req=>console.log('local request failed',new URL(req.url()).pathname,req.failure()?.errorText)); await page.goto(base+'/fixture')
 const mount=()=>page.evaluate(async()=>{
  const {loadSave,getSave}=await import('/src/state.ts')
  const {mountFeaturedLesson}=await import('/src/featuredLesson.ts')
  loadSave('low');window.refresh=mountFeaturedLesson(document.querySelector('#online-chip'))
  window.addEventListener('gd:course',e=>window.chosen=e.detail)
  window.nextUnlocked=()=>{getSave().skills.internet={passed:true};window.refresh()}
 })
 await mount()
 const lesson=page.locator('#featured-lesson'),online=page.locator('#online-chip')
 for(const width of [320,390,1280]){
  await page.setViewportSize({width,height:800});const l=await lesson.boundingBox(),o=await online.boundingBox()
  assert(l.width>=44&&l.height>=44&&o.height>=44&&l.x>=0&&o.x+o.width<=width&&o.x-l.x-l.width>=4)
  assert(Math.abs(l.y+l.height/2-o.y-o.height/2)<1)
 }
 await page.clock.install()
 await page.evaluate(()=>window.dispatchEvent(new Event('gd:revealed')))
 await page.clock.runFor(8000);assert.equal(await lesson.textContent(),'Lessons')
 await lesson.focus();await page.keyboard.press('Enter');assert.equal(await page.evaluate(()=>window.chosen),'internet')
 await page.evaluate(()=>window.nextUnlocked());await lesson.click();assert.equal(await page.evaluate(()=>window.chosen),'money')
 await page.evaluate(()=>document.body.classList.add('sheet-open'));assert(await lesson.isHidden())
 await page.emulateMedia({reducedMotion:'no-preference'})
 await page.reload()
 await mount()
 const reveal=()=>page.evaluate(()=>window.dispatchEvent(new Event('gd:revealed')))
 const accessibleName=await lesson.getAttribute('aria-label')
 await reveal()
 await page.clock.runFor(7501)
 assert.equal(await lesson.textContent(),'What money is')
 assert.equal(await lesson.getAttribute('aria-label'),accessibleName,'an automatic label change does not rename the accessible control')
 await page.clock.runFor(5501)
 assert.equal(await lesson.textContent(),'Lessons')
 await page.clock.runFor(121000)
 assert.equal(await lesson.textContent(),'Lessons','never repeat the invitation')
 await page.reload()
 await mount()
 await reveal()
 await page.clock.runFor(8000)
 assert.equal(await lesson.textContent(),'Lessons','do not re-invite on the same tab after a reload')
 console.log('PASS 320/390/1280 alignment, 44px targets, keyboard, reduced motion, lessons and one invitation per tab session')
}finally{await browser?.close();await server.close();rmSync(cacheDir,{recursive:true,force:true})}
