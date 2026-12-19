// Test the real Red flags edition through the real download UI, with a local synthetic account only.
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {execFileSync} from 'node:child_process'
import {createRequire} from 'node:module'
import {createServer} from 'vite'
import {filmFor} from '../src/studio.ts'
import {mentorSyllabusKey,validatedMentorDownload} from '../src/mentorLessonDownloads.ts'
import {redFlagsMentorDownload} from '../src/redFlagsMentorDownload.ts'
const film=filmFor('redFlags'),{chromium}=createRequire(import.meta.url)('playwright-core')
assert.equal(await mentorSyllabusKey(film),redFlagsMentorDownload.syllabusSha256)
assert(validatedMentorDownload(redFlagsMentorDownload,film),'validated camel-case course ID')
assert.equal(validatedMentorDownload(redFlagsMentorDownload,{...film,id:'../redFlags'}),null)
const server=await createServer({logLevel:'error',define:{__PREVIEW__:'true'},server:{host:'127.0.0.1',port:0},plugins:[{name:'local-red-flags-test-fixture',configureServer(v){
 v.middlewares.use('/__red-flags-download-fixture',(req,res)=>{
  res.setHeader('Content-Type','text/html')
  res.end(`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><body>
   <script type="module">
    import {filmFor} from '/src/studio.ts'
    import {studio} from '/src/studioPlayer.ts'
    import {holdNearProof} from '/src/state.ts'
    holdNearProof({qa:true})
    document.body.append(studio(filmFor('redFlags'),{back:()=>{},leave:()=>{}}))
    document.body.dataset.ready='yes'
   </script>`)
 })
}}]})
await server.listen()
const origin='http://127.0.0.1:'+server.httpServer.address().port
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--disable-dev-shm-usage','--mute-audio']})
try{
 for(const width of [390,1280]){
  const context=await browser.newContext({viewport:{width,height:820},acceptDownloads:true,isMobile:width===390,serviceWorkers:'block',reducedMotion:'reduce'})
  await context.route('**/*',route=>{
   const url=new URL(route.request().url())
   if(url.origin!==origin)return route.abort()
   if(url.pathname==='/api/profile'&&url.searchParams.get('op')==='lesson-export'){
    assert.deepEqual(route.request().postDataJSON(),{near:{qa:true}})
    return route.fulfill({json:{allowed:true}})
   }
   return url.pathname.startsWith('/api/')&&!url.pathname.endsWith('.ts')?route.abort():route.continue()
  })
  const p=await context.newPage()
  await p.goto(origin+'/__red-flags-download-fixture')
  await p.locator('[data-ready=yes] .st-mentor-video').waitFor()
  await p.getByRole('button',{name:'Download',exact:true}).click()
  const dialog=p.getByRole('dialog',{name:'Lesson download'})
  await dialog.getByText(/Save 3 captioned mentor videos, diagrams, and 3 offline practice checks/).waitFor()
  await dialog.getByRole('button',{name:'Prepare offline lesson ZIP'}).click()
  const save=dialog.getByRole('link',{name:'Save lesson ZIP'});await save.waitFor()
  const saving=p.waitForEvent('download');await save.click()
  const download=await saving
  assert.equal(download.suggestedFilename(),'Grind-District-redFlags-Offline-Lesson.zip')
  const archive=await download.path(), bytes=await readFile(archive)
  for(const clip of redFlagsMentorDownload.clips){
   assert(bytes.includes(await readFile(new URL('../public'+clip.video.src,import.meta.url))))
   assert(bytes.includes(await readFile(new URL('../public'+clip.captions.src,import.meta.url))))
  }
  const index=execFileSync('unzip',['-p',archive,'START-HERE.html'],{encoding:'utf8'})
  assert.match(index,/keep recovery words private/i)
  assert.match(index,/Use a previously verified contact/)
  assert.match(index,/without sharing private details/)
  assert(index.indexOf('messages you first')<index.indexOf('claim your airdrop'))
  assert.match(index,/not save progress or award a certificate/i)
  console.log('PASS',width,'downloaded ZIP with exact native media/captions, original quiz order, diagrams and offline note')
  await context.close()
 }
}finally{await browser.close();await server.close()}
