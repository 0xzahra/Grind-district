// Test the actual guest entry and Control Centre. Block all APIs, remote URLs,
// WebSockets, wallets and chain providers; no production records are used.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'
import { createSave, SAVE_KEY } from '../src/logic.ts'
const { chromium }=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH||'playwright')
const server=await preview({configFile:false,build:{outDir:'dist'},preview:{host:'127.0.0.1',port:0}})
const origin='http://127.0.0.1:'+server.httpServer.address().port
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--disable-dev-shm-usage','--mute-audio']})
try {
 for(const [width,height,theme] of [[390,844,'light'],[320,640,'dark']]){
  if(process.env.PG_SYNC_WIDTH&&width!==Number(process.env.PG_SYNC_WIDTH))continue
  const ctx=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,locale:'en-US',reducedMotion:'reduce',serviceWorkers:'block'})
  try{
   const errors=[],net=[]
   await ctx.route('**/*',r=>{
    const req=r.request(),u=new URL(req.url());
    if(req.method()==='GET'&&u.origin===origin&&!u.pathname.startsWith('/api/'))return r.continue()
    net.push([u.origin,u.pathname,req.method()]);return r.abort()
   })
   await ctx.routeWebSocket('**/*',s=>s.close())
   await ctx.addInitScript(({key,theme,save})=>{
    for(const [k,v] of Object.entries({'gd.ui':theme,'gd.guest.path':'city','gd.voices':'off','gd.music':'off','gd.lang':'en-GB'}))
      localStorage.setItem(k,v)
    localStorage.setItem(key,JSON.stringify(save))
    sessionStorage.setItem('gd.guest.path','city')
    const gc=HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext=function(t,...a){return t.startsWith('webgl')?null:gc.call(this,t,...a)}
   },{key:SAVE_KEY,theme,save:{...createSave(),ledger:15.75}})
   const p=await ctx.newPage();p.setDefaultTimeout(13000);p.on('pageerror',e=>errors.push(e.message))
   await p.goto(origin,{waitUntil:'domcontentloaded'})
   await p.locator('#play').tap()
   const adult=p.getByRole('button',{name:/18\+.*Full city/})
   if(await adult.isVisible())await adult.tap()
   await p.locator('#menu').waitFor({state:'hidden'})
   const launch=p.locator('#cc-playground')
   if(!await launch.isVisible())await p.locator('#rail-toggle').tap()
   await launch.tap()
   const home=p.getByRole('dialog',{name:'Playground',exact:true})
   const badge=async d=>{
    await d.waitFor()
    assert.match(await d.innerText(),/Practice only\s*·\s*Play money/)
    const box=await d.boundingBox()
    assert(box&&box.x>=-1&&box.x+box.width<=width+1,'Dialog fits screen '+JSON.stringify(box))
   }
   const close=async (d,name)=>{await d.getByRole('button',{name,exact:true}).tap();await d.waitFor({state:'detached'})}
   const tile=id=>home.locator('.gd-pg-tile[data-space="'+id+'"]')
   await badge(home)
   assert.equal(await home.locator('.gd-pg-tile').count(),13)
   assert.equal(await home.getByText('InfoFi',{exact:true}).count(),0)
   await home.locator('.gd-pg-feature').filter({hasText:'Chart Lab'}).tap()
   const chart=p.getByRole('dialog',{name:'Chart Lab',exact:true})
   await badge(chart)
   const ytd=chart.getByRole('button',{name:'YTD',exact:true})
   await ytd.tap()
   assert.equal(await ytd.getAttribute('aria-pressed'),'true')
   await chart.getByRole('button',{name:'Bar Replay',exact:true}).tap()
   const step=chart.getByRole('button',{name:'Step',exact:true})
   await step.tap()
   assert.match(await chart.locator('.cl-rb-status').innerText(),/Bar|\/|Open|High/i)
   await close(chart,'Close Chart Lab')

   await tile('trading').tap()
   await home.getByRole('button',{name:'Open Spot desk',exact:true}).tap()
   const exchange=p.getByRole('dialog',{name:'Spot and Perps Practice Lab',exact:true})
   await badge(exchange)
   await close(exchange,'Close trading lab')
   await home.getByRole('tab',{name:'Perps',exact:true}).tap()
   await home.getByRole('button',{name:'Open Perps desk',exact:true}).tap()
   await badge(exchange)
   await exchange.getByLabel('Practice leverage').waitFor()
   await close(exchange,'Close trading lab')
   await home.getByRole('tab',{name:'DeFi',exact:true}).tap()
   await home.getByRole('button',{name:'Open DeFi desk',exact:true}).tap()
   const defi=p.getByRole('dialog',{name:'DeFi Practice Lab',exact:true})
   await badge(defi)
   for(const label of ['Liquidity','Staking','Lending'])await defi.getByRole('tab',{name:new RegExp(label,'i')}).count().then(n=>assert(n>0,label))
   await close(defi,'Close DeFi lab')
   await home.getByRole('button',{name:/All spaces/}).tap()

   await tile('wallets').tap()
   const wallet=p.getByRole('dialog',{name:'Wallets · hot and cold',exact:true})
   await badge(wallet)
   assert.equal(await wallet.getByRole('group',{name:'Multichain portfolio'}).getByRole('button').count(),6)
   await wallet.getByRole('button',{name:'Switch to Solana practice network'}).tap()
   assert.equal(await wallet.getByRole('button',{name:'Switch to Solana practice network'}).getAttribute('aria-pressed'),'true')
   await wallet.getByRole('button',{name:'Cold wallet',exact:true}).tap()
   assert.equal(await wallet.getByRole('button',{name:'Cold wallet',exact:true}).getAttribute('aria-pressed'),'true')
   await wallet.getByRole('button',{name:'Multisig',exact:true}).tap()
   await wallet.getByRole('button',{name:'Propose transfer',exact:true}).tap()
   const execute=wallet.getByRole('button',{name:'Execute proposal 1',exact:true})
   assert(await execute.isDisabled(),'one signer is not enough')
   await wallet.getByRole('button',{name:/Approve proposal 1 as Co-Founder/}).tap()
   assert(await execute.isEnabled(),'two authorised play signers')
   await execute.tap()
   assert.match(await wallet.locator('.ms-history').innerText(),/Executed:/)
   await close(wallet,'Close')

   await tile('nft').tap()
   const nft=p.getByRole('dialog',{name:'NFT Marketplace',exact:true})
   await badge(nft)
   await close(nft,'Close')

   await tile('launchpad').tap()
   await home.getByRole('button',{name:'Short coding path',exact:true}).tap()
   const token=p.getByRole('dialog',{name:'Token Studio, Token Creation and Tokenomics',exact:true})
   await badge(token)
   assert(await token.locator('.tk-code').first().evaluate(e=>e.scrollWidth<=e.clientWidth+2),'snippet wraps on phone')
   await close(token,'Close Token Studio')
   await home.getByRole('button',{name:/All spaces/}).tap()

   await tile('brand').tap()
   const brandAction=home.getByRole('button',{name:'Practise formatting a post',exact:true})
   await brandAction.tap()
   const brand=p.getByRole('dialog',{name:'Profile & Social Media / Personal Brand',exact:true})
   await badge(brand)
   await close(brand,'Close')
   assert(await brandAction.evaluate(e=>document.activeElement===e),'preview exercise restores focus')
   await home.getByRole('button',{name:'Close',exact:true}).tap()
   await home.waitFor({state:'detached'})
   assert.deepEqual(errors,[])
   console.log('PASS',width,'Chart, Spot, Perps, DeFi, Multichain/Cold/Multisig, NFT, Token Studio, preview Brand; isolated browser requests',net.length)
  } finally {await ctx.close()}
 }
} finally {
 await browser.close();server.httpServer.closeAllConnections();await server.close()
}
