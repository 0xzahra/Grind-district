// Real city entry to private PDF export. All APIs and external requests are blocked.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {spawnSync} from 'node:child_process'
import {preview} from 'vite'
import {createSave,SKILL_META} from '../src/logic.ts'
import {localDayKey} from '../src/dayRecap.ts'
const {chromium}=createRequire(import.meta.url)('playwright')
const server=await preview({configFile:false,build:{outDir:process.env.BUILD_DIR||'dist'},preview:{host:'127.0.0.1',port:0}})
const base='http://127.0.0.1:'+server.httpServer.address().port
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--enable-webgl','--mute-audio']})
try{
  for(const width of (process.env.TEST_WIDTH?[Number(process.env.TEST_WIDTH)]:[320,390,1280])){
    const ctx=await browser.newContext({viewport:{width,height:844},deviceScaleFactor:.6,isMobile:width<600,hasTouch:width<600,serviceWorkers:'block',reducedMotion:'reduce',acceptDownloads:true})
    await ctx.route('**/*',r=>{const u=new URL(r.request().url());return u.protocol==='data:'||u.protocol==='blob:'||u.origin===base&&!u.pathname.startsWith('/api/')?r.continue():r.abort()})
    await ctx.routeWebSocket('**/*',w=>w.close())
    const today=localDayKey(Date.now()), priorDate=new Date()
    priorDate.setDate(priorDate.getDate()-1)
    const prior=localDayKey(+priorDate)
    const profiles={
      save:{...createSave(new Date(),{graphics:'low'}),seenIntro:true,activities:[
        {id:'p1',at:Date.now()-1000,kind:'money',label:'Bought $678 from Private example person',detail:'Never in PDF'},
        {id:'p2',at:Date.now()-1000,kind:'social',label:'Contact Hidden Test Name',detail:'Never in PDF'},
      ]},
      days:{[today]:{ms:380000,lessons:['internet'],counts:{lesson:1,risk:13,purchase:2,interaction:7}},
        [prior]:{ms:440000,lessons:['spot'],counts:{lesson:1,defi:5}}},
      today,
    }
    await ctx.addInitScript(({save,days,today})=>{
      window.daybookNetwork=[]
      const track=(type)=>{if(/daybookView-/.test(new Error().stack??''))window.daybookNetwork.push(type)}
      const fetchImpl=window.fetch, xhrOpen=XMLHttpRequest.prototype.open, beacon=navigator.sendBeacon?.bind(navigator)
      window.fetch=(...args)=>{track('fetch');return fetchImpl.apply(window,args)}
      XMLHttpRequest.prototype.open=function(...args){track('XHR');return xhrOpen.apply(this,args)}
      if(beacon)navigator.sendBeacon=(...args)=>{track('beacon');return beacon(...args)}
      localStorage.setItem('gd.guestId','daybook-test')
      localStorage.setItem('gd.save.v1.guest-daybook-test',JSON.stringify(save))
      localStorage.setItem('gd.day.v1.gd.save.v1.guest-daybook-test',JSON.stringify({all:820000,days,through:0}))
      // Unrelated signed-in user's local test record. It must never enter the guest diary.
      localStorage.setItem('gd.day.v1.gd.save.v1.privy-did:privy:foreign-account',JSON.stringify({all:820000,days:{[today]:{ms:380000,counts:{wallet:99}}},through:0}))
      for(const [k,v] of Object.entries({'gd.lang':'en-GB','gd.lite':'on','gd.tour.v1':'1','gd.introSeen':'1','gd.voices':'off','gd.music':'off'}))localStorage.setItem(k,v)
      window.requestAnimationFrame=cb=>window.setTimeout(()=>cb(performance.now()),document.getElementById('menu')?.hidden?360:40)
      window.cancelAnimationFrame=id=>clearTimeout(id)
    },profiles)
    const p=await ctx.newPage();p.setDefaultTimeout(95_000)
    p.on('pageerror',e=>console.error('PAGE',e.message))
    const hit=q=>width<600?q.tap():q.click()
    await p.goto(base,{waitUntil:'domcontentloaded'})
    await hit(p.locator('#play')); await hit(p.getByRole('button',{name:/18\+.*Full city/}))
    await p.locator('#menu').waitFor({state:'hidden'})
    assert(await p.evaluate(()=>!document.body.classList.contains('flat')&&!!document.querySelector('#view')?.getContext('webgl2')),'real WebGL2 city')
    if(await p.locator('#nav').evaluate(e=>e.inert))await hit(p.locator('#rail-toggle'))
    await hit(p.locator('#nav-profile'))
    const fold=p.locator('details[data-profile-section=daybook]')
    await hit(fold.locator('summary'))
    const book=fold.getByRole('region',{name:'Your private Daybook'})
    await book.getByRole('heading',{name:/today|December|January|February|March|April|May|June|July|August|September|October|November/i}).first().waitFor()
    const select=book.getByRole('combobox',{name:'Choose a Daybook date'})
    assert.equal(await select.inputValue(),today)
    assert((await book.textContent()).includes(SKILL_META.internet.title))
    assert(!/Private example person|Hidden Test Name|99 practices/.test(await book.textContent()))
    const include=book.getByRole('checkbox',{name:/Include purchase/}); assert.equal(await include.isChecked(),false)
    await hit(book.getByRole('button',{name:'Older dated page'}))
    assert.equal(await select.inputValue(),prior)
    assert((await book.textContent()).includes(SKILL_META.spot.title))
    const exportPdf=async (day)=>{
      const promise=p.waitForEvent('download')
      await hit(book.getByRole('button',{name:'Download PDF'}))
      const d=await promise
      assert.equal(d.suggestedFilename(),'grind-district-daybook-'+day+'.pdf')
      const pdf=spawnSync('pdftotext',[await d.path(),'-'],{encoding:'utf8'})
      assert.equal(pdf.status,0,pdf.stderr);return pdf.stdout
    }
    const priorText=await exportPdf(prior)
    assert(priorText.includes(SKILL_META.spot.title));assert(!priorText.includes(SKILL_META.internet.title))
    assert.doesNotMatch(priorText,/13 practices|Private example person|99 practices/)
    await hit(book.getByRole('button',{name:'Newer dated page'}))
    assert.equal(await select.inputValue(),today)
    const todayText=await exportPdf(today)
    assert.match(todayText,/13 practices/)
    assert.doesNotMatch(todayText,/5 practices|678|Private example person|Hidden Test Name|purchase|interaction|99 practices/i)
    await include.check()
    assert.match(await exportPdf(today),/2 in-game purchases/)
    assert.deepEqual(await p.evaluate(()=>window.daybookNetwork),[],'The Daybook and its PDF export make no network calls; unrelated city traffic is ignored')
    if(process.env.CAPTURE_DIR){
      await fold.locator('summary').scrollIntoViewIfNeeded()
      await p.screenshot({path:process.env.CAPTURE_DIR+'/daybook-'+width+'.png'})
    }
    const heading=await book.locator('.gd-db-head').boundingBox()
    const time=await book.locator('.gd-db-time').boundingBox()
    assert(heading&&time&&heading.y+heading.height<=time.y+1,'Notebook title does not overlap active play')
    const bounds=await book.boundingBox()
    assert(bounds&&bounds.x>=-1&&bounds.x+bounds.width<=width+1,JSON.stringify(bounds))
    await p.evaluate(()=>{
      localStorage.setItem('gd.privy.userId','did:privy:foreign-account')
      window.dispatchEvent(new Event('gd-auth-changed'))
    })
    assert.equal(await book.getByRole('button',{name:'Download PDF'}).count(),0)
    assert.equal(await book.textContent(),'Reopen your own profile to see your Daybook.')
    await ctx.close()
    console.log('PASS',width,'WebGL2 Profile → Daybook, private dated PDFs, copy privacy and immediate account guard')
  }
}finally{await browser.close();await server.close()}
