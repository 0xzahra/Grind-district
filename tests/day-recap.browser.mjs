// Run against a local Vite build. All API traffic is blocked; no real person, payment or DB is needed.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {preview} from 'vite'
import {join} from 'node:path'
import {createSave} from '../src/logic.ts'
const require=createRequire(import.meta.url)
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright')
const decodeQr=process.env.QR_DECODER_PATH ? require(process.env.QR_DECODER_PATH) : null
async function assertPublicQr(downloaded){
  if(!decodeQr)return
  const {loadImage,createCanvas}=require('@napi-rs/canvas')
  const i=await loadImage(await downloaded.path()),g=createCanvas(176,178).getContext('2d')
  g.drawImage(i,833,1146,176,178,0,0,176,178)
  const d=g.getImageData(0,0,176,178)
  assert.equal(decodeQr(d.data,d.width,d.height)?.data,'https://www.grinddistrict.app/','pixel-decoded footer QR')
}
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
  await ctx.addInitScript(save=>{localStorage.setItem('gd.guestId','recap-layout');localStorage.setItem('gd.save.v1.guest-recap-layout',JSON.stringify({...save,seenIntro:true}));window.requestAnimationFrame=cb=>window.setTimeout(()=>cb(performance.now()),document.getElementById('menu')?.hidden?320:40);window.cancelAnimationFrame=id=>clearTimeout(id);localStorage.setItem('gd.lang','en-GB');localStorage.setItem('gd.lite','on');localStorage.setItem('gd.tour.v1','1');localStorage.setItem('gd.introSeen','1');localStorage.setItem('gd.voices','off');localStorage.setItem('gd.music','off')},({...createSave(new Date(),{graphics:'low'}),body:width===390?'zuri':'player',...(width===390?{name:'Locally named guest',username:'guest',signedUp:true}:{}),activities:[
    {at:Date.now()-1,kind:'social',label:'Visited the Chain Atlas',id:'own-visit',detail:'No detail on card.'},
    {at:Date.now()-1,kind:'skill',label:'Joined workshop: Grand Tour',id:'own-event',detail:'No detail on card.'},
    {at:Date.now()-1,kind:'money',label:'Top-up credited $53.43',id:'ignore-topup',detail:'Ignore transaction data.'},
    {at:Date.now()-86400000,kind:'social',label:'Old visit yesterday',id:'ignore-old',detail:'Ignore prior date.'},
  ]}))
  await ctx.addInitScript(()=>{
    const proto=CanvasRenderingContext2D.prototype,fill=proto.fillText,draw=proto.drawImage
    window._daybookPaint={words:[],avatar:[]}
    proto.fillText=function(text,x,y,...rest){
      if(this.canvas.width===1080&&this.canvas.height===1350)window._daybookPaint.words.push({text,x,y,font:this.font,width:this.measureText(text).width,h:this.measureText(text).actualBoundingBoxAscent,drop:this.measureText(text).actualBoundingBoxDescent})
      return fill.call(this,text,x,y,...rest)
    }
    proto.drawImage=function(...args){
      if(this.canvas.width===1080&&this.canvas.height===1350&&args.length===9)window._daybookPaint.avatar.push(args.slice(5))
      return draw.call(this,...args)
    }
  })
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
  const sections=await $('#sheet .folio-register > details[data-profile-section]').evaluateAll(nodes=>nodes.map(n=>n.dataset.profileSection))
  assert.deepEqual(sections.slice(0,2),['cards','cv'],'My cards appears above CV & certificates')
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
  const art=async img=>img.evaluate(i=>{
    const c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight
    const g=c.getContext('2d');g.drawImage(i,0,0)
    const swatches=[[1,1],[1078,2],[1078,1348],[1,1348],[10,575],[1037,620],[80,1150],[550,1150],[896,385]]
    const white=swatches.every(([x,y])=>Array.from(g.getImageData(x,y,1,1).data).every(v=>v===255))
    // Both stacked logo lines are still fully present in the lower-left.
    const p=g.getImageData(82,1190,177,120).data,band=[0,0]
    for(let y=0;y<120;y++)for(let x=0;x<177;x++)if(p[(177*y+x)*4+1]>160&&p[(177*y+x)*4]<80)band[y<66?0:1]++
    return {white,band,paint:window._daybookPaint}
  })
  const sparse=await art(img)
  assert(sparse.white&&sparse.band.every(n=>n>180),JSON.stringify(sparse.band))
  assert.match(sparse.paint.words[0].text,/\d/,'the first line is just a date')
  assert.equal(sparse.paint.words.slice(1,3).map(r=>r.text).join(' '),'How my day went in Web3')
  assert(sparse.paint.words.every(r=>r.font.includes('serif')),'serif across the image')
  assert(!sparse.paint.words.some(r=>/PLAYER DAYBOOK|MY DAY IN THE CITY|MY AVATAR/i.test(r.text)),'no redundant debug/eyebrow lines')
  if(!accessible)assert(sparse.paint.avatar.some(([x,y,w,h])=>x>720&&y>350&&h>620&&y+h<1110),'standing avatar stays fully visible beside text')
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
  await assertPublicQr(downloaded)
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
  const loaded=process.env.RECAP_SPARSE_ONLY!=='1'
  if(loaded) {
    await page.evaluate(()=>{
      const t=Date.now(),d=new Date(t)
      const date=[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
      const counts={lesson:2,risk:2,daos:7,nfts:4,agents:3,airdrops:5,p2pSharks:8,community:6,scams:4,builderPaths:1,defi:3,wallet:6,contracts:4,token:9,purchase:123456789012345,interaction:4,metAgent:1}
      localStorage.setItem('gd.day.v1.gd.save.v1.guest-recap-layout',JSON.stringify({all:720000,through:t,days:{[date]:{ms:720000,counts,lessons:['chainTraits','trilemma']}}}))
      window._daybookPaint={words:[],avatar:[]}
    })
    await hit(merged.getByRole('button',{name:'Refresh preview'}))
    const dense=merged.getByRole('img',{name:/2 lessons completed.*Trading practice ×2.*4 player interactions/})
    await dense.waitFor();await dense.evaluate(i=>i.decode())
    const full=await art(dense)
    assert(full.white,'the whitespace between text and avatar stays pure white')
    const words=full.paint.words.filter(r=>r.y>=526&&r.y<=1130)
    const avatarLeft=full.paint.avatar[0]?.[0]??1024
    assert(words.every(r=>r.x+r.width<=avatarLeft-41 && r.y+r.drop<=1120 && parseInt(r.font.match(/(\d+)px/)[1])>=37),'wrapped rows stay in the text column at readable type size')
    assert(words.some(r=>/^\+\d+ more details?$/.test(r.text)),JSON.stringify(words))
    assert.match(words.map(r=>r.text).join(' '),/123456789012345 in-game purchases/,'optional purchase line must be kept even when it wraps')
    assert(words.some(r=>/2 lessons completed/.test(r.text))&&words.some(r=>/4 player interactions/.test(r.text)),'lesson total and opted-in counts must not disappear')
    assert(words.every((r,i)=>!i||r.y-r.h>words[i-1].y+words[i-1].drop),'lines do not collide')
    const ready=page.waitForEvent('download');await hit(merged.getByRole('button',{name:'Save picture'}));const png=await ready
    await assertPublicQr(png)
    if(process.env.CAPTURE_DIR)await png.saveAs(join(process.env.CAPTURE_DIR,'daybook-card-loaded-'+width+'.png'))
  }
  const openJournal=cards.getByRole('button',{name:'Share journal history'})
  assert.match(await openJournal.getAttribute('class'),/ghost/)
  assert.equal(await cards.getByRole('button',{name:/Photo card/}).count(),0)
  await page.evaluate(()=>{window._daybookPaint={words:[],avatar:[]}})
  await hit(openJournal)
  const legacy=cards.locator('.journal-slot .journal')
  const legacyImg=legacy.getByRole('img',{name:'Your day in Grind District'})
  await legacyImg.waitFor();await legacyImg.evaluate(i=>i.decode())
  const historic=await page.evaluate(()=>window._daybookPaint.words.map(r=>r.text).join(' '))
  assert.match(historic,/Visited the Chain Atlas/)
  assert.match(historic,/Joined workshop: Grand Tour/)
  assert.doesNotMatch(historic,/Top-up credited|53.43|No detail on card|Old visit yesterday/)
  const legacyDownload=page.waitForEvent('download')
  await hit(legacy.getByRole('button',{name:'Save picture'}))
  assert.equal((await legacyDownload).suggestedFilename(),'grind-district-my-day.png')
  assert(await legacy.getByRole('button',{name:'Share',exact:true}).isVisible())
  const staleJournalSave=await legacy.getByRole('button',{name:'Save picture'}).elementHandle()
  const staleJournalX=await legacy.getByRole('button',{name:'Post on 𝕏'}).elementHandle()
  assert.equal(await page.evaluate(()=>window.capturedInvite),oldPopups,'no new external popup')
  assert.equal(cardUploads,0);assert.equal(externalSends,0)
  let leakedDownload=false
  const listener=()=>{leakedDownload=true}
  page.on('download',listener)
  async function reopenCards() {
    await $('#sheet').getByRole('button',{name:'Close',exact:true}).first().click()
    await menu('#nav-profile')
    if(!(await cards.evaluate(n=>n.open)))await hit(cards.locator(':scope > summary'))
  }
  // Simulate a change of identity during the legacy Journal's asynchronous logo draw.
  await reopenCards()
  await hit(cards.getByRole('button',{name:'Preview my Daybook card'}))
  await merged.getByRole('img').waitFor()
  const priorAccount = await merged.getByRole('button',{name:'Save picture'}).elementHandle()
  await page.evaluate(()=>{
    const original=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src')
    window._journalOriginalImageSrc=original
    window._journalImageDelayed=false
    Object.defineProperty(HTMLImageElement.prototype,'src',{...original,set(value){
      if(value==='/brand/logo-new.png'){
        window._journalImageDelayed=true
        return setTimeout(()=>original.set.call(this,value),850)
      }
      return original.set.call(this,value)
    }})
  })
  await hit(openJournal)
  await page.waitForFunction(()=>window._journalImageDelayed)
  await page.evaluate(()=>{
    const other={...JSON.parse(localStorage.getItem('gd.save.v1.guest-recap-layout')),name:'OTHER OWNER',activities:[{at:Date.now(),kind:'social',label:'OTHER ACCOUNT VISIT',id:'other-visit',detail:''}]}
    localStorage.setItem('gd.save.v1.guest-another-person',JSON.stringify(other))
    localStorage.setItem('gd.guestId','another-person')
    window.dispatchEvent(new StorageEvent('storage',{key:'gd.guestId'}))
  })
  await legacy.getByRole('status').getByText('Reopen your own profile to share journal history.').waitFor()
  await merged.getByRole('status').getByText('Reopen your own profile to make a Daybook picture.').waitFor()
  await page.waitForTimeout(950)
  assert.equal(await legacy.getByRole('img').count(),0)
  assert.equal(await legacy.getByRole('button',{name:'Save picture'}).count(),0)
  assert.equal(await merged.locator('img').count(),0,'a card from the first account must disappear immediately')
  await priorAccount.evaluate(node=>node.click())
  await page.evaluate(()=>{
    Object.defineProperty(HTMLImageElement.prototype,'src',window._journalOriginalImageSrc)
    localStorage.setItem('gd.guestId','recap-layout')
    window.dispatchEvent(new StorageEvent('storage',{key:'gd.guestId'}))
  })

  // Still in the old tab, restore its original owner, then reset that same owner in another tab.
  await reopenCards()
  await hit(cards.getByRole('button',{name:'Preview my Daybook card'}))
  await merged.getByRole('img').waitFor()
  const prior = await merged.getByRole('button',{name:'Save picture'}).elementHandle()
  await hit(openJournal)
  await legacyImg.waitFor()
  const lastJournalSave=await legacy.getByRole('button',{name:'Save picture'}).elementHandle()
  const lastJournalX=await legacy.getByRole('button',{name:'Post on 𝕏'}).elementHandle()
  await page.evaluate(()=>{
    const key='gd.day.v1.gd.save.v1.guest-recap-layout'
    localStorage.setItem(key+'.reset','other-tab-reset')
    localStorage.removeItem(key)
    window.dispatchEvent(new StorageEvent('storage',{key:key+'.reset',newValue:'other-tab-reset'}))
  })
  await merged.getByRole('status').getByText('Reopen your own profile to make a Daybook picture.').waitFor()
  await legacy.getByRole('status').getByText('Reopen your own profile to share journal history.').waitFor()
  assert.equal(await merged.locator('img').count(),0)
  assert.equal(await legacy.locator('img').count(),0)
  for(const detached of [prior,lastJournalSave,lastJournalX,staleJournalSave,staleJournalX])await detached.evaluate(node=>node.click())
  assert.equal(await page.evaluate(()=>window.capturedInvite),oldPopups,'old views cannot publish an intent')
  await reopenCards()
  assert(await cards.getByRole('button',{name:'Preview my Daybook card'}).isDisabled(),'reopening stale Profile cannot preview Daybook')
  assert(await openJournal.isDisabled(),'reopening stale Profile cannot preview Journal history')
  assert.equal(await cards.locator('img').count(),0)
  await page.waitForTimeout(200)
  assert.equal(leakedDownload,false)
  page.off('download',listener)
  assert.equal(cardUploads,0);assert.equal(externalSends,0)
  console.log('PASS',width,accessible?'built-in fallback':'WebGL2',process.env.PROFILE_ONLY==='1'?'Profile':'Settings, Passport and Profile','separate invite, merged local image, real data, optional counts, QR caption, journal history, account switch',layout)
  await ctx.close()
 }
}finally{await browser.close();await server.close()}
