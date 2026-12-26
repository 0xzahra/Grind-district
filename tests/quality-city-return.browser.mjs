import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
import {preview} from 'vite'
import {mkdirSync} from 'node:fs'
const dir=process.env.STUDIO_BROWSER_DIR,req=createRequire(import.meta.url)
const {chromium:pw}=req(dir+'/playwright-core')
const chromium=(await import(pathToFileURL(dir+'/@sparticuz/chromium/build/index.js').href)).default
const app=await preview({configFile:false,build:{outDir:process.env.BUILD_DIR||'dist-qa'},preview:{host:'127.0.0.1',port:0}})
const base='http://127.0.0.1:'+app.httpServer.address().port
const browser=await pw.launch({executablePath:await chromium.executablePath(),args:[...chromium.args,'--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio'],headless:true})
mkdirSync('../quality-shots',{recursive:true})
try{
for(const [w,h] of (process.env.WIDTH==='390'?[[390,844]]:process.env.WIDTH==='1280'?[[1280,800]]:[[390,844],[1280,800]])){
 const mobile=w<600
 const cx=await browser.newContext({viewport:{width:w,height:h},isMobile:mobile,hasTouch:mobile,serviceWorkers:'block',reducedMotion:'reduce',timezoneId:'Africa/Lagos'})
 await cx.route('**/*',r=>{const u=new URL(r.request().url());return u.origin===base&&r.request().method()==='GET'&&!u.pathname.startsWith('/api/')?r.continue():r.abort()})
 await cx.routeWebSocket('**/*',s=>s.close())
 const p=await cx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(90000)
 const now=()=>Date.now()-start
 const hit=loc=>mobile?loc.tap():loc.click()
 const getSlot=()=>p.evaluate(()=>Object.keys(localStorage).find(k=>/^gd\.save\.v1\.guest-[^.]+$/.test(k)))
 const read=async()=>{const k=await getSlot();if(!k)throw Error('missing fresh guest slot');return p.evaluate(k=>JSON.parse(localStorage.getItem(k)),k)}
 const viewport=()=>p.evaluate(()=>document.documentElement.scrollWidth)
 const start=Date.now()
 await p.goto(base,{waitUntil:'domcontentloaded'});await hit(p.locator('#play'));const startClicked=now()
 await hit(p.getByRole('button',{name:'Continue as guest',exact:true}));await hit(p.getByRole('button',{name:/18\+.*Full city/}));const aged=now()
 await p.waitForFunction(()=>performance.getEntriesByName('gd:revealed').length>0,undefined,{timeout:180000})
 const skipped=await p.locator('.studio-arrival[open] .studio-skip').isVisible()
 if(skipped) await hit(p.locator('.studio-arrival[open] .studio-skip'))
 const first=p.getByRole('button',{name:'Start your first lesson',exact:true})
 await first.waitFor({state:'visible',timeout:120000});const landed=now()
 assert(await p.evaluate(()=>!document.body.classList.contains('flat')&&!!document.querySelector('#view')?.getContext('webgl2')))
 const before=await read();assert(!before.skills.internet?.passed)
 assert.equal(await viewport(),w)
 await hit(first)
 const text=p.getByRole('button',{name:'Read lesson (text only)',exact:true});await hit(text)
 const lesson=p.locator('.gd-text-study');await lesson.waitFor()
 const lessonOpened=now();const afterOpen=await read();console.log(w,'activities before/open',JSON.stringify({before:before.activities.slice(0,8),opened:afterOpen.activities.slice(0,8),beforeRep:before.reputation,openedRep:afterOpen.reputation}));console.log(w,'first lesson',JSON.stringify({startClicked,aged,landed,lessonOpened,skipped}))
 await hit(lesson.getByRole('button',{name:'Start graded decisions',exact:true}))
 const question=lesson.locator('.gd-text-choices button')
 const wrong=question.filter({hasNotText:/A server that holds the page/}).first()
 console.log(w,'wrong choice',await wrong.innerText());await hit(wrong)
 assert.match(await lesson.getByRole('status').innerText(),/Try again/)
 assert.equal(await lesson.getByRole('button',{name:'Continue',exact:true}).count(),0)
 const answers=['A server that holds the page','Small packets that follow shared protocols','Everyone follows shared protocols']
 for(const correct of answers){await hit(lesson.getByRole('button',{name:correct,exact:true})); assert.match(await lesson.getByRole('status').innerText(),/Correct/);await hit(lesson.getByRole('button',{name:'Continue',exact:true}))}
 await hit(lesson.getByRole('button',{name:'Finish lesson',exact:true}))
 const mission=p.locator('.first-city-case:visible');await mission.waitFor()
 const rewardAt=now(),after=await read();console.log(w,'reward',JSON.stringify({rewardAt,rep:after.reputation-before.reputation,cash:after.ledger-before.ledger,skill:after.skills.internet}))
 assert.equal(after.skills.internet.passed,true);console.log(w,'reward activities',JSON.stringify(after.activities.slice(0,12)));assert.equal(after.reputation-afterOpen.reputation,13);assert.equal(after.activities.filter(a=>a.label==='Reputation: course passed').length,1);assert.equal(after.activities.filter(a=>a.label==='Inspired bonus').length,1);assert.equal(after.ledger-afterOpen.ledger,35)
 assert.match(await mission.innerText(),/A familiar name/)
 await hit(mission.getByRole('button',{name:'Investigate in Scam Inbox'}))
 const lab=p.locator('dialog.gd-pg[open]');await hit(lab.getByRole('button',{name:'Watch through the invite'}))
 assert.match(await lab.locator('.gd-pg-result').innerText(),/Verify the invitation/)
 assert.equal(await lab.getByRole('button',{name:'Close this case'}).isVisible(),false)
 await hit(lab.getByRole('button',{name:'Call my friend on the number I already have'}));await hit(lab.getByRole('button',{name:'Close this case'}));await hit(lab.getByRole('button',{name:'Close',exact:true}).first())
 await mission.getByRole('button',{name:'Save private practice sample'}).waitFor()
 await hit(mission.getByRole('button',{name:'Save private practice sample'}));assert.match(await mission.innerText(),/at least 30/)
 await mission.getByRole('textbox').fill('Verify the invitation by calling the friend on a number I already trust; do not open the unexpected link.')
 await hit(mission.getByRole('button',{name:'Save private practice sample'}));await mission.getByText('Your first city case is complete',{exact:true}).waitFor()
 const complete=await read();assert.equal(complete.ledger,after.ledger);assert.equal(complete.reputation,after.reputation)
 const slot=await getSlot(),records=await p.evaluate(k=>JSON.parse(localStorage.getItem(k+'.practiceEvidence.v1')),slot);assert.equal(records.length,1);assert.match(records[0].rubric,/ungraded/)
 const caseAt=now();console.log('CASE SAVED',w)
 await p.screenshot({path:'../quality-shots/fresh-city-case-'+w+'.png',timeout:60000})
 await hit(mission.getByRole('button',{name:'Continue learning'}))
 const nextLesson=p.locator('.gd-text-study');await nextLesson.getByText('What money is',{exact:true}).waitFor({timeout:90000})
 assert.equal(await p.evaluate(()=>sessionStorage.getItem('gd.studio.studyMode')),'text')
 console.log('NEXT LESSON',w);const nextCard=p.locator('.lx-feature').filter({hasText:'What money is'})
 const checkText=async()=>{await nextLesson.getByText('What money is',{exact:true}).waitFor({timeout:90000});assert.equal(await p.evaluate(()=>sessionStorage.getItem('gd.studio.studyMode')),'text')}
 await hit(nextLesson.getByRole('button',{name:'Back to Campus',exact:true}))
 await hit(nextCard);await checkText();console.log('RETURN via Campus list',w)
 await hit(p.locator('#sheet .sheet-head').getByRole('button',{name:'Close',exact:true}))
 const openCampus=async()=>{
   if(mobile){await hit(p.locator('#studio-hud-dock').getByRole('button',{name:'Campus',exact:true}))}
   else{await hit(p.locator('#rail-toggle'));await hit(p.locator('#cc-career'))}
   await nextCard.waitFor();await hit(nextCard)
 }
 await openCampus();await checkText();console.log('RETURN via city shortcut',w)
 assert.equal((await read()).skills.internet.passed,true)
 await p.reload({waitUntil:'domcontentloaded'});console.log('RELOAD',w)
 await p.locator('#play').waitFor({state:'visible',timeout:90000})
 if(await p.locator('#play').isVisible()){
   await hit(p.locator('#play'))
   const guest=p.getByRole('button',{name:'Continue as guest',exact:true})
   await guest.waitFor({state:'visible',timeout:30000});await hit(guest);console.log('RELOAD guest',w)
 }
 await p.waitForFunction(()=>performance.getEntriesByName('gd:revealed').length>0,undefined,{timeout:180000})
 if(await p.locator('.studio-arrival[open] .studio-skip').isVisible())await hit(p.locator('.studio-arrival[open] .studio-skip'))
 await openCampus();await checkText();console.log('RETURN after reload',w)
 const returned=await read(),retSlot=await getSlot()
 assert.equal(retSlot,slot);assert.equal(returned.skills.internet.passed,true)
 assert.equal(returned.activities.filter(a=>a.label==='Reputation: course passed').length,1)
 const retRecords=await p.evaluate(k=>JSON.parse(localStorage.getItem(k+'.practiceEvidence.v1')),slot)
 assert.equal(retRecords.length,1)
 await hit(nextLesson.getByRole('button',{name:'Watch lesson',exact:true}));await p.locator('.studio').waitFor()
 assert.equal(await p.evaluate(()=>sessionStorage.getItem('gd.studio.studyMode')),'film')
 await hit(p.getByRole('button',{name:'Exit lesson',exact:true}))
 await openCampus();await p.locator('.studio').waitFor()
 assert.equal(await p.evaluate(()=>sessionStorage.getItem('gd.studio.studyMode')),'film')
 console.log('PASS REOPEN',w,JSON.stringify({sameGuest:retSlot===slot,passed:returned.skills.internet.passed,privateRecords:retRecords.length,mode:'film'}))

 assert.deepEqual(errors,[]);assert.equal(await viewport(),w)
 console.log('PASS',w,JSON.stringify({startClicked,aged,landed,lessonOpened,rewardAt,caseAt,nextAt:now(),rep:after.reputation-before.reputation,cash:after.ledger-before.ledger,privateRecords:records.length,errors}))
 await cx.close()
}
}finally{await browser.close();app.httpServer.closeAllConnections();await new Promise(r=>app.httpServer.close(r))}
