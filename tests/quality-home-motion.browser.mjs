import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
import {preview} from 'vite'
import {mkdirSync} from 'node:fs'
const dir=process.env.STUDIO_BROWSER_DIR,req=createRequire(import.meta.url)
const {chromium:pw}=req(dir+'/playwright-core')
const chromium=(await import(pathToFileURL(dir+'/@sparticuz/chromium/build/index.js').href)).default
const app=await preview({configFile:false,build:{outDir:process.env.BUILD_DIR||'dist-qa'},preview:{host:'127.0.0.1',port:0}})
const base='http://127.0.0.1:'+app.httpServer.address().port
const browser=await pw.launch({executablePath:await chromium.executablePath(),args:[...chromium.args,'--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader'],headless:true})
mkdirSync('../quality-shots',{recursive:true})
try {
for(const w of (process.env.WIDTH?process.env.WIDTH.split(',').map(Number):[320,390,1280])){
 const h=w===320?568:w===390?844:800,mobile=w<600
 const cx=await browser.newContext({viewport:{width:w,height:h},isMobile:mobile,hasTouch:mobile,serviceWorkers:'block',reducedMotion:'reduce',timezoneId:'Africa/Lagos'})
 await cx.route('**/*',r=>{const u=new URL(r.request().url());return u.origin===base&&r.request().method()==='GET'&&!u.pathname.startsWith('/api/')?r.continue():r.abort()})
 await cx.routeWebSocket('**/*',s=>s.close())
 await cx.addInitScript(tone=>{localStorage.setItem('gd.ui',tone);localStorage.setItem('gd.voices','off');localStorage.setItem('gd.music','off');localStorage.setItem('gd.tour.v1','1');localStorage.setItem('gd.introSeen','1');window.requestAnimationFrame=cb=>window.setTimeout(()=>cb(performance.now()),document.querySelector('dialog[open]')?100:65);window.cancelAnimationFrame=id=>window.clearTimeout(id)},process.env.TONE||(w===320?'dark':'light'))
 const p=await cx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(30000)
 const hit=loc=>mobile?loc.tap():loc.click()
 const verifyPortrait=async(profile)=>{
   const i=profile.locator('.folio-portrait img');await i.waitFor({timeout:60000});await i.evaluate(i=>i.decode())
   const coverage=await i.evaluate(img=>{const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;const g=c.getContext('2d');g.drawImage(img,0,0);const d=g.getImageData(0,0,c.width,Math.floor(c.height*.8)).data;let count=0;for(let n=3;n<d.length;n+=4)if(d[n]>100)count++;return count/(d.length/4)})
   assert.ok(coverage>.035,'portrait must contain a visible figure, not a contact shadow: '+coverage)
   const bg=await profile.locator('.folio-portrait').evaluate(e=>[getComputedStyle(e).backgroundColor,getComputedStyle(e).backgroundImage])
   assert.deepEqual(bg,['rgb(255, 255, 255)','none'])
   return coverage
 }
 const shot=name=>p.screenshot({path:'../quality-shots/'+w+'-'+name+'.png',timeout:60000}).catch(e=>{if(e.name!=='TimeoutError')throw e;console.log('CAPTURE TIMEOUT',w,name)})
 await p.goto(base+'/?room=qa-readonly-observation',{waitUntil:'domcontentloaded'});await hit(p.locator('#play'))
 await hit(p.getByRole('button',{name:'Continue as guest',exact:true}));await hit(p.getByRole('button',{name:/18\+.*Full city/}))
 await p.locator('#rail-toggle').waitFor({state:'visible',timeout:90000})
 assert.ok(await p.evaluate(()=>!document.body.classList.contains('flat')&&!!document.querySelector('#view')?.getContext('webgl2')))
 await hit(p.locator('#rail-toggle'))
 await hit(p.locator(mobile?'[data-spm=profile]':'#nav-profile'))
 const profile=p.locator('#sheet .profile-folio');await profile.waitFor()
 console.log('PASS',w,'actual avatar silhouette coverage and white background',await verifyPortrait(profile))
 await shot('profile-white')
 console.log(w,'profile',await profile.locator('.pfold-title').allTextContents())
 const cv=profile.locator('details[data-profile-section=cv]')
 const cvKey=cv.locator('summary')
 if(!await cv.evaluate(e=>e.open)){if(mobile)await hit(cvKey);else{await cvKey.focus();await p.keyboard.press('Enter')}}
 assert.ok(await cv.evaluate(e=>e.open),'CV must open through the real control')
 const paper=cv.locator('.cv-paper');await paper.waitFor();await paper.scrollIntoViewIfNeeded();await shot('cv-verified')
 console.log(w,'cv',await paper.innerText())
 const layout=await profile.evaluate(e=>[...e.querySelectorAll('.folio-layout,.folio-register,.folio-top,.folio-nameplate,.folio-nameplate-copy,.cv-paper,.proof-nums,.pfold-head')].filter(n=>n.getClientRects().length).map(n=>({cls:n.className,w:n.clientWidth,sw:n.scrollWidth,h:n.clientHeight,s:n.textContent.slice(0,60)})))
 console.log(w,'LAYOUT',JSON.stringify(layout));assert.ok(layout.every(n=>n.sw<=n.w+1),'profile and CV content must not overflow')
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),w)
 assert.deepEqual(errors,[])
 const finances=profile.locator('details[data-profile-section=finances]');if(!await finances.evaluate(e=>e.open))await hit(finances.locator(':scope > summary')); const owned=profile.locator('details[data-profile-section=homes]');await owned.waitFor();if(!await owned.evaluate(e=>e.open))await hit(owned.locator(':scope > summary'))
 await owned.getByText('Free starter home',{exact:true}).waitFor()
 console.log(w,'OWNED',await owned.innerText())
 await hit(owned.getByRole('button',{name:'Homes',exact:true}))
 const realty=p.locator('#sheet .realty-sheet');await realty.waitFor();await shot('starter-realty')
 console.log(w,'REALTY', (await realty.innerText()).slice(0,1600))
 const starter=realty.locator('.home-card').filter({hasText:/Free starter home|Starter home|Your city room/}).first()
 console.log(w,'STARTER',await starter.innerText(),await starter.getByRole('button').allTextContents())
 assert.equal(await starter.getByRole('button',{name:'Go home',exact:true}).count(),1)
 await hit(starter.getByRole('button',{name:'House details',exact:true}))
 const home=p.locator('#sheet .sheet-card');await home.getByText('Your house',{exact:true}).waitFor()
 console.log(w,'HOUSE',await home.innerText())
 assert.match(await home.innerText(),/furnished starter home/)
 assert.ok(await home.getByRole('button',{name:'Go home',exact:true}).isVisible())
 const readSave=()=>p.evaluate(()=>{const id=localStorage.getItem('gd.guestId');return JSON.parse(localStorage.getItem('gd.save.v1.guest-'+id)||'{}')})
 const prior=await readSave();assert.equal(prior.houseClaimed,false)
 await hit(home.getByRole('button',{name:'Claim the room',exact:true}))
 await home.getByText('Your free key is claimed.',{exact:false}).waitFor()
 const claimed=await readSave();assert.equal(claimed.houseClaimed,true);assert.equal(claimed.reputation,prior.reputation+3);assert.equal(claimed.ledger,prior.ledger)
 assert.equal(await home.getByRole('button',{name:'Claim the room',exact:true}).count(),0)
 console.log('PASS',w,'actual profile/CV layout and starter home listing, claim once and no charge')
 await hit(home.getByRole('button',{name:'Go home',exact:true}))
 const ride=p.getByRole('dialog',{name:/Getting to/})
 await Promise.any([ride.waitFor({state:'visible',timeout:90000}),p.waitForFunction(()=>document.body.classList.contains('in-room'),undefined,{timeout:90000})])
 if(await ride.isVisible()){console.log(w,'free walk offered');await hit(ride.getByRole('button',{name:/Walk there/}))}
 await p.waitForFunction(()=>document.body.classList.contains('in-room')&&JSON.parse(localStorage.getItem('gd.lastIn')||'{}').id==='yours',undefined,{timeout:210000})
 await p.locator('.room-fade').waitFor({state:'detached',timeout:15000});await shot('starter-interior')
 // Existing room test hook only observes positions and collision solids. The
 // query deliberately names no real room; entry above is through the real UI.
 const readPosition=()=>p.evaluate(()=>window.__roomObstacles().at)
 const beforeMove=await readPosition()
 const travelled=at=>Math.hypot(at.x-beforeMove.x,at.z-beforeMove.z)
 if(mobile){
   const b=await p.locator('#stick').boundingBox(),cdp=await cx.newCDPSession(p)
   const x=b.x+b.width/2,y=b.y+b.height/2
   await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]})
   await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-b.height*.37}]})
   try{await p.waitForFunction(at=>Math.hypot(window.__roomObstacles().at.x-at.x,window.__roomObstacles().at.z-at.z)>.4,beforeMove,{timeout:15000})}
   finally{await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach()}
 }else{
   await p.keyboard.down('KeyW')
   try{await p.waitForFunction(at=>Math.hypot(window.__roomObstacles().at.x-at.x,window.__roomObstacles().at.z-at.z)>.4,beforeMove,{timeout:15000})}
   finally{await p.keyboard.up('KeyW')}
 }
 const afterMove=await readPosition()
 assert.ok(travelled(afterMove)>.4,'real movement from the home entrance')
 assert.ok(afterMove.x>=390.5&&afterMove.x<=409.5&&Math.abs(afterMove.z)<=7,'player stays within actual starter house')
 console.log('PASS',w,'actual '+(mobile?'touch joystick':'W key')+' moves avatar in 3D starter home',beforeMove,afterMove)
 await hit(p.locator('#cam-toggle'))
 const eye=p.locator('#view-key');await eye.waitFor()
 assert.equal(await eye.getAttribute('aria-pressed'),'false')
 await hit(eye);assert.equal(await eye.getAttribute('aria-pressed'),'true')
 assert.equal(await p.evaluate(()=>document.body.classList.contains('fp-mode')),true)
 await shot('starter-first-person')
 await hit(p.locator('#cam-toggle'));await hit(p.locator('#rail-toggle'))
 await hit(p.locator(mobile?'[data-spm=profile]':'#nav-profile'))
 await profile.waitFor();console.log('PASS',w,'profile shows real avatar even in first-person mode',await verifyPortrait(profile))
 await shot('profile-in-first-person')
 const financesAgain=profile.locator('details[data-profile-section=finances]');if(!await financesAgain.evaluate(e=>e.open))await hit(financesAgain.locator(':scope > summary'));
 const collection=profile.locator('details[data-profile-section=homes]')
 if(!await collection.evaluate(e=>e.open))await hit(collection.locator(':scope > summary'))
 assert.match(await collection.innerText(),/key claimed/)
 await hit(collection.getByRole('button',{name:'Homes',exact:true}));await realty.waitFor()
 await hit(realty.locator('.home-starter').getByRole('button',{name:'Go home',exact:true}))
 await realty.waitFor({state:'hidden'})
 assert.ok(await p.evaluate(()=>document.body.classList.contains('in-room')))
 assert.equal((await readSave()).ledger,prior.ledger)
 console.log('PASS',w,'direct Realty Go home while already home returns to gameplay')
 await hit(p.locator('#cam-toggle'))
 await hit(eye);assert.equal(await eye.getAttribute('aria-pressed'),'false')
 await hit(p.locator('#cam-toggle'))
 console.log('PASS',w,'first/third-person camera controls in true home interior')
 assert.equal((await readSave()).ledger,prior.ledger)
 console.log('PASS',w,'go home from Realty detail reaches actual 3D starter home without charge')
 // Leave the room through the public city controls, preserving key and balance.
 await hit(p.locator('#rail-toggle'))
 if(mobile)await hit(p.getByRole('button',{name:/More city tools/}))
 await hit(p.locator('#go-home'))
 await p.waitForFunction(()=>!document.body.classList.contains('in-room'))
 assert.equal(await p.evaluate(()=>localStorage.getItem('gd.lastIn')),null)
 assert.equal((await readSave()).houseClaimed,true)
 assert.deepEqual(errors,[])
 console.log('PASS',w,'actual Outside exit preserves home claim and clears saved interior')
 await cx.close()
}
}finally{await browser.close();app.httpServer.closeAllConnections();await new Promise(r=>app.httpServer.close(r))}
