import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
import {preview} from 'vite'
import {mkdirSync} from 'node:fs'
const dir=process.env.STUDIO_BROWSER_DIR,req=createRequire(import.meta.url)
const {chromium:pw}=req(dir+'/playwright-core')
const chromium=(await import(pathToFileURL(dir+'/@sparticuz/chromium/build/index.js').href)).default
const app=await preview({configFile:false,build:{outDir:process.env.BUILD_DIR||'dist-qa'},preview:{host:'127.0.0.1',port:0}})
const base='http://127.0.0.1:'+app.httpServer.address().port
const browser=await pw.launch({executablePath:await chromium.executablePath(),args:[...chromium.args,'--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader'],headless:true})
mkdirSync('../quality-shots',{recursive:true})
try {
for(const w of (process.env.WIDTH?process.env.WIDTH.split(',').map(Number):[390,1280])){
 const h=w===320?568:w===390?844:800,mobile=w<600
 const cx=await browser.newContext({viewport:{width:w,height:h},isMobile:mobile,hasTouch:mobile,serviceWorkers:'block',reducedMotion:'reduce',timezoneId:'Africa/Lagos'})
 await cx.route('**/*',r=>{const u=new URL(r.request().url());return u.origin===base&&r.request().method()==='GET'&&!u.pathname.startsWith('/api/')?r.continue():r.abort()})
 await cx.routeWebSocket('**/*',s=>s.close())
 await cx.addInitScript(tone=>{localStorage.setItem('gd.ui',tone);localStorage.setItem('gd.lite','on');localStorage.setItem('gd.voices','off');localStorage.setItem('gd.music','off');localStorage.setItem('gd.tour.v1','1');localStorage.setItem('gd.introSeen','1');window.requestAnimationFrame=cb=>window.setTimeout(()=>cb(performance.now()),document.querySelector('dialog[open]')?100:65);window.cancelAnimationFrame=id=>window.clearTimeout(id)},process.env.TONE||(w===320?'dark':'light'))
 const p=await cx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(120000)
 const hit=loc=>mobile?loc.tap():loc.click()
 await p.goto(base+'/?room=qa-readonly-observation',{waitUntil:'domcontentloaded'});await hit(p.locator('#play'))
 const guest=p.getByRole('button',{name:'Continue as guest',exact:true}),age=p.getByRole('button',{name:/18\+.*Full city/});await Promise.any([guest.waitFor({state:'visible'}),age.waitFor({state:'visible'})]);if(await guest.isVisible())await hit(guest);await hit(age)
 await p.locator('#rail-toggle').waitFor({state:'visible',timeout:180000})
 assert.ok(await p.evaluate(()=>!document.body.classList.contains('flat')&&!!document.querySelector('#view')?.getContext('webgl2')))

 const map=p.locator('.studio-hud-map')
 await hit(map); const pin=p.getByRole('button',{name:'Grind Immersion VR arcade',exact:true});await pin.waitFor({state:'visible'})
 await pin.press('Enter')
 const state=()=>p.evaluate(()=>window.__roomObstacles())
 await p.waitForFunction(()=>{const d=window.__roomObstacles?.();return d?.area==='park'&&Math.abs(d.at.x+135.5)<.5&&Math.abs(d.at.z-115.7)<.5&&Math.abs(d.avatarY-.085)<.025},undefined,{timeout:240000})
 console.log('PASS',w,'actual entrance approach height',await state())
 const cdp=mobile?await cx.newCDPSession(p):null
 const target={x:-135.5,z:112.9}
 for(let i=0;i<18;i++){
  const st=await state(),dx=target.x-st.at.x,dz=target.z-st.at.z,d=Math.hypot(dx,dz);if(d<.35)break
  const yaw=st.cameraYaw,rightX=Math.cos(yaw),rightZ=-Math.sin(yaw),fwdX=-Math.sin(yaw),fwdZ=-Math.cos(yaw)
  const u=(dx*rightX+dz*rightZ)/d,v=(dx*fwdX+dz*fwdZ)/d
  const keys=[]
  if(mobile){const b=await p.locator('#stick').boundingBox();const x=b.x+b.width/2,y=b.y+b.height/2;await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+u*16,y:y-v*16}]})}
  else{if(Math.abs(u)>.37)keys.push(u>0?'d':'a');if(Math.abs(v)>.37)keys.push(v>0?'w':'s');for(const k of keys)await p.keyboard.down(k)}
  try{await p.waitForFunction(({at,dx,dz,d})=>{const a=window.__roomObstacles().at;return ((a.x-at.x)*dx+(a.z-at.z)*dz)/d>.32},{at:st.at,dx,dz,d},{timeout:15000})}
  finally{if(mobile)await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});else for(const k of keys)await p.keyboard.up(k)}
 }
 const reached=await state();console.log('arcade floor',w,reached)
 assert.ok(Math.abs(reached.at.x+135.5)<1.2&&reached.at.z<114,'player must walk through the arcade door')
 await p.waitForFunction(()=>Math.abs(window.__roomObstacles().avatarY-.22)<.025,undefined,{timeout:15000})
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),w);assert.deepEqual(errors,[])
 console.log('PASS',w,'actual avatar grounded above raised arcade floor; no page errors or overflow')
 if(cdp)await cdp.detach();await cx.close()
}
}finally{await browser.close();app.httpServer.closeAllConnections();await new Promise(r=>app.httpServer.close(r))}
