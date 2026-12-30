import {createRequire} from 'node:module'
import {createServer} from 'vite'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH||'playwright')
const app=await createServer({server:{host:'127.0.0.1',port:0,hmr:false},define:{__STUDIO_TITLE__:'true',__PREVIEW__:'true'}});await app.listen()
const origin='http://127.0.0.1:'+app.httpServer.address().port
const lesson=process.env.CINEMA_LESSON??'chainTypes';assert(/^[a-zA-Z0-9]+$/.test(lesson))
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage','--mute-audio'],headless:true})
try{
 const p=await browser.newPage({viewport:{width:390,height:844},acceptDownloads:true});const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,120))})
 await p.route('**/*',async r=>{
  const u=new URL(r.request().url());if(u.origin!==origin)return r.abort()
  if(u.pathname==='/cinematic-test')return r.fulfill({contentType:'text/html',body:'<!doctype html><meta charset=utf-8><button>Export test</button><p id="status"></p><script>globalThis.__STUDIO_TITLE__=true;globalThis.__PREVIEW__=true</script><script type="module">import {filmFor} from "/src/studio.ts";import {movie} from "/src/studioVideo.ts";import {illustrate} from "/src/studioCanvas.ts";import {warmLessonMarks} from "/src/lessonSceneCutouts.ts";localStorage.setItem("gd.privy.userId","fixture");localStorage.setItem("gd.privy.username","local-fixture");document.querySelector("button").onclick=async()=>{let f=filmFor("chainTypes");try{const file=await movie({...f,draw:(g,t,i)=>illustrate(g,f.beats[i],t,i,true),cinematicDraw:(g,t,i)=>illustrate(g,f.beats[i],t,i,true,true,f.id),warmVisuals:()=>Promise.all(f.beats.map(warmLessonMarks))}, new AbortController().signal, s=>document.querySelector("#status").textContent=s);let a=document.createElement("a");a.href=URL.createObjectURL(file);a.download=file.name;a.textContent="Save file";document.body.append(a);document.querySelector("#status").textContent="DONE";}catch(e){document.querySelector("#status").textContent=String(e);console.error(e)}}</script>'.replace('filmFor("chainTypes")','filmFor("'+lesson+'")')})
  if(u.pathname==='/src/login.ts')return r.fulfill({contentType:'application/javascript',body:'export const accessToken=async()=> "local-fixture";'})
  if(u.pathname==='/api/profile'&&u.search==='?op=lesson-export')return r.fulfill({json:{allowed:r.request().headers().authorization==='Bearer local-fixture'}})
  if(u.pathname.startsWith('/api/')&&!u.pathname.endsWith('.ts'))return r.abort()
  return r.continue()
 })
 await p.goto(origin+'/cinematic-test')
 await p.getByRole('button',{name:'Export test'}).click()
 await p.waitForFunction(()=>document.querySelector('#status').textContent==='DONE'||document.querySelector('#status').textContent.startsWith('Error'),undefined,{timeout:240000})
 assert.equal(await p.locator('#status').innerText(),'DONE')
 const dl=await Promise.all([p.waitForEvent('download'),p.getByText('Save file').click()]).then(r=>r[0])
 const dir=process.env.CINEMA_OUTPUT??'/tmp/gd-cinema-export';mkdirSync(dir,{recursive:true});await dl.saveAs(dir+'/'+dl.suggestedFilename())
 console.log('PASS actual export',dl.suggestedFilename(),errors);assert.deepEqual(errors,[])
}finally{await browser.close();await app.close()}
