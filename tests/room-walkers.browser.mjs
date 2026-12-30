// Private, local actual-room geometry + rendering test; no live account or API writes.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
import {build,preview} from 'vite'
import {writeFileSync,rmSync,mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
const dir=process.env.STUDIO_BROWSER_DIR,req=createRequire(import.meta.url),{chromium:pw}=req(dir+'/playwright-core')
const chrome=(await import(pathToFileURL(dir+'/@sparticuz/chromium/build/index.js').href)).default
const html=`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><script>window.__STUDIO_TITLE__=true;window.__PREVIEW__=true;window.__BUILD__="room-walk-qa";localStorage.setItem("gd.lite",innerWidth<600?"on":"off");</script><script type=module>
import * as THREE from 'three'
import {createInteriors} from '/src/interiors.ts'
import {setCityPhase} from '/src/cityClock.ts'
import {blocked} from '/src/physics.ts'
import {STUDIO_UPPER} from '/src/studioUpperFloors.ts'
import {localRoomObstacle} from '/src/roomWalkers.ts'
const scene=new THREE.Scene();const renderer=new THREE.WebGLRenderer({antialias:false});renderer.setSize(innerWidth,innerHeight);document.body.append(renderer.domElement)
let player={x:0,z:0};const rooms=createInteriors(scene,{player:()=>player,toast:()=>{},openPanel:()=>{},onLook:()=>{},busy:(_time,x,z)=>{player={x,z}},sit:()=>{},market:{stallState:()=>({kind:"free"}),onChange:()=>{},open:()=>{}}})
const camera=new THREE.PerspectiveCamera(55,innerWidth/innerHeight,.1,160)
window.run=async(room,level=0)=>{
 const entry=rooms.enter(room);player={x:entry.x,z:entry.z}
 if(level){rooms.uses().find(u=>u.id==='public-floor-up').run();for(let i=1;i<level;i++)rooms.uses().find(u=>u.id==='public-floor-next').run()}
 const group=level?scene.getObjectByName('Studio upper '+room+' '+level):rooms.group(room);const live=group.children.filter(o=>o.name==='studio-indoor-walker')
 const startAt=performance.now();while(live.some(w=>!w.userData.person)&&performance.now()-startAt<8000)await new Promise(r=>setTimeout(r,100))
 const origin={x:group.position.x,z:group.position.z};const obs=rooms.obstacles()
 const list=live.map(w=>({w,collider:obs.find(o=>o.kind==='circle'&&Math.abs(o.x-origin.x-w.position.x)<.001&&Math.abs(o.z-origin.z-w.position.z)<.001)}))
 if(room==='trading'&&!level){
  // The office has an actual doorway, not a ghost pane; either side remains solid.
  const local=obs.map(o=>localRoomObstacle(o,origin));if(blocked(local,7.3,2.5,.42)||!blocked(local,6.1,2.5,.42)||!blocked(local,8.5,2.5,.42))throw Error('trading office glass doorway invalid')
 }
 const others=obs.filter(o=>!list.some(w=>w.collider===o)).map(o=>localRoomObstacle(o,origin))
 setCityPhase(.42)
 const init=live.map(w=>[w.position.x,w.position.z]);let collisions=0,colliderMismatch=0,maxStep=0;const travelled=live.map(()=>0);let pairCollisions=0
 for(let step=0;step<180;step++){const prev=live.map(w=>({x:w.position.x,z:w.position.z}));rooms.tick(.05);for(let i=0;i<live.length;i++){const w=live[i];if(blocked(others,w.position.x,w.position.z,.34))collisions++;const c=list[i].collider;if(!c||Math.hypot(c.x-origin.x-w.position.x,c.z-origin.z-w.position.z)>.001)colliderMismatch++;const stride=Math.hypot(w.position.x-prev[i].x,w.position.z-prev[i].z);travelled[i]+=stride;maxStep=Math.max(maxStep,stride);for(let j=0;j<i;j++)if(w.position.distanceTo(live[j].position)<.72-1e-5)pairCollisions++}}
 const after=live.map(w=>[w.position.x,w.position.z]);setCityPhase(.98)
 for(let i=0;i<40;i++)rooms.tick(.05)
 const movement=after.map((p,i)=>Math.hypot(p[0]-init[i][0],p[1]-init[i][1]))
 const front=live[0]?.position??new THREE.Vector3();camera.position.set(origin.x+front.x+2,2.55,origin.z+front.z+2.5);camera.lookAt(origin.x+front.x,1.1,origin.z+front.z)
 renderer.render(scene,camera)
 const result={room,walkers:live.length,loaded:live.filter(w=>w.userData.person).length,collisions,colliderMismatch,maxStep,movement,travelled,pairCollisions,calls:renderer.info.render.calls,origin,init,after,obstacles:obs.length}
 if(level){rooms.uses().find(u=>u.id==='public-floor-down').run();if(!rooms.group(room).visible||group.visible)throw Error('lift return failed')}rooms.exit(0,0);return result
}
</script>`
const fixture=".room-walker-qa-"+process.pid+".html",out=mkdtempSync(join(tmpdir(),"room-walker-qa-"))
let app,browser
try{
 writeFileSync(fixture,html);await build({configFile:false,define:{__STUDIO_TITLE__:"true",__PREVIEW__:"true",__BUILD__:JSON.stringify("room-walk-qa")},build:{outDir:out,rollupOptions:{input:fixture}},logLevel:"error"})
 app=await preview({configFile:false,build:{outDir:out},preview:{host:"127.0.0.1",port:0}});const origin="http://127.0.0.1:"+app.httpServer.address().port
 for(const width of [390,1280]){
  browser=await pw.launch({executablePath:await chrome.executablePath(),args:[...chrome.args,"--use-angle=swiftshader","--enable-unsafe-swiftshader","--mute-audio"]})
  try{
  const p=await browser.newPage({viewport:{width,height:844}}),errors=[]
  p.on('pageerror',e=>{errors.push(e.message);console.log('PAGE ERROR',e.message)})
  p.on('console',m=>{if(m.type()==='error')console.log('CONSOLE',m.text())});p.on('requestfailed',r=>{if(r.url().startsWith(origin)&&!r.url().includes('/api/'))console.log('REQFAIL',r.url().slice(origin.length),r.failure()?.errorText)})
  await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.origin!==origin||u.pathname.startsWith('/api/'))return r.abort();return r.continue()})
  await p.goto(origin+'/'+fixture,{waitUntil:'domcontentloaded'})
  await p.waitForFunction(()=>typeof window.run==='function',undefined,{timeout:120000})
  for(const [room,level] of [...['campus','conference','trading','mcgrind','bank','gym','boutique','studio','lounge','hospital','wellness','barakah','market','mempool'].map(r=>[r,0]),...['campus','conference','trading','hospital','mempool','bank','barakah'].flatMap(r=>[['conference','trading'].includes(r)?[r,2]:[r,1],...(['conference','trading'].includes(r)?[[r,1]]:[])])]){const r=await p.evaluate(([room,level])=>window.run(room,level),[room,level]);console.log(width,JSON.stringify(r));assert.equal(r.walkers,width<600?1:2,room+' required resident count');assert.equal(r.loaded,r.walkers);assert.equal(r.collisions,0);assert.equal(r.colliderMismatch,0);assert.equal(r.pairCollisions,0);assert.ok(r.maxStep<.13&&r.calls>0&&r.travelled.every(d=>d>.8))}
  assert.deepEqual(errors,[]);console.log('PASS actual interior walkway & collider',width)
  }finally{await browser.close();browser=undefined}
 }
}finally{if(browser)await browser.close();if(app){app.httpServer.closeAllConnections();await new Promise(r=>app.httpServer.close(r))}rmSync(fixture,{force:true});rmSync(out,{recursive:true,force:true})}
