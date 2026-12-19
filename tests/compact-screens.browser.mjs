import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {preview} from 'vite'
import {createSave,SAVE_KEY} from '../src/logic.ts'
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH||'playwright')
const server=await preview({configFile:false,preview:{host:'127.0.0.1',port:0}})
const origin='http://127.0.0.1:'+server.httpServer.address().port
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio']})
try{
  for(const width of [320,390]){
    const ctx=await browser.newContext({viewport:{width,height:780},hasTouch:true,isMobile:true,reducedMotion:'reduce',serviceWorkers:'block'})
    try{
      await ctx.route('**/*',r=>{const u=new URL(r.request().url());return u.origin===origin&&!u.pathname.startsWith('/api/')&&r.request().method()==='GET'?r.continue():r.abort()})
      await ctx.routeWebSocket('**/*',ws=>ws.close())
      await ctx.addInitScript(({key,save,theme})=>{
        ['gd.lite','gd.introSeen','gd.tour.v1','gd.lang','gd.voices','gd.ui'].forEach((k,i)=>localStorage.setItem(k,['on','1','1','en-GB','off',theme][i]))
        localStorage.setItem(key,JSON.stringify(save))
      },{key:SAVE_KEY,save:{...createSave(new Date(),{graphics:'low'}),seenIntro:true,ledger:91,ownedVehicles:['phone1','laptop1']},theme:width===320?'light':'dark'})
      const p=await ctx.newPage();p.setDefaultTimeout(60000);const $=s=>p.locator(s)
      await p.goto(origin,{waitUntil:'domcontentloaded'})
      await $('#entry .en-more > summary').tap()
      assert.equal(await $('#entry .en-more').getByText('Game info',{exact:true}).count(),0)
      assert.equal(await $('#entry .en-more').getByText('Change age group',{exact:true}).count(),0)
      const more=$('#entry .en-more')
      for(const name of ['Try a wallet check','Sample certificate']) {
        assert.equal(await more.getByText(name,{exact:true}).count(),0)
      }
      for (const name of ['AI agents & MCP','Updates','Stats','Class quiz']) {
        assert(await more.getByText(name,{exact:true}).isVisible(),name)
      }
      await $('#entry .en-more > summary').tap();await $('#play').tap()
      const adult=p.getByRole('button',{name:/18\+.*Full city/});if(await adult.isVisible())await adult.tap()
      await $('#menu').waitFor({state:'hidden'})
      assert(await p.evaluate(()=>!document.body.classList.contains('flat')&&!!document.querySelector('#view')?.getContext('webgl2')))
      await $('#rail-toggle').tap()
      assert(await p.evaluate(()=>document.querySelector('#nav .cc-quad')?.nextElementSibling?.classList.contains('gd-device-row')))
      await $('#cc-status').tap()
      const sheet=$('#cc-sheet'),body=$('#cc-sheet-body')
      assert.equal(await sheet.locator('[data-wallet-action]').count(),6)
      assert(await body.getByText('Recent',{exact:true}).isVisible())
      const size=await sheet.evaluate(el=>{const b=el.querySelector('#cc-sheet-body');return [el.getBoundingClientRect().width,b.scrollWidth-b.clientWidth,...[...el.querySelectorAll('[data-wallet-action]')].map(x=>x.getBoundingClientRect().height)]})
      assert(size[0]>=width-20,`sheet width ${size[0]} at ${width}`)
      assert(size[1]<=1,`balance overflows by ${size[1]}`)
      assert(size.slice(2).every(x=>x>=43.9),`button heights ${size.slice(2)}`)
      await sheet.getByRole('button',{name:'Hide balance'}).tap()
      assert(!(await sheet.locator('.wal-big').innerText()).includes('91'))
      await sheet.getByRole('button',{name:'Show balance'}).tap()
      assert((await sheet.locator('.wal-big').innerText()).includes('91'))
      console.log('PASS',width,size)
    } finally {await ctx.close()}
  }
} finally {await browser.close();await new Promise(r=>server.httpServer.close(r))}
