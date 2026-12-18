// Browser fixture: the production chart module with city CSS, no network.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { createServer } from 'vite'
import { chartPairs, classroomTape, chartCandles, replayEnd } from '../src/chartLabData.ts'
const { chromium,webkit }=createRequire(import.meta.url)('playwright')
const browserKind = process.env.WEBKIT ? webkit : chromium
const server=await createServer({configFile:false,server:{host:'127.0.0.1',port:0,hmr:false}})
await server.listen()
const origin='http://127.0.0.1:'+server.httpServer.address().port
const browser=await browserKind.launch(browserKind===webkit?{executablePath:webkit.executablePath()}:
  {executablePath:process.env.CHROMIUM_PATH,args:['--disable-dev-shm-usage']})
try {
  for (const [width,height,theme] of [[320,568,'light'],[390,844,'dark'],[1280,820,'light']]) {
    const context = await browser.newContext({viewport:{width,height},isMobile:width<700,hasTouch:width<700,reducedMotion:'reduce',serviceWorkers:'block'})
    try {
      const seen=[]
      await context.route('**/*',r=>{
        const req=r.request(),url=new URL(req.url())
        if(req.method()!=='GET'||url.origin!==origin||url.pathname.startsWith('/api/')) {
          seen.push(req.method()+' '+url.pathname)
          return r.abort()
        }
        if(url.pathname==='/test-charts')return r.fulfill({contentType:'text/html',body:
          '<!doctype html><meta charset="UTF-8"><meta name="viewport" content="width=device-width"><button>Chart Lab fixture</button>'})
        return r.continue()
      })
      const page=await context.newPage()
      page.setDefaultTimeout(10000)
      page.on('pageerror',e=>seen.push(e.message))
      await page.goto(origin+'/test-charts')
      await page.evaluate(async theme=>{
        document.documentElement.dataset.ui=theme
        await import('/src/style.css')
        const {openChartLab}=await import('/src/chartLab.ts')
        document.querySelector('button').onclick=()=>openChartLab()
      },theme)
      const press=loc=>width<700?loc.tap():loc.press('Enter')
      await press(page.getByRole('button',{name:'Chart Lab fixture'}))
      const dialog=page.getByRole('dialog',{name:'Chart Lab',exact:true})
      const btn=name=>dialog.getByRole('button',{name,exact:true})
      const hit=name=>press(btn(name))
      const money=n=>n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})
      const details=sel=>dialog.locator(sel)
      const check=async label=>{
        const errors=await dialog.evaluate(d=>{
          const r=d.getBoundingClientRect()
          return {
            outside:r.width>innerWidth || r.height>innerHeight,
            spill:[d,...d.querySelectorAll('.cl-scroll,.cl-candle-label,.cl-oh>div,.cl-chart,.cl-market,button')]
              .filter(n=>n.getClientRects().length && (n.scrollWidth>n.clientWidth+2 || n.matches('button')&&n.getBoundingClientRect().height<43.9))
              .map(n=>[n.className,n.textContent])
          }
        })
        assert.deepEqual(errors,{outside:false,spill:[]},label)
        if(process.env.CAPTURE_DIR)await page.screenshot({path:process.env.CAPTURE_DIR+'/'+browserKind.name()+'-'+width+'-'+label+'.png'})
      }
      assert.match(await details('.cl-replay .cl-source').innerText(),/Synthetic/)
      assert.equal(await dialog.locator('.cl-head .cl-practice').innerText(),'Practice only · Play money')
      const frameBar=details('.cl-frames')
      assert.deepEqual(await frameBar.getByRole('button').allInnerTexts(),['1m','5m','15m','1h','4h','1D','1W','1M','YTD'])
      const metrics=await frameBar.evaluate(e=>({
        scroll:e.scrollWidth,client:e.clientWidth,rowTops:new Set([...e.children].map(b=>b.getBoundingClientRect().top)).size,
        direction:getComputedStyle(e).overflowX,height:e.getBoundingClientRect().height
      }))
      assert.equal(metrics.rowTops,1)
      assert.equal(metrics.direction,'auto')
      assert.ok(metrics.height<=61)
      if(width<700){
        assert.ok(metrics.scroll>metrics.client)
        if(browserKind===chromium){
          const cdp=await context.newCDPSession(page), box=await frameBar.boundingBox()
          const y=Math.round(box.y+box.height/2)
          const dispatch=(type,x)=>cdp.send('Input.dispatchTouchEvent',{
            type,touchPoints:x===undefined?[]:[{x,y,id:0}]
          })
          await dispatch('touchStart',Math.round(box.x+box.width*0.85))
          for(let i=4;i>=1;i--)await dispatch('touchMove',Math.round(box.x+box.width*i/6))
          await dispatch('touchEnd')
          await page.waitForFunction(()=>document.querySelector('.cl-frames').scrollLeft>12)
          assert.equal(await details('.cl-scroll').evaluate(e=>e.scrollTop),0)
          await cdp.detach()
        }
      }
      const range=dialog.getByRole('combobox',{name:'Chart date range'})
      await hit('YTD')
      assert.equal(await range.inputValue(),'YTD')
      assert.equal(await btn('YTD').getAttribute('aria-pressed'),'true')
      assert.equal(await btn('1W').getAttribute('aria-pressed'),'false')
      assert.match(await details('.cl-window').innerText(),/YTD from 1 Jan 2026 · 50 candles · 1w each/)
      await hit('1W')
      assert.equal(await range.inputValue(),'')
      assert.equal(await btn('YTD').getAttribute('aria-pressed'),'false')
      assert.equal(await btn('1W').getAttribute('aria-pressed'),'true')
      await hit('5m')
      await check('entry')
      const canvas=details('.cl-replay .cl-chart')
      assert.equal(await canvas.evaluate(e=>getComputedStyle(e).backgroundColor),'rgb(255, 255, 255)')
      assert.ok((await canvas.locator('svg').boundingBox()).height>=300,'bright tall plot')
      assert.equal(await canvas.locator('.cl-volume').count(),0)
      await hit('Show volume bars')
      assert.ok(await canvas.locator('.cl-volume').count()>0)
      await hit('Show volume bars')
      assert.equal(await canvas.locator('.cl-volume').count(),0)
      const contextPanel=details('.cl-secondary')
      await press(contextPanel.locator('summary'))
      const heatmap=contextPanel.getByRole('table',{name:'Synthetic price heat map'})
      await heatmap.waitFor()
      assert.equal(await heatmap.locator('tbody tr').count(),chartPairs.length)
      await hit('Liquidation heat map')
      const bands=contextPanel.getByRole('table',{name:'Sample liquidation price bands'})
      const baseline=await bands.innerText();await hit('2% maintenance');assert.notEqual(await bands.innerText(),baseline)
      await hit('Sentiment & macro');await hit('Buy-side depth has fallen')
      assert.match(await contextPanel.getByRole('status').innerText(),/Correct/)
      assert.ok(await contextPanel.evaluate(e=>e.scrollWidth<=e.clientWidth+2))
      await press(contextPanel.locator('summary'))
      await hit('Reveal next trade')
      const tape=classroomTape(chartPairs[0]), observations=[...tape.archive,...tape.trades]
      assert.deepEqual(await details('.cl-oh dd').allInnerTexts(),Array(4).fill(money(tape.replay[0].price)))
      assert.match(await details('.cl-candle-label').innerText(),/Forming/)
      await hit('Reveal next trade')
      assert.match(await details('.cl-replay-head p').innerText(),/New high/)
      await check('forming')
      for(let i=2;i<6;i++){
        await hit('Reveal next trade')
        assert.match(await details('.cl-replay-head').innerText(),new RegExp((i+1)+'/6$'))
      }
      assert.match(await details('.cl-candle-label').innerText(),/Forming/)
      await hit('Close interval')
      assert.match(await details('.cl-candle-label').innerText(),/Closed/)
      assert.match(await details('.cl-replay-head').innerText(),/high came first/)
      for(const [name,frame] of [['1m',1],['15m',15],['1h',60],['4h',240],['1D',1440],['1W',10080],['1M',43200],['5m',5]]){
        await hit(name)
        const bar=chartCandles(observations,frame,replayEnd).at(-1)
        assert.deepEqual(await details('.cl-oh dd').allInnerTexts(),[bar.open,bar.high,bar.low,bar.close].map(money),name)
        assert.equal(await btn(name).getAttribute('aria-pressed'),'true')
        await check(name)
      }
      const bars=()=>dialog.locator('.cl-replay .cl-chart [data-candle]').count()
      for(const period of ['15m','4h','1w','4d','4w','1mo','3mo','YTD']){
        await range.selectOption(period)
        assert.ok(await bars()>=6,period+' has actual OHLC bars')
        assert.match(await details('.cl-window').innerText(),/UTC/)
      }
      assert.equal(await bars(),50,'whole YTD in weekly candles')
      await hit('Zoom in: larger candles')
      assert.equal(await bars(),48)
      await hit('Zoom in: larger candles')
      assert.equal(await bars(),24)
      const initialWindow=await details('.cl-window').innerText()
      await hit('Pan to earlier candles')
      assert.notEqual(await details('.cl-window').innerText(),initialWindow)
      await hit('Pan to later candles')
      assert.equal(await details('.cl-window').innerText(),initialWindow)
      assert.ok(await details('.cl-pattern-mark').count()>0)
      await hit('Zoom out: more candles')
      assert.equal(await bars(),48)
      const pairs=dialog.getByRole('combobox',{name:'Asset pair'})
      assert.deepEqual(await pairs.locator('option').allInnerTexts(),['BTC/USD','ETH/USD','SOL/USDC','LINK/USDC','BTC/USDT','ETH/USDT','SOL/USDT','BNB/USDT'])
      for(const nextPair of chartPairs.slice(3)){
        await pairs.selectOption(nextPair.symbol)
        await hit('YTD')
        assert.equal(await bars(),50,nextPair.symbol+' independent weekly sample history')
        assert.match(await details('.cl-window').innerText(),/YTD from 1 Jan 2026/)
        const edge=await canvas.locator('svg').evaluate(g=>[...g.querySelectorAll('text.cl-price-tick,.cl-axis-current text')].every(t=>{
          const b=t.getBBox()
          return b.x>=0&&b.x+b.width<=g.viewBox.baseVal.width+1
        }))
        assert.equal(edge,true,nextPair.symbol+' price labels fit on screen')
      }
      await pairs.selectOption('BTC/USD')
      await hit('YTD')
      const guide=details('.cl-cycle')
      assert.equal(await guide.isVisible(),false)
      await hit('Bull & bear cheat sheet')
      assert.match(await guide.innerText(),/Markets can skip or repeat phases/)
      assert.equal(await guide.locator('[data-candle]').count(),6)
      assert.equal(await guide.locator('.cl-cycle-band').count(),1)
      await check('cycle-range')
      for(const [index,phase] of ['Expansion','Contraction','Recovery'].entries()){
        await hit('Next phase')
        assert.match(await guide.locator('.cl-cycle-phase-card').innerText(),new RegExp(phase))
        assert.equal(await guide.locator('[data-candle]').count(),(index+2)*6)
      }
      await press(guide.getByRole('button',{name:'No',exact:true}))
      assert.match(await guide.getByRole('status').innerText(),/A rebound can fade/)
      await check('cycle-recovery')
      await hit('Restart cycle replay')
      assert.equal(await guide.locator('[data-candle]').count(),6)
      await hit('Candle replay')
      assert.equal(await bars(),50)
      assert.equal(await range.inputValue(),'YTD')
      await hit('5m')
      const latest=await details('.cl-candle-label').innerText()
      await hit('Inspect previous candle')
      assert.notEqual(await details('.cl-candle-label').innerText(),latest)
      await hit('Inspect next candle')
      assert.equal(await details('.cl-candle-label').innerText(),latest)
      await press(details('summary').filter({hasText:'Compare 1d and 4h context'}))
      assert.match(await details('.cl-compare').innerText(),/1d.*forming/)
      await dialog.getByLabel('Asset pair').selectOption('ETH/USD')
      await hit('Reveal next trade')
      await hit('Reveal next trade')
      assert.match(await details('.cl-replay-head p').innerText(),/New low/)
      await hit('Restart replay')
      await hit('Play replay')
      await hit('Pause replay')
      const paused=await details('.cl-replay-head p').innerText()
      await page.waitForTimeout(1050)
      assert.equal(await details('.cl-replay-head p').innerText(),paused)
      await canvas.locator('[data-candle="0"] .cl-hit').scrollIntoViewIfNeeded()
      if(width<700)await canvas.locator('[data-candle="0"] .cl-hit').tap()
      else await canvas.locator('[data-candle="0"] .cl-hit').hover()
      assert.equal(await canvas.locator('[data-candle="0"]').getAttribute('data-selected'),'true')
      await press(details('summary').filter({hasText:'Why this candle?'}))
      assert.match(await details('.cl-replay .cl-shape').innerText(),/wick|Doji|candle|body/i)
      await hit('Tagged replay')
      const sample=details('.cl-tagged')
      assert.match(await sample.locator('.cl-source').innerText(),/independent synthetic tape/)
      assert.equal(await sample.locator('[data-pattern-callout]').first().getAttribute('data-pattern-callout'),'Engulfing body')
      await hit('Replay example');assert.equal(await sample.locator('[data-pattern-callout]').count(),0)
      await hit('Reveal next candle');await hit('Reveal next candle')
      assert.match(await sample.locator('.cl-shape').innerText(),/Forming/)
      assert.equal(await sample.locator('[data-pattern-callout]').count(),0)
      await hit('Close example candle')
      assert.match(await sample.locator('.cl-shape').innerText(),/Engulfing body/)
      assert.deepEqual(await sample.locator('.cl-oh dd').allInnerTexts(),['97.00','104.00','96.00','104.00'])
      await check('tagged')
      await hit('Pattern practice')
      await check('patterns')
      await hit('Long body')
      assert.match(await details('.cl-feedback').innerText(),/Try again/)
      for(const [idx,text] of ['Doji · open and close meet','Body spans most of its range','Tweezer bottom · matching lows',
        'The first candle’s body, not both wicks','Closes go 105 → 109 → 114','A small middle body sits between a decline and a rebound'].entries()){
        if(idx>0)await hit('Next example')
        await hit(text)
        assert.match(await details('.cl-feedback').innerText(),/Correct/)
        await check('pattern-'+idx)
      }
      await page.keyboard.press('Escape')
      await dialog.waitFor({state:'detached'})
      assert.equal(await page.evaluate(()=>document.activeElement.textContent),'Chart Lab fixture')
      assert.deepEqual(seen,[])
      console.log('PASS',browserKind.name(),width,theme,'candle range/zoom, market & liquidation heat maps, macro claim check, pointer/touch inspection, toggle volume, tagged example and no network')
    } finally { await context.close() }
  }
} finally { await browser.close();await server.close() }
