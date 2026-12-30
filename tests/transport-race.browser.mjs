import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
import {createServer} from 'vite'
const dir=process.env.STUDIO_BROWSER_DIR,req=createRequire(import.meta.url)
const {chromium:pw}=req(dir+'/playwright-core')
const chrome=(await import(pathToFileURL(dir+'/@sparticuz/chromium/build/index.js').href)).default
const app=await createServer({server:{host:'127.0.0.1',port:0},define:{__STUDIO_TITLE__:'true'}});await app.listen()
const origin='http://127.0.0.1:'+app.httpServer.address().port
const b=await pw.launch({executablePath:await chrome.executablePath(),args:[...chrome.args,'--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio']})
const html=`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}</style><script>window.__STUDIO_TITLE__=true;window.__PREVIEW__=true;window.__BUILD__="test";</script><script type="module">
import * as THREE from '/node_modules/three/build/three.module.js';
import {createRide} from '/src/ride.ts';import {createDriveUi} from '/src/drive.ts';import '/src/style.css';import '/src/raceControls.css';import '/src/cityUI.css';
document.body.classList.add('car-drive');if(innerWidth<600)document.body.classList.add('touch');
const scene=new THREE.Scene();scene.background=new THREE.Color(0x18223e);scene.add(new THREE.HemisphereLight(0xd5deeb,0x697364,.4));const camera=new THREE.PerspectiveCamera(53,innerWidth/innerHeight,.1,300);
const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setSize(innerWidth,innerHeight);renderer.toneMapping=THREE.ACESFilmicToneMapping;document.body.append(renderer.domElement);
const ride=createRide(scene,{kind:'car',model:'kart',label:'Raceway QA',mode:'race',temp:true},{toast:()=>{}});const drive=createDriveUi(()=>{},()=>{});drive.raceMode(true);drive.show(true);
const advance=(seconds,controls)=>{for(let i=0;i<seconds*20;i++)ride.step(.05,controls,[],[],false);return {speed:ride.speed,...ride.debug()}}
const render=()=>{ride.setNight(1);const h=ride.heading;camera.position.set(ride.x-Math.sin(h)*7,4.5,ride.z-Math.cos(h)*7);camera.lookAt(ride.x,1.0,ride.z);if(ride.inCabin)ride.placeDriverCamera(camera);renderer.render(scene,camera)}
advance(4,{x:0,y:0});window.demo={ride,drive,advance,render,camera,scene};render();
</script>`
try{
for(const width of [360,390,768,1280]){
 const p=await b.newPage({viewport:{width,height:800}}),errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.origin!==origin)return r.abort();if(u.pathname==='/race-qa')return r.fulfill({contentType:'text/html',body:html});if(u.pathname.startsWith('/api/'))return r.abort();return r.continue()})
 await p.goto(origin+'/race-qa');await p.waitForFunction(()=>!!window.demo,undefined,{timeout:90000})
 const result=await p.evaluate(()=>{const d=window.demo;const fast=d.advance(1.5,{x:0,y:1});const turn=d.advance(.65,{x:.85,y:1});const brake=d.advance(.35,{x:0,y:0,handbrake:true});const reset=d.advance(.05,{x:0,y:0,reset:true});d.render();const dock=document.querySelector('#drive-pedals').getBoundingClientRect();const dockRect={x:dock.x,y:dock.y,w:dock.width,h:dock.height};const boxes=[...document.querySelectorAll('#drive-pedals button:not([hidden])')].map(el=>{const r=el.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}});const road=d.scene.getObjectByName('raceway');const glow=road.children.filter(o=>o.material?.emissiveIntensity>=.4).length;return {fast,turn,brake,reset,dockRect,boxes,glow,keys:[...document.querySelectorAll('#drive-pedals button:not([hidden])')].map(x=>x.getAttribute('aria-label')),overflow:document.documentElement.scrollWidth>innerWidth,gear:document.querySelector('.rh-gear')?.textContent,webgl:!!document.querySelector('canvas').getContext('webgl2')}});
 assert.ok(result.fast.speed>4,JSON.stringify(result));assert.ok(Math.abs(result.turn.heading-result.fast.heading)>.08,'racer responds to steering');assert.ok(result.glow>=3,'road and both edges glow at night');assert.ok(Math.abs(result.dockRect.x+result.dockRect.w/2-width/2)<2&&result.dockRect.w<=261&&result.dockRect.h<=100,'compact centered dock');assert.ok(result.boxes.every(r=>r.x>=0&&r.y>=0&&r.x+r.w<=width&&r.y+r.h<=800&&r.h>=43));assert.ok(Math.abs(result.brake.speed)<Math.abs(result.turn.speed));assert.ok(Math.abs(result.reset.speed)<.1);assert.ok(result.keys.includes('Race handbrake')&&result.keys.includes('Recover car to track (practice only)')&&result.keys.includes('Race steer left'));assert.ok(!result.overflow&&result.webgl);assert.deepEqual(errors,[])
 const gas=p.getByRole('button',{name:'Gas',exact:true}),left=p.getByRole('button',{name:'Race steer left'})
 const rect=await gas.boundingBox();await p.mouse.move(rect.x+rect.width/2,rect.y+rect.height/2);await p.mouse.down();assert.equal(await p.evaluate(()=>window.demo.drive.input({x:0,y:0},window.demo.ride,28,.05).y),1);await p.mouse.up()
 const lr=await left.boundingBox();await p.mouse.move(lr.x+lr.width/2,lr.y+lr.height/2);await p.mouse.down();assert.equal(await p.evaluate(()=>window.demo.drive.input({x:0,y:0},window.demo.ride,28,.05).x),-1);await p.mouse.up()
 await p.keyboard.down('ShiftRight');assert.equal(await p.evaluate(()=>window.demo.drive.input({x:0,y:0},window.demo.ride,28,.05).handbrake),true);await p.keyboard.up('ShiftRight')
 await p.getByRole('button',{name:'Driver seat',exact:true}).click();assert.equal(await p.evaluate(()=>window.demo.ride.inCabin),true);await p.evaluate(()=>window.demo.render());await p.waitForTimeout(1200);await p.screenshot({path:'/tmp/gd-race-driver-'+width+'.png'})
 await p.keyboard.press('c');assert.equal(await p.evaluate(()=>window.demo.ride.inCabin),false);await p.evaluate(()=>window.demo.render());
 console.log('PASS actual 3D Raceway controls, speed, brake and practice recovery',width,result);await p.waitForTimeout(1200);await p.screenshot({path:'/tmp/gd-race-night-'+width+'.png'});await p.close()
}
}finally{await b.close();await app.close()}
