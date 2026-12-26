import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
import {preview} from 'vite'
import {mkdirSync} from 'node:fs'
const dir=process.env.STUDIO_BROWSER_DIR,req=createRequire(import.meta.url)
const {chromium:pw}=req(dir+'/playwright-core')
const chromium=(await import(pathToFileURL(dir+'/@sparticuz/chromium/build/index.js').href)).default
const app=await preview({configFile:false,build:{outDir:process.env.BUILD_DIR||'dist'},preview:{host:'127.0.0.1',port:0}})
const base='http://127.0.0.1:'+app.httpServer.address().port
const browser=await pw.launch({executablePath:await chromium.executablePath(),args:[...chromium.args,'--disable-dev-shm-usage'],headless:true})
mkdirSync('../studio-shots/qa-reader',{recursive:true})
try{
 for(const [width,height,jsEnabled] of [[320,568,true],[360,640,false],[1280,800,true]]){
  const cx=await browser.newContext({viewport:{width,height},isMobile:width<600,hasTouch:width<600,javaScriptEnabled:jsEnabled,serviceWorkers:'block'})
  const p=await cx.newPage(),requests=[];p.setDefaultTimeout(30000)
  await cx.route('**/*',r=>{const u=new URL(r.request().url());requests.push(u.pathname);return u.origin!==base||r.request().method()!=='GET'||u.pathname.endsWith('.js')||u.pathname.startsWith('/api/')?r.abort():r.continue()})
  assert.equal((await p.goto(base,{waitUntil:'domcontentloaded'})).status(),200)
  if(jsEnabled){
   await p.locator('#launch-help').waitFor({state:'visible',timeout:24000})
   await p.getByRole('link',{name:'Read your first lesson without loading the game',exact:true}).click()
  }else{
   await p.getByRole('link',{name:/Read your first lesson without JavaScript/}).click()
  }
  await p.waitForURL('**/first-lesson-reader.html')
  assert.equal(await p.getByRole('heading',{name:'What the internet is',exact:true}).count(),1)
  assert.match(await p.locator('main').innerText(),/does not save progress/)
  const details=p.locator('details');assert.equal(await details.count(),3)
  await details.first().locator('summary').click()
  assert.equal(await details.first().getAttribute('open'),'')
  assert.match(await details.first().innerText(),/A server that holds the page/)
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
  assert.equal(await p.evaluate(()=>document.scripts.length),0)
  await p.screenshot({path:'../studio-shots/qa-reader/'+width+'.png',fullPage:true})
  console.log('PASS READER',width,jsEnabled?'blocked bundle':'JS disabled',requests.filter(x=>x.includes('first-lesson-reader')))
  await cx.close()
 }
}finally{await browser.close();app.httpServer.closeAllConnections();await new Promise(r=>app.httpServer.close(r))}
