import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || 'playwright')
const pageHtml = await readFile(new URL('../public/stats.html',import.meta.url),'utf8')
const gets = []
const app = createServer((req,res) => {
  const url = new URL(req.url,'http://test')
  res.setHeader('Content-Type','application/json')
  if (url.pathname === '/stats.html') { res.setHeader('Content-Type','text/html'); return res.end(pageHtml) }
  if (url.searchParams.get('op') === 'stats') return res.end(JSON.stringify({
    registered:118, lessonsPassed:115, certificates:48, visitorsAll:2680, learners:56, activeToday:8, baseSource:'rpc', mintsBase:0,
  }))
  if (url.searchParams.get('op') !== 'funnel') { res.statusCode = 404; return res.end('{}') }
  gets.push({ key: url.searchParams.get('key'), header:req.headers.authorization, days:url.searchParams.get('days') })
  if (req.headers.authorization !== 'Bearer sample-owner-key') { res.statusCode=401; return res.end('{}') }
  return res.end(JSON.stringify({
    windowDays:Number(url.searchParams.get('days')), generatedAt:new Date().toISOString(), firstSessions:26, steps:[],
    lessonLeaves:[], cohorts:[], retention:{visitors:26,signedUp:{players:11}}, proof:{}, topups:{usd:0},
  }))
})
await new Promise(ok=>app.listen(0,'127.0.0.1',ok))
const origin='http://127.0.0.1:'+app.address().port
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--disable-dev-shm-usage']})
try {
  for (const width of [320,1280]) {
    const page=await browser.newPage({viewport:{width,height:820}})
    await page.route('**/*',route=>new URL(route.request().url()).origin===origin?route.continue():route.abort())
    const errors=[];page.on('pageerror',e=>errors.push(e.message))
    gets.length=0
    await page.goto(origin+'/stats.html?src=fixture')
    await page.getByText('2,680',{exact:true}).waitFor()
    assert.equal(await page.locator('#funnel').isVisible(),false)
    await page.getByText('About these numbers',{exact:true}).click()
    assert(await page.getByText(/since midnight in Lagos/).isVisible())
    assert.equal(gets.length,0)
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    await page.goto(origin+'/stats.html?key=wrong')
    await page.getByText(/Owner report unavailable/).waitFor()
    assert.equal(await page.locator('#funnel').isVisible(),false)
    assert.equal(new URL(page.url()).searchParams.has('key'),false)
    await page.goto(origin+'/stats.html?key=sample-owner-key&src=fixture')
    await page.getByText('26 new players in the last 14 days.').waitFor()
    assert.equal(new URL(page.url()).search,'?src=fixture')
    await page.getByRole('button',{name:'7 days'}).click()
    await page.getByText('26 new players in the last 7 days.').waitFor()
    assert.deepEqual(gets,[{key:null,header:'Bearer wrong',days:'14'},
      {key:null,header:'Bearer sample-owner-key',days:'14'},
      {key:null,header:'Bearer sample-owner-key',days:'7'}])
    assert.deepEqual(errors,[])
    await page.close()
  }
  console.log('PASS: public definitions and totals; owner-only report and private request headers at 320/1280')
}finally{await browser.close();await new Promise(ok=>app.close(ok))}
