// Public chart controls with local market fixtures. Reject all external calls
// and block writes. No trading, quote scraping, or credentials.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { createServer } from 'vite'
const { chromium } = createRequire(import.meta.url)('playwright')
const server=await createServer({configFile:false,server:{host:'127.0.0.1',port:0,hmr:false},
  define:{__PREVIEW__:'true',__BUILD__:'"test"' }})
await server.listen()
const origin='http://127.0.0.1:'+server.httpServer.address().port
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--disable-dev-shm-usage']})
try{
  const context=await browser.newContext({viewport:{width:390,height:844},locale:'en-US',serviceWorkers:'block'})
  const requests=[], errors=[]
  await context.route('**/*',route=>{
    const req=route.request(),u=new URL(req.url())
    if (req.method()!=='GET') { errors.push(req.method()+' '+u.pathname); return route.abort() }
    if (u.origin!==origin) return route.abort()
    if (u.pathname==='/exchange-fixture') return route.fulfill({contentType:'text/html',body:
      '<!doctype html><meta charset="UTF-8"><meta name="viewport" content="width=device-width"><div id="sheet" class="sheet-card"></div>'})
    if (u.pathname==='/api/track'&&u.searchParams.get('op')==='prices') return route.fulfill({json:{coins:[
      {s:'BTC',last:55555,open:44000,high:60000,low:41000},
    ]}})
    if (u.pathname==='/api/track'&&u.searchParams.get('op')==='candles'){
      const g=Number(u.searchParams.get('g')||3600), sym=u.searchParams.get('s')
      requests.push([sym,g])
      if (g===900 || sym!=='BTC') return route.fulfill({status:502,json:{}})
      const t=Date.UTC(2026,0,1)/1000
      const rows=[0,1,2,4,5].map(i=>[t+i*g,41638+i,43071+i,41008+i,42244+i])
      return route.fulfill({json:{s:sym,ohlc:rows,closes:rows.map(r=>r[4])}})
    }
    if (u.pathname.startsWith('/api/')&&!u.pathname.endsWith('.ts')) return route.abort()
    return route.continue()
  })
  const page=await context.newPage()
  page.setDefaultTimeout(15000)
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(origin+'/exchange-fixture')
  async function mount(desk){
    await page.evaluate(async desk=>{
      await import('/src/style.css')
      const {renderExchange}=await import('/src/exchange.ts')
      const view=renderExchange(desk,{finish(){}},'spot')
      document.querySelector('#sheet').replaceChildren(view.el)
      view.paint()
    },desk)
  }
  await mount('unit')
  const tab=name=>page.getByRole('tab',{name,exact:true})
  const caption=page.locator('.xch-chart-source')
  const candles=page.locator('.xch-candles')
  const unavailable=page.locator('.xch-chart-empty')
  await page.locator('.xch-live').filter({hasText:'Live market quote · Coinbase'}).waitFor()
  await caption.filter({hasText:'1H candle closes'}).waitFor()
  await tab('Candles').click()
  await candles.locator('canvas').first().waitFor()
  assert.equal(await candles.getAttribute('aria-label'),'1H Coinbase candlesticks')
  assert.match(await caption.innerText(),/Coinbase BTC-USD .* read-only/)
  await tab('15m').click()
  await unavailable.waitFor()
  assert.match(await unavailable.innerText(),/No 15m history/)
  assert.equal(await caption.innerText(),'')
  assert.equal(await candles.isVisible(),false)
  await tab('Line').click()
  assert.equal(await page.locator('canvas.xch-chart').isVisible(),false)
  assert.match(await unavailable.innerText(),/No 15m history/)
  await tab('6H').click()
  await caption.filter({hasText:'6H candle closes'}).waitFor()
  await tab('Candles').click()
  assert.equal(await candles.isVisible(),true)
  assert.equal(await candles.getAttribute('aria-label'),'6H Coinbase candlesticks')
  assert.equal(await unavailable.isVisible(),false)
  assert.deepEqual(requests.filter(([s])=>s==='BTC'),[['BTC',3600],['BTC',900],['BTC',21600]])
  await mount('meme')
  assert.match(await caption.innerText(),/City practice tape.*no real timeframe/)
  assert.equal(await candles.getAttribute('aria-label'),'City practice candles from sample prices')
  assert.equal(await tab('15m').isVisible(),false)
  assert.deepEqual(errors,[])
  console.log('Exchange chart fixture: Coinbase-only period switches, missing history, independent live quote and city tape distinguished')
} finally { await browser.close();await server.close() }
