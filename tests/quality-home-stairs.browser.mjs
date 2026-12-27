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
 await cx.addInitScript(tone=>{localStorage.setItem('gd.ui',tone);localStorage.setItem('gd.voices','off');localStorage.setItem('gd.music','off');localStorage.setItem('gd.tour.v1','1');localStorage.setItem('gd.introSeen','1');window.requestAnimationFrame=cb=>window.setTimeout(()=>cb(performance.now()),document.querySelector('dialog[open]')?100:65);window.cancelAnimationFrame=id=>window.clearTimeout(id)},process.env.TONE||(w===320?'dark':'light'))
 const p=await cx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(30000)
 const hit=loc=>mobile?loc.tap():loc.click()
 await p.goto(base+'/?room=qa-readonly-observation',{waitUntil:'domcontentloaded'});await hit(p.locator('#play'))
 const guest=p.getByRole('button',{name:'Continue as guest',exact:true}),age=p.getByRole('button',{name:/18\+.*Full city/});await Promise.any([guest.waitFor({state:'visible'}),age.waitFor({state:'visible'})]);if(await guest.isVisible())await hit(guest);await hit(age)
 await p.locator('#rail-toggle').waitFor({state:'visible',timeout:90000})
 assert.ok(await p.evaluate(()=>!document.body.classList.contains('flat')&&!!document.querySelector('#view')?.getContext('webgl2')))
 await hit(p.locator('#rail-toggle'))
 if(mobile)await hit(p.getByRole('button',{name:/More city tools/}))
 await hit(p.locator('#go-home'))
 const ride=p.getByRole('dialog',{name:/Getting to/})
 await Promise.any([ride.waitFor({state:'visible',timeout:90000}),p.waitForFunction(()=>document.body.classList.contains('in-room'),undefined,{timeout:90000})])
 if(await ride.isVisible())await hit(ride.getByRole('button',{name:/Walk there/}))
 await p.waitForFunction(()=>document.body.classList.contains('in-room')&&JSON.parse(localStorage.getItem('gd.lastIn')||'{}').id==='yours',undefined,{timeout:210000})
 await p.locator('.room-fade').waitFor({state:'detached',timeout:15000})
 const state=()=>p.evaluate(()=>window.__roomObstacles())
 const start=await state();console.log(w,'start',start.at,'solids',start.obs.length)
 const cdp=mobile?await cx.newCDPSession(p):null
 const targets=[{name:"gas cooker",x:406.4,z:-6},{name:"basin",x:407,z:.33},{name:"toilet",x:408.78,z:1.86},{name:"utility",x:406.8,z:4.8}]
 // Compute safe intermediate waypoints from the actual local room collision
 // observations. Only real pointer/keyboard input moves the player.
 function route({at,obs,r},goal){
  const step=.4,x0=390.5,z0=-7,nx=48,nz=36,free=(x,z)=>!obs.some(o=>o.kind==='circle'?Math.hypot(x-o.x,z-o.z)<o.r+r+.10:Math.hypot(Math.max(0,Math.abs(x-o.x)-o.hx),Math.max(0,Math.abs(z-o.z)-o.hz))<r+.10)
  const pts=Array.from({length:nx*nz},(_,i)=>({x:x0+(i%nx)*step,z:z0+Math.floor(i/nx)*step}))
  const allowed=pts.map(p=>free(p.x,p.z)),dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
  const nearest=p=>pts.reduce((best,c,i)=>allowed[i]&&(best<0||dist(c,p)<dist(pts[best],p))?i:best,-1)
  const first=nearest(at),last=nearest(goal),prev=new Int32Array(pts.length).fill(-2),queue=[first];prev[first]=-1
  for(let j=0;j<queue.length&&prev[last]===-2;j++){const n=queue[j];for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const x=n%nx+dx,z=Math.floor(n/nx)+dz;if(x<0||x>=nx||z<0||z>=nz)continue
   const i=z*nx+x;if(!allowed[i]||prev[i]!==-2)continue;prev[i]=n;queue.push(i)
  }}
  if(prev[last]===-2)return null
  const path=[];for(let i=last;i!==-1;i=prev[i])path.push(pts[i]);path.reverse()
  const clear=(a,b)=>{const steps=Math.ceil(dist(a,b)/.12);for(let i=1;i<=steps;i++)if(!free(a.x+(b.x-a.x)*i/steps,a.z+(b.z-a.z)*i/steps))return false;return true}
  const out=[];let p=at,i=0
  while(i<path.length){let j=i;while(j+1<path.length&&clear(p,path[j+1]))j++;if(dist(p,path[j])>.2){out.push(path[j]);p=path[j]}i=j+1}
  if(clear(p,goal)&&dist(p,goal)>.1)out.push(goal)
  return out
 }
 for(const target of targets){const path=route(start,target);assert.ok(path?.length,'No clear route to '+target.name);const final=path.at(-1);assert.ok(Math.hypot(final.x-target.x,final.z-target.z)<.5,'Route must finish near '+target.name);console.log('PASS',w,'actual collision geometry path to',target.name)}
 assert.ok(!start.obs.some(o=>o.kind==='box'&&Math.abs(o.x-405.3)<.05&&Math.abs(o.z+2.7)<.1),'old stair obstruction removed')
 if(!mobile){await p.keyboard.down('w');try{await p.waitForFunction(at=>Math.hypot(window.__roomObstacles().at.x-at.x,window.__roomObstacles().at.z-at.z)>.3,start.at,{timeout:20000})}finally{await p.keyboard.up('w')};assert.deepEqual(errors,[]);await cx.close();continue}
 const b=await p.locator('#stick').boundingBox(),sx=b.x+b.width/2,sy=b.y+b.height/2
 const touch=async(goal)=>{
  const at=(await state()).at,dx=goal.x-at.x,dz=goal.z-at.z,d=Math.hypot(dx,dz)
  if(d<.30)return
  const amp=Math.min(20,Math.max(9,d*10))
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:sx,y:sy}]})
  await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:sx+dz/d*amp,y:sy-dx/d*amp}]})
  try{await p.waitForFunction(({at,dx,dz,d})=>{const a=window.__roomObstacles().at;return ((a.x-at.x)*dx+(a.z-at.z)*dz)/d>Math.max(.12,d-.23)}, {at,dx,dz,d},{timeout:20000})}
  finally{await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})}
 }
 for(const target of targets.slice(0,2)){
 for(let i=0;i<22;i++){
  const st=await state(),d=Math.hypot(st.at.x-target.x,st.at.z-target.z)
  if(d<.76)break
  const pth=route(st,target);assert.ok(pth?.length,'no route in actual geometry');console.log('path',target.name,i,st.at,pth)
  await touch(pth[0]);await p.waitForTimeout(240)
 }
 const got=await state();assert.ok(Math.hypot(got.at.x-target.x,got.at.z-target.z)<.90,JSON.stringify(got.at))
 assert.ok(!/upstairs|downstairs/i.test(await p.locator('#act').textContent()||''),'no stair action')
 console.log('PASS',w,'actual joystick navigation to',target.name)
 }
 await cdp.detach();assert.deepEqual(errors,[])

 await cx.close()
}
}finally{await browser.close();app.httpServer.closeAllConnections();await new Promise(r=>app.httpServer.close(r))}
