import assert from 'node:assert/strict'
import { preview } from 'vite'
import { createRequire } from 'node:module'
import { createSave, SAVE_KEY } from '../src/logic.ts'
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || 'playwright')
const server = process.env.GAME_ORIGIN ? null : await preview({configFile:false,build:{outDir:process.env.BUILD_DIR||'dist'},preview:{host:'127.0.0.1',port:0}})
const origin = process.env.GAME_ORIGIN || 'http://127.0.0.1:'+server.httpServer.address().port
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH,
  args: ['--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio','--ignore-gpu-blocklist'] })
const updates = [
  {id:'qa-shop',title:'A safer Boutique link',body:'This opens the city wardrobe.',go:'panel:boutique',push:false},
  {id:'qa-read',title:'A note you can read',body:'An unlisted destination stays a local read-only detail.',go:'https://example.invalid',push:false},
]
try {
  for (const fixture of [
    {width:320,height:690,signed:false,theme:'light',owned:['phone'],actions:1},
    {width:390,height:844,signed:true,theme:'dark',owned:['phone','laptop'],actions:2},
    {width:1440,height:900,signed:false,theme:'dark',owned:[],actions:0},
    {width:1280,height:800,signed:true,theme:'light',owned:['laptop'],actions:1},
  ].filter(f=>!process.env.WIDTH || f.width===Number(process.env.WIDTH))) {
    const mobile=fixture.width<600
    const ctx=await browser.newContext({viewport:{width:fixture.width,height:fixture.height},isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce',serviceWorkers:'block'})
    try {
      await ctx.route('**/*',r=>{
        const u=new URL(r.request().url())
        if(u.origin!==origin || r.request().method()!=='GET' || u.pathname.startsWith('/api/'))return r.abort()
        if(u.pathname==='/updates.json')return r.fulfill({json:{updates}})
        return r.continue()
      })
      await ctx.routeWebSocket('**/*',ws=>ws.close())
      await ctx.addInitScript(({f,key,save,notes})=>{
        if(location.origin==='null')return
        sessionStorage.setItem('gd.guest.path','city')
        for(const [k,v] of Object.entries({'gd.lite':'on','gd.introSeen':'1','gd.firstEntry':'1','gd.tour.v1':'1','gd.lang':'en-GB','gd.voices':'off','gd.music':'off','gd.ui':f.theme,'gd.welcomed':'1','gd.guestId':'ready-ui-guest'}))localStorage.setItem(k,v)
        if(f.signed) {localStorage.setItem('gd.privy.userId','local-fixture');localStorage.setItem('gd.privy.username','qa_viewer')}
        const slot='gd.save.v1.'+(f.signed?'privy-local-fixture':'guest-ready-ui-guest')
        localStorage.setItem(slot,JSON.stringify(save))
        localStorage.setItem(key,JSON.stringify(save))
        localStorage.setItem('gd.notes.v1',JSON.stringify(notes.map(n=>({id:n.id,title:n.title,body:n.body,at:Date.now(),go:n.go,read:false}))))
        for(const n of notes)localStorage.setItem('gd.note.once.'+n.id,'1')
      },{f:fixture,key:SAVE_KEY,save:{...createSave(new Date(),{graphics:'low'}),seenIntro:true,ledger:91,startTier:0,skills:{internet:{passed:true}},signedUp:fixture.signed,username:fixture.signed?'qa_viewer':'',name:fixture.signed?'QA City Resident':'',ownedVehicles:fixture.owned},notes:updates})
      const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(55000)
      const $=s=>p.locator(s)
      await p.goto(origin,{waitUntil:'domcontentloaded'})
      await $('#play').click()
      const adult=p.getByRole('button',{name:/18\+.*Full city/})
      if(await adult.isVisible())await adult.click()
      await $('#menu').waitFor({state:'hidden'})
      assert(await p.evaluate(()=>!document.body.classList.contains('flat')&&!!document.querySelector('#view')?.getContext('webgl2')),'3D city required')
      await $('#rail-toggle').click()
      const row=$('#nav .gd-device-row')
      await row.waitFor({state:'attached'})
      assert.equal(await row.locator('button').count(),fixture.actions)
      assert.equal(await row.isVisible(),fixture.actions>0)
      assert(await p.evaluate(()=>document.querySelector('#nav .cc-quad')?.nextElementSibling?.classList.contains('gd-device-row')))
      await $('#cc-status').click()
      const sheet=$('#cc-sheet'),keys=sheet.locator('[data-wallet-action]')
      assert.deepEqual(await keys.evaluateAll(a=>a.map(n=>n.dataset.walletAction)),['topup','send','request','receive','shop','trade'])
      assert(await sheet.getByText(fixture.signed?'QA City Resident':'Guest wallet',{exact:true}).isVisible())
      const size=await sheet.evaluate(el=>{const b=el.querySelector('#cc-sheet-body');return [el.getBoundingClientRect().width,b.scrollWidth-b.clientWidth,...[...el.querySelectorAll('[data-wallet-action]')].map(x=>x.getBoundingClientRect().height)]})
      if(mobile) assert(size[0]>=fixture.width-20,`balance width ${size[0]} at ${fixture.width}`)
      assert(size[1]<=1,`overflow: ${size}`)
      assert(size.slice(2).every(x=>x>=43.9),`undersized key: ${size}`)
      assert(await sheet.getByText('Recent',{exact:true}).isVisible())
      assert(await sheet.getByText('Monitor a public address',{exact:true}).isVisible())
      await sheet.getByRole('button',{name:'Hide balance'}).click()
      assert(!(await sheet.locator('.wal-big').innerText()).includes('91'))
      assert((await sheet.locator('.wal-split').innerText()).includes('••'))
      await sheet.getByRole('button',{name:'Show balance'}).click()
      assert((await sheet.locator('.wal-big').innerText()).includes('91'))
      await $('#cc-sheet-back').click()
      await $('#cc-bell').click()
      const read=sheet.getByRole('button',{name:/A note you can read.*Read update/})
      await read.click()
      assert(await sheet.getByRole('heading',{name:'A note you can read'}).isVisible())
      assert((await p.url()).startsWith(origin))
      await $('#cc-sheet-back').click()
      assert(await read.evaluate(e=>e===document.activeElement))
      await sheet.getByRole('button',{name:/A safer Boutique link.*Open Boutique/}).click()
      assert(await $('#sheet').getByText('Boutique',{exact:true}).first().isVisible())
      assert.deepEqual(errors,[])
      console.log('PASS',fixture.width,fixture.signed?'account-bound fixture':'guest',size)
    } finally { await ctx.close() }
  }
} finally { await browser.close(); if(server)await new Promise(r=>server.httpServer.close(r)) }
