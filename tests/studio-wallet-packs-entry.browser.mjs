// Actual playable Studio city; no service calls, no private wallet, payment or persisted purchase.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
import {mkdirSync} from 'node:fs'
const base=process.env.BASE_URL||'http://127.0.0.1:4256'
const dir=process.env.STUDIO_BROWSER_DIR,req=createRequire(import.meta.url),pw=req(dir+'/playwright-core')
const c=(await import(pathToFileURL(dir+'/@sparticuz/chromium/build/index.js').href)).default
const browser=await pw.chromium.launch({executablePath:await c.executablePath(),args:[...c.args,'--use-angle=swiftshader','--enable-webgl','--enable-unsafe-swiftshader','--disable-dev-shm-usage'],headless:true})
mkdirSync('../studio-shots',{recursive:true})
try{
 for(const [w,h] of (process.env.WIDTH?[[Number(process.env.WIDTH),Number(process.env.HEIGHT||844)]]:[[390,844],[1280,800]])){
  const cx=await browser.newContext({viewport:{width:w,height:h},isMobile:w<600,hasTouch:w<600,serviceWorkers:'block',reducedMotion:'reduce'})
  const p=await cx.newPage(),errors=[],paymentAttempts=[]
  p.on('pageerror',e=>errors.push(e.message))
  await cx.route('**/*',r=>{const u=new URL(r.request().url());if(u.pathname==='/api/topup-confirm'&&r.request().method()!=='GET')paymentAttempts.push(u.pathname);return u.origin===base&&r.request().method()==='GET'&&!u.pathname.startsWith('/api/')?r.continue():r.abort()})
  await p.addInitScript(()=>{window.__walletSigningCalls=0;Object.defineProperty(window,'ethereum',{value:{request:async()=>{window.__walletSigningCalls++;throw Error('Signing is not allowed in checkout preview')}}})})
  assert.equal((await p.goto(base+'/')).status(),200)
  await p.locator('#play').click()
  await p.getByRole('button',{name:'Continue as guest',exact:true}).evaluate(el=>el.click())
  await p.getByRole('button',{name:/18\+.*Full city/}).evaluate(el=>el.click())
  await p.waitForFunction(()=>performance.getEntriesByName('gd:revealed').length>0,undefined,{timeout:240000})
  assert.equal(await p.evaluate(()=>document.body.classList.contains('flat')),false)
  // The actual wallet shortcut in the city HUD, not a separate fixture.
  await p.locator('.studio-hud-wallet').evaluate(el=>el.click())
  const root=p.locator('#cc-sheet-body')
  await root.locator('.studio-real-wallet').waitFor()
  const before=await root.locator('.wal-big').getAttribute('data-v')
  assert.match(await root.locator('.studio-real-wallet').innerText(),/Sign in/)
  await root.locator('[data-wallet-action="topup"]').evaluate(e=>e.click())
  await root.locator('.studio-buy-packs').waitFor()
  assert.match(await root.locator('.swp-summary').innerText(),/10,000 in-game/)
  assert.equal(await root.locator('.swp-test-ledger').count(),0,'ordinary preview must keep optional testnet checkout disabled')
  await root.getByRole('button',{name:'Review test purchase',exact:true}).evaluate(e=>e.click())
  await root.getByRole('button',{name:'Simulate successful purchase',exact:true}).evaluate(e=>e.click())
  assert.match(await root.locator('.swp-review').innerText(),/No funds moved/)
  assert.equal(await root.locator('.wal-big').getAttribute('data-v'),before)
  assert.equal(await p.evaluate(()=>window.__walletSigningCalls),0)
  assert.deepEqual(paymentAttempts,[]);assert.deepEqual(errors,[])
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),w)
  await root.locator('.studio-buy-packs').scrollIntoViewIfNeeded()
  console.log(w,h,'PASS actual WebGL city wallet, guest pack quote, simulated receipt, saved balance unchanged, no signing or topup request')
  await p.screenshot({path:'../studio-shots/wallet-city-'+w+'.png',timeout:90000})
  await cx.close()
 }
}finally{await browser.close()}
