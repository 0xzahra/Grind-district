// Local built preview. No real wallet calls, auth, purchases or transaction writes.
// CHROMIUM_PATH=/path BASELINE_DIR=/built/base CAPTURE_DIR=/dir node tests/wallet-desktop-width.browser.mjs
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'
import { preview } from 'vite'
import { createSave, SAVE_KEY } from '../src/logic.ts'
const { chromium } = createRequire(import.meta.url)('playwright')
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:[
  '--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio',
]})
const serve=outDir=>preview({configFile:false,build:{outDir},preview:{host:'127.0.0.1',port:0,open:false}})
const after=await serve(process.env.BUILD_DIR||'dist')
const before=process.env.BASELINE_DIR?await serve(process.env.BASELINE_DIR):null
const out=process.env.CAPTURE_DIR
if(out)await mkdir(out,{recursive:true})
const fallbackOnly=process.env.FALLBACK_ONLY==='1'
const mainOnly=process.env.MAIN_ONLY==='1'
const desktop=[[1440,900,'dark'],[1024,680,'light']]
const phone=[390,844,'dark']
const dims=el=>el.evaluate(e=>{
  const B=n=>{if(!n)return null;const {x,y,width:w,height:h}=n.getBoundingClientRect();return [x,y,w,h].map(p=>Math.round(p*100)/100)}
  return { shell:B(e), hero:B(e.querySelector('.wal-hero,.wx-hero')), recent:B(e.querySelector('.wal-recent')),
    heading:B(e.querySelector(':scope > header')), assets:B(e.querySelector('.wal-assets')),
    actions:[...e.querySelectorAll('[data-wallet-action]')].map(B), controls:[...e.querySelectorAll('.wx-tabs button, .wal-seg button')].map(B),
    rows:[...e.querySelectorAll('.wx-row')].map(B), overflow:e.scrollWidth-e.clientWidth,
    bodyOverflow:e.querySelector('#cc-sheet-body,.wallet-econ').scrollWidth-e.querySelector('#cc-sheet-body,.wallet-econ').clientWidth }
})
async function run(server,{flat,viewport,mobile},stage) {
  const [width,height,theme]=viewport[0],prefix=stage+'-'+(flat?'map':'city')
  const ctx=await browser.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile,colorScheme:theme,
    reducedMotion:'reduce',serviceWorkers:'block'})
  const page=await ctx.newPage(),errors=[],deniedWrites=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.setDefaultTimeout(65000)
  const origin='http://127.0.0.1:'+server.httpServer.address().port
  const activate=loc=>mobile?loc.tap():loc.press('Enter')
  await ctx.route('**/*',r=>{
    const req=r.request(),u=new URL(req.url())
    if(u.origin!==origin)return r.abort()
    if(u.pathname.startsWith('/api/')){
      if(req.method()!=='GET'){if(/wallet|topup|cash/.test(u.pathname))deniedWrites.push(u.pathname);return r.fulfill({status:403,json:{}})}
      if(u.pathname==='/api/topup-confirm'&&u.searchParams.has('operator'))return r.fulfill({json:{configured:false}})
      if(u.pathname==='/api/topup-confirm'&&u.searchParams.has('rails'))return r.fulfill({json:{solana:null,intents:null,min:1,max:500}})
      return r.fulfill({status:503,json:{}})
    }
    return req.method()==='GET'?r.continue():r.abort()
  })
  await ctx.routeWebSocket('**/*',x=>x.close())
  await page.addInitScript(({save,key,theme,flat})=>{
    localStorage.setItem(key,JSON.stringify(save))
    localStorage.setItem('gd.ui',theme)
    localStorage.setItem('gd.lite','on')
    localStorage.setItem('gd.voices','off')
    window.fixtureWalletCalls=[]
    window.ethereum={request:({method})=>{window.fixtureWalletCalls.push(method);return Promise.reject(new Error('fixture: wallet unavailable'))}}
    if(flat){
      const g=HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext=function(type,...args){return type.startsWith('webgl')?null:g.call(this,type,...args)}
    }
  },{key:SAVE_KEY,save:{...createSave(new Date(),{graphics:'low'}),seenIntro:true,ledger:85},theme,flat})
  const wallet=page.locator(flat?'#wallet-dlg':'#cc-sheet')
  const metrics=[]
  try{
    await page.goto(origin+'/',{waitUntil:'domcontentloaded'})
    await activate(page.locator('#play'))
    await activate(page.getByRole('button',{name:/18\+.*Full city/}))
    await page.locator('#menu').waitFor({state:'hidden'})
    assert.equal(await page.evaluate(()=>document.body.classList.contains('flat')),flat)
    if(!flat)assert.ok(await page.evaluate(()=>!!document.querySelector('#view').getContext('webgl2')))
    console.log(prefix,'ready')
    for(const [width,height,theme] of viewport) {
      await page.setViewportSize({width,height})
      await page.evaluate(t=>document.documentElement.dataset.ui=t,theme)
      if(await page.locator('body').evaluate(e=>e.classList.contains('rail-shut')) || !await page.locator('#cc-status').isVisible())await activate(page.locator('#rail-toggle'))
      await activate(page.locator('#cc-status'))
      await wallet.waitFor()
      await wallet.getByText(flat?'Total balance (in-game)':'Available · play money',{exact:true}).waitFor()
      let m=await dims(wallet)
      const wide=stage==='after'&&width>=900
      assert.deepEqual(await wallet.locator('[data-wallet-action]').evaluateAll(a=>a.map(b=>b.dataset.walletAction)),['topup','send','request','receive','shop','trade'])
      assert.equal(m.overflow,0)
      assert.ok(m.bodyOverflow<=1)
      assert.ok(Math.abs(m.shell[0]+m.shell[2]/2-width/2)<=1)
      console.log(prefix,width,'wallet',m.shell[2],'px',mobile?'touch':'keyboard')
      if(wide) {
        assert.equal(m.shell[2],760)
        assert.ok(m.actions.every(([x,y,w,h])=>x>=m.shell[0]&&x+w<=m.shell[0]+m.shell[2]&&h>=44))
        if(flat)assert.ok(m.rows[1][0]>m.rows[0][0]&&Math.abs(m.rows[1][1]-m.rows[0][1])<1)
        else {
          assert.ok(m.recent[0]>m.hero[0]+m.hero[2]&&Math.abs(m.recent[1]-m.hero[1])<1)
          assert.ok(m.assets[0]===m.recent[0]&&m.assets[1]>=m.recent[1]+m.recent[3])
          assert.ok(m.heading[2]>=m.shell[2]-2)
        }
      }
      if(out)await page.screenshot({path:join(out,prefix+'-'+width+'-'+theme+'.png'),animations:'disabled'})
      if(flat) {
        const activity=wallet.getByRole('button',{name:'Activity',exact:true})
        await activate(activity)
        assert.equal(await activity.getAttribute('aria-pressed'),'true')
        await activate(wallet.getByRole('button',{name:'Assets',exact:true}))
        await wallet.getByText('Practice assets are simulated prices for learning. They are not real crypto and cannot be withdrawn.',{exact:true}).waitFor()
      } else {
        await activate(wallet.getByRole('button',{name:'Hide balance'}))
        assert.match(await wallet.locator('.wal-big').innerText(),/••/)
        await activate(wallet.getByRole('button',{name:'Show balance'}))
        assert.match(await wallet.locator('.wal-big').innerText(),/\$85/)
      }
      await activate(wallet.locator('[data-wallet-action=topup]'))
      if(flat){
        await wallet.getByText('Sign in before using a tagged deposit.',{exact:true}).waitFor()
        assert.equal(await wallet.locator('.wallet-deposit .wallet-addr, .wallet-deposit .wallet-qr').count(),0)
      } else {
        await wallet.getByText('Base top-ups unavailable right now. Do not send funds.',{exact:true}).waitFor()
        assert.equal(await wallet.getByRole('button',{name:'Pay with wallet',exact:true}).isDisabled(),true)
        const top=wallet.locator('.tp-base-quote')
        const quote=await top.evaluate(e=>{
          const [a,b]=['.tp-input','.tp-receipt'].map(s=>e.querySelector(s).getBoundingClientRect())
          return {wide:b.x>a.x&&Math.abs(a.y-b.y)<1,w:e.clientWidth,spill:e.scrollWidth-e.clientWidth}
        })
        assert.equal(quote.wide,width>=900)
        assert.ok(quote.spill<=1)
        m={...m,quote}
      }
      assert.equal((await dims(wallet)).shell[2],width>=900&&!flat?760:m.shell[2])
      await activate(flat?wallet.getByRole('button',{name:'Close',exact:true}):wallet.locator('#cc-sheet-back'))
      await wallet.waitFor({state:'hidden'})
      metrics.push({width,flat,...m})
    }
    assert.deepEqual(errors,[])
    assert.deepEqual(deniedWrites,[])
    assert.deepEqual(await page.evaluate(()=>window.fixtureWalletCalls),[])
    return metrics
  }finally{await ctx.close()}
}
try{
  const layouts=[
    ...(!fallbackOnly?[{flat:false,viewport:[...desktop,phone],mobile:false}]:[]),
    ...(!mainOnly?[{flat:true,viewport:desktop,mobile:false},{flat:true,viewport:[phone],mobile:true}]:[])
  ]
  const proof=[]
  for(const opts of layouts)proof.push(...await run(after,opts,'after'))
  if(before)for(const opts of layouts){
    const base=await run(before,opts,'before')
    for(const m of base){
      const compared=proof.find(n=>m.width===n.width&&m.flat===n.flat)
      assert.ok(compared)
      if(m.width===390)assert.deepEqual(compared,m,'mobile layout identical to the baseline')
      else {
        assert.ok(compared.shell[2]>=m.shell[2]+300)
        if(!m.flat)assert.deepEqual(compared.quote,m.quote,'nested checkout retains its exact width, layout, and no overflow')
      }
    }
  }
  console.log('PASS: centered Wallet, original six keyboard actions, guest safeguards and desktop/mobile geometry; no payment attempts.')
}finally{
  await browser.close()
  for(const x of [before,after])if(x){x.httpServer.closeAllConnections();await new Promise(resolve=>x.httpServer.close(resolve))}
}
