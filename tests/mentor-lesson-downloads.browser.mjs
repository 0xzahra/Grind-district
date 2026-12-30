// Browser transfer test with synthetic authorization and local known-good media.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFile} from 'node:fs/promises'
import {createRequire} from 'node:module'
import {createServer} from 'vite'
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH||'playwright')
const proof=await readFile(new URL('../public/demo/campus-mentor-pilot.mp4',import.meta.url))
const vtt=Buffer.from('WEBVTT\n\n00:00:00.100 --> 00:00:01.200\nFixture caption.\n')
const asset=(name,bytes)=>({src:'/demo/'+name,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')})
const clips=['exchange','price','budget'].map((id,i)=>({id,title:id,fileName:`0${i+1} ${id}.mp4`,durationMs:35100,video:asset(id+'.mp4',proof),captions:asset(id+'.en.vtt',vtt)}))
const sections=clips.map((c,i)=>({clipId:c.id,title:c.title,startMs:0,endMs:c.durationMs,beats:[[0],[1,2,3,4,5],[6]][i],after:[[1],[0,2],[3]][i],diagram:['First','Next'],note:'Browser fixture only.'}))
const embed=(x)=>JSON.stringify(x).replace(/</g,'\\u003c')
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--disable-dev-shm-usage','--mute-audio']})
const server=await createServer({logLevel:'error',server:{host:'127.0.0.1',port:0},plugins:[{name:'mentor-zip-browser-fixture',configureServer(v){
 v.middlewares.use('/__mentor-download-fixture',(req,res)=>{
  res.setHeader('Content-Type','text/html')
  res.end(`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><button id="start">Download</button>
   <script type="module">
    import '/src/studio.css'
    import { filmFor } from '/src/studio.ts'
    import { holdNearProof } from '/src/state.ts'
    import { downloadLesson } from '/src/mentorLessonDownloadDialog.ts'
    import { mentorSyllabusKey, validatedMentorDownload } from '/src/mentorLessonDownloads.ts'
    const film=filmFor('money')
    const syllabusSha256=await mentorSyllabusKey(film)
    const prepared=validatedMentorDownload({lessonId:film.id,syllabusSha256,clips:${embed(clips)},sections:${embed(sections)}},film)
    if(!prepared)throw Error('Invalid browser test sheet')
    holdNearProof({qa:true})
    document.getElementById('start').onclick=()=>downloadLesson({...film,draw:()=>{},cinematicDraw:()=>{}},undefined,prepared)
    document.body.dataset.ready='yes'
   </script>`)
 })
}}]})
await server.listen()
const origin='http://127.0.0.1:'+server.httpServer.address().port
try {
 for(const width of [390,1280]){
  const c=await browser.newContext({viewport:{width,height:780},isMobile:width===390,hasTouch:width===390,acceptDownloads:true,serviceWorkers:'block',reducedMotion:'reduce'})
  let fault='missing-captions'
  await c.route('**/*',async r=>{
   const u=new URL(r.request().url())
   if(u.origin!==origin)return r.abort()
   if(u.pathname==='/api/profile'&&u.searchParams.get('op')==='lesson-export'){
    assert.deepEqual(r.request().postDataJSON(),{near:{qa:true}})
    return r.fulfill({json:{allowed:true}})
   }
   if(u.pathname.startsWith('/api/')&&!u.pathname.endsWith('.ts'))return r.abort()
   if(u.pathname.startsWith('/demo/')&&u.pathname.endsWith('.vtt')){
    if(fault==='missing-captions')return r.fulfill({status:404,body:'Missing caption'})
    return r.fulfill({contentType:'text/vtt',body:vtt})
   }
   if(u.pathname.startsWith('/demo/')&&u.pathname.endsWith('.mp4')){
    const range=r.request().headers().range
    if(range)return r.fulfill({status:206,contentType:'video/mp4',headers:{'content-range':`bytes 0-31/${proof.length}`},body:proof.subarray(0,32)})
    const bytes=Buffer.from(proof)
    if(fault==='changed')bytes[300]^=1
    return r.fulfill({contentType:'video/mp4',body:bytes})
   }
   return r.continue()
  })
  try{
   const p=await c.newPage();p.setDefaultTimeout(15000)
   await p.goto(origin+'/__mentor-download-fixture')
   await p.locator('[data-ready=yes]').waitFor({state:'attached'})
   const open=()=>p.getByRole('button',{name:'Download',exact:true}).click()
   const dialog=p.getByRole('dialog',{name:'Lesson download'})
   const close=()=>dialog.getByRole('button',{name:'Close',exact:true}).click()
   await open()
   await dialog.getByText(/complete offline mentor edition is not available/).waitFor()
   assert.equal(await dialog.getByRole('button',{name:'Prepare offline lesson ZIP'}).count(),0)
   await close()
   fault='changed'
   await open()
   const cinema=dialog.getByRole('button',{name:'Prepare cinematic video · with credits'});await cinema.waitFor();assert(await cinema.evaluate(el=>el.classList.contains('st-go')));assert.equal(await dialog.getByRole('button',{name:'Prepare offline lesson ZIP'}).evaluate(el=>el.classList.contains('st-go')),false)
   await dialog.getByRole('button',{name:'Prepare offline lesson ZIP'}).click()
   await dialog.getByText(/not the approved version/).waitFor()
   assert.equal(await dialog.getByRole('link',{name:'Save lesson ZIP'}).count(),0)
   fault=''
   await dialog.getByRole('button',{name:'Try again'}).click()
   await dialog.getByRole('button',{name:'Prepare offline lesson ZIP'}).click()
   const save=dialog.getByRole('link',{name:'Save lesson ZIP'})
   await save.waitFor()
   const saved=p.waitForEvent('download')
   await save.click()
   const d=await saved
   assert.equal(d.suggestedFilename(),'Grind-District-money-Offline-Lesson.zip')
   const bytes=await readFile(await d.path())
   assert(bytes.includes(proof)&&bytes.includes(vtt)&&bytes.includes(Buffer.from('03 budget.en.vtt')))
   assert(bytes.indexOf('I paid the tailor')<bytes.indexOf('The price tag says'))
   assert(bytes.includes(Buffer.from('A new device needs monthly payments')))
   await close()
   console.log('PASS',width,'missing captions, changed media, exact ZIP and Money question order')
  }finally{await c.close()}
 }
}finally{await browser.close();await server.close()}
