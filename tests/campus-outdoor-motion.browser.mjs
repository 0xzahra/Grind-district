import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {preview} from 'vite'
const req=createRequire(import.meta.url),{chromium}=req(process.env.PLAYWRIGHT_PATH||'playwright')
const app=await preview({configFile:false,preview:{host:'127.0.0.1',port:0}}),base='http://127.0.0.1:'+app.httpServer.address().port
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage','--mute-audio']})
try{for(const [w,h] of [[390,844],[1280,800]]){const c=await b.newContext({viewport:{width:w,height:h},isMobile:w<600,hasTouch:w<600,serviceWorkers:'block',reducedMotion:'no-preference'});await c.route('**/*',r=>{const u=new URL(r.request().url());return u.origin===base&&r.request().method()==='GET'&&!u.pathname.startsWith('/api/')?r.continue():r.abort()});const p=await c.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message))
for(const [clip,location] of [[2,'campus-plaza'],[3,'park-walk'],[4,'waterfront-walk']]){await p.goto(base+'/watch.html?lesson=chainTypes&clip='+clip+'&lessonOpening=0',{waitUntil:'domcontentloaded'});const v=p.locator('.st-campus-host video');await v.waitFor();assert((await v.getAttribute('poster')).endsWith('/'+location+'.webp'));assert.equal(await p.locator('.st-campus-host-name').count(),0)
const play=p.getByRole('button',{name:'Play',exact:true}).first();if(await play.count())await play.click();await p.waitForFunction(()=>{const video=document.querySelector('.st-campus-host video');return video&&video.readyState>=2&&video.currentTime>.25},{timeout:14000})
const start=await v.evaluate(x=>x.currentTime);await p.waitForTimeout(700);const end=await v.evaluate(x=>x.currentTime);assert(end>start+.15,'actual mentor motion must advance '+location);await p.screenshot({path:'/tmp/gd-mentor-cutout-'+location+'-'+w+'.png',fullPage:true});console.log('PASS',w,location,start,end)
}assert.deepEqual(errors,[]);await c.close()}}finally{await b.close();app.httpServer.closeAllConnections();await new Promise(r=>app.httpServer.close(r))}
