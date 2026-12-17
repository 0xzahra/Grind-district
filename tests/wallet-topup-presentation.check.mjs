// Built-preview entry + isolated fixtures. No payment orders or wallet signatures.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { preview } from 'vite'
import { createSave, SAVE_KEY } from '../src/logic.ts'
const { chromium } = createRequire(import.meta.url)('playwright')
const browser = await chromium.launch({ executablePath:process.env.CHROMIUM_PATH,
  args:['--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio'] })
const server = await preview({configFile:false,build:{outDir:process.env.BUILD_DIR||'dist'},preview:{host:'127.0.0.1',port:0,open:false}})
const origin = 'http://127.0.0.1:' + server.httpServer.address().port
const corpus = process.env.CAPTURE_DIR
const moneyMethods = /eth_requestAccounts|personal_sign|eth_sendTransaction|wallet_switchEthereumChain|wallet_addEthereumChain/
async function run(width,height,theme,flat,checker) {
  const label = `${theme}-${width}-${flat?'map':'city'}`
  const mobile=width<600
  const context=await browser.newContext({ viewport:{width,height}, isMobile:mobile, hasTouch:mobile, colorScheme:theme, reducedMotion:'reduce',serviceWorkers:'block' })
  const page=await context.newPage(), errs=[], outbound=[], walletMethods=[]
  const press=locator=>mobile?locator.tap():locator.click()
  page.setDefaultTimeout(65000)
  page.on('pageerror',e=>errs.push(e.message))
  await page.exposeFunction('walletFixtureCall', m => { walletMethods.push(m); throw new Error('Wallet cannot be called in this fixture') })
  let operatorHits=0, taggedCalls=0
  const json=(route,data,status=200)=>route.fulfill({status,contentType:'application/json',body:JSON.stringify(data)})
  await context.route('**/*',async r=>{
    const u=new URL(r.request().url()), req=r.request()
    if (u.origin==='https://mainnet.base.org') {
      const input=JSON.parse(req.postData()||'{}')
      assert.equal(input.method,'eth_call')
      // 2,000 USD/ETH at 8 decimals, then empty remaining Chainlink tuple.
      return json(r,{ result:`0x${''.padStart(64,'0')}${(2000n*10n**8n).toString(16).padStart(64,'0')}${''.padStart(192,'0')}` })
    }
    if (u.origin!==origin) return r.abort()
    if (!u.pathname.startsWith('/api/')) return req.method()==='GET'?r.continue():r.abort()
    if (u.pathname==='/api/wallet'&&!u.search) { taggedCalls++; return json(r,{configured:false,depositAddress:'0x'+'a'.repeat(40),wallet:{deposit_tag:'123456'}}) }
    if (u.pathname==='/api/topup-confirm') {
      if(req.method()!=='GET') {outbound.push(req.postData());return json(r,{},403)}
      if(u.searchParams.has('operator')) {
        operatorHits++
        if(checker==='retry'&&operatorHits===1) return json(r,{error:'not configured'},503)
        if(checker==='retry') return json(r,{configured:true})
        return json(r,{configured:false})
      }
      if(u.searchParams.has('rails')) return json(r,{solana:null,intents:null,min:1,max:500})
    }
    return json(r,{},503)
  })
  await context.routeWebSocket('**/*',r=>r.close())
  await page.addInitScript(({theme,key,save,flat})=>{
    localStorage.setItem('gd.ui',theme)
    localStorage.setItem('gd.lite','on')
    localStorage.setItem('gd.voices','off')
    localStorage.setItem(key,JSON.stringify(save))
    window.ethereum={request:({method}) => window.walletFixtureCall(method)}
    if (flat) {
      const get=HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext=function(kind,...args){return kind.startsWith('webgl')?null:get.call(this,kind,...args)}
    }
  },{theme,key:SAVE_KEY,save:{...createSave(new Date(),{graphics:'low'}),seenIntro:true,ledger:85,body:'zuri'},flat})
  try {
    console.log('Open Balance',label)
    await page.goto(origin+'/?debugmap',{waitUntil:'domcontentloaded'})
    await press(page.locator('#play'))
    await press(page.getByRole('button',{name:/18\+.*Full city/}))
    await page.locator('#menu').waitFor({state:'hidden'})
    assert.equal(await page.evaluate(()=>document.body.classList.contains('flat')),flat)
    if(!flat && await page.evaluate(()=>document.body.classList.contains('rail-shut'))) await press(page.locator('#rail-toggle'))
    await page.locator('.gd-device-row').waitFor()
    await press(page.locator('#cc-status'))
    const pane=page.locator(flat?'#wallet-dlg':'#cc-sheet-body')
    await press(pane.locator('[data-wallet-action=topup]'))
    if (flat) {
      const deposit=pane.locator('.wallet-deposit')
      await deposit.getByText('Sign in before using a tagged deposit.').waitFor()
      assert.match(await deposit.innerText(),/USDC on Base Mainnet/i)
      assert.equal(await pane.locator('.wallet-qr,.wallet-addr').count(),0)
      assert.equal(taggedCalls,0,'guest does not fetch a tagged wallet')
    } else {
      const top=pane.locator('.topup')
      await top.locator('.tp-network').getByText('Base Mainnet',{exact:true}).filter({visible:true}).waitFor()
      const base=top.locator('.tp-base-quote'), cost=base.locator('.topup-break')
      await base.getByText('Base top-ups unavailable right now. Do not send funds.',{exact:true}).waitFor()
      assert.match(await cost.innerText(),/5\.00 USDC/)
      assert.match(await cost.innerText(),/Top-up fee \(2%\)/)
      assert.match(await cost.innerText(),/\$0\.10 USD/)
      assert.match(await cost.innerText(),/Play credits added\s+4\.90/)
      assert.ok(await base.getByText('Minimum 1 USDC · Maximum 1,000 USDC').isVisible())
      const pay=base.getByRole('button',{name:'Pay with wallet',exact:true})
      assert.ok(await pay.isDisabled())
      const geometry=await base.evaluate(p=>{
        const B=x=>p.querySelector(x).getBoundingClientRect(), q=B('.tp-receipt'), i=B('.tp-input'), status=B('.tp-availability')
        return {overflow:p.scrollWidth-p.clientWidth,columns:q.x>i.x && Math.abs(q.y-i.y)<1,width:p.getBoundingClientRect().width, warningAboveFold:status.top>=0&&status.bottom<window.innerHeight}
      })
      assert.ok(geometry.overflow<=1 && geometry.warningAboveFold)
      assert.equal(geometry.columns,!mobile)
      if(!mobile) assert.ok(geometry.width>=680)
      console.log(label,geometry,'correct Base USDC breakdown, no address and disabled pay')
      if (corpus) await page.screenshot({path:join(corpus,`${label}-usdc.png`)})
      await press(base.getByRole('button',{name:/^ETH Native on Base$/i}))
      await cost.getByText('0.001 ETH (≈ $2.00 USD)',{exact:true}).waitFor()
      assert.match(await cost.innerText(),/Play credits added\s+≈ 1\.96/)
      assert.match(await base.innerText(),/Final credit uses the price at confirmation/)
      if (corpus) await page.screenshot({path:join(corpus,`${label}-eth.png`)})
      await press(top.getByRole('button',{name:/^Solana USDC or SOL$/i}))
      await top.locator('.topup-rail .tp-network').getByText('Solana · network not verified',{exact:true}).waitFor()
      assert.ok(await top.getByRole('button',{name:'Top-ups unavailable'}).isDisabled())
      assert.equal(await pane.locator('.topup-qr,.topup-addr').count(),0)
      await press(top.getByRole('button',{name:/^Base Mainnet · USDC or ETH$/i}))
      if (checker==='retry') {
        await press(base.getByRole('button',{name:'Check again'}))
        await page.waitForFunction(()=>!document.querySelector('.tp-base-quote .topup-go').disabled)
        assert.equal(operatorHits,2)
        // Never click even a mock-enabled payment action.
      }
    }
    assert.equal(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).ledger,SAVE_KEY),85)
    assert.deepEqual(outbound,[])
    assert.deepEqual(walletMethods.filter(m=>moneyMethods.test(m)),[])
    assert.deepEqual(errs,[])
    console.log('PASS',label)
  } catch(e) { console.log('page errors:',errs); if(corpus) await page.screenshot({path:join(corpus,`${label}-failed.png`)}).catch(()=>{}); throw e }
  finally { await context.close() }
}
try {
  if (process.env.CASE==='desktop') await run(1280,760,'light',false,'retry')
  else if(process.env.CASE==='flat') await run(320,640,'dark',true,'off')
  else await run(390,844,'dark',false,'off')
} finally { await browser.close(); await server.close() }
