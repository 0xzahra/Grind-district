// Actual native ZIP with local synthetic sign-in proof; no real account or network writes.
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {execFileSync} from 'node:child_process'
import {createRequire} from 'node:module'
import {createServer} from 'vite'
import {filmFor} from '../src/studio.ts'
import {mentorSyllabusKey,validatedMentorDownload} from '../src/mentorLessonDownloads.ts'
import {scamsMentorDownload} from '../src/scamsMentorDownload.ts'
const {chromium}=createRequire(import.meta.url)('playwright-core'), film=filmFor('scams')
assert.equal(scamsMentorDownload.syllabusSha256,await mentorSyllabusKey(film))
assert(validatedMentorDownload(scamsMentorDownload,film));assert(!validatedMentorDownload(scamsMentorDownload,filmFor('w2Boss')))
const server=await createServer({logLevel:'error',server:{host:'127.0.0.1',port:0},plugins:[{name:'local-scams-download-fixture',configureServer(vite){
 vite.middlewares.use('/__scams-download-fixture',(req,res)=>{
  res.setHeader('Content-Type','text/html')
  res.end(`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><button id="open">Download</button><script type="module">
  import '/src/studio.css';import {filmFor} from '/src/studio.ts';import {holdNearProof} from '/src/state.ts';import {downloadLesson} from '/src/lessonDownload.ts';import {validatedMentorDownload} from '/src/mentorLessonDownloads.ts';import {scamsMentorDownload} from '/src/scamsMentorDownload.ts';
  const f=filmFor('scams');holdNearProof({qa:true});document.getElementById('open').onclick=()=>downloadLesson({...f,draw:()=>{}},undefined,validatedMentorDownload(scamsMentorDownload,f));document.body.dataset.ready='yes';</script>`)
 })
}}]})
await server.listen()
const origin='http://127.0.0.1:'+server.httpServer.address().port
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--mute-audio']})
try{for(const width of (process.env.QA_WIDTHS?.split(',').map(Number)||[390,1280])){
 const ctx=await browser.newContext({viewport:{width,height:844},isMobile:width<600,acceptDownloads:true,reducedMotion:'reduce',serviceWorkers:'block'})
 await ctx.route('**/*',route=>{
  const url=new URL(route.request().url());if(url.origin!==origin)return route.abort()
  if(url.pathname==='/api/profile'&&url.searchParams.get('op')==='lesson-export'){
   assert.deepEqual(route.request().postDataJSON(),{near:{qa:true}});return route.fulfill({json:{allowed:true}})
  }
  return url.pathname.startsWith('/api/')&&!url.pathname.endsWith('.ts')?route.abort():route.continue()
 })
 const p=await ctx.newPage();await p.goto(origin+'/__scams-download-fixture');await p.locator('[data-ready=yes]').waitFor()
 await p.getByRole('button',{name:'Download',exact:true}).click();const dialog=p.getByRole('dialog',{name:'Lesson download'})
 await dialog.getByText(/Save 5 captioned mentor videos, diagrams, and 4 offline practice checks/).waitFor()
 await dialog.getByRole('button',{name:'Prepare offline lesson ZIP'}).click();const save=dialog.getByRole('link',{name:'Save lesson ZIP'});await save.waitFor()
 const event=p.waitForEvent('download');await save.click();const download=await event
 assert.equal(download.suggestedFilename(),'Grind-District-scams-Offline-Lesson.zip')
 const path=await download.path(),bytes=await readFile(path)
 for(const clip of scamsMentorDownload.clips){assert(bytes.includes(await readFile(new URL('../public'+clip.video.src,import.meta.url))));assert(bytes.includes(await readFile(new URL('../public'+clip.captions.src,import.meta.url))))}
 const index=execFileSync('unzip',['-p',path,'START-HERE.html'],{encoding:'utf8'}), readme=execFileSync('unzip',['-p',path,'READ-ME.txt'],{encoding:'utf8'}),files=execFileSync('unzip',['-Z1',path],{encoding:'utf8'})
 const cursor=film.checks.map(q=>readme.indexOf(q.prompt));assert(cursor.every((x,i)=>x>=0&&(!i||x>cursor[i-1])))
 assert.match(index,/does not save progress or award a certificate/i);assert(!/Inbox/i.test(files))
 console.log('PASS',width,'native exact five videos/caption pairs, four existing ordered checks, no Inbox export or progress')
 await ctx.close()
}}finally{await browser.close();await server.close()}
