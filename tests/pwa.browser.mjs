// Local preview only: no sign-in, transactions, or server writes.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
const base=process.env.BASE_URL||'http://127.0.0.1:4187'
const dir=process.env.STUDIO_BROWSER_DIR
const req=createRequire(import.meta.url)
const {chromium:pw}=req(dir?dir+'/playwright-core':'playwright-core')
const chromium=(await import(dir?pathToFileURL(dir+'/@sparticuz/chromium/build/index.js').href:'@sparticuz/chromium')).default
const browser=await pw.launch({executablePath:await chromium.executablePath(),args:[...chromium.args,'--use-angle=swiftshader','--enable-webgl','--enable-unsafe-swiftshader'],headless:true})
try {
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'allow'})
 const page=await context.newPage(), errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await context.route('**/*',r=>{const u=new URL(r.request().url());return u.origin===base&&r.request().method()==='GET'&&!u.pathname.startsWith('/api/')?r.continue():r.abort()})
 const res=await page.goto(base+'/',{waitUntil:'domcontentloaded',timeout:120000})
 assert.equal(res.status(),200)
 await page.locator('.en-more summary').waitFor({timeout:60000})
 await page.locator('.en-more summary').click()
 const install=page.locator('[data-gd-install]').first()
 await install.waitFor({state:'visible',timeout:30000})
 assert.equal(await page.locator('.en-more [data-gd-install]').count(),1)
 await page.evaluate(()=>{ const e=new Event('beforeinstallprompt',{cancelable:true});e.prompt=async()=>{window.__installPromptCalled=true};e.userChoice=Promise.resolve({outcome:'dismissed'});window.dispatchEvent(e) })
 assert.equal(await install.textContent(),'Install Grind District')
 await install.click()
 await page.waitForFunction(()=>window.__installPromptCalled===true)
 await page.waitForFunction(()=>!!navigator.serviceWorker.controller,{},{timeout:60000})
 const cache=await page.evaluate(async()=>({scope:(await navigator.serviceWorker.ready).scope,keys:await caches.keys(),recovery:!!(await caches.match('/offline.html'))}))
 assert.equal(cache.scope,base+'/');assert.ok(cache.recovery)
 console.log('Mobile title: install action, scope, recovery cache', cache)
 await context.setOffline(true)
 await page.locator('.pwa-connection').waitFor({state:'visible',timeout:15000})
 await page.reload({waitUntil:'domcontentloaded',timeout:30000})
 await page.getByRole('heading',{name:/trouble connecting|Connection unavailable/}).waitFor({timeout:15000})
 assert.equal(await page.locator('meta[name=robots]').getAttribute('content'),'noindex')
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),390)
 console.log('Offline recovery: visible without network, mobile width')
 await context.setOffline(false)
 await page.goto(base+'/',{waitUntil:'domcontentloaded',timeout:60000})
 await page.locator('#play').waitFor({timeout:60000})
 assert.deepEqual(errors,[])
 console.log('Reconnected: original title/game restored, no browser errors')
 await context.close()
} finally {await browser.close()}
