// Local visual and input regression. No backend, wallet, real identity or production traffic.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { preview } from 'vite'
const { chromium } = createRequire(import.meta.url)('playwright')
const baseline = process.env.BASELINE === '1'
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: ['--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--enable-webgl','--mute-audio'],
})
const server = await preview({ configFile: false, build: { outDir: process.env.BUILD_DIR || 'dist' }, preview: { host: '127.0.0.1', port: 0, open: false } })
const origin = 'http://127.0.0.1:' + server.httpServer.address().port
const sectionLabels = ['My card','CV & certificates','Persona & birthday','Activity & rank','Books','Diary','Invite friends','Rewards wallet (Base)']
const sectionKeys = ['cards','cv','persona','activity','books','daybook','share','wallet']

async function mobileAudit(theme, mobile, withChecks) {
  const dims = mobile ? [[390,844],[320,568]] : [[1280,820]]
  const [[width,height]] = dims
  const c = await browser.newContext({ viewport: {width,height}, isMobile: mobile, hasTouch: mobile, colorScheme: theme, reducedMotion: 'reduce', serviceWorkers: 'block' })
  try{
    const blocked = new Set()
    await c.route('**/*',r=>{
      const req=r.request(), url=new URL(req.url())
      if (url.origin===origin && req.method()==='GET' && !url.pathname.startsWith('/api/')) return r.continue()
      blocked.add(url.origin===origin ? req.method()+' '+url.pathname : 'external')
      return r.abort()
    })
    await c.routeWebSocket('**/*',ws=>ws.close())
    const page=await c.newPage(), issues=[]
    page.setDefaultTimeout(38000)
    page.on('pageerror',err=>issues.push(err.message))
    await page.addInitScript(t=>localStorage.setItem('gd.ui',t),theme)
    const $=q=>page.locator(q)
    const hit=q=>mobile?q.tap():q.click()
    const capture=name=>process.env.CAPTURE_DIR ? page.screenshot({path:join(process.env.CAPTURE_DIR,name+'.png')}) : Promise.resolve()
    await page.goto(origin+'/',{waitUntil:'domcontentloaded'})
    await hit($('#play'))
    await hit(page.getByRole('button',{name:/18\+.*Full city/}))
    await $('#menu').waitFor({state:'hidden'})
    const gl=await page.evaluate(()=>{const gl=document.querySelector('#view')?.getContext('webgl2');return gl&&!gl.isContextLost()})
    assert.ok(gl,'exercise the actual 3D city')
    await hit($('#rail-toggle'))
    await hit($('#nav-profile'))
    const card=$('.sheet-card.player-profile')
    await card.waitFor()
    await page.evaluate(()=>document.fonts.ready)
    const picture=card.locator('.profile-hero img').first()
    await page.waitForFunction(()=>{const i=document.querySelector('#sheet .profile-hero img');return i?.complete && i.naturalWidth>=100})
    await picture.waitFor({state:'visible'})
    assert.ok((await picture.getAttribute('src')).startsWith('data:image/png'), 'use the original local city render')
    for(const [w,h] of baseline ? [dims[0]] : dims) {
      await page.setViewportSize({width:w,height:h})
      await page.waitForFunction(()=>new Promise(resolve=>requestAnimationFrame(()=>resolve(true))))
      const vis=await card.evaluate(el=>({
        width:el.clientWidth,scroll:el.scrollWidth,height:el.clientHeight,
        scrollHeight:el.scrollHeight,top:el.getBoundingClientRect().top,
        bounds:[...el.querySelectorAll('.sheet-head button,.folio-account,.proof-acts button,.pfold-head')].map(n=>[n.innerText.trim(),Math.round(n.getBoundingClientRect().height)]),
      }))
      console.log('FIT',w,h,theme,JSON.stringify(vis))
      if (!baseline) {
        assert.ok(vis.scroll<=vis.width+1)
        assert.ok(vis.bounds.every(x=>x[1]>=44),'all primary controls and disclosures need a 44 px target')
        const colors=await card.locator('.folio-rank,.folio-identity,.folio-account').evaluateAll(els=>els.map(el=>getComputedStyle(el).color))
        assert.deepEqual(colors,['rgb(239, 210, 147)','rgb(212, 232, 221)','rgb(188, 231, 211)'],'identity contrast must survive the legacy light-theme selectors')
        const action=await card.locator('.proof-acts button').boundingBox()
        const actionRow=await card.locator('.proof-acts').boundingBox()
        assert.ok(actionRow.width-action.width<=2,'the first-certificate action fills its own row')
        const leaks=await card.locator('.folio-layout,.folio-top,.folio-register,.folio-nameplate,.folio-nameplate-copy,.proof-nums,.proof-acts,.pfold-head').evaluateAll(nodes=>nodes.filter(n=>n.scrollWidth>n.clientWidth+1).map(n=>[n.className,n.clientWidth,n.scrollWidth]))
        assert.deepEqual(leaks,[],'no wrapping or spilling past the content surface')
        const a=await card.locator('.folio-top').boundingBox(), b=await card.locator('.folio-register').boundingBox()
        if (w>=760) assert.ok(b.x>=a.x+a.width && Math.abs(a.y-b.y)<2,'desktop grid remains side by side')
        else assert.ok(b.y>=a.y+a.height,'mobile scrolls in reading order')
      }
      await capture(w+'-'+theme+'-profile')
    }
    if (withChecks) {
      await page.setViewportSize({width,height})
      assert.equal(await card.locator('.folio-name').textContent(),'Guest')
      assert.equal(await card.locator('.folio-identity').textContent(),'Saved on this device')
      assert.match(await card.locator('.folio-rank').innerText(),/shrimp rank/i)
      assert.deepEqual(await card.locator('.pfold-title').allTextContents(),sectionLabels)
      assert.deepEqual(await card.locator('details[data-profile-section]').evaluateAll(els=>els.map(e=>e.dataset.profileSection)),sectionKeys)
      assert.equal(await card.locator('.folio-private').count(),3)
      for(const key of sectionKeys) {
        const d=card.locator('details[data-profile-section="'+key+'"]')
        const summary=d.locator(':scope > summary')
        assert.equal(await d.evaluate(el=>el.open),false)
        await hit(summary)
        assert.equal(await d.evaluate(el=>el.open),true)
        if (key==='cv'){
          await d.locator('.cv-paper').waitFor()
          assert.equal(await d.locator('.cv-paper [data-course]').count(),0,'the fresh guest has not earned a course')
          assert.equal(await d.getByRole('button',{name:'Share my CV page',exact:true}).count(),0)
          assert.match(await d.locator('.cv-proof-note').innerText(), /Only certificates with a verification link/)
          const roleKey = d.getByRole('button',{name:'Open private role finder',exact:true})
          await hit(roleKey)
          const finder = page.getByRole('dialog',{name:'Private role finder',exact:true})
          await finder.waitFor()
          assert.equal(await finder.getByRole('textbox',{name:'Editable excerpt'}).inputValue(),'')
          assert.equal(await d.locator('.cv-paper textarea').count(),0,'a private role finder never becomes part of the paper')
          await hit(finder.getByRole('button',{name:'Close',exact:true}))
          await finder.waitFor({state:'detached'})
          assert.ok(await roleKey.evaluate(el=>el===document.activeElement))
          await d.getByRole('button',{name:'Download PDF',exact:true}).waitFor()
          await page.evaluate(()=>{window.print=()=>window.dispatchEvent(new Event('afterprint'))})
          await hit(d.getByRole('button',{name:'Download PDF',exact:true}))
        }
        if (key==='wallet') {
          await d.getByText('Optional. Kept private. Never share seed phrases or private keys.',{exact:true}).waitFor()
          assert.equal(await d.locator('input').inputValue(),'')
        }
        if (key==='books') await d.getByText(/Balance sheet/i).first().waitFor()
        if (key==='cards') {
          await d.getByRole('button',{name:'Preview my card',exact:true}).waitFor()
          assert.equal(await d.getByRole('button').count(),1)
          assert.equal(await d.getByRole('button',{name:'Copy invite link',exact:true}).count(),0)
        }
        if (key==='daybook') await d.getByRole('region',{name:'Your private diary'}).waitFor()
        if (key==='share') {
          await d.getByRole('button',{name:'Copy invite link',exact:true}).waitFor()
          assert.equal(await d.locator('.share-item').count(),0)
        }
        await hit(summary)
        assert.equal(await d.evaluate(el=>el.open),false)
      }
      // A deliberate click opens the Account group of the ordinary Settings panel; it never authenticates by itself.
      await hit(card.getByRole('button',{name:'Account',exact:true}))
      const account=$('.settings-glass details[data-setting="account"]')
      await account.waitFor()
      assert.equal(await account.evaluate(el=>el.open),true)
      assert.equal(await $('#login-dlg').count(),0)
      assert.equal(await $('#age-choice').count(),0)
      await hit($('.settings-glass > .sheet-head').getByRole('button',{name:'Close',exact:true}))
      await hit($('#rail-toggle'))
      await hit($('#nav-profile'))
      await hit(card.getByRole('button',{name:'Earn your first certificate',exact:true}))
      await $('.lx').waitFor()
      console.log('PASS guest identity, all seven sections, local PDF, private sections, Account route and first-lesson action')
    }
    assert.deepEqual(issues,[])
    console.log('PASS',theme,mobile?'mobile':'desktop','WebGL2, no page errors, no allowed external/API requests',blocked.size)
  } finally { await c.close() }
}
try {
  await mobileAudit('light',true,!baseline)
  await mobileAudit('dark',true,false)
  if (!baseline) {
    await mobileAudit('light',false,false)
    await mobileAudit('dark',false,false)
  }
} finally {
  await browser.close()
  await server.close()
}
