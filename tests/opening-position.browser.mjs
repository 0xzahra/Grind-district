// Built first screen in compact / wide viewports. Never connect to real APIs.
// Run with NODE_PATH pointing to Playwright and CHROMIUM_PATH set if needed.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'
import { preview } from 'vite'
import { entryCopy, entryTranslations } from '../src/entryCopy.ts'
import { HAUSA_UI } from '../src/i18nHausa.ts'
const introHeadline='Take your first Web3 class for free inside a game'
const introBody='Take short lessons, practise with play money, and build your in-game CV.'
const introBodyUS='Take short lessons, practice with play money, and build your in-game CV.'
assert.ok(!('product' in entryCopy))
assert.equal(entryCopy.headline,introHeadline)
assert.equal(entryCopy.practice,introBody)
const staticIntro=readFileSync(new URL('../index.html',import.meta.url),'utf8').split('<noscript>').at(-1).split('</noscript>')[0]
assert.ok(staticIntro.includes('<h1>'+introHeadline+'</h1>')&&staticIntro.includes('<p>'+introBody+'</p>'))
assert.doesNotMatch(staticIntro, /A free browser game/i)
const { chromium,webkit }=createRequire(import.meta.url)('playwright')
const engine=process.env.WEBKIT ? webkit : chromium
const browser=await engine.launch(engine===webkit?{executablePath:webkit.executablePath()}:
  {executablePath:process.env.CHROMIUM_PATH,args:['--disable-dev-shm-usage','--mute-audio']})
const server=await preview({configFile:false,build:{outDir:'dist'},preview:{host:'127.0.0.1',port:0}})
const origin='http://127.0.0.1:'+server.httpServer.address().port
try{
  for(const [width,height,theme,language] of [[320,568,'dark','en-GB'],[320,480,'light','en-GB'],[390,844,'light','en-US'],
    [640,360,'dark','fr'],[320,568,'light','ha'],[320,568,'dark','ar'],[390,844,'light','fuv'],[1280,820,'dark','en-GB'],[1440,900,'light','en-GB']]){
    if(process.env.OPENING_LANG && process.env.OPENING_LANG !== language)continue
    const ctx=await browser.newContext({viewport:{width,height},isMobile:width<700,hasTouch:width<700,
      locale:'en-GB',colorScheme:theme,reducedMotion:'reduce',serviceWorkers:'block'})
    try{
      const errors=[]
      await ctx.route('**/*',route=>{
        const req=route.request(),url=new URL(req.url())
        return req.method()==='GET'&&url.origin===origin&&!url.pathname.startsWith('/api/')?route.continue():route.abort()
      })
      await ctx.routeWebSocket('**/*',ws=>ws.close())
      await ctx.addInitScript(({theme,language})=>{
        localStorage.setItem('gd.ui',theme)
        localStorage.setItem('gd.lang',language)
        localStorage.setItem('gd.voices','off')
        // This check verifies the actual entry path on the overhead fallback,
        // not rendering capability or a physical phone GPU.
        const get=HTMLCanvasElement.prototype.getContext
        HTMLCanvasElement.prototype.getContext=function(t,...a){return t.startsWith('webgl')?null:get.call(this,t,...a)}
      },{theme,language})
      const p=await ctx.newPage()
      p.setDefaultTimeout(18000)
      p.on('pageerror',e=>errors.push(e.message))
      await p.goto(origin,{waitUntil:'domcontentloaded'})
      const intro=p.locator('#entry')
      const exact=copy=>language.startsWith('en') ? (language==='en-US'&&copy===entryCopy.practice?introBodyUS:copy)
        : language==='ha' ? HAUSA_UI[copy] : entryTranslations[copy][language]
      const verify=async ()=> {
        for(const [selector,value] of [['.en-head',entryCopy.headline],['.en-sub',entryCopy.practice]]){
          const node=intro.locator(selector)
          await node.waitFor()
          await p.waitForFunction(([q,expected])=>document.querySelector(q)?.textContent===expected,['#entry '+selector,exact(value)])
        }
      }
      await verify()
      assert.equal(await intro.locator('.en-motto,.en-proof,.en-product').count(),0)
      assert.equal(await intro.locator('.en-title + .en-head').count(),1)
      assert.equal(await intro.locator('.en-campus-hero').getAttribute('href'),'/og-city-v9.jpg')
      assert.equal(await intro.locator('.en-campus-hero img').getAttribute('src'),'/og-city-v9.jpg')
      await p.waitForFunction(()=>document.querySelector('#entry .en-campus-hero img')?.naturalWidth===1200)
      assert.equal(await intro.locator('.en-campus-hero img').evaluate(img=>img.naturalHeight),630)
      assert.equal(await p.locator('#menu-poster').evaluate(poster=>getComputedStyle(poster).backgroundImage),'none','Campus photo must be the only welcome picture')
      assert(!/BUILD, EARN|NFT/i.test(await intro.locator('.en-card').innerText()))
      await p.evaluate(()=>document.fonts.ready)
      await p.waitForFunction(()=>document.querySelector('#entry .en-logo')?.naturalWidth>0)
      const fit=await intro.evaluate(el=>{
        const card=el.querySelector('.en-card')
        const copy=['.en-campus-hero','.en-logo','.en-head','.en-sub','#play','.en-demo','.en-guest-note','.en-signin']
        const fixed=['.en-more summary','.en-theme','.en-music','.en-company']
        const boxes=selectors=>selectors.map(sel=>{
          const e=el.querySelector(sel),r=e.getBoundingClientRect()
          return {sel,left:r.left,right:r.right,top:r.top,bottom:r.bottom,height:r.height}
        })
        return {copy:boxes(copy),fixed:boxes(fixed),innerHeight,innerWidth,scroll:card.scrollHeight-card.clientHeight}
      })
      if(process.env.CAPTURE_DIR)await p.screenshot({path:process.env.CAPTURE_DIR+'/'+engine.name()+'-'+width+'x'+height+'-'+theme+'-'+language+'.png',animations:'disabled'})
      assert.ok(fit.copy.concat(fit.fixed).every(r=>r.left>=-1&&r.right<=width+1 && r.top>=-1 && r.bottom<=height+1),JSON.stringify(fit))
      const logoGap=fit.copy.find(r=>r.sel==='.en-head').top-fit.copy.find(r=>r.sel==='.en-logo').bottom
      assert.ok(logoGap>=(height<=420?9:14),`logo should have breathing room before the headline: ${logoGap}px`)
      assert.ok(fit.copy.filter(r=>['#play','.en-demo','.en-signin'].includes(r.sel)).every(r=>r.height>=43.9))
      const bulk=fit.copy.find(r=>r.sel==='.en-signin')
      assert.ok(bulk.bottom < fit.fixed.find(r=>r.sel==='.en-company').top+1,JSON.stringify(fit))
      assert.ok(fit.scroll<=1,'all opening copy should fit without scrolling the guest card: '+JSON.stringify(fit))
      assert.equal(await intro.locator('.en-demo').getAttribute('href'),'/demo')
      assert.match(await p.title(),/A free Web3 learning game/)
      assert.equal(await p.locator('meta[property="og:title"]').getAttribute('content'),'Grind District · Learn it, try it and prove it.')
      assert.match(await p.locator('meta[property="og:image"]').getAttribute('content'),/\/og-city-explore-v1\.jpg$/)
      if(width===320&&theme==='dark'&&language==='en-GB'){
        const b=intro.locator('#play')
        await b.tap()
        const age=p.locator('#age-choice')
        await age.waitFor()
        await age.getByRole('button',{name:/18\+.*Full city/}).tap()
        await p.locator('#menu').waitFor({state:'hidden'})
        assert.equal(await p.evaluate(()=>document.body.classList.contains('flat')),true)
        assert.equal(await p.evaluate(()=>localStorage.getItem('gd-entered-once')),'1')
      }
      assert.deepEqual(errors,[])
      console.log('PASS',engine.name(),width,height,theme,language,'ordered opening copy, '+Math.round(logoGap)+'px logo gap, entry buttons, original share art and no network')
    }finally{await ctx.close()}
  }
}finally{await browser.close();server.httpServer.closeAllConnections();await new Promise(r=>server.httpServer.close(r))}
