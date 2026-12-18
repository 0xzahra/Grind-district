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
 for(const width of (process.env.TEST_WIDTH?[Number(process.env.TEST_WIDTH)]:[320,390,1280])){
  let cardUploads=0
  const ctx=await browser.newContext({viewport:{width,height:844},deviceScaleFactor:.5,isMobile:width<600,hasTouch:width<600,serviceWorkers:'block',reducedMotion:'reduce',acceptDownloads:true,permissions:['clipboard-read','clipboard-write']})
  await ctx.route('**/*',route=>{const u=new URL(route.request().url());if(u.pathname==='/api/referrals'&&u.searchParams.get('op')==='card')cardUploads++;if(process.env.RECAP_NO_OPTIONAL_MODELS==='1'&&u.pathname.startsWith('/models/'))return route.abort();return u.protocol==='data:'||u.protocol==='blob:'||(u.origin===origin&&!u.pathname.startsWith('/api/')&&route.request().method()==='GET')?route.continue():route.abort()})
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
  if(process.env.PROFILE_ONLY!=='1'){
  await menu('#nav-settings');await $('#sheet gd-own-time').waitFor();assert(await $('#sheet gd-own-time').getByText('This week',{exact:true}).isVisible());assert.equal(await $('#sheet gd-own-time dd').count(),3)
  await $('#sheet').getByRole('button',{name:'Close',exact:true}).first().click()
  await menu('#cc-career');await $('#cc-sheet-body').getByRole('button',{name:'Passport',exact:true}).click();await $('#cc-sheet-body gd-own-time').waitFor()
  await $('#cc-sheet-back').click()
  }
  await menu('#nav-profile')
  const invitations=$('#sheet details[data-profile-section="share"]')
  const cards=$('#sheet details[data-profile-section="cards"]')
  await hit(invitations.locator(':scope > summary'))
  assert.equal(await cards.evaluate(node=>node.open),false)
  assert.equal(await invitations.locator('button.pc-photo,.share-item,.journal-slot').count(),0)
  await hit(invitations.getByRole('button',{name:'Copy invite link'}))
  await invitations.getByRole('status').getByText('Invite link copied.').waitFor()
  const invite=new URL(await page.evaluate(()=>navigator.clipboard.readText()))
  assert.equal(invite.searchParams.get('src'),'invite')
  await page.evaluate(()=>{window.open=(url)=>{window.capturedInvite=url;return null}})
  await hit(invitations.getByRole('button',{name:'Invite on 𝕏'}))
  const intent=new URL(await page.evaluate(()=>window.capturedInvite))
  assert.equal(intent.hostname,'x.com')
  assert.equal(new URL(intent.searchParams.get('url')).searchParams.get('src'),'invite')
  await hit(invitations.locator(':scope > summary'))
  await hit(cards.locator(':scope > summary'))
  assert.equal(await invitations.evaluate(node=>node.open),false)
  assert.equal(await cards.locator('.share-item').count(),2)
  assert.equal(await cards.getByRole('button',{name:'Copy invite link'}).count(),0)
  for(const c of await cards.locator('.share-item button').all()){
    const b=await c.boundingBox();assert(b&&b.height>=43.9&&b.x>=-1&&b.x+b.width<=width+1,JSON.stringify(b))
  }
  await hit(cards.getByRole('button',{name:'Make my photo card'}))
  const photo=cards.getByRole('img',{name:'Your Grind District photo card'})
  await photo.waitFor();await photo.evaluate(i=>i.decode())
  assert.equal(cardUploads,0,'making a local picture must not attempt an upload')
  const photoDownload=page.waitForEvent('download');await hit(cards.getByRole('button',{name:'Save picture',exact:true}))
  assert.equal((await photoDownload).suggestedFilename(),'grind-district-card.png')
  await hit(cards.getByRole('button',{name:'Make today’s recap'}))
  const img=$('.gd-recap img');await img.waitFor();await img.evaluate(i=>i.decode())
  assert.deepEqual(await img.evaluate(i=>[i.naturalWidth,i.naturalHeight]),[1080,1350])
  assert.equal(await $('.gd-recap input').isChecked(),false)
  const layout=await img.boundingBox();assert(layout.x>=0&&layout.x+layout.width<=width+1)
  const promised=page.waitForEvent('download');await $('.gd-recap').getByRole('button',{name:'Save picture'}).click();assert.equal((await promised).suggestedFilename(),'my-grind-district-day.png')
  assert.equal(cardUploads,0)
  const sizes=await $('#sheet .profile-folio').evaluate(el=>[el.clientWidth,el.scrollWidth]);assert(sizes[1]<=sizes[0]+1,JSON.stringify(sizes))
  if(process.env.CAPTURE_DIR){
    await cards.locator(':scope > summary').scrollIntoViewIfNeeded()
    await page.screenshot({path:process.env.CAPTURE_DIR+'/profile-my-cards-'+width+'.png'})
  }
  console.log('PASS',width,accessible?'built-in fallback':'WebGL2','Settings, Passport, separate invite flow, local photo and recap with both downloads',layout)
  await ctx.close()
 }
}finally{await browser.close();await server.close()}
