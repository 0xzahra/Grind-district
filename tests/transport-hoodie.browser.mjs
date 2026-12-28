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
import * as THREE from '/node_modules/three/build/three.module.js';import {createMetro} from '/src/metro.ts';import {posedHuman} from '/src/humans.ts';
const scene=new THREE.Scene();scene.background=new THREE.Color(0xacc9e4);const camera=new THREE.PerspectiveCamera(50,innerWidth/innerHeight,.1,300);
const r=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(innerWidth,innerHeight);r.outputColorSpace=THREE.SRGBColorSpace;document.body.append(r.domElement);
scene.add(new THREE.HemisphereLight(0xfff3de,0x667c81,1.0));const sun=new THREE.DirectionalLight(0xfff4df,2.0);sun.position.set(8,10,4);scene.add(sun);
let arrivals=[];const metro=createMetro(scene,{onArrive:id=>arrivals.push(id)});const train=()=>{metro.board('beach');let max=0;for(let i=0;i<9000;i++){metro.tick(.05);max=Math.max(max,metro.speed);if(i===5800)metro.requestStop();if(!metro.riding)break}return {max,arrivals,speed:metro.speed}}
const trainRender=()=>{const v=metro.view();camera.position.set(v.x+12,v.y+6,v.z+15);camera.lookAt(v.x,v.y,v.z);r.render(scene,camera)}
const lookScene=new THREE.Scene();lookScene.background=new THREE.Color(0xefe7d8);lookScene.add(new THREE.HemisphereLight(0xffffff,0x7a8c81,1.1));const light=new THREE.DirectionalLight(0xfff3de,2.2);light.position.set(2,4,5);lookScene.add(light);let ready=0;
const people=['man1','woman3'].map((model,i)=>{const person=posedHuman(model,{pose:'stand',height:i?1.67:1.78,detail:1,look:{top:0x174838,bottom:0x172d25,shoes:0xf8f4e8,studioSleeves:true},extras:{hood:true,studioHood:true},onReady:()=>ready++});person.position.x=i?.58:-.58;lookScene.add(person);return person});
const hoodie=(back)=>{camera.position.set(0,1.10,back?-3.8:3.8);camera.lookAt(0,.95,0);r.render(lookScene,camera);return ready}
window.demo={train,trainRender,hoodie,get ready(){return ready}}
</script>`
try{const p=await b.newPage({viewport:{width:1280,height:800}}),errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.origin!==origin)return r.abort();if(u.pathname==='/transport-qa')return r.fulfill({contentType:'text/html',body:html});if(u.pathname.startsWith('/api/'))return r.abort();return r.continue()});await p.goto(origin+'/transport-qa');await p.waitForFunction(()=>window.demo?.ready===2,undefined,{timeout:120000});
const result=await p.evaluate(()=>window.demo.train());assert.ok(result.max>15&&result.max<=27.1,JSON.stringify(result));assert.equal(result.arrivals.length,1);assert.equal(result.speed,0);await p.evaluate(()=>window.demo.trainRender());await p.screenshot({path:'/tmp/gd-upgraded-metro.png'});
await p.waitForTimeout(1000);await p.evaluate(()=>window.demo.hoodie(false));await p.screenshot({path:'/tmp/gd-hoodies-front.png'});await p.evaluate(()=>window.demo.hoodie(true));await p.screenshot({path:'/tmp/gd-hoodies-back.png'});assert.deepEqual(errors,[]);console.log('PASS real rail trip stops and two actual hoodie models',result)
}finally{await b.close();await app.close()}
