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
      assert.match(await details('.cl-source').innerText(),/Synthetic/)
      await check('entry')
      const contextPanel=details('.cl-secondary')
      await press(contextPanel.locator('summary'))
      assert.equal(await contextPanel.getByRole('table',{name:'Synthetic price heat map'}).locator('tbody tr').count(),3)
      await hit('Liquidation heat map')
      const bands=contextPanel.getByRole('table',{name:'Sample liquidation price bands'})
      const baseline=await bands.innerText();await hit('2% maintenance');assert.notEqual(await bands.innerText(),baseline)
      await hit('Sentiment & macro');await hit('Buy-side depth has fallen')
      assert.match(await contextPanel.getByRole('status').innerText(),/Correct/)
      assert.ok(await contextPanel.evaluate(e=>e.scrollWidth<=e.clientWidth+2))
      await press(contextPanel.locator('summary'))
      await hit('Reveal next trade')
      const tape=classroomTape(chartPairs[0])
      assert.deepEqual(await details('.cl-oh dd').allInnerTexts(),Array(4).fill(money(tape.replay[0].price)))
      assert.match(await details('.cl-candle-label').innerText(),/Forming/)
      await hit('Reveal next trade')
      assert.match(await details('.cl-replay-head p').innerText(),/New high/)
      await check('forming')
      for(let i=2;i<6;i++)await hit('Reveal next trade')
      assert.match(await details('.cl-candle-label').innerText(),/Forming/)
      await hit('Close interval')
      assert.match(await details('.cl-candle-label').innerText(),/Closed/)
      assert.match(await details('.cl-replay-head').innerText(),/high came first/)
      for(const [name,frame] of [['15m',15],['30m',30],['1h',60],['4h',240],['1d',1440],['5m',5]]){
        await hit(name)
        const bar=chartCandles(tape.trades,frame,replayEnd).at(-1)
        assert.deepEqual(await details('.cl-oh dd').allInnerTexts(),[bar.open,bar.high,bar.low,bar.close].map(money),name)
        assert.equal(await btn(name).getAttribute('aria-pressed'),'true')
        await check(name)
      }
      const range=dialog.getByRole('combobox',{name:'Chart date range'})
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
      await hit('5m')
      const latest=await details('.cl-candle-label').innerText()
      await hit('Inspect previous candle')
      assert.notEqual(await details('.cl-candle-label').innerText(),latest)
      await hit('Inspect next candle')
      assert.equal(await details('.cl-candle-label').innerText(),latest)
      await press(details('summary').filter({hasText:'Compare 1d and 4h context'}))
      assert.match(await details('.cl-compare').innerText(),/1d.*closed/)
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
      console.log('PASS',browserKind.name(),width,theme,'candle range/zoom, market & liquidation heat maps, macro claim check, two intrabar orders, pattern drills and no network')
    } finally { await context.close() }
  }
} finally { await browser.close();await server.close() }
