// Inventory source and the actual public Watch routes, with local services disabled.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {preview} from 'vite'
import {COURSES} from '../src/courses.ts'
import {LIFE} from '../src/lifeLessons.ts'
import {filmFor} from '../src/studio.ts'
import {narration} from '../src/studioVideo.ts'
const req=createRequire(import.meta.url),{chromium}=req(process.env.PLAYWRIGHT_PATH||'playwright')
const app=await preview({configFile:false,build:{outDir:process.env.BUILD_DIR||'dist'},preview:{host:'127.0.0.1',port:0}})
const origin='http://127.0.0.1:'+app.httpServer.address().port
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage','--mute-audio']})
const films=[...new Set([...COURSES.map(c=>c.id),...LIFE.map(c=>c.id),'challenge'])].map(filmFor).filter(Boolean)
try {
 for(const width of [390,1280]){
 const ctx=await browser.newContext({viewport:{width,height:844},isMobile:width===390,hasTouch:width===390,serviceWorkers:'block',reducedMotion:'reduce'})
 await ctx.route('**/*',r=>{const u=new URL(r.request().url());return u.origin===origin&&r.request().method()==='GET'&&!u.pathname.startsWith('/api/')?r.continue():r.abort()})
 const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message))
 for(const f of films){
  await p.goto(origin+'/watch.html?lesson='+f.id+'&lessonOpening=0',{waitUntil:'domcontentloaded'})
  await p.locator('.studio').waitFor({timeout:10000})
  const x=await p.evaluate(()=>({caption:!!document.querySelector('.st-campus-kinetic'),film:!!document.querySelector('video.st-mentor-video'),overflow:document.documentElement.scrollWidth>innerWidth}))
  assert(x.caption||x.film, f.id+' has neither illustrated lesson nor existing masterclass')
  assert(!x.overflow, f.id+' horizontal overflow')
  console.log('PASS',width,f.id,x.film?'recorded':'illustrated')
 }
 assert.deepEqual(errors,[]);console.log('CATALOG',films.length,'films',films.reduce((n,f)=>n+f.beats.length,0),'beats',films.reduce((n,f)=>n+f.beats.filter(b=>narration(b.text)).length,0),'recorded narration lookups')
 await ctx.close()
 }
}finally{await browser.close();app.httpServer.closeAllConnections();await new Promise(r=>app.httpServer.close(r))}
