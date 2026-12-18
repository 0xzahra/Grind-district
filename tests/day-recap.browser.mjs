// Run against a local Vite build. All API traffic is blocked; no real person, payment or DB is needed.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {preview} from 'vite'
import {createSave} from '../src/logic.ts'
const {chromium}=createRequire(import.meta.url)('playwright')
const server=await preview({configFile:false,build:{outDir:process.env.BUILD_DIR||'dist'},preview:{host:'127.0.0.1',port:0}})
const origin='http://127.0.0.1:'+server.httpServer.address().port
const accessible=process.env.RECAP_ACCESSIBLE==='1'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader',accessible?'--disable-webgl':'--enable-webgl','--mute-audio']})
try {
 for(const width of (process.env.TEST_WIDTH?[Number(process.env.TEST_WIDTH)]:[390,1280])){
  const ctx=await browser.newContext({viewport:{width,height:844},deviceScaleFactor:.5,isMobile:width===390,hasTouch:width===390,serviceWorkers:'block',reducedMotion:'reduce'})
  await ctx.route('**/*',route=>{const u=new URL(route.request().url());if(process.env.RECAP_NO_OPTIONAL_MODELS==='1'&&u.pathname.startsWith('/models/'))return route.abort();return u.protocol==='data:'||u.protocol==='blob:'||(u.origin===origin&&!u.pathname.startsWith('/api/')&&route.request().method()==='GET')?route.continue():route.abort()})
  await ctx.routeWebSocket('**/*',ws=>ws.close())
  await ctx.addInitScript(save=>{localStorage.setItem('gd.guestId','recap-layout');localStorage.setItem('gd.save.v1.guest-recap-layout',JSON.stringify({...save,seenIntro:true}));window.requestAnimationFrame=cb=>window.setTimeout(()=>cb(performance.now()),document.getElementById('menu')?.hidden?400:40);window.cancelAnimationFrame=id=>clearTimeout(id);localStorage.setItem('gd.lang','en-GB');localStorage.setItem('gd.lite','on');localStorage.setItem('gd.tour.v1','1');localStorage.setItem('gd.introSeen','1');localStorage.setItem('gd.voices','off');localStorage.setItem('gd.music','off')},createSave(new Date(),{graphics:'low'}))
  const page=await ctx.newPage();page.setDefaultTimeout(120_000);page.on('pageerror',e=>console.error('PAGE',e.message));page.on('console',m=>{if(m.type()==='error'&&m.text().includes('[grind]'))console.error(m.text())});const $=s=>page.locator(s)
  const hit=q=>width<600?q.tap():q.click()
  await page.goto(origin,{waitUntil:'domcontentloaded'});console.log('opening city',width);await hit($('#play'))
  await hit(page.getByRole('button',{name:/18\+.*Full city/}))
  console.log('enter',width);await $('#menu').waitFor({state:'hidden'})
  if(accessible)assert(await page.evaluate(()=>document.body.classList.contains('flat')),'actual built-in accessibility entry');else assert(await page.evaluate(()=>!document.body.classList.contains('flat')&&!!document.querySelector('#view')?.getContext('webgl2')),'preserves real 3D entry')
  const menu=async wanted=>{console.log('opening',width,wanted);if(await $('#nav').evaluate(el=>el.inert))await hit($('#rail-toggle'));await hit($(wanted))}
  console.log('city',width,await page.evaluate(()=>[document.body.className,[...document.querySelectorAll('dialog[open], [role=dialog]')].filter(el=>el.getClientRects().length).map(el=>el.innerText.slice(0,140)),Array.from(document.querySelectorAll('button')).filter(el=>el.getClientRects().length).slice(-15).map(el=>el.textContent.slice(0,45))]))
  await menu('#nav-settings');await $('#sheet gd-own-time').waitFor();assert(await $('#sheet gd-own-time').getByText('This week',{exact:true}).isVisible());assert.equal(await $('#sheet gd-own-time dd').count(),3)
  await $('#sheet').getByRole('button',{name:'Close',exact:true}).first().click()
  await menu('#cc-career');await $('#cc-sheet-body').getByRole('button',{name:'Passport',exact:true}).click();await $('#cc-sheet-body gd-own-time').waitFor()
  await $('#cc-sheet-back').click()
  await menu('#nav-profile');await $('#sheet').getByText('Invite and share',{exact:true}).first().click()
  await $('#sheet').getByRole('button',{name:'Make today’s recap'}).click()
  const img=$('.gd-recap img');await img.waitFor();await img.evaluate(i=>i.decode())
  assert.deepEqual(await img.evaluate(i=>[i.naturalWidth,i.naturalHeight]),[1080,1350])
  assert.equal(await $('.gd-recap input').isChecked(),false)
  const layout=await img.boundingBox();assert(layout.x>=0&&layout.x+layout.width<=width+1)
  const promised=page.waitForEvent('download');await $('.gd-recap').getByRole('button',{name:'Save picture'}).click();assert.equal((await promised).suggestedFilename(),'my-grind-district-day.png')
  console.log('PASS',width,accessible?'built-in fallback':'WebGL2','actual city→Settings, Passport, Profile→recap PNG/private defaults/download',layout)
  await ctx.close()
 }
}finally{await browser.close();await server.close()}
