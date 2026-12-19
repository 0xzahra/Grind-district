// Local built-game check: fresh guest + real UI, never a real wallet, RPC or DB.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {preview} from 'vite'
import {createSave,SAVE_KEY} from '../src/logic.ts'
const {chromium}=createRequire(import.meta.url)('playwright')
const server=await preview({configFile:false,build:{outDir:process.env.BUILD_DIR||'dist'},preview:{host:'127.0.0.1',port:0}})
const origin='http://127.0.0.1:'+server.httpServer.address().port
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--disable-dev-shm-usage','--mute-audio']})
try{for(const [width,height,theme] of [[320,660,'dark'],[1280,800,'light']].filter(row=>!process.env.WIDTH||row[0]===Number(process.env.WIDTH))){
 const cx=await browser.newContext({viewport:{width,height},serviceWorkers:'block',reducedMotion:'reduce'})
 const writes=[],errs=[]
 await cx.route('**/*',r=>{const req=r.request(),u=new URL(req.url());if(req.method()!=='GET')writes.push(u.pathname);return u.origin===origin&&req.method()==='GET'&&!u.pathname.startsWith('/api/')?r.continue():r.abort()})
 await cx.routeWebSocket('**/*',ws=>ws.close())
 await cx.addInitScript(({key,save,theme})=>{
   localStorage.setItem('gd.voices','off');localStorage.setItem('gd.ui',theme);localStorage.setItem(key,JSON.stringify(save))
   const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){return t.startsWith('webgl')?null:get.call(this,t,...a)}
   window.deskPractices=[];window.addEventListener('gd:recap-practice',e=>window.deskPractices.push(e.detail))
 },{key:SAVE_KEY,save:{...createSave(),ledger:16.25},theme})
 const p=await cx.newPage();p.setDefaultTimeout(30000);p.on('pageerror',e=>errs.push(e.message))
 await p.goto(origin,{waitUntil:'domcontentloaded'});await p.locator('#play').click();await p.getByRole('button',{name:/18\+.*Full city/}).click();await p.locator('#cc-playground').click()
 const lab=p.locator('.gd-lab[open]'),picker=lab.getByRole('combobox',{name:'Choose a playground'}),ws=p.locator('.pws[open]').last(),btn=name=>ws.getByRole('button',{name,exact:true}),line=ws.locator('.pws-status')
 assert.deepEqual(await picker.locator('option').evaluateAll(x=>x.map(n=>n.value)),['risk','wallet','marketplace','token','agents','vibeCoding','daos','brand','scams','airdrops','p2p','arbitrage','contracts'])
 const text='Practice only · Play money'
 assert.equal(await lab.locator('.gd-lab-head .gd-practice-badge').innerText(),text)
 const open=async(key)=>{await picker.selectOption(key);await ws.waitFor();assert(await ws.evaluate(e=>e.scrollWidth<=e.clientWidth+1),'no horizontal scroll');assert.equal(await ws.locator('header .gd-practice-badge').innerText(),text)}
 const close=async()=>{const x=btn('Close');if(width>=700){await x.focus();await x.press('Enter')}else await x.click();await p.waitForFunction(()=>!document.querySelector('.pws'));assert(await picker.evaluate(e=>e===document.activeElement))}
 await open('wallet');await btn('Receive').click();await btn('Claim sample incoming payment').click();await btn('Claim sample incoming payment').click();assert.match(await line.innerText(),/already settled/)
 await btn('Connected apps').click();await btn('Connect practice app').click();await btn('Set spend cap').click();await btn('Disconnect app').click();assert.match(await line.innerText(),/does not revoke/)
 await btn('Send').click();await ws.getByRole('combobox',{name:/sample recipient/}).selectOption('Campus bookstore')
 await ws.getByRole('spinbutton',{name:'Amount in demo credits'}).fill('3')
 await btn('Review transfer').click();await btn('Confirm demo send').click();assert.match(await line.innerText(),/Campus bookstore/)
 await btn('Cold wallet').click();await btn('Swap sample kit').click();await btn('Accept kit').click();assert.match(await line.innerText(),/Do not use/)
 await btn('Swap sample kit').click();await btn('Accept kit').click();await btn('Review on training device').click();for(let i=0;i<4;i++)await btn('Match').click();await btn('Confirm demo approval on device').click();await btn('Return practice approval to computer').click();assert.match(await line.innerText(),/Reviewed on the device/);await close()
 await open('marketplace');await btn('Inspect · $8.00').click();await btn('Confirm practice purchase').click();assert.match(await line.innerText(),/Indigo square added/)
 await ws.getByRole('button',{name:'List for sale'}).first().click();assert.match(await line.innerText(),/No buyer yet/);await close()
 await open('marketplace');await btn('Owned · view').click();assert.match(await ws.innerText(),/\$8\.25/);await btn('View my inventory').click();await btn('Cancel Sample street pass listing').click();await close()
 await lab.getByRole('button',{name:'Technical',exact:true}).click();await open('contracts')
 await ws.getByRole('combobox',{name:'Recipient'}).selectOption('Different sample address');await btn('Inspect transaction').click();assert.match(await line.innerText(),/mismatch/)
 await ws.getByRole('combobox',{name:'Recipient'}).selectOption('Exercise contract');await btn('Inspect transaction').click();assert.match(await line.innerText(),/Decoded set\(7\)/)
 await btn('Solana · Rust').click();await ws.getByRole('combobox',{name:'Counter value'}).selectOption('42');assert.match(await ws.locator('code').innerText(),/01 2a 00/);await btn('Read instruction').click();assert.match(await line.innerText(),/42/);await close()
 await open('token');await btn('Build a launchpad rule template').click()
 await ws.getByLabel('Code example').selectOption('Solana · Rust');await btn('Prepare local template').click()
 await btn('Try issuing demo units').click();assert.match(await ws.innerText(),/28 units to the community/)
 await ws.getByLabel('Units to issue').fill('41');await btn('Try issuing demo units').click();assert.match(await ws.innerText(),/Request declined/)
 await btn('Back to token creation').click();await btn('Explore the contract coding path').click();assert.equal(await p.locator('.pws[open]').count(),2);await btn('Close').click();await p.waitForFunction(()=>document.querySelectorAll('.pws[open]').length===1);await close()
 await lab.getByRole('tab',{name:'DeFi',exact:true}).click();assert.match(await lab.locator('.gd-trading-hub').innerText(),/Liquidity pools/);await open('p2p');await btn('Verify settled funds in your own bank app').click();await btn('Release play-money escrow').click();assert.match(await line.innerText(),/escrow/);await close();await open('arbitrage');await btn('Run net-spread check').click();assert.match(await line.innerText(),/spread|costs/);await close()
 assert.equal(await p.evaluate(k=>JSON.parse(localStorage.getItem(k)).ledger,SAVE_KEY),16.25);assert.deepEqual(writes.filter(k=>k!=='/api/track'),[]);assert.deepEqual(errs,[])
 assert.deepEqual(await p.evaluate(()=>window.deskPractices),['wallet','wallet','nfts','contracts','contracts','token','p2p','arbitrage'])
 console.log('PASS',width,theme,'real guest UI: directory → paper hot/cold wallet, marketplace/inventory, token → nested contracts, ABI/Rust, P2P; city ledger unchanged.')
 await cx.close()
}}finally{await browser.close();server.httpServer.closeAllConnections();await new Promise(r=>server.httpServer.close(r))}
