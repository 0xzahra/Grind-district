// Actual local Studio preview smoke test. No account, payment, wallet or server writes.
// BASE_URL=http://127.0.0.1:4182 STUDIO_BROWSER_DIR=/path/to/node_modules node tests/studio-full-entry.browser.mjs
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
import {mkdirSync} from 'node:fs'
const base=process.env.BASE_URL||'http://127.0.0.1:4182'
const dir=process.env.STUDIO_BROWSER_DIR
const req=createRequire(import.meta.url)
const {chromium:pw}=req(dir?dir+'/playwright-core':'playwright-core')
const chromium=(await import(dir?pathToFileURL(dir+'/@sparticuz/chromium/build/index.js').href:'@sparticuz/chromium')).default
const browser=await pw.launch({executablePath:await chromium.executablePath(),args:[...chromium.args,'--use-angle=swiftshader','--enable-webgl','--enable-unsafe-swiftshader','--disable-dev-shm-usage'],headless:true})
mkdirSync('../studio-shots',{recursive:true})
try {
 for(const [w,h] of (process.env.WIDTH?[[Number(process.env.WIDTH),Number(process.env.HEIGHT||844)]]:[[390,844],[1280,800]])){
  const cx=await browser.newContext({viewport:{width:w,height:h},isMobile:w===390,hasTouch:w===390,serviceWorkers:'block'})
  const p=await cx.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));await cx.addInitScript(()=>{window.__appearanceReady=false;window.addEventListener('gd:player-appearance-ready',()=>{window.__appearanceReady=true})})
  if(process.env.LOG_MARKS){p.on('console',m=>{if(m.text().startsWith('STUDIO PERF '))console.log(w,m.text())});await cx.addInitScript(()=>{const mark=performance.mark.bind(performance);performance.mark=(n,o)=>{const r=mark(n,o);if(n.startsWith('gd:'))console.log('STUDIO PERF '+n+' '+Math.round(r.startTime));return r}})}
  await cx.route('**/*',r=>{const u=new URL(r.request().url());return u.origin===base&&r.request().method()==='GET'&&!u.pathname.startsWith('/api/')?r.continue():r.abort()})
  const check=()=>p.evaluate(()=>({width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth,body:document.body.className,marks:performance.getEntriesByType('mark').filter(x=>x.name.startsWith('gd:')).map(x=>[x.name,Math.round(x.startTime)]),boot:document.querySelector('#boot')?.getAttribute('aria-hidden'),flat:document.body.classList.contains('flat'),cityCanvas:!!document.querySelector('#view')}))
  const r=await p.goto(base+'/'+(process.env.CITY_QUERY||''),{waitUntil:'domcontentloaded',timeout:120000});console.log(w,'HTTP',r.status(),await check())
  await p.locator('#play').waitFor({timeout:60000})
  if(!process.env.SKIP_TITLE_SCREENSHOT)await p.screenshot({path:'../studio-shots/title-'+w+'.png',timeout:60000})
  await p.locator('#play').click()
  const guest=p.getByRole('button',{name:'Continue as guest',exact:true});await guest.waitFor({state:'visible',timeout:30000});await guest.evaluate(el=>el.click())
  const age=p.getByRole('button',{name:/18\+.*Full city/});await age.waitFor({state:'visible',timeout:30000});await age.evaluate(el=>el.click())
  console.log(w,'age accepted',await check())
  try{await p.waitForFunction(()=>performance.getEntriesByName('gd:revealed').length>0,undefined,{timeout:240000})}catch(e){console.log(w,'first frame timeout',String(e).slice(0,110));throw e}
  const result=await check();console.log(w,'result',JSON.stringify(result),'PAGEERRORS',JSON.stringify(errs))
  assert.equal(result.scrollWidth,w);assert.equal(result.flat,false);assert.deepEqual(errs,[]);assert.ok(result.marks.some(([name])=>name==='gd:revealed'))
  if(process.env.VERIFY_LANDING){
   // Software WebGL can auto-skip slow frames; exercise the visible Skip if it remains.
   const skipped=await p.evaluate(()=>{const el=document.querySelector('.studio-arrival[open] .studio-skip');if(el instanceof HTMLElement){el.click();return true}return false})
   await p.waitForFunction(()=>performance.getEntriesByName('gd:arrival-landed').length>0&&!!document.querySelector('.studio-start-lesson'),undefined,{timeout:240000})
   const landed=await check();assert.equal(landed.flat,false);assert.equal(landed.scrollWidth,w);assert.deepEqual(errs,[])
   assert.equal(await p.locator('.studio-arrival[open]').count(),0)
   console.log(w,'LANDING',JSON.stringify(landed),'skip clicked',skipped)
  }
  await p.locator('#nav-boutique').evaluate(el=>el.click())
  const canvas=p.locator('canvas.outfit-preview')
  await canvas.waitFor({state:'visible',timeout:90000})
  assert.equal(await p.locator('.studio-character-turn').count(),0)
  assert.equal(await canvas.getAttribute('tabindex'),'0')
  const b=await canvas.boundingBox()
  await p.mouse.move(b.x+b.width*.3,b.y+b.height*.5)
  await p.mouse.down();await p.mouse.move(b.x+b.width*.8,b.y+b.height*.5,{steps:8});await p.mouse.up()
  await p.screenshot({path:'../studio-shots/boutique-'+w+'.png',timeout:90000})
  await p.locator('#nav-city').evaluate(el=>el.click())
  await p.getByRole('searchbox',{name:'Search places'}).fill('Grind Mall')
  const mall=p.getByRole('button',{name:/Grind Mall.*outside the central city/i})
  await mall.waitFor({state:'visible',timeout:30000})
  console.log('MALL MAP',await mall.innerText())
  await p.screenshot({path:'../studio-shots/mall-map-'+w+'.png',timeout:90000})
  assert.deepEqual(errs,[])
  assert.equal((await check()).scrollWidth,w)
  console.log('PASS Boutique button removal, drag gesture and actual Mall map destination',w)
  await cx.close()
 }
} finally {await browser.close()}
