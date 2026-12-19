// Feature sandbox only. Existing account check routes are intercepted; no real tokens or calls.
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {createRequire} from 'node:module'
import {createServer} from 'vite'
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH||'playwright')
const existing=await readFile(new URL('../public/demo/campus-mentor-pilot.mp4',import.meta.url))
const actual=process.env.QA_REAL_MENTOR_MEDIA==='1'
const media=Object.fromEntries(await Promise.all(['intro','pilot','recap'].flatMap(part=>['mp4','en.vtt'].map(async ext=>{
 const name=`campus-mentor-${part}.${ext}`
 return [name,actual?await readFile(new URL('../public/demo/'+name,import.meta.url)):existing]
}))))
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--disable-dev-shm-usage','--mute-audio']})
const server=await createServer({logLevel:'warn',server:{host:'127.0.0.1',port:0},plugins:[{name:'local-download-fixture',configureServer(v){
 v.middlewares.use('/__download-fixture',(req,res)=>{
  res.setHeader('Content-Type','text/html')
  res.end(`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><button id="start">Download</button>
   <script type="module">
    import '/src/studio.css'
    import { filmFor } from '/src/studio.ts'
    import { holdNearProof } from '/src/state.ts'
    import { downloadLesson } from '/src/mentorLessonDownloadDialog.ts'
    const film=filmFor('internet')
    if(film.checks.length!==4)throw Error('Expected four practice prompts')
    if(location.search.includes('fixture')) holdNearProof({qa:true})
    document.getElementById('start').onclick=()=>downloadLesson({...film,draw:()=>{}},{checks:film.checks})
    document.body.dataset.ready='yes'
   </script>`)
 })
}}]})
await server.listen()
const origin='http://127.0.0.1:'+server.httpServer.address().port
try{
 for(const width of [390,1280]){
  const phone=width<600
  const c=await browser.newContext({viewport:{width,height:phone?800:880},isMobile:phone,hasTouch:phone,acceptDownloads:true,serviceWorkers:'block',reducedMotion:'reduce'})
  let companion=false, stale=false, probes=0, checks=0
  try{
   await c.route('**/*',async r=>{
    const u=new URL(r.request().url()), request=r.request()
    if(u.origin!==origin)return r.abort()
    if(u.pathname==='/api/profile'&&u.searchParams.get('op')==='lesson-export'){
     if(process.env.QA_DEBUG)console.log('mock account endpoint',request.method(),request.postData())
     checks++
     assert.equal(request.method(),'POST')
     assert.deepEqual(request.postDataJSON(),{near:{qa:true}})
     return r.fulfill({json:{allowed:true}})
    }
    if(u.pathname.startsWith('/api/')&&!u.pathname.endsWith('.ts'))return r.abort()
    if(u.pathname.includes('campus-mentor')&&u.pathname.endsWith('.mp4')){
     const range=request.headers()['range']
     if(process.env.QA_DEBUG)console.log('mock media',u.href,range)
     if(range)probes++
     if(!u.pathname.includes('-pilot')&&(!companion||(!range&&stale)))
      return r.fulfill({contentType:'text/html',body:'<!doctype html><h1>Not a video</h1>'})
     const bytes=media[u.pathname.split('/').at(-1)]
     return r.fulfill({status:range?206:200,contentType:'video/mp4',body:range?bytes.subarray(0,32):bytes,
      headers:range?{'content-range':`bytes 0-31/${bytes.length}`}:{}})
    }
    if(u.pathname.includes('campus-mentor')&&u.pathname.endsWith('.vtt'))
     return actual?r.fulfill({contentType:'text/vtt',body:media[u.pathname.split('/').at(-1)]}):r.fulfill({status:404,body:'No optional caption file'})
    return r.continue()
   })
   const p=await c.newPage()
   p.setDefaultTimeout(12000)
   if(process.env.QA_DEBUG){p.on('requestfailed',r=>console.log('failed',r.url(),r.failure()));p.on('console',msg=>console.log('console',msg.text()));p.on('request',r=>{if(r.url().includes('/src/')||r.isNavigationRequest())console.log('request',r.url())})}
   p.on('pageerror',e=>console.error(e.message))
   p.on('response',r=>{if(r.status()>=500)console.error(r.status(),r.url())})
   const open=()=>p.getByRole('button',{name:'Download',exact:true}).click()
   const box=p.getByRole('dialog',{name:'Lesson download'})
   const response=await p.goto(origin+'/__download-fixture')
   if(process.env.QA_DEBUG)console.log('source',response.status(),(await response.text()).slice(0,350))
   await p.locator('[data-ready=yes]').waitFor({state:'attached'})
   await open()
   await box.getByRole('button',{name:'Sign in'}).waitFor()
   assert.equal(probes,0)
   await box.getByRole('button',{name:'Close'}).click()

   await p.goto(origin+'/__download-fixture?fixture=1')
   await p.locator('[data-ready=yes]').waitFor({state:'attached'})
   await open()
   const clip=box.getByRole('button',{name:'Prepare mentor clip MP4'})
   await clip.waitFor().catch(async e=>{console.error('download dialog',await box.innerText(),{checks,probes});throw e})
   assert.equal(await box.getByRole('button',{name:'Prepare offline lesson ZIP'}).count(),0)
   assert(await box.getByText(/offline mentor lesson is not ready/).isVisible())
   const dimensions=await box.evaluate(e=>[e.getBoundingClientRect().width,e.scrollWidth-e.clientWidth])
   assert(dimensions[0]<=width && dimensions[1]<=1,`dialog width: ${dimensions}`)
   await clip.click()
   const pilot=box.getByRole('link',{name:'Save mentor clip MP4'})
   await pilot.waitFor()
   let got=p.waitForEvent('download')
   await pilot.click()
   let d=await got
   assert.equal(d.suggestedFilename(),'Grind-District-Internet-Mentor-Clip.mp4')
   assert.deepEqual(await readFile(await d.path()),existing)
   await box.getByRole('button',{name:'Close'}).click()

   companion=true; stale=true
   await open()
   const full=box.getByRole('button',{name:'Prepare offline lesson ZIP'})
   await full.click()
   await box.getByRole('button',{name:'Try again'}).waitFor()
   assert.equal(await box.getByRole('link',{name:'Save lesson ZIP'}).count(),0)
   await box.getByRole('button',{name:'Close'}).click()

   stale=false
   await open()
   await full.click()
   const zip=box.getByRole('link',{name:'Save lesson ZIP'})
   await zip.waitFor()
   got=p.waitForEvent('download')
   await zip.click()
   d=await got
   assert.equal(d.suggestedFilename(),'Grind-District-The-Internet-Offline-Lesson.zip')
   const data=await readFile(await d.path())
   assert.equal(data.readUInt32LE(0),0x04034b50)
   assert(data.includes(Buffer.from('START-HERE.html')))
   assert(data.includes(Buffer.from('03 Networks and your data budget.mp4')))
   for(const [name,buffer] of Object.entries(media))
    if(actual||name.endsWith('.mp4'))assert(data.includes(buffer),`archive must contain original ${name}`)
   assert.equal(checks,5) // guest denied locally; failed build never gets a final auth recheck
   await box.getByRole('button',{name:'Close'}).click()
   await box.waitFor({state:'detached'})
   assert(await p.getByRole('button',{name:'Download',exact:true}).evaluate(e=>document.activeElement===e))
   console.log('PASS',width,'guest access gate, clip-only, stale companion, complete ZIP, native download bytes')
  }finally{await c.close()}
 }
}finally{await browser.close();await server.close()}
