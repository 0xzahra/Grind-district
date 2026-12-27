import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH||'playwright')
const server=process.env.LIVE_ORIGIN?null:await preview({configFile:false,preview:{host:'127.0.0.1',port:0}})
const origin=process.env.LIVE_ORIGIN||'http://127.0.0.1:'+server.httpServer.address().port
const portable=process.env.SPARTICUZ_PATH?(await import(process.env.SPARTICUZ_PATH)).default:null
const browser=await chromium.launch({executablePath:portable?await portable.executablePath():process.env.CHROMIUM_PATH,args:[...(portable?.args??[]),'--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio']})
try{
 for(const [width,height] of [[390,844],[1280,800]]){
  const mobile=width<600
  const cx=await browser.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile,serviceWorkers:'block',reducedMotion:'reduce',timezoneId:'Africa/Lagos',ignoreHTTPSErrors:false})
  await cx.route('**/*',r=>{const req=r.request(),u=new URL(req.url());return req.method()==='GET'&&((u.origin===origin&&!u.pathname.startsWith('/api/'))||/^(blob|data):$/.test(u.protocol))?r.continue():r.abort()})
  await cx.routeWebSocket('**/*',s=>s.close())
  await cx.addInitScript(()=>{for(const [k,v] of Object.entries({'gd.tour.v1':'1','gd.introSeen':'1','gd.lite':'on','gd.voices':'off','gd.music':'off','gd.lang':'en-GB','gd.guestId':'company-records-check','gd.save.v1.guest-company-records-check.studioLearningPath':'browse','gd.ui':'light'}))localStorage.setItem(k,v);window.requestAnimationFrame=cb=>window.setTimeout(()=>cb(performance.now()),document.querySelector('dialog[open]')?100:65);window.cancelAnimationFrame=id=>window.clearTimeout(id)})
  const p=await cx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(90000)
  const hit=l=>mobile?l.tap():l.click()
  const response=await p.goto(origin+'/?lesson=corporateRecords',{waitUntil:'domcontentloaded'});assert.equal(response.status(),200)
  await hit(p.locator('#play'));console.log('Lobby opened',width)
  const guest=p.getByRole('button',{name:'Continue as guest',exact:true}),age=p.getByRole('button',{name:/18\+.*Full city/})
  await Promise.any([guest.waitFor({state:'visible',timeout:25000}),age.waitFor({state:'visible',timeout:25000})])
  if(await guest.isVisible())await hit(guest)
  await hit(age);console.log('Guest age accepted',width)
  await p.locator('#menu').waitFor({state:'hidden'});console.log('City ready',width)
  const reject=p.getByRole('button',{name:'Reject optional',exact:true});if(await reject.isVisible())await hit(reject)
  assert(await p.evaluate(()=>!document.body.classList.contains('flat')&&!!document.getElementById('view')?.getContext('webgl2')),'3D WebGL2')
  const sheet=p.locator('#sheet:not([hidden])')
  await sheet.waitFor({state:'visible'})
  await sheet.getByText('Corporate intelligence: reading company records',{exact:true}).first().waitFor()
  console.log('Campus lesson visible',width)
  const play=sheet.locator('.st-playground-link')
  await play.waitFor({state:'visible'}); await hit(play)
  const pg=p.getByRole('dialog',{name:'Playground',exact:true});const file=pg.locator('.gd-company-file')
  await file.waitFor();assert.match(await pg.innerText(),/Harbour Desk Ltd \(fictional\)/i)
  const answers=['The recorded share capital and ownership; a valuation needs other evidence','₦15m','₦40m','10 + 2 − 15 + 5 = 2','Request authorised evidence of collections, payment dates, related-party terms and the audit issue before a commitment']
  await hit(file.getByRole('button',{name:'The company is worth exactly ₦5m',exact:true}))
  assert.match(await file.getByRole('status').innerText(),/Not established/)
  assert.equal(await file.getByRole('button',{name:'Open next file'}).isVisible(),false)
  for(let i=0;i<answers.length;i++){
    await hit(file.getByRole('button',{name:answers[i],exact:true}))
    assert.match(await file.getByRole('status').innerText(),/Correct/)
    if(i===2) console.log('Balance sheet decision verified',width)
    await hit(file.getByRole('button',{name:i===answers.length-1?'Write analyst memo':'Open next file'}))
  }
  assert.match(await file.innerText(),/Investigation complete/i)
  assert.match(await file.innerText(),/Correct on first attempt: 4\/5/)
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
  assert.deepEqual(errors,[])
  console.log('PASS',width,'actual Campus lesson, matching Playground, all five records, wrong answer retry, completion and no page errors')
  await cx.close()
 }
}finally{await browser.close();if(server){server.httpServer.closeAllConnections();await new Promise(r=>server.httpServer.close(r))}}
