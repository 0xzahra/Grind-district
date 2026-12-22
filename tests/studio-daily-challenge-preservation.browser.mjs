// Verify the existing main-branch Daily Chart Challenge survives Studio release.
// All actions happen offline on a fixture, no real market data or transactions.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import { createServer } from 'vite'
const dir=process.env.STUDIO_BROWSER_DIR
const {chromium:pw}=createRequire(import.meta.url)(dir+'/playwright-core')
const chromium=(await import(pathToFileURL(dir+'/@sparticuz/chromium/build/index.js').href)).default
const server=await createServer({configFile:false,server:{host:'127.0.0.1',port:0,hmr:false},define:{__STUDIO_TITLE__:'true',__PREVIEW__:'false',__BUILD__:'"local"'}})
await server.listen()
const base='http://127.0.0.1:'+server.httpServer.address().port
const browser=await pw.launch({executablePath:await chromium.executablePath(),args:[...chromium.args,'--disable-dev-shm-usage']})
try{
 for(const [width,height] of [[390,844],[1280,800]]){
  const context=await browser.newContext({viewport:{width,height},isMobile:width<700,hasTouch:width<700,serviceWorkers:'block'})
  const p=await context.newPage(),errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await context.route('**/*',route=>{
   const r=route.request(),url=new URL(r.url())
   if(r.method()!=='GET'||url.origin!==base||url.pathname.startsWith('/api/'))return route.abort()
   if(url.pathname==='/fixture')return route.fulfill({contentType:'text/html',body:'<meta name="viewport" content="width=device-width"><button id="start">Chart Lab</button>'})
   return route.continue()
  })
  await p.goto(base+'/fixture')
  await p.evaluate(async()=>{await import('/src/style.css');const c=await import('/src/chartLab.ts');document.querySelector('#start').onclick=()=>c.openChartLab()})
  await p.getByRole('button',{name:'Chart Lab'}).click()
  await p.getByRole('button',{name:'Daily Chart Challenge'}).click()
  const panel=p.locator('[data-daily-challenge]')
  await panel.waitFor({state:'visible'})
  assert.equal(await panel.getAttribute('data-revealed'),'false')
  const scenario=await panel.getAttribute('data-scenario')
  await panel.getByRole('button',{name:/Wait/}).click()
  assert.equal(await panel.getAttribute('data-revealed'),'true')
  assert.equal(await panel.getAttribute('data-scenario'),scenario)
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
  assert.deepEqual(errors,[])
  console.log('PASS Daily Chart Challenge',width,scenario)
  await context.close()
 }
}finally{await browser.close();await server.close()}
