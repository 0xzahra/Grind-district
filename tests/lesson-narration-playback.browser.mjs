import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {preview} from 'vite'
import {filmFor} from '../src/studio.ts'
import {narration} from '../src/studioVideo.ts'
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH||'playwright')
const app=await preview({configFile:false,build:{outDir:process.env.BUILD_DIR||'dist'},preview:{host:'127.0.0.1',port:0}})
const origin='http://127.0.0.1:'+app.httpServer.address().port
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage','--mute-audio']})
try{
 const cx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce'})
 await cx.route('**/*',r=>{const u=new URL(r.request().url());return u.origin===origin&&r.request().method()==='GET'&&!u.pathname.startsWith('/api/')?r.continue():r.abort()})
 await cx.addInitScript(()=>{localStorage.setItem('gd.lessonVoice','on');localStorage.setItem('gd.voices','on');const Original=window.Audio;window.__audios=[];window.Audio=function(...args){const a=new Original(...args);window.__audios.push(a);return a};window.Audio.prototype=Original.prototype})
 const p=await cx.newPage(), errors=[];p.on('pageerror',e=>errors.push(e.message))
 for(const [lesson,file] of [['memes','8c1c45a4.mp3'],['corporateRecords','d2fa8220.mp3']]){
   const f=filmFor(lesson),i=f.beats.findIndex(b=>narration(b.text).endsWith(file));assert(i>=0)
   await p.goto(origin+'/watch.html?lesson='+lesson+'&clip='+(i+1)+'&lessonOpening=0',{waitUntil:'domcontentloaded'})
   await p.locator('.st-campus-kinetic').waitFor()
   await p.getByRole('button',{name:'Play',exact:true}).click()
   await p.waitForFunction(file=>window.__audios.some(a=>a.src.endsWith(file)&&a.currentTime>.45&&!a.paused),file,{timeout:15000})
   const state=await p.evaluate(file=>{const a=window.__audios.find(x=>x.src.endsWith(file));return {duration:a.duration,time:a.currentTime,ready:a.readyState,error:a.error?.code}},file)
   assert(state.duration>1&&state.time>.45&&state.ready>=2&&!state.error)
   await p.getByRole('button',{name:'Pause',exact:true}).click()
   console.log('PASS actual narration playing',lesson,file,state)
 }
 assert.deepEqual(errors,[])
 await cx.close()
}finally{await browser.close();app.httpServer.closeAllConnections();await new Promise(r=>app.httpServer.close(r))}
