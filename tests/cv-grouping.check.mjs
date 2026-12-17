// Browser regression for the real Profile entry and print command. Synthetic guest saves only;
// all APIs/external URLs are blocked. .pdf artifacts can be written with CAPTURE_DIR and inspected.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { preview } from 'vite'
const { chromium, webkit } = createRequire(import.meta.url)('playwright')
const safari = process.env.BROWSER === 'webkit'
const server = await preview({ configFile:false, build:{outDir:process.env.BUILD_DIR || 'dist'}, preview:{host:'127.0.0.1',port:0,open:false} })
const origin = 'http://127.0.0.1:' + server.httpServer.address().port
let browser
try {
  browser = safari ? await webkit.launch({headless:true,executablePath:webkit.executablePath()}) :
    await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--enable-webgl','--mute-audio']})
  for (const [width,height,theme] of [[320,568,'dark'],[390,844,'light'],[1280,820,'dark']]) {
    const context = await browser.newContext({ viewport:{width,height},isMobile:width<800,hasTouch:width<800,reducedMotion:'reduce',serviceWorkers:'block',colorScheme:theme })
    await context.route('**/*',r=>{
      const u=new URL(r.request().url())
      return u.origin===origin && r.request().method()==='GET' && !u.pathname.startsWith('/api/') ? r.continue() : r.abort()
    })
    await context.routeWebSocket('**/*', w=>w.close())
    const p=await context.newPage()
    const errors=[]
    p.setDefaultTimeout(35000)
    p.on('pageerror',e=>errors.push(e.message))
    await p.addInitScript(t=>{
      localStorage.setItem('gd.ui',t)
      localStorage.setItem('gd.guestId','local-cv-fixture')
      localStorage.setItem('gd.save.v1.guest-local-cv-fixture',JSON.stringify({
        v:1,seenIntro:true,skills:Object.fromEntries(['internet','money','webEras','chainBlocks','nfts','marketing'].map(id=>[id,{passed:true,tries:1}]))
      }))
      window.print=()=>{window.fixturePrints=(window.fixturePrints||0)+1}
    },theme)
    const $=q=>p.locator(q)
    const hit=q=>width<800?q.tap():q.click()
    await p.goto(origin+'/',{waitUntil:'domcontentloaded'})
    await hit($('#play'))
    await hit(p.getByRole('button',{name:/18\+.*Full city/}))
    const appProfile=$('#nav-profile')
    const controls=$('#rail-toggle')
    await controls.waitFor()
    if (!await appProfile.isVisible()) await hit(controls)
    await hit(appProfile)
    const panel=$('.player-profile')
    await hit(panel.getByRole('button',{name:'View my CV',exact:true}))
    const cv=panel.locator('.cv-paper')
    await cv.waitFor()
    await p.evaluate(()=>document.fonts.ready)
    assert.equal(await cv.locator('[data-cv-programme]').getAttribute('data-cv-programme'),'in-progress')
    assert.match(await cv.locator('[data-cv-topics=completed]').innerText(),/The Internet/)
    assert.doesNotMatch(await cv.locator('[data-cv-topics=completed]').innerText(),/Blockchain Basics/)
    assert.match(await cv.locator('[data-cv-topics=in-progress]').innerText(),/Blockchain Basics\s+1\/5 required passed/)
    assert.match(await cv.locator('[data-cv-topics=in-progress]').innerText(),/Layers and Uses\s+0\/4 required passed · 1 optional passed/)
    assert.equal(await cv.getByRole('button',{name:'Open certificate: What the internet is',exact:true}).count(),0)
    const fit=async()=>assert.deepEqual(await cv.locator('.cv-head,.cv-topic-list,.cv-item,.cv-skills,.cv-evidence').evaluateAll(ns=>ns.filter(e=>e.clientWidth>0&&e.scrollWidth>e.clientWidth+1).map(e=>e.className)),[])
    await fit()
    if(process.env.CAPTURE_DIR) await cv.screenshot({path:join(process.env.CAPTURE_DIR,`${safari?'wk':'cr'}-${width}-summary.png`)})
    const download=panel.getByRole('button',{name:'Download PDF',exact:true})
    const print=async(count,detail)=>{
      await hit(download)
      await p.waitForFunction(n=>window.fixturePrints===n,count)
      assert.equal(await $('#print-cv [data-course]').count(),detail?6:0)
      assert.equal(await $('#print-cv textarea').count(),0)
      if (!safari && width===390 && process.env.CAPTURE_DIR) {
        const pdf=join(process.env.CAPTURE_DIR,detail?'cv-transcript.pdf':'cv-summary.pdf')
        await p.pdf({path:pdf,preferCSSPageSize:true})
        const rendered=execFileSync('pdftotext',[pdf,'-'],{encoding:'utf8'})
        assert.match(rendered,/Web3 Foundations Programme/)
        assert.match(rendered,/The Internet/)
        assert.doesNotMatch(rendered,/Download PDF|Open private role finder|your private skill choices/i)
        if(detail) { assert.match(rendered,/Marketing & Selling/); assert.match(rendered,/What the internet is/) }
        else assert.doesNotMatch(rendered,/Lesson evidence|Marketing & Selling|What the internet is/)
      }
      await p.evaluate(()=>window.dispatchEvent(new Event('afterprint')))
      assert.equal(await $('#print-cv').count(),0)
    }
    await print(1,false)
    const toggle=cv.locator('.cv-evidence > summary')
    assert.ok((await toggle.boundingBox()).height>=44)
    assert.match(await toggle.innerText(),/Lesson evidence\s*6 lessons/)
    if (width<800) await hit(toggle)
    else {await toggle.focus();await p.keyboard.press('Enter')}
    assert.equal(await cv.locator('.cv-evidence').evaluate(n=>n.open),true)
    const actions=cv.getByRole('button',{name:/Open certificate:/})
    assert.equal(await actions.count(),6)
    for (const action of await actions.all()) assert.ok((await action.boundingBox()).height>=44)
    assert.equal(await cv.locator('[data-course=marketing]').count(),1)
    await fit()
    if(process.env.CAPTURE_DIR) await p.screenshot({path:join(process.env.CAPTURE_DIR,`${safari?'wk':'cr'}-${width}-open.png`)})
    await print(2,true)
    await hit(cv.getByRole('button',{name:'Open certificate: What the internet is',exact:true}))
    const certificate = $('#cert-dlg canvas[role=img]')
    await certificate.waitFor()
    assert.match(await certificate.getAttribute('aria-label'),/^What the internet is certificate for /i)
    assert.deepEqual(errors,[])
    console.log('PASS',safari?'WebKit':'Chromium',width,theme,'real Profile, grouped summary, complete evidence, compact/expanded print, original individual certificate')
    await context.close()
  }
} finally { await browser?.close(); await server.close() }
