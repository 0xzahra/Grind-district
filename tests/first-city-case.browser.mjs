// Browser test: real canonical Internet lesson and existing Scam Inbox on the mobile city.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {createSave} from '../src/logic.ts'
const req=createRequire(import.meta.url)
const {chromium}=req(process.env.PLAYWRIGHT_PATH||'playwright-core')
const c=await import(process.env.CHROMIUM_MODULE||'@sparticuz/chromium')
const browser=await chromium.launch({executablePath:await c.default.executablePath(),args:[...c.default.args,'--disable-dev-shm-usage','--enable-unsafe-swiftshader']})
const origin=process.env.BASE_URL||'http://127.0.0.1:4182'
const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block'})
try{
 await context.route('**/*',r=>{const u=new URL(r.request().url());return u.origin===origin && r.request().method()==='GET'&&!u.pathname.startsWith('/api/')?r.continue():r.abort()})
 await context.routeWebSocket('**/*',s=>s.close())
 const page=await context.newPage();page.setDefaultTimeout(90000)
 const errors=[];page.on('pageerror',e=>errors.push(e.message))
 const save={...createSave(new Date(),{graphics:'low'}),seenIntro:true,posX:0,posZ:25}
 await page.addInitScript(save=>{
   for(const [k,v] of Object.entries({'gd.tour.v1':'1','gd.introSeen':'1','gd.lite':'on','gd.voices':'off','gd.music':'off','gd.lang':'en-GB','gd.guestId':'first-city-case'}))localStorage.setItem(k,v)
   localStorage.setItem('gd.save.v1.guest-first-city-case',JSON.stringify(save))
   sessionStorage.setItem('gd.guest.path','city')
   window.requestAnimationFrame=cb=>setTimeout(()=>cb(performance.now()),80)
   window.cancelAnimationFrame=id=>clearTimeout(id)
 },save)
 await page.goto(origin+'/?study=1&lesson=internet',{waitUntil:'domcontentloaded'})
 const adult=page.getByRole('button',{name:/18\+.*Full city/});await page.waitForTimeout(1500);if(await adult.isVisible())await adult.click();
 await page.waitForTimeout(2000);console.log('entry', (await page.locator('body').innerText()).slice(0,500),errors);await page.screenshot({path:'/tmp/gd-mission-debug.png'})
 await page.locator('.gd-text-study').waitFor()
 assert.equal(await page.locator('.first-city-case:visible').count(),0)
 await page.getByRole('button',{name:'Start graded decisions'}).click()
 for(const label of ['A server that holds the page','Small packets that follow shared protocols','Everyone follows shared protocols']){
  await page.getByRole('button',{name:label,exact:true}).click()
  await page.getByRole('button',{name:'Continue',exact:true}).click()
 }
 await page.getByRole('button',{name:'Finish lesson',exact:true}).click()
 const mission=page.locator('.first-city-case:visible')
 await mission.waitFor()
 assert.match(await mission.innerText(),/A familiar name/i)
 const readSave=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('gd.save.v1.guest-first-city-case')))
 const before=await readSave();assert.equal(before.skills.internet.passed,true)
 await page.screenshot({path:'/tmp/gd-first-city-briefing.png'})
 await mission.getByRole('button',{name:'Investigate in Scam Inbox'}).click()
 const lab=page.locator('dialog.gd-pg[open]')
 await lab.getByRole('button',{name:'Watch through the invite'}).click()
 assert.match(await lab.locator('.gd-pg-result').innerText(),/Verify the invitation/)
 assert.equal(await lab.getByRole('button',{name:'Close this case'}).isVisible(),false)
 await lab.getByRole('button',{name:'Call my friend on the number I already have'}).click()
 await lab.getByRole('button',{name:'Close this case'}).click()
 await lab.getByRole('button',{name:'Close',exact:true}).first().click()
 await mission.getByRole('button',{name:'Save private practice sample'}).waitFor()
 await mission.getByRole('button',{name:'Save private practice sample'}).click()
 assert.match(await mission.innerText(),/at least 30/)
 await mission.getByRole('textbox').fill('Verify the invitation by calling the friend on a number I already trust; do not open the unexpected link.')
 await mission.getByRole('button',{name:'Save private practice sample'}).click()
 await mission.getByText('Your first city case is complete',{exact:true}).waitFor()
 await page.screenshot({path:'/tmp/gd-first-city-complete.png'})
 const after=await readSave();assert.equal(after.ledger,before.ledger);assert.equal(after.reputation,before.reputation)
 const records=await page.evaluate(()=>JSON.parse(localStorage.getItem('gd.save.v1.guest-first-city-case.practiceEvidence.v1')))
 assert.equal(records.length,1);assert.equal(records[0].id,'first-city-case-v1');assert.match(records[0].rubric,/ungraded/)
 await mission.getByRole('button',{name:'Continue learning'}).click()
 await page.locator('.gd-text-study').getByText('What money is',{exact:true}).waitFor()
 assert.deepEqual(errors,[])
 console.log('PASS actual 390px city lesson, safe/unsafe case branches, private sample, next canonical lesson, no additional currency or reputation, no page errors')
}finally{await context.close();await browser.close()}
