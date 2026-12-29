// Actual city geometry. Private local QA: no live accounts, APIs, or saves.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
import {createServer} from 'vite'
const dir=process.env.STUDIO_BROWSER_DIR, req=createRequire(import.meta.url), {chromium:pw}=req(dir+'/playwright-core')
const chrome=(await import(pathToFileURL(dir+'/@sparticuz/chromium/build/index.js').href)).default
const app=await createServer({server:{host:'127.0.0.1',port:0},define:{__STUDIO_TITLE__:'true',__PREVIEW__:'true',__BUILD__:JSON.stringify('civic-local-qa')}});await app.listen()
const origin='http://127.0.0.1:'+app.httpServer.address().port
const html=`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><script>window.__STUDIO_TITLE__=true;window.__PREVIEW__=true;window.__BUILD__="civic-local-qa";</script><script type=module>
import * as THREE from '/node_modules/three/build/three.module.js'
import {createWorld} from '/src/world.ts'
import {CITIZENS,civicCitizenSpec,stepCitizens} from '/src/citizens.ts'
import {blocked} from '/src/physics.ts'
const scene=new THREE.Scene(),renderer=new THREE.WebGLRenderer({antialias:false})
renderer.setSize(innerWidth,innerHeight);document.body.append(renderer.domElement)
const canvas=document.createElement('canvas');canvas.width=canvas.height=1
const mark=new THREE.CanvasTexture(canvas)
const world=createWorld({scene,anisotropy:3,mark,aspect:1,reduceMotion:true,playable:true,rankLabel:'Shrimp',getSeries:()=>({unit:[],meme:[]})})
const camera=new THREE.PerspectiveCamera(55,innerWidth/innerHeight,.1,260);camera.position.set(0,35,50);camera.lookAt(0,0,0);renderer.render(scene,camera)
window.run=()=>{
 const cases=[],specs=CITIZENS.map((s,i)=>civicCitizenSpec(s,i,world.obstacles,world.hotspots))
 for(const [i,spec] of specs.entries()){
  if(!spec.entrance)continue
  const start=spec.points[0],door=spec.entrance,hour=spec.visitHours[0][0]+.1,old=Math.random
  const sim={spec,x:start.x,z:start.z,index:0}
  let arrived=false,blockedCount=0,maxStep=0
  Math.random=()=>.66
  try{
   for(let t=0;t<2400;t++){const a={x:sim.x,z:sim.z}; stepCitizens([sim],.05,[],{x:150,z:150},true,world.obstacles,hour);maxStep=Math.max(maxStep,Math.hypot(sim.x-a.x,sim.z-a.z));if((sim.inside??0)>0){arrived=true;break}if(blocked(world.obstacles,sim.x,sim.z,.30))blockedCount++}
   const distance=Math.hypot(sim.x-door.x,sim.z-door.z)
   const observer={spec,x:start.x,z:start.z,index:0}
   const focus={x:door.x,z:door.z}
   let hidden=false
   for(let t=0;t<600;t++){stepCitizens([observer],.05,[],focus,true,world.obstacles,hour);hidden ||= (observer.inside??0)>0}
   const evening={spec,x:start.x,z:start.z,index:0};stepCitizens([evening],.05,[],focus,true,world.obstacles,hour)
   const a={x:evening.x,z:evening.z};stepCitizens([evening],.05,[],focus,true,world.obstacles,23);const switchStep=Math.hypot(evening.x-a.x,evening.z-a.z)
   let afterHours=false
   for(let t=0;t<600;t++){stepCitizens([evening],.05,[],{x:150,z:150},true,world.obstacles,23);afterHours ||= (evening.inside??0)>0}
   cases.push({i,title:door.title,arrived,blockedCount,maxStep,distance,hidden,switchStep,afterHours})
  }finally{Math.random=old}
 }
 return {obstacles:world.obstacles.length,hotspots:world.hotspots.length,cases,calls:renderer.info.render.calls,population:specs.length}
}
</script>`
try{
 for(const width of [390,1280]){
  const browser=await pw.launch({executablePath:await chrome.executablePath(),args:[...chrome.args,'--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio']})
  try{
  const page=await browser.newPage({viewport:{width,height:844}}),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.route('**/*',r=>{const u=new URL(r.request().url());if(u.origin!==origin||u.pathname.startsWith('/api/'))return r.abort();if(u.pathname==='/civic-qa')return r.fulfill({contentType:'text/html',body:html});return r.continue()})
  await page.goto(origin+'/civic-qa',{waitUntil:'domcontentloaded'})
  await page.waitForFunction(()=>typeof window.run==='function',undefined,{timeout:120000})
  const result=await page.evaluate(()=>window.run());console.log(width,JSON.stringify(result))
  assert.ok(result.obstacles>100&&result.hotspots>30&&result.calls>0)
  assert.equal(result.population,24)
  assert.ok(result.cases.length>=4)
  for(const c of result.cases){ assert.ok(c.arrived&&c.distance<.31,'door: '+JSON.stringify(c));assert.equal(c.blockedCount,0);assert.ok(c.maxStep<.2&&c.switchStep<.2);assert.equal(c.hidden,false);assert.equal(c.afterHours,false) }
  assert.deepEqual(errors,[]);await page.close();console.log('PASS actual world civic routes',width)
  }finally{await browser.close()}
 }
}finally{app.httpServer.close()}
