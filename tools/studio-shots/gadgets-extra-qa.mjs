import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
const base=process.env.BASE_URL,dir=process.env.STUDIO_BROWSER_DIR,req=createRequire(import.meta.url),pw=req(dir+'/playwright-core')
const chromium=(await import(pathToFileURL(dir+'/@sparticuz/chromium/build/index.js').href)).default
const b=await pw.chromium.launch({executablePath:await chromium.executablePath(),args:[...chromium.args,'--disable-dev-shm-usage'],headless:true})
try{for(const [w,h]of [[390,844],[1280,800]]){
 const cx=await b.newContext({viewport:{width:w,height:h},isMobile:w===390,hasTouch:w===390,serviceWorkers:'block'})
 await cx.route('**/*',r=>{const u=new URL(r.request().url());return u.origin===base&&r.request().method()==='GET'&&!u.pathname.startsWith('/api/')?r.continue():r.abort()})
 const p=await cx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message))
 assert.equal((await p.goto(base+'/tools/studio-shots/study-test.html?gadgets=1',{waitUntil:'domcontentloaded',timeout:120000})).status(),200)
 await p.waitForFunction('window.ready',undefined,{timeout:120000})
 const cards=p.locator('.studio-device-product')
 await cards.first().waitFor()
 assert.equal(await cards.count(),8)
 assert.deepEqual((await p.locator('.studio-device-art').evaluateAll(a=>a.map(e=>e.dataset.model))).sort(),['desktop','fold','laptop','laptop','mini','phone','phone','tablet'])
 for(const card of await cards.all()){
   assert.equal(await card.locator('.gadget-acts button').count()>0,true)
   assert.equal(await card.locator('.studio-device-art').isVisible(),true)
   assert.equal(await card.locator('.shop-pic[hidden]').count(),1)
 }
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),w)
 assert.deepEqual(errors,[])
 console.log(w,'PASS 8 cohesive original device cards; hidden old artwork; controls intact, no overflow')
 await cx.close()
}}finally{await b.close()}
