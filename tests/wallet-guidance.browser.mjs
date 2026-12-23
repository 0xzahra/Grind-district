// Local Vite build and genuine WebGL2 entry. All service calls are blocked.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { preview } from 'vite'
import { createSave } from '../src/logic.ts'
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || 'playwright')
const app = process.env.GAME_ORIGIN ? null : await preview({ configFile:false, build:{outDir:process.env.BUILD_DIR || 'dist'}, preview:{host:'127.0.0.1',port:0} })
const origin = process.env.GAME_ORIGIN ?? 'http://127.0.0.1:' + app.httpServer.address().port
const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH,proxy:process.env.QA_PROXY?{server:process.env.QA_PROXY}:undefined,args:['--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--enable-webgl','--mute-audio']})
try{
 for (const width of (process.env.TEST_WIDTH ? [Number(process.env.TEST_WIDTH)] : [320,390])) {
  const context = await browser.newContext({viewport:{width,height:width===320?660:844},isMobile:true,hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block'})
  const attempts=[]
  await context.route('**/*',r=>{
    const req=r.request(), u=new URL(req.url())
    if(req.method() !== 'GET') attempts.push(u.pathname)
    if(req.method()==='GET' && u.origin===origin && u.pathname==='/api/track' && u.searchParams.get('op')==='cg-prices') return r.fulfill({contentType:'application/json',body:JSON.stringify({prices:{ethereum:{usd:2000,chg:-2},solana:{usd:100,chg:4},'polygon-ecosystem-token':{usd:.1,chg:1},binancecoin:{usd:500,chg:0},'usd-coin':{usd:.99,chg:-.02}}})})
    return req.method()==='GET' && ((u.origin===origin && !u.pathname.startsWith('/api/')) || u.protocol==='data:' || u.protocol==='blob:') ? r.continue() : r.abort()
  })
  await context.routeWebSocket('**/*',s=>s.close())
  const page=await context.newPage();page.setDefaultTimeout(90000)
  const errors=[];page.on('pageerror',e=>errors.push(e.message))
  const save={...createSave(new Date(),{graphics:'low'}),seenIntro:true,ledger:42.50,posX:0,posZ:25}
  await page.addInitScript(({save,width})=>{
    for(const [k,v] of Object.entries({'gd.tour.v1':'1','gd.introSeen':'1','gd.lite':'on','gd.voices':'off','gd.music':'off','gd.lang':'en-GB','gd.guestId':'wallet-guide-check','gd.ui':width===390?'light':'dark'})) localStorage.setItem(k,v)
    localStorage.setItem('gd.save.v1.guest-wallet-guide-check',JSON.stringify(save))
    window.requestAnimationFrame=cb=>setTimeout(()=>cb(performance.now()),document.getElementById('menu')?.hidden?400:65)
    window.cancelAnimationFrame=id=>clearTimeout(id)
    window.walletRecap=[];window.realWalletCalls=0
    window.addEventListener('gd:recap-practice',e=>window.walletRecap.push(e.detail))
    Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{
      if(width===320) throw new Error('clipboard denied for fixture')
      window.copiedPracticeAddress=text
    }}})
    window.ethereum={request:async()=>{window.realWalletCalls++;throw new Error('A practice wallet must never call a provider')}}
  },{save,width})
  const tap=async control=>{
    await control.waitFor({state:'visible'})
    for(let retry=0;retry<20;retry++){
      const point=await control.evaluate(el=>{
        el.scrollIntoView({behavior:'instant',block:'center',inline:'center'})
        const b=el.getBoundingClientRect(),x=b.x+b.width/2,y=b.y+b.height/2
        return el.contains(document.elementFromPoint(x,y))?{x,y}:null
      })
      if(point){await page.touchscreen.tap(point.x,point.y);return}
      await page.waitForTimeout(100)
    }
    throw new Error('Touch target covered: '+await control.innerText())
  }
  await page.goto(origin,{waitUntil:'load'})
  await page.locator('#play').click()
  const adult=page.getByRole('button',{name:/18\+.*Full city/});if(await adult.isVisible())await adult.click()
  await page.waitForFunction(()=>performance.getEntriesByName('gd:revealed').length)
  assert(await page.evaluate(()=>!document.body.classList.contains('flat')&&!!document.getElementById('view')?.getContext('webgl2')))
  console.log('3D city ready',width)
  const control=page.locator('#cc-playground')
  if(!await control.isVisible()) await tap(page.locator('#rail-toggle'))
  await tap(control)
  const lab=page.locator('.gd-lab[open]')
  await tap(lab.locator('[data-space=wallets]'))
  const ws=page.getByRole('dialog',{name:'Wallets · hot and cold'})
  await ws.waitFor()
  await ws.getByText('CoinGecko market prices',{exact:true}).waitFor()
  await ws.getByText('≈ $40,000.00 simulated',{exact:true}).waitFor()
  assert.match(await ws.locator('.mc-strip').innerText(),/20 SOL/)
  assert.match(await ws.locator('.mc-strip').innerText(),/14 POL/)
  assert.match(await ws.locator('.hw-delta').innerText(),/−/)
  assert.match(await ws.locator('.hw-tokens').innerText(),/USD Coin/)
  const button=name=>ws.getByRole('button',{name,exact:true})
  const prepare=async()=>tap(button('Review on training device'))
  const cue=ws.locator('.wpk-next'), note=ws.locator('.pws-status')
  const badge=ws.getByText('Practice only · Play money',{exact:true})
  assert(await badge.isVisible())
  const header=await ws.evaluate(shell=>{
    const h=shell.querySelector(':scope > header'), title=h.querySelector('h2')
    const luminance=color=>color.match(/\d+(?:\.\d+)?/g).slice(0,3).map(Number).map(x=>x/255)
      .map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4).reduce((value,x,i)=>value+x*[.2126,.7152,.0722][i],0)
    const a=luminance(getComputedStyle(title).color),b=luminance(getComputedStyle(h).backgroundColor)
    return {ratio:(Math.max(a,b)+.05)/(Math.min(a,b)+.05),width:h.getBoundingClientRect().width,available:shell.clientWidth}
  })
  assert(header.ratio>=4.5 && Math.abs(header.width-header.available)<=2,JSON.stringify(header))
  console.log('PASS Wallet header contrast and span',width,header.ratio.toFixed(1))

  assert(await ws.evaluate(e=>e.scrollWidth<=e.clientWidth+1))
  assert.match(await cue.innerText(),/copy the fake receive address/i)
  assert.equal(await button('Copy practice address').getAttribute('data-next'),'true')
  if(process.env.SCREENSHOTS_DIR) await page.screenshot({path:join(process.env.SCREENSHOTS_DIR,`wallet-hot-${width}.png`)})
  await tap(button('Copy practice address'))
  const address=ws.getByRole('textbox',{name:'Fake training receive address'})
  assert.equal(await address.inputValue(),'gd-demo:campus-wallet:01')
  if(width===320){
    await button('Practice address selected').waitFor()
    assert.deepEqual(await address.evaluate(e=>[e.selectionStart,e.selectionEnd,e.value]),[0,'gd-demo:campus-wallet:01'.length,'gd-demo:campus-wallet:01'])
  }else{
    await button('Practice address copied').waitFor()
    assert.equal(await page.evaluate(()=>window.copiedPracticeAddress),'gd-demo:campus-wallet:01')
  }
  await tap(ws.getByText('Show demo QR',{exact:true}))
  const qr=ws.getByRole('img',{name:'Training QR for the fake receive address'})
  assert.match(await qr.getAttribute('src'),/^data:image\/svg\+xml/)
  assert(await badge.isVisible())
  assert.equal(await button('Claim sample incoming payment').getAttribute('data-next'),'true')
  await tap(button('Claim sample incoming payment'))
  assert.match(await note.innerText(),/5 demo credits/)
  assert.equal(await ws.locator('.wpk-amount').innerText(),'25')
  await tap(button('Claim sample incoming payment'))
  assert.match(await note.innerText(),/already settled/)
  await tap(button('Send'))
  const who=ws.getByRole('combobox',{name:/sample recipient/}), amount=ws.getByRole('spinbutton',{name:'Amount in demo credits'})
  assert.equal(await who.locator('..').getAttribute('data-next'),'true')
  await who.selectOption('Campus bookstore')
  assert.equal(await amount.locator('..').getAttribute('data-next'),'true')
  await amount.fill('26');await tap(button('Review transfer'))
  assert.match(await note.innerText(),/whole amount from 1 to 25/)
  await amount.fill('3')
  assert.equal(await button('Review transfer').getAttribute('data-next'),'true')
  await tap(button('Review transfer'))
  assert.equal(await ws.locator('.wpk-amount').innerText(),'25')
  assert.match(await ws.locator('.wpk-card').innerText(),/Simulated fee\s*0 ETH/)
  await tap(button('Confirm demo send'))
  await ws.getByText('Sent to Campus bookstore',{exact:true}).waitFor()
  assert.equal(await ws.locator('.wpk-amount').innerText(),'22')
  const pocket=ws.locator('.wpk-pockets')
  const switchTo=async(name,value)=>{await tap(pocket.locator('summary'));await pocket.getByRole('combobox',{name}).selectOption(value)}
  await switchTo('Practice network','Demo Harbor')
  assert.equal(await ws.locator('.wpk-amount').innerText(),'20')
  await switchTo('Practice account','Studio')
  await tap(button('Send'))
  await ws.getByRole('combobox',{name:'Asset to send'}).selectOption('LAB')
  assert.equal(await ws.locator('.wpk-amount').innerText(),'8')
  await who.selectOption('Art studio');await amount.fill('8');await tap(button('Review transfer'))
  assert.match(await note.innerText(),/1 to 7/)
  await amount.fill('7');await tap(button('Review transfer'))
  assert.match(await ws.locator('.wpk-card').innerText(),/Simulated fee\s*1 USDC/)
  await tap(button('Confirm demo send'));assert.equal(await ws.locator('.wpk-amount').innerText(),'0')
  await switchTo('Practice account','Campus');await switchTo('Practice network','Demo Base');await switchTo('Practice asset','DEMO')
  assert.equal(await ws.locator('.wpk-amount').innerText(),'22')
  await tap(button('Connected apps'))
  await tap(button('Connect practice app'));await tap(button('Set spend cap'));await tap(button('Disconnect app'))
  assert.match(await note.innerText(),/does not revoke/)
  await tap(button('Revoke cap'))
  assert.match(await ws.innerText(),/Spend cap: 0/)
  await tap(button('Cold wallet'))
  await tap(button('Swap sample kit'));await tap(button('Accept kit'))
  assert.match(await note.innerText(),/Do not use them/)
  assert.equal(await button('Reject kit').getAttribute('data-next'),'true')
  await tap(button('Reject kit'));await tap(button('Swap sample kit'));await tap(button('Accept kit'))
  await tap(ws.getByText('Check a sample app',{exact:true}));await tap(button('Inspect a look-alike app'))
  assert.equal(await button('Review on training device').count(),0)
  await tap(button('Discard fake app'));await prepare()
  const device=ws.locator('.wpk-hardware'), screen=ws.locator('.wpk-screen')
  const confirm=button('Confirm demo approval on device')
  const zero=async()=>{assert(await confirm.isDisabled());assert.equal(await button('Return practice approval to computer').count(),0)}
  const matches=async()=>{
    for (const field of ['Network','Recipient','Amount','Network fee']){
      assert.match(await screen.innerText(),new RegExp(field,'i'))
      await zero()
      await tap(button('Match'))
    }
    assert(await confirm.isEnabled())
  }
  assert.match(await device.innerText(),/GRIND KEY · 01/)
  assert.match(await screen.innerText(),/Demo Base/)
  assert(await device.evaluate(e=>e.getBoundingClientRect().width<=268))
  assert(await ws.evaluate(e=>[...e.querySelectorAll('.wpk-switch button,.wpk-physical button,.wpk-card button')].every(n=>n.getBoundingClientRect().height>=44)))
  if(process.env.SCREENSHOTS_DIR) await page.screenshot({path:join(process.env.SCREENSHOTS_DIR,`wallet-cold-${width}.png`)})
  for(let i=0;i<4;i++){await tap(button('Next check'));await zero()} // browsing is not approval
  await tap(button('Mismatch')) // wrong when network matches
  await zero()
  assert.match(await note.innerText(),/Approval stays locked/)
  assert.equal(await button('Match').count(),0)
  await tap(button('Retry comparison'))
  assert.match(await screen.innerText(),/1\/4/)
  await tap(ws.getByText('Change training sample',{exact:true}))
  await tap(button('Try amount mismatch'))
  await tap(button('Match'));await tap(button('Match'))
  assert.match(await screen.innerText(),/8 DEMO/)
  assert.match(await ws.locator('.wpk-request').innerText(),/3 DEMO/)
  await tap(button('Match')) // deliberately wrong: 8 does not match 3
  await zero();assert.match(await note.innerText(),/Approval stays locked/)
  await tap(button('Retry comparison'));await tap(button('Match'));await tap(button('Match'))
  await tap(button('Mismatch'))
  await zero();assert.match(await note.innerText(),/Good catch/)
  await tap(button('Reject request on device'));await tap(button('Accept kit'));await prepare()
  await matches()
  await tap(button('Hot wallet'));await tap(button('Cold wallet'));await tap(button('Accept kit'));await prepare()
  await zero() // switching wallets invalidates even an entirely matched request
  await matches()
  await tap(confirm);await tap(button('Return practice approval to computer'))
  await ws.getByText('Offline review complete',{exact:true}).waitFor()
  assert.match(await note.innerText(),/not a signed or broadcast transaction/)
  await tap(button('Close'));await tap(lab.getByRole('button',{name:'Close',exact:true}))
  const boutique=page.locator('#nav-boutique')
  if(!await boutique.isVisible()) await tap(page.locator('#rail-toggle'))
  await tap(boutique)
  await tap(page.getByRole('button',{name:'Gadgets',exact:true}))
  await tap(page.getByRole('button',{name:'Try cold wallet',exact:true}))
  await ws.getByText('Factory setup',{exact:true}).waitFor()
  assert.equal(await button('Cold wallet').getAttribute('aria-pressed'),'true')
  await tap(button('Accept kit'));await prepare();await matches();await tap(confirm);await tap(button('Return practice approval to computer'))
  assert.deepEqual(await page.evaluate(()=>window.walletRecap),['wallet','wallet','wallet']) // Gadgets does not add new activity
  assert.equal(await page.evaluate(()=>window.realWalletCalls),0)
  const remaining=await page.evaluate(()=>JSON.parse(localStorage.getItem('gd.save.v1.guest-wallet-guide-check')))
  assert.equal(remaining.ledger,42.50)
  assert.deepEqual(remaining.ownedVehicles??[],save.ownedVehicles??[])
  assert.deepEqual(attempts.filter(path=>path!=='/api/track'),[])
  assert.deepEqual(errors,[])
  console.log('PASS',width,'guided fake receive/send, app permissions, hardware approval and tamper checks, no data/wallet writes from Gadgets')
  await context.close()
 }
}finally{await browser.close();if(app){app.httpServer.closeAllConnections();await new Promise(r=>app.httpServer.close(r))}}
