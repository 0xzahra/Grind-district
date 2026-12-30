// Adult Studio watch defaults and retained original option; no real account or API calls.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {preview} from 'vite'
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH||'playwright')
const app=await preview({configFile:false,preview:{host:'127.0.0.1',port:0}}),origin='http://127.0.0.1:'+app.httpServer.address().port
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage','--mute-audio']})
try{for(const w of [390,1280]){
 const c=await b.newContext({viewport:{width:w,height:844},isMobile:w<600,hasTouch:w<600,serviceWorkers:'block',reducedMotion:'reduce'});await c.route('**/*',r=>{const u=new URL(r.request().url());return u.origin===origin&&r.request().method()==='GET'&&!u.pathname.startsWith('/api/')?r.continue():r.abort()})
 const p=await c.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message))
 for(const id of ['money','webEras','redFlags','p2pSharks','scams','w2Boss','earnWays','wallets','web2Skill','layers']){
  await p.goto(origin+'/watch.html?lesson='+id+'&lessonOpening=0');await p.locator('.st-campus-kinetic').waitFor()
  assert.equal(await p.locator('video.st-mentor-video').count(),0,id+' not defaulting to current cinematic scene')
  assert.equal(await p.locator('.st-campus-host video').count(),1)
  const o=p.getByRole('button',{name:'Watch recorded masterclass',exact:true}),chooser=p.locator('.st-copy summary').filter({hasText:'Film options'})
  if(await chooser.count()){await chooser.click();await o.click();await p.locator('video.st-mentor-video').waitFor();console.log('PASS',w,id,'new cutouts and retained original')}
  else console.log('PASS',w,id,'new cutouts; no original on this clip')
 }
 await p.goto(origin+'/watch.html?lesson=internet&lessonOpening=0');await p.locator('video.st-mentor-video').waitFor();console.log('PASS',w,'Internet original preserved by default')
 await p.goto(origin+'/watch.html?lesson=money&lessonOpening=0&lessonFormat=original');await p.locator('video.st-mentor-video').waitFor();console.log('PASS',w,'explicit original link')
 assert.deepEqual(errors,[]);await c.close()
}}finally{await b.close();app.httpServer.closeAllConnections();await new Promise(r=>app.httpServer.close(r))}
