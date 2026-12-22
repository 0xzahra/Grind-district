import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
import {mkdirSync} from 'node:fs'
const dir=process.env.STUDIO_BROWSER_DIR,req=createRequire(import.meta.url),pw=req(dir+'/playwright-core')
const c=(await import(pathToFileURL(dir+'/@sparticuz/chromium/build/index.js').href)).default
const browser=await pw.chromium.launch({executablePath:await c.executablePath(),args:[...c.args,'--disable-dev-shm-usage'],headless:true})
const base=process.env.BASE_URL||'http://127.0.0.1:4255'
mkdirSync('../studio-shots',{recursive:true})
try{
 for(const [w,h,theme] of [[320,720,'light'],[390,844,'light'],[390,844,'dark'],[1280,800,'light']]){
  const p=await browser.newPage({viewport:{width:w,height:h},isMobile:w<600,hasTouch:w<600})
  const external=[],errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.route('**/*',r=>{if(new URL(r.request().url()).origin===base&&r.request().method()==='GET')return r.continue();external.push(r.request().method()+' '+r.request().url());return r.abort()})
  await p.goto(base+'/tools/studio-shots/wallet-packs-test.html')
  await p.waitForFunction(()=>document.body.dataset.qaReady==='true')
  await p.evaluate(x=>document.documentElement.dataset.ui=x,theme)
  const rpc=await p.evaluate(()=>window.qaReadOnlyRpc())
  assert.deepEqual(rpc.balances,{usdc:'15.3',eth:'0.0024'})
  assert.equal(rpc.mismatch,true);assert.equal(rpc.requests.length,2)
  assert.deepEqual(rpc.requests.map(x=>x.method).sort(),['eth_call','eth_getBalance'])
  assert(rpc.requests.every(x=>x.url==='https://mainnet.base.org'))
  const funds=p.locator('.swp-funds');assert.match(await funds.innerText(),/—/)
  await p.getByRole('button',{name:'Check balances'}).click();await p.getByText('15.30',{exact:true}).waitFor()
  assert.match(await funds.innerText(),/0.0024/)
  await p.getByRole('button',{name:'Receive crypto'}).click();await p.getByText('Your own Base deposit address').waitFor()
  assert.match(await p.locator('.swp-receive').innerText(),/0x0000000000000000000000000000000000000123/)
  await p.getByRole('button',{name:'Receive crypto'}).click()
  await p.getByRole('button',{name:'Buy game balance',exact:true}).click()
  const summary=p.locator('.swp-summary')
  assert.match(await summary.innerText(),/5.00 USDC/)
  assert.match(await summary.innerText(),/0.10 USDC/)
  assert.match(await summary.innerText(),/4.90 USDC/)
  assert.match(await summary.innerText(),/10,000 in-game/)
  await p.locator('[data-pack="2500"]').click();assert.match(await summary.innerText(),/50,000 in-game/)
  await p.getByRole('button',{name:'External Base wallet'}).click()
  await p.getByRole('button',{name:'Review test purchase'}).click()
  await p.getByRole('button',{name:'Simulate successful purchase'}).click()
  assert.match(await p.locator('.swp-review').innerText(),/No funds moved/)
  assert.equal(await p.locator('#play-money').innerText(),'In-game balance: $89.00 · Play money only')
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),w)
  assert.deepEqual(external,[]);assert.deepEqual(errors,[])
  await p.screenshot({path:'../studio-shots/wallet-packs-'+w+'-'+theme+'.png',fullPage:true})
  console.log(w,theme,'PASS distinct real and game balances, test-only purchase, inclusive fee, zero external requests, no saved balance mutation')
  await p.close()
 }
}finally{await browser.close()}
