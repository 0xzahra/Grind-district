// Run against a local Vite build. All API traffic is blocked; no real person, payment or DB is needed.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {preview} from 'vite'
import {join} from 'node:path'
import {createSave} from '../src/logic.ts'
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH||'playwright')
const server=await preview({configFile:false,build:{outDir:process.env.BUILD_DIR||'dist'},preview:{host:'127.0.0.1',port:0}})
const origin='http://127.0.0.1:'+server.httpServer.address().port
const accessible=process.env.RECAP_ACCESSIBLE==='1'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader',accessible?'--disable-webgl':'--enable-webgl','--mute-audio']})
try {
 for(const width of (process.env.TEST_WIDTH?[Number(process.env.TEST_WIDTH)]:[320,390,1280])){
  let cardUploads=0, externalSends=0
  const ctx=await browser.newContext({viewport:{width,height:844},deviceScaleFactor:.5,isMobile:width<600,hasTouch:width<600,serviceWorkers:'block',reducedMotion:'reduce',acceptDownloads:true,permissions:['clipboard-read','clipboard-write']})
  await ctx.route('**/*',route=>{const u=new URL(route.request().url());if(u.pathname==='/api/referrals'&&u.searchParams.get('op')==='card')cardUploads++;if(/^(x|twitter|linkedin)\.com$/.test(u.hostname))externalSends++;if(process.env.RECAP_NO_OPTIONAL_MODELS==='1'&&u.pathname.startsWith('/models/'))return route.abort();return u.protocol==='data:'||u.protocol==='blob:'||(u.origin===origin&&!u.pathname.startsWith('/api/')&&route.request().method()==='GET')?route.continue():route.abort()})
  await ctx.routeWebSocket('**/*',ws=>ws.close())
  await ctx.addInitScript(save=>{localStorage.setItem('gd.guestId','recap-layout');localStorage.setItem('gd.save.v1.guest-recap-layout',JSON.stringify({...save,seenIntro:true}));window.requestAnimationFrame=cb=>window.setTimeout(()=>cb(performance.now()),document.getElementById('menu')?.hidden?320:40);window.cancelAnimationFrame=id=>clearTimeout(id);localStorage.setItem('gd.lang','en-GB');localStorage.setItem('gd.lite','on');localStorage.setItem('gd.tour.v1','1');localStorage.setItem('gd.introSeen','1');localStorage.setItem('gd.voices','off');localStorage.setItem('gd.music','off')},({...createSave(new Date(),{graphics:'low'}),body:width===390?'zuri':'player'}))
  const page=await ctx.newPage();page.setDefaultTimeout(120_000);page.on('pageerror',e=>console.error('PAGE',e.message));page.on('console',m=>{if(m.type()==='error'&&m.text().includes('[grind]'))console.error(m.text())});const $=s=>page.locator(s)
  const hit=async q=>{
    if(width>=600){await q.click();return}
    // Use the phone touchscreen after a real DOM hit-test; no forced clicks through an overlay.
    await q.waitFor({state:'visible'})
    const pos=await q.evaluate(el=>{el.scrollIntoView({block:'center',inline:'nearest'});const r=el.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})
    assert(await q.evaluate((el,p)=>el.contains(document.elementFromPoint(...p)),pos),'tap is not blocked by an overlay')
    await page.touchscreen.tap(...pos)
  }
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
  await hit($('#cc-sheet-body').getByRole('button',{name:'Open Daybook card'}))
  const shortcut=$('#sheet details[data-profile-section="cards"]');await shortcut.waitFor()
  assert(await shortcut.evaluate(n=>n.open),'Passport opens the same profile disclosure')
  await hit(shortcut.locator(':scope > summary'))
  } else await menu('#nav-profile')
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
  assert.equal(await cards.getByRole('button',{name:'Copy invite link'}).count(),0)
  const oldPopups=await page.evaluate(()=>window.capturedInvite)
  // Only on-device recorded data is eligible. An alternate local scope carries an unmistakable canary.
  await page.evaluate(()=>{
    const d=new Date(),date=[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
    const t=Date.now()
    localStorage.setItem('gd.day.v1.gd.save.v1.guest-recap-layout',JSON.stringify({all:720000,through:t,days:{[date]:{ms:720000,counts:{lesson:1,risk:2,purchase:3,interaction:4,metAgent:1}}}}))
    localStorage.setItem('gd.day.v1.gd.save.v1.guest-another-person',JSON.stringify({all:9000000,through:t,days:{[date]:{ms:9000000,counts:{purchase:87}}}}))
  })
  await hit(cards.getByRole('button',{name:'Preview my Daybook card'}))
  const merged=cards.locator('.daybook-card')
  const img=merged.getByRole('img',{name:/How my day went in Grind District/})
  await img.waitFor();await img.evaluate(i=>i.decode())
  assert.equal(await cards.locator('.share-item').count(),1)
  assert.deepEqual(await img.evaluate(i=>[i.naturalWidth,i.naturalHeight]),[1080,1350])
  const alt=await img.getAttribute('alt')
  assert.match(alt,/12 min active/)
  assert.match(alt,/1 lesson completed/)
  assert.match(alt,/Trading practice ×2/)
  assert.doesNotMatch(alt,/purchase|interaction|87/)
  assert.match(alt,accessible?/Avatar unavailable/:/Your full-body avatar/)
  // Brand lime is only allowed in the header; the original stacked wordmark must fit fully above the ivory panel.
  const lime=await img.evaluate(i=>{
    const c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight
    const g=c.getContext('2d');g.drawImage(i,0,0)
    const pixels=g.getImageData(60,45,250,148).data, top=[], bottom=[]
    for(let y=0;y<148;y++)for(let x=0;x<250;x++)if(pixels[(250*y+x)*4+1]>160&&pixels[(250*y+x)*4]<80){(y<100?top:bottom).push(y)}
    return [top.length,bottom.length,bottom.at(-1)]
  })
  assert(lime[0]>400&&lime[1]>200&&lime[2]<138,`both stacked logo lines fit the masthead: ${lime}`)
  const qrLink=await merged.getByRole('link',{name:'Open the public game'}).getAttribute('href')
  assert.equal(qrLink,'https://www.grinddistrict.app/')
  const privacy=merged.getByRole('checkbox',{name:/Include purchase and interaction counts/})
  assert.equal(await privacy.isChecked(),false)
  const layout=await img.boundingBox();assert(layout.x>=0&&layout.x+layout.width<=width+1)
  for(const control of await merged.locator('button,label').all()) {
    const b=await control.boundingBox();assert(b&&b.height>=43.9&&b.x>=-1&&b.x+b.width<=width+1,JSON.stringify(b))
  }
  const promised=page.waitForEvent('download');await hit(merged.getByRole('button',{name:'Save picture'}));const downloaded=await promised
  assert.equal(downloaded.suggestedFilename(),'my-grind-district-day.png')
  await hit(merged.getByRole('button',{name:'Copy caption'}))
  assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),'How my day went in Grind District. https://www.grinddistrict.app/')
  const sizes=await $('#sheet .profile-folio').evaluate(el=>[el.clientWidth,el.scrollWidth]);assert(sizes[1]<=sizes[0]+1,JSON.stringify(sizes))
  if(process.env.CAPTURE_DIR){
    await downloaded.saveAs(join(process.env.CAPTURE_DIR,'daybook-card-'+width+'.png'))
    await img.scrollIntoViewIfNeeded()
    await page.screenshot({path:join(process.env.CAPTURE_DIR,'profile-daybook-'+width+'.png')})
  }
  await hit(privacy)
  await merged.getByRole('img',{name:/3 in-game purchases.*4 player interactions.*1 agent interaction/}).waitFor()
  assert.equal(await page.evaluate(()=>window.capturedInvite),oldPopups,'no new external popup')
  assert.equal(cardUploads,0);assert.equal(externalSends,0)
  await page.evaluate(()=>{localStorage.setItem('gd.guestId','another-person');window.dispatchEvent(new StorageEvent('storage',{key:'gd.guestId'}))})
  await merged.getByRole('status').getByText('Reopen your own profile to make a Daybook picture.').waitFor()
  assert.equal(await merged.locator('img').count(),0,'a card from the first account must disappear immediately')
  assert.equal(await merged.getByRole('button',{name:'Save picture'}).count(),0)
  console.log('PASS',width,accessible?'built-in fallback':'WebGL2',process.env.PROFILE_ONLY==='1'?'Profile':'Settings, Passport and Profile','separate invite, merged local image, real data, optional counts, QR caption, account switch',layout)
  await ctx.close()
 }
}finally{await browser.close();await server.close()}
