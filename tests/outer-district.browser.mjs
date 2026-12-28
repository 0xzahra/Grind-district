import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
import {createServer} from 'vite'
const dir=process.env.STUDIO_BROWSER_DIR,req=createRequire(import.meta.url)
const {chromium:pw}=req(dir+'/playwright-core')
const chrome=(await import(pathToFileURL(dir+'/@sparticuz/chromium/build/index.js').href)).default
const app=await createServer({server:{host:'127.0.0.1',port:0},define:{__STUDIO_TITLE__:'true'}});await app.listen()
const origin='http://127.0.0.1:'+app.httpServer.address().port,b=await pw.launch({executablePath:await chrome.executablePath(),args:[...chrome.args,'--use-angle=swiftshader','--enable-unsafe-swiftshader']})
const html=`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}</style><script>window.__STUDIO_TITLE__=true;window.__PREVIEW__=true;window.__BUILD__="test";</script><script type=module>
import * as THREE from '/node_modules/three/build/three.module.js';import {createWorld} from '/src/world.ts';import {createSkyline} from '/src/skyline.ts';import {createEstate} from '/src/estate.ts';import {createBeach} from '/src/beach.ts';import {applyEnvironment} from '/src/quality.ts';
const scene=new THREE.Scene(),r=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(innerWidth,innerHeight);r.outputColorSpace=THREE.SRGBColorSpace;r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=.94;document.body.append(r.domElement)
const g=innerWidth<600?'low':'high',mark=new THREE.CanvasTexture(document.createElement('canvas'));const world=createWorld({scene,anisotropy:3,mark,aspect:1,reduceMotion:true,playable:false,rankLabel:'Shrimp',getSeries:()=>({unit:[],meme:[]})});
createEstate(scene,{graphics:g,obstacles:world.obstacles,hotspots:world.hotspots,toast:()=>{}});createBeach(scene,g);const skyline=createSkyline(scene,g),outer=scene.getObjectByName('outer-neighborhoods');applyEnvironment(r,scene);
const camera=new THREE.PerspectiveCamera(54,innerWidth/innerHeight,.1,800);camera.position.set(145,185,-160);camera.lookAt(0,12,90)
const show=night=>{world.setDaylight(night?.97:.45);world.tick(0,new THREE.Vector3(0,0,0));skyline.tick(0,night?1:0);r.render(scene,camera)}
const result=()=>{const land=scene.getObjectByName("outer-city-land"),v=land.geometry.getAttribute("position");let mountainMax=0;for(let i=0;i<v.count;i++)mountainMax=Math.max(mountainMax,v.getY(i));let light=0,draw=0,structures=0;outer.traverse(o=>{if(o.isLight)light++;if(o.isInstancedMesh){draw++;if(['outer-residential','outer-commercial','outer-service','outer-civic'].includes(o.name))structures+=o.count}});return {mountainMax,structures,draw,light,webgl:!!r.getContext(),names:outer.children.map(x=>x.name)}}
window.demo={show,result};show(false)
</script>`
try{for(const width of [390,1440]){
 const p=await b.newPage({viewport:{width,height:900}}),errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.origin!==origin)return r.abort();if(u.pathname==='/outer-qa')return r.fulfill({contentType:'text/html',body:html});if(u.pathname.startsWith('/api/'))return r.abort();return r.continue()})
 await p.goto(origin+'/outer-qa');await p.waitForFunction(()=>!!window.demo,undefined,{timeout:120000});await p.waitForTimeout(1500)
 const data=await p.evaluate(()=>window.demo.result());assert.ok(data.structures>20&&data.draw<=14&&data.mountainMax>75&&data.light===0&&data.webgl,JSON.stringify(data))
 await p.evaluate(()=>window.demo.show(false));await p.screenshot({path:'/tmp/gd-outer-day-'+width+'.png'});await p.evaluate(()=>window.demo.show(true));await p.screenshot({path:'/tmp/gd-outer-night-'+width+'.png'});assert.deepEqual(errors,[]);console.log('PASS actual surrounding city renderer',width,data);await p.close()
}}finally{await b.close();await app.close()}
