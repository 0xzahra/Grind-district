// Exercise the public preview build with isolated, disposable guest storage.
// BASE_URL=http://127.0.0.1:4182 STUDIO_BROWSER_DIR=/path/to/node_modules node tests/studio-guest-starter.browser.mjs
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
import {mkdirSync} from 'node:fs'
const base=process.env.BASE_URL||'http://127.0.0.1:4182'
const dir=process.env.STUDIO_BROWSER_DIR
const req=createRequire(import.meta.url)
const {chromium:pw}=req(dir?dir+'/playwright-core':'playwright-core')
const chromium=(await import(dir?pathToFileURL(dir+'/@sparticuz/chromium/build/index.js').href:'@sparticuz/chromium')).default
const browser=await pw.launch({executablePath:await chromium.executablePath(),args:[...chromium.args,'--disable-dev-shm-usage'],headless:true})
mkdirSync('../studio-shots',{recursive:true})
try {
 for(const [width,height] of [[390,844],[1280,800]]){
  const cx=await browser.newContext({viewport:{width,height},isMobile:width===390,hasTouch:width===390,serviceWorkers:'block'})
  await cx.route('**/*',r=>{const u=new URL(r.request().url());return u.origin===base&&r.request().method()==='GET'&&!u.pathname.startsWith('/api/')?r.continue():r.abort()})
  await cx.addInitScript(()=>{
   window.__webglRequests=0
   const fn=HTMLCanvasElement.prototype.getContext
   HTMLCanvasElement.prototype.getContext=function(type,...args){if(String(type).startsWith('webgl'))window.__webglRequests++;return fn.call(this,type,...args)}
  })
  const p=await cx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message))
  const snap=()=>p.evaluate(()=>({w:innerWidth,sw:document.documentElement.scrollWidth,webgl:window.__webglRequests,path:location.pathname}))
  const readSave=()=>p.evaluate(()=>JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k=>k.startsWith('gd.save.v1.guest-')))??'null'))
  // Query alone remains a shared read-only lesson, even without any account.
  assert.equal((await p.goto(base+'/watch.html?lesson=internet&starter=1')).status(),200)
  await p.locator('.studio').waitFor({timeout:30000})
  assert.equal(await p.locator('.st-path').count(),0)
  assert.equal(await readSave(),null)
  assert.equal((await p.goto(base+'/')).status(),200)
  if(await p.getByRole('button',{name:'Reject optional',exact:true}).isVisible())await p.getByRole('button',{name:'Reject optional',exact:true}).click()
  await p.locator('.en-more summary').click()
  await p.locator('#try-lesson').click()
  await p.getByRole('button',{name:/18\+.*Full city/}).click()
  await p.waitForURL('**/watch.html?lesson=internet&starter=1',{timeout:30000})
  await p.locator('.gd-starter-mission,.studio .st-path').first().waitFor({timeout:30000})
  if(await p.locator('.gd-starter-mission').count())await p.getByRole('button',{name:'Watch full lesson',exact:true}).click()
  await p.locator('.studio .st-path').waitFor({timeout:30000})
  const before=await readSave()
  assert.ok(before)
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('gd.wardrobe.v1')).worn.look),'studio-boulevard-gent')
  assert.equal((await snap()).webgl,0)
  assert.equal((await snap()).sw,width)
  assert.equal(await p.locator('.studio-scene-nav .st-exit').count(),1)
  console.log(width,'starter launched',await snap())
  await p.screenshot({path:'../studio-shots/starter-direct-'+width+'.png'})
  const answers=['A server that holds the page','Small packets that follow shared protocols','Everyone follows shared protocols','The application due today']
  for(let i=0;i<25;i++){
   if(await p.locator('.st-starter-receipt').count())break
   const q=p.locator('.st-choice:visible')
   if(await q.count()){
    for(const choice of answers){
     const b=p.getByRole('button',{name:choice,exact:true})
     if(await b.isVisible()&&await b.isEnabled()){await b.click();console.log(width,'answered',choice);break}
    }
    await p.waitForTimeout(4200)
   }else{
    const next=p.getByRole('button',{name:/^(Next|Finish|Retry)$/}).first()
    if(await next.isVisible()&&await next.isEnabled())await next.click()
    else await p.waitForTimeout(500)
    await p.waitForTimeout(200)
   }
   assert.equal((await snap()).sw,width)
  }
  await p.locator('.st-starter-receipt').waitFor({timeout:15000})
  assert.match(await p.locator('.st-starter-receipt').innerText(),/Filed to your CV/)
  const after=await readSave()
  assert.equal(after.skills.internet.passed,true)
  assert.equal(after.skills.internet.tries,1)
  assert.equal(after.reputation-before.reputation,5)
  assert.equal(after.ledger-before.ledger,40)
  assert.ok(after.activities.some(a=>a.label==='Campus stipend'))
  assert.equal((await snap()).webgl,0)
  assert.equal((await snap()).sw,width)
  assert.deepEqual(errors,[])
  await p.screenshot({path:'../studio-shots/starter-complete-'+width+'.png'})
  // A reload/re-open cannot issue a second reward; the actual saved first-pass flag survives.
  await p.locator('.st-exit').click()
  await p.waitForURL(base+'/',{timeout:15000})
  if(await p.getByRole('button',{name:'Reject optional',exact:true}).isVisible())await p.getByRole('button',{name:'Reject optional',exact:true}).click()
  await p.locator('.en-more summary').click()
  await p.locator('#try-lesson').click()
  await p.waitForURL('**/watch.html?lesson=internet&starter=1',{timeout:15000})
  await p.locator('.studio .st-path').waitFor({timeout:30000})
  assert.equal((await readSave()).ledger,after.ledger)
  assert.equal((await readSave()).skills.internet.tries,1)
  console.log(width,'PASS direct guest, 3 graded + contextual decisions, one-time reward, public link unchanged, no WebGL or overflow')
  await cx.close()
 }
}finally{await browser.close()}
