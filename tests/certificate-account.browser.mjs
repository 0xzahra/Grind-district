import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {createServer} from 'vite'
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH||'playwright')
const server=await createServer({configFile:false,server:{host:'127.0.0.1',port:0,hmr:false}})
await server.listen()
const base='http://127.0.0.1:'+server.httpServer.address().port
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage','--single-process','--mute-audio']})
const fixture=[{course_id:'section-1',course_title:'The Internet',serial:'GD-TEST-0001'},{course_id:'spot',course_title:'Spot trading',serial:'GD-TEST-0002'}]
try {
const cx=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'})
let failOnce=true
let requested=0
const mock=async route=>{
 const u=new URL(route.request().url())
 if(u.origin!==base)return route.abort()
 if(u.pathname==='/certificate-fixture')return route.fulfill({contentType:'text/html',body:'<!doctype html><meta name="viewport" content="width=device-width"><body><script type="module">import {holdNearProof} from "/src/state.ts";import {earlierCertificates} from "/src/sectionCertificate.ts"; const acct=new URLSearchParams(location.search).get("acct");if(acct){localStorage.setItem("gd.privy.userId","near:"+acct);localStorage.setItem("gd.privy.username",acct);holdNearProof({session:"fixture:"+acct});} document.body.append(earlierCertificates());</script></body>'})
 if(u.pathname==='/api/profile'&&u.searchParams.get('op')==='cert-owned'){
   requested++
   const b=route.request().postDataJSON();assert.equal(route.request().method(),'POST')
   if(failOnce){failOnce=false;return route.fulfill({status:503,json:{error:'Certificate service unavailable.'}})}
   return route.fulfill({json:{certificates:b.near?.session==='fixture:learner-a'?fixture:[]}})
 }
 return route.request().method()==='GET' && !u.pathname.startsWith('/api/')?route.continue():route.abort()
}
await cx.route('**/*',mock)
const p=await cx.newPage();await p.goto(base+'/certificate-fixture?acct=learner-a');const box=p.locator('details')
await box.locator('summary').click();await box.getByText(/Use Refresh certificates to retry/).waitFor()
await box.getByRole('button',{name:'Refresh certificates'}).click();await box.getByText('2 issued certificates',{exact:false}).waitFor()
assert.equal(await box.getByText('The Internet',{exact:true}).getAttribute('href'),'/cert/GD-TEST-0001')
assert.equal(await box.getByRole('link',{name:'Download PNG'}).first().getAttribute('href'),'/cert/GD-TEST-0001/image.png')
assert.equal(await box.getByText('Spot trading',{exact:true}).count(),1)
await p.reload();await p.locator('summary').click();await p.getByText(/2 issued certificates/).waitFor();assert.equal(await p.getByText('The Internet',{exact:true}).getAttribute('href'),'/cert/GD-TEST-0001')
const pc=await browser.newContext({viewport:{width:1280,height:800},serviceWorkers:'block'});await pc.route('**/*',mock)
const other=await pc.newPage();await other.goto(base+'/certificate-fixture?acct=learner-a');await other.locator('summary').click();await other.getByText(/2 issued certificates/).waitFor();assert.equal(await other.getByText('The Internet',{exact:true}).getAttribute('href'),'/cert/GD-TEST-0001')
await other.goto(base+'/certificate-fixture?acct=learner-b');await other.locator('summary').click();await other.getByText(/No issued certificates yet/).waitFor();assert.equal(await other.getByText('The Internet',{exact:true}).count(),0)
assert.equal(requested,5)
console.log('PASS local fixture: failure/retry, current and legacy records, stable public serial across reload and phone/PC viewport, separate account isolation; no external auth or live data')
}finally{await browser.close();await server.close()}
