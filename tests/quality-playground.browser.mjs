// Isolated actual city journey: no production API calls, browser-only disposable guest state.
// Run after a Studio production-flag Vite build: BUILD_DIR=dist-qa STUDIO_BROWSER_DIR=/path/to/node_modules node tests/quality-playground.browser.mjs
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
try{
for(const [w,h] of [[320,568],[390,844],[1280,800]]){
 const mobile=w<600
 const cx=await browser.newContext({viewport:{width:w,height:h},isMobile:mobile,hasTouch:mobile,serviceWorkers:'block',reducedMotion:'reduce',timezoneId:'Africa/Lagos'})
 await cx.route('**/*',r=>{const u=new URL(r.request().url());return u.origin===base&&r.request().method()==='GET'&&!u.pathname.startsWith('/api/')?r.continue():r.abort()})
 await cx.routeWebSocket('**/*',s=>s.close())
 await cx.addInitScript(()=>{localStorage.setItem('gd.voices','off');localStorage.setItem('gd.music','off');localStorage.setItem('gd.tour.v1','1');localStorage.setItem('gd.introSeen','1');window.requestAnimationFrame=cb=>window.setTimeout(()=>cb(performance.now()),document.querySelector('dialog[open]')?100:65);window.cancelAnimationFrame=id=>window.clearTimeout(id)})
 const p=await cx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(30000)
 const hit=loc=>mobile?loc.tap():loc.click()
 // no fixed clock until case testing
 const enter=async()=>{
 await p.goto(base,{waitUntil:'domcontentloaded'});await hit(p.locator('#play'));console.log(w,'play')
 const guest=p.getByRole('button',{name:'Continue as guest',exact:true});await guest.waitFor({state:'visible',timeout:15000});await hit(guest);console.log(w,'guest')
 const age=p.getByRole('button',{name:/18\+.*Full city/});await age.waitFor({state:'visible',timeout:15000});await hit(age);console.log(w,'age')
 await p.locator('#rail-toggle').waitFor({state:'visible',timeout:90000})
 }
 await enter()
 console.log(w,'entered',await p.evaluate(()=>({body:document.body.className,webgl:!!document.querySelector('#view')?.getContext('webgl2')})))
 const openPg=async()=>{
 await hit(p.locator('#rail-toggle'))
 
 const link=mobile?p.locator('[data-spm=playground]'):p.locator('#cc-playground')
 await hit(link)
 await p.getByRole('dialog',{name:'Playground',exact:true}).waitFor()
 }
 await openPg()
 const pg=p.getByRole('dialog',{name:'Playground',exact:true})
 await p.screenshot({path:'../quality-shots/'+w+'-pg-fixed.png'})
 const name=(dialog,label)=>dialog.getByRole('button',{name:label,exact:true})
 const tally=pg.locator('.gd-pg-tally')
 await hit(pg.locator('[data-space=trading]'))
 await name(pg,'Buy 1 BTC at 100').waitFor()
 assert.match(await tally.innerText(),/1000 play cash.*0 play BTC/)
 if(mobile){
  const dock=pg.locator('.gd-pg-mentor-dock'),bubble=p.locator('.gd-peep')
  const a=await dock.boundingBox(),b=await bubble.boundingBox()
  assert.ok(Math.abs(a.x-b.x)<2&&Math.abs(a.y-b.y)<2,JSON.stringify({a,b}))
  const strip=pg.locator('.gd-pg-strip')
  assert.ok((await strip.boundingBox()).height>=44,'space strip must be fully visible')
  assert.ok(await strip.evaluate(e=>e.scrollWidth>e.clientWidth),'horizontal space navigation')
 }
 await p.screenshot({path:'../quality-shots/'+w+'-trading-fixed.png'})
 await hit(name(pg,'Buy 1 BTC at 100'));assert.match(await tally.innerText(),/900 play cash.*1 play BTC/)
 await hit(name(pg,'Sell 1 BTC at 100'));assert.match(await tally.innerText(),/1000 play cash.*0 play BTC/)
 if(w===320){
  for(let j=0;j<10;j++)await hit(name(pg,'Buy 1 BTC at 100'))
  assert.match(await tally.innerText(),/0 play cash.*10 play BTC/)
  await hit(name(pg,'Buy 1 BTC at 100'))
  assert.match(await tally.innerText(),/0 play cash.*10 play BTC/)
  assert.match(await pg.locator('.gd-pg-result').innerText(),/Not enough play cash. No trade was placed/)
  const notice=pg.locator('.gd-pg-result')
  const nb=await notice.boundingBox(),pb=await pg.boundingBox()
  assert.ok(nb.y>=pb.y&&nb.y+nb.height<=pb.y+pb.height+1,'feedback must be visible')
  await p.screenshot({path:'../quality-shots/'+w+'-insufficient-cash.png'})
  console.log('PASS',w,'eleventh spot buy correctly refused at zero cash')
 }
 await hit(p.locator('.gd-peep'))
 const mentor=p.getByRole('dialog',{name:'Zahra Mentor',exact:true});await mentor.waitFor()
 await hit(name(mentor,'Hint'));assert.ok((await mentor.locator('[role=status]').first().innerText()).trim().length>5)
 await hit(name(mentor,'Close Zahra Mentor'))
 await hit(pg.getByRole('tab',{name:'Perps',exact:true}));await pg.getByRole('tab',{name:'DeFi',exact:true}).waitFor()
 assert.match(await pg.innerText(),/leverage/i)
 await hit(pg.getByRole('tab',{name:'DeFi',exact:true}));assert.match(await pg.innerText(),/liquidity|pool|staking/i)
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),w)
 assert.deepEqual(errors,[])
 console.log('PASS',w,'actual 3D city to Playground, spot buy/sell, mentor hint, Perps/DeFi')
 await hit(name(pg,'← All spaces'))
 await hit(pg.getByRole('button',{name:/Chart Lab.*Read live/}))
 const chart=p.getByRole('dialog',{name:'Chart Lab',exact:true})
 await chart.waitFor();await p.screenshot({path:'../quality-shots/'+w+'-chart.png'})
 const hitChart=label=>hit(name(chart,label))
 await hitChart('5m')
 assert.match(await chart.locator('.cl-feed-tag').innerText(),/Synthetic/)
 if(mobile){
  const a=await chart.locator('.gd-pg-mentor-dock').boundingBox(),b=await p.locator('.gd-peep').boundingBox()
  assert.ok(Math.abs(a.x-b.x)<2&&Math.abs(a.y-b.y)<2,JSON.stringify({a,b}))
 }
 await hitChart('Bar Replay')
 const rb=chart.locator('.cl-replay-bar');await rb.waitFor()
 await hitChart('Restart replay from first candle')
 assert.match(await rb.getByRole('status').innerText(),/Bar 1.*open/)
 for(let i=0;i<3;i++)await hitChart('Step')
 assert.match(await rb.getByRole('status').innerText(),/Bar 1.*close/)
 await hitChart('+1 Bar');assert.match(await rb.getByRole('status').innerText(),/Bar 2.*close/)
 await hitChart('Exit')
 await hitChart('1h');assert.equal(await name(chart,'1h').getAttribute('aria-pressed'),'true')
 const beforeZoom=await chart.locator('.cl-svg-mount svg').innerHTML()
 if(await name(chart,'Zoom out').isEnabled())await hitChart('Zoom out')
 else await hitChart('Zoom in')
 assert.notEqual(await chart.locator('.cl-svg-mount svg').innerHTML(),beforeZoom)
 await p.screenshot({path:'../quality-shots/'+w+'-chart-replay.png'})
 await hitChart('Close Chart Lab');await pg.waitFor()
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),w)
 assert.deepEqual(errors,[])
 console.log('PASS',w,'actual Chart Lab, bar replay step/open-high-low-close, next bar, timeframe/zoom, return to Playground')
 await p.clock.setFixedTime(new Date('2026-12-24T10:00:00+01:00'))
 await hit(pg.locator('[data-space=scamInbox]'))
 await pg.getByRole('heading',{name:'A familiar name',exact:true}).waitFor()
 await hit(name(pg,'Ask “Is this really you?” in the same chat'));assert.equal(await name(pg,'Close this case').isVisible(),false)
 await hit(name(pg,'Call my friend on the number I already have'));await hit(name(pg,'Close this case'))
 await pg.getByRole('heading',{name:'One case closed. Two still open.',exact:true}).waitFor()
 await p.screenshot({path:'../quality-shots/'+w+'-scam-day1.png'})
 assert.deepEqual(errors,[])
 console.log('PASS',w,'Scam Inbox first-day wrong answer rejected, safe choice saved and return-day separation')
 await hit(name(pg,'Close'))
 await p.clock.setFixedTime(new Date('2026-12-25T10:00:00+01:00'))
 if(w===320){
  await p.reload({waitUntil:'domcontentloaded'})
  const play=p.locator('#play'),rail=p.locator('#rail-toggle')
  await Promise.any([play.waitFor({state:'visible',timeout:90000}),rail.waitFor({state:'visible',timeout:90000})])
  if(await play.isVisible()){
   await hit(play)
   const guest=p.getByRole('button',{name:'Continue as guest',exact:true});await guest.waitFor();await hit(guest)
   const age=p.getByRole('button',{name:/18\+.*Full city/})
   await Promise.any([age.waitFor({state:'visible',timeout:90000}),rail.waitFor({state:'visible',timeout:90000})])
   if(await age.isVisible())await hit(age)
  }
  await rail.waitFor({state:'visible',timeout:90000})
 }
 await hit(p.locator('#rail-toggle'))
 const resume=p.getByRole('button',{name:'Resume Scam Inbox',exact:true})
 await resume.waitFor({timeout:15000})
 if(mobile){assert.equal(await resume.evaluate(e=>e.parentElement.classList.contains('studio-phone-menu')),true);assert.equal(await p.getByRole('button',{name:/More city tools/}).getAttribute('aria-expanded'),'false')}
 await p.screenshot({path:'../quality-shots/'+w+'-scam-resume.png'})
 await hit(resume)
 await pg.getByRole('heading',{name:'The promoter',exact:true}).waitFor()
 await hit(name(pg,'Verify past clients and get the work in writing first'));await hit(name(pg,'Open the next case'))
 await pg.getByRole('heading',{name:'The old approval',exact:true}).waitFor()
 await hit(name(pg,'Disconnect again and receive the payment'));assert.match(await pg.locator('.gd-pg-scam [role=status]').innerText(),/still says Active/)
 assert.equal(await name(pg,'Finish the case file').isVisible(),false)
 await hit(name(pg,'Verify the old allowance and revoke it before funding'));await hit(name(pg,'Finish the case file'))
 await pg.getByRole('heading',{name:'Inbox cleared',exact:true}).waitFor()
 await p.screenshot({path:'../quality-shots/'+w+'-scam-done.png'})
 assert.deepEqual(errors,[]);assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),w)
 console.log('PASS',w,'Scam Inbox next-day entry, promoter safety, old approvals, full case file')
 await cx.close()
}
}finally{await browser.close();app.httpServer.closeAllConnections();await new Promise(r=>app.httpServer.close(r))}
