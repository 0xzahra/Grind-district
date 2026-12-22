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
 assert.equal((await p.goto(base+'/tools/studio-shots/study-test.html?profile=1',{waitUntil:'domcontentloaded',timeout:120000})).status(),200)
 await p.waitForFunction('window.ready',undefined,{timeout:120000})
 const d=p.locator('details').filter({has:p.getByText('Homes & cars',{exact:true})})
 await d.waitFor()
 assert.equal(await d.getByText('Private',{exact:true}).count(),1)
 assert.equal(await d.locator('.folio-owned-card').count(),0)
 await d.locator('summary').click()
 await d.locator('.folio-owned-card').first().waitFor()
 assert.deepEqual(await d.locator('.folio-owned-card strong').allTextContents(),['Starter home','Garden duplex','City hatch'])
 assert.equal(await d.getByText('Smartphone',{exact:true}).count(),0)
 const notes=await d.locator('.folio-owned-card small').allTextContents()
 assert.match(notes[0],/^Unit [0-9]{6} · @sample_owner$/)
 assert.match(notes[1],/^Unit [0-9]{6} · @sample_owner$/)
 assert.notEqual(notes[0],notes[1])
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),w)
 assert.deepEqual(errors,[])
 console.log(w,'PASS scoped owned-only profile gallery, lazy creation and no overflow')
 await cx.close()
}}finally{await b.close()}
