// Built game at mobile widths, with API writes and remote assets blocked.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'
import { createSave, SAVE_KEY } from '../src/logic.ts'
const { chromium }=createRequire(import.meta.url)('playwright')
const server=await preview({configFile:false,build:{outDir:'dist'},preview:{host:'127.0.0.1',port:0}})
const origin='http://127.0.0.1:'+server.httpServer.address().port
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--disable-dev-shm-usage','--mute-audio']})
try{
  for(const [width,height,theme] of [[320,568,'light'],[390,844,'dark']]){
    const context=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,locale:'en-US',reducedMotion:'reduce',serviceWorkers:'block'})
    try {
      const writes=[],errors=[]
      await context.route('**/*', route=>{
        const req=route.request(),url=new URL(req.url())
        if(req.method()!=='GET')writes.push(req.method()+' '+url.pathname)
        return req.method()==='GET'&&url.origin===origin&&!url.pathname.startsWith('/api/')?route.continue():route.abort()
      })
      await context.routeWebSocket('**/*',socket=>socket.close())
      await context.addInitScript(({theme,key,save})=>{
        localStorage.setItem('gd.ui',theme)
        localStorage.setItem('gd.voices','on')
        window.gdTestUtterances=[]
        speechSynthesis.getVoices=()=>[
          {name:'Samantha Natural',lang:'en-US',localService:false},
          {name:'Installed Voice',lang:'en-GB',localService:true}
        ]
        window.SpeechSynthesisUtterance=class {constructor(text){this.text=text}}
        speechSynthesis.cancel=()=>{}
        speechSynthesis.speak=u=>{
          window.gdTestUtterances.push({text:u.text,name:u.voice?.name})
          setTimeout(()=>u.onstart?.(),5)
          setTimeout(()=>u.onend?.(),15)
        }
        localStorage.setItem(key,JSON.stringify(save))
        const gc=HTMLCanvasElement.prototype.getContext
        HTMLCanvasElement.prototype.getContext=function(t,...args){return t.startsWith('webgl')?null:gc.call(this,t,...args)}
      },{theme,key:SAVE_KEY,save:{...createSave(),ledger:15.75}})
      const page=await context.newPage()
      page.setDefaultTimeout(12000)
      page.on('pageerror',e=>errors.push(e.message))
      await page.goto(origin,{waitUntil:'domcontentloaded'})
      await page.locator('#play').tap()
      await page.getByRole('button',{name:/18\+.*Full city/}).click()
      await page.locator('#cc-playground').tap()
      const home=page.getByRole('dialog',{name:'Playground',exact:true})
      await home.locator('.gd-pg-tile[data-space=trading]').tap()
      await home.getByRole('button',{name:'More trading exercises',exact:true}).tap()
      const lab=page.locator('dialog.gd-lab.gd-lab-standalone[open]')
      const btn=name=>lab.getByRole('button',{name,exact:true})
      const section=name=>lab.getByRole('group',{name,exact:true})
      const shot=async slug=>process.env.CAPTURE_DIR&&page.screenshot({path:process.env.CAPTURE_DIR+'/'+width+'-'+theme+'-'+slug+'.png',animations:'disabled'})
      const hierarchy=async (names)=>{
        const info=await lab.evaluate(d=>{
          const head=d.querySelector('.gd-lab-title'), mode=d.querySelector('.gd-lab-mode-strip'), categories=d.querySelector('.gd-lab-categories')
          const rect=categories.getBoundingClientRect()
          return {
            order:head.nextElementSibling===mode && mode.nextElementSibling===categories && !!categories.nextElementSibling,
            inView:rect.bottom < innerHeight && rect.top>=0,
            buttons:[...categories.querySelectorAll('button')].map(b=>[b.innerText,b.offsetHeight,b.scrollWidth,b.clientWidth]),
          }
        })
        assert.equal(info.order,true)
        assert.equal(info.inView,true,'all four practice categories visible before scrolling')
        assert.deepEqual(info.buttons.map(b=>b[0]),names)
        assert.ok(info.buttons.every(b=>b[1]>=44&&b[2]<=b[3]+2),JSON.stringify(info))
      }
      assert.equal(await lab.getByRole('heading',{level:2}).innerText(),'Trading & DeFi')
      await hierarchy(['Fill risk','Open Chart Lab','Research a token','Order book vs pool'])
      await shot('trading')
      await lab.getByText('Which mode should I pick?',{exact:true}).tap()
      assert.equal(await lab.getByText(/a full practice path/).isVisible(),true)
      assert.equal(await lab.getByText(/New to Web3\?/).isVisible(),true)
      await lab.getByText('Which mode should I pick?',{exact:true}).tap()
      const mentor=lab.locator('.gd-coach')
      assert.match(await mentor.locator('.gd-coach-copy').textContent(),/practice trade lose/)
      const before=await page.evaluate(()=>window.gdTestUtterances.length)
      const risk=section('Playground mode')
      await risk.getByRole('button',{name:'Technical',exact:true}).tap()
      assert.equal(await risk.getByRole('button',{name:'Technical',exact:true}).getAttribute('aria-pressed'),'true')
      assert.equal(await lab.getByRole('spinbutton',{name:'Units',exact:true}).isVisible(),true)
      assert.equal(await lab.getByRole('slider',{name:'Units',exact:true}).isVisible(),false)
      assert.match(await mentor.locator('.gd-coach-copy').textContent(),/exact unit count/)
      assert.equal(await page.evaluate(()=>window.gdTestUtterances.length),before,'mode changes do not speak')
      await mentor.getByRole('button',{name:'Replay Zahra’s voice',exact:true}).tap()
      await page.waitForFunction(n=>window.gdTestUtterances.length>n,before,{timeout:3000})
      const utterances=await page.evaluate(()=>window.gdTestUtterances)
      assert.equal(utterances.length,before+1)
      assert.deepEqual(utterances.at(-1),{
        text:'Enter an exact unit count. Compare size times exit distance with the loss limit.',
        name:'Installed Voice'
      })
      for(const [launch,name,close] of [
        ['Open Chart Lab','Chart Lab','Close Chart Lab'],['Research a token','Token research','Close'],
        ['Order book vs pool','Order book vs pool','Close'],
      ]){
        await btn(launch).tap()
        const activity=page.getByRole('dialog',{name,exact:true})
        await activity.waitFor()
        if (launch==='Open Chart Lab') {
          const ytd=activity.getByRole('button',{name:'YTD',exact:true})
          await ytd.tap()
          assert.equal(await ytd.getAttribute('aria-pressed'),'true')
        }
        if (launch==='Order book vs pool') {
          await activity.getByRole('button',{name:'Liquidity pool',exact:true}).tap()
          await activity.getByRole('button',{name:'20 DIST + $200.00',exact:true}).tap()
          await activity.getByRole('button',{name:'Trader buys DIST',exact:true}).tap()
          await activity.getByRole('button',{name:'Remove my liquidity',exact:true}).tap()
          assert.match(await activity.locator('.gd-pool-position [role=status]').innerText(),/Both assets returned/)
        }
        await activity.getByRole('button',{name:close,exact:true}).click()
        await activity.waitFor({state:'detached'})
        assert.ok(await btn(launch).evaluate(el=>document.activeElement===el))
      }
      const number=lab.getByRole('spinbutton',{name:'Units',exact:true})
      await number.fill('4')
      await lab.getByRole('checkbox',{name:'Tighten the exit from $5 to $2'}).check()
      await btn('Test my plan').tap()
      assert.equal(await btn('Done').isVisible(),true)
      assert.match(await lab.innerText(),/Plan passed/)
      await lab.getByRole('combobox',{name:'Choose a playground',exact:true}).selectOption('agents')
      assert.equal(await lab.getByRole('heading',{level:2}).innerText(),'AI agents & vibe coding')
      await hierarchy(['Plan an agent','Open agent studio','AI evaluation','Test a workflow'])
      await shot('ai')
      assert.equal(await lab.locator('.gd-maker-budget').innerText(),'Practice wallet $15.75')
      await section('Playground mode').getByRole('button',{name:'Technical',exact:true}).tap()
      for(const [launch,headline] of [['AI evaluation','Rank two replies'],['Test a workflow','Campus notice desk']]){
        await btn(launch).tap()
        const ai=page.getByRole('dialog',{name:'AI studio',exact:true})
        await ai.getByRole('heading',{name:headline,exact:true}).waitFor()
        assert.match(await ai.locator('.ai-modes').innerText(),/Hide technical notes/i)
        assert.ok(await ai.locator('code').first().isVisible())
        await ai.getByRole('button',{name:'Close',exact:true}).tap()
        await ai.waitFor({state:'detached'})
        assert.ok(await btn(launch).evaluate(el=>document.activeElement===el))
      }
      await btn('Open agent studio').tap()
      const maker=page.getByRole('dialog',{name:'Agent studio',exact:true})
      await maker.getByRole('button',{name:'Use example',exact:true}).tap()
      await maker.getByRole('button',{name:'Review agent',exact:true}).tap()
      await maker.getByRole('button',{name:'Create agent · $2.00',exact:true}).tap()
      await maker.getByRole('button',{name:'Finish without a token',exact:true}).tap()
      await maker.waitFor({state:'detached'})
      assert.equal(await lab.locator('.gd-maker-budget').innerText(),'Practice wallet $13.75')
      assert.equal(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).ledger,SAVE_KEY),15.75)
      assert.deepEqual(writes.filter(s=>!s.endsWith('/api/track')),[])
      assert.deepEqual(errors,[])
      console.log('PASS built game',width,theme,'top mode strip, both activity pickers, five direct workshops and ungraded fill plan')
    }finally{await context.close()}
  }
}finally{await browser.close();server.httpServer.closeAllConnections();await new Promise(r=>server.httpServer.close(r))}
