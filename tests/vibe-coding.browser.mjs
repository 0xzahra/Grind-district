import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'
import { filmFor } from '../src/studio.ts'
import { VIBE_CHAPTERS, VIBE_STAGES } from '../src/vibeCodingData.ts'
import { isCoursePassLabel } from '../src/courseTitleHistory.ts'

const film=filmFor('building')
assert(film && film.title==='Vibe Coding')
for(const chapter of VIBE_CHAPTERS) assert(film.beats.some(b=>b.heading===chapter.title),chapter.title)
assert.equal(film.checks.length,4,'existing course checks preserved')
assert.equal(new Set(film.anchors).size,film.checks.length)
assert(film.anchors.every(i=>film.beats[i]?.heading==='Show what you built'))
assert(isCoursePassLabel('building',film.title,'Passed Building'))

const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH||'playwright')
const app=await preview({configFile:false,preview:{host:'127.0.0.1',port:0}})
const origin='http://127.0.0.1:'+app.httpServer.address().port
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio']})
try {
 for(const [width,height] of [[390,844],[1280,800]]) {
  const mobile=width<600
  const cx=await browser.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile,serviceWorkers:'block',reducedMotion:'reduce',locale:'en-GB'})
  const writes=[],errors=[],outbound=[]
  await cx.route('**/*', route=>{
    const req=route.request(),u=new URL(req.url())
    if(req.method()!=='GET') writes.push(u.pathname)
    if(u.origin!==origin && /^https?:/.test(u.protocol)) outbound.push(u.hostname)
    return req.method()==='GET' && ((u.origin===origin&&!u.pathname.startsWith('/api/')) || /^(blob|data):$/.test(u.protocol)) ? route.continue() : route.abort()
  })
  await cx.routeWebSocket('**/*',s=>s.close())
  await cx.addInitScript(()=>{
   for (const [k,v] of Object.entries({'gd.tour.v1':'1','gd.introSeen':'1','gd.lite':'on','gd.voices':'off','gd.music':'off','gd.lang':'en-GB','gd.guestId':'vibe-check'})) localStorage.setItem(k,v)
   window.vibeRecaps=0;window.addEventListener('gd:recap-practice',()=>window.vibeRecaps++)
  })
  const p=await cx.newPage(); p.setDefaultTimeout(27000);p.on('pageerror',e=>errors.push(e.message))
  const hit=c=>mobile?c.tap():c.click()
  await p.goto(origin,{waitUntil:'domcontentloaded'})
  await hit(p.locator('#play'));await hit(p.getByRole('button',{name:/18\+.*Full city/}))
  await p.locator('#menu').waitFor({state:'hidden'})
  assert(await p.evaluate(()=>!document.body.classList.contains('flat')&&!!document.getElementById('view')?.getContext('webgl2')))
  console.log('City ready',width)
  await hit(p.locator('#rail-toggle'));await hit(p.locator('#cc-playground'))
  const home=p.getByRole('dialog',{name:'Playground',exact:true})
  await hit(home.locator('.gd-pg-tile[data-space=vibe]'))
  await hit(home.getByRole('button',{name:'Open the full Vibe Coding workspace',exact:true}))
  const lab=p.getByRole('dialog',{name:'Vibe Coding',exact:true})
  const training=lab.locator('.vcamp')
  await training.locator('h3').waitFor()
  const ptraining=title=>training.getByRole('button',{name:title,exact:true})
  const status=()=>training.locator('.vcamp-feedback').innerText()
  const sendStage=(i,right=true)=>hit(ptraining(VIBE_STAGES[i][right?2:3]))
  outbound.length=0;writes.length=0
  const network=training.getByRole('combobox',{name:'Optional practice network',exact:true})
  assert.equal(await network.inputValue(),'No blockchain')
  await network.selectOption('Base Sepolia')
  assert.match(await training.locator('.vcamp-muted').innerText(),/Base Sepolia explorer/)
  assert(await training.evaluate(e=>e.scrollWidth<=e.clientWidth+1))
  await sendStage(0,false);await sendStage(0,false);await sendStage(0,false)
  await hit(ptraining('Return to checkpoint'))
  assert.match(await training.locator('output').innerText(),/15 training credits/)
  await sendStage(0);await sendStage(1);await sendStage(2);await sendStage(3)
  assert.match(await status(),/Prove the problem first/)
  await hit(ptraining('Save sample workshop'));await hit(ptraining('Simulate refresh'))
  assert.match(await status(),/not saved/)
  await sendStage(3);await sendStage(4);await sendStage(5)
  assert.match(await status(),/All four checks/)
  const size=training.getByRole('combobox',{name:'Sample layout',exact:true})
  for(const layout of ['Phone','Desktop']){
    await size.selectOption(layout)
    await hit(ptraining('Save sample workshop'));await hit(ptraining('Simulate refresh'))
    assert.match(await status(),/still saved/)
    await hit(ptraining('Cancel sample RSVP'))
    assert.match(await status(),/did not change/)
  }
  await sendStage(5);await sendStage(6)
  await training.getByRole('heading',{name:'Release rehearsal complete',exact:true}).waitFor()
  await hit(training.getByText('Copy a prompt or try a mini challenge',{exact:true}))
  await hit(training.getByText(VIBE_CHAPTERS[0].title,{exact:true}))
  await training.getByRole('textbox',{name:VIBE_CHAPTERS[0].title+' prompt',exact:true}).waitFor()
  await hit(training.getByText('Before you paste into an AI tool',{exact:true}))
  await training.getByRole('link',{name:'Gemini Apps Privacy Hub',exact:true}).waitFor()
  await hit(training.getByText('Separate facts from predictions',{exact:true}))
  await training.getByRole('textbox',{name:'Separate facts from predictions prompt',exact:true}).waitFor()
  assert.equal(await p.evaluate(()=>window.vibeRecaps),1)
  assert.deepEqual(outbound,[]);assert.deepEqual(writes.filter(k=>k!=='/api/track'),[]);assert.deepEqual(errors,[])
  console.log('PASS',width,'real 3D route, split layouts, checkpoint, refresh, rehearsal and prompt library')
  await cx.close()
 }
}finally{await browser.close();app.httpServer.closeAllConnections();await new Promise(r=>app.httpServer.close(r))}
