import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
import {createServer} from 'vite'
const dir=process.env.STUDIO_BROWSER_DIR, req=createRequire(import.meta.url)
const {chromium:pw}=req(dir+'/playwright-core')
const chrome=(await import(pathToFileURL(dir+'/@sparticuz/chromium/build/index.js').href)).default
const app=await createServer({server:{host:'127.0.0.1',port:0},define:{__STUDIO_TITLE__:'true'}});await app.listen()
const origin='http://127.0.0.1:'+app.httpServer.address().port
const browser=await pw.launch({executablePath:await chrome.executablePath(),args:[...chrome.args,'--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio']})
const html=`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}</style><script>window.__STUDIO_TITLE__=true;window.__PREVIEW__=true;window.__BUILD__="test";</script><script type="module">
import * as THREE from '/node_modules/three/build/three.module.js';
import {buildMemeGallery} from '/src/memeGalleryWorld.ts';
import {createPost} from '/src/quality.ts';
import {updateStudioDoors} from '/src/studioDoor.ts';
const scene=new THREE.Scene();const obstacles=[];buildMemeGallery(scene,obstacles,true);
const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setSize(innerWidth,innerHeight);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;document.body.append(renderer.domElement);
const camera=new THREE.PerspectiveCamera(50,innerWidth/innerHeight,.1,100);camera.position.set(39,2.45,0);camera.lookAt(48,2.0,0);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(100,100),new THREE.MeshStandardMaterial({color:0x53565a,roughness:.94}));ground.rotation.x=-Math.PI/2;scene.add(ground);
const hemi=new THREE.HemisphereLight(0xfff0de,0x657688,.72);scene.add(hemi);const sun=new THREE.DirectionalLight(0xffe3b8,1.7);sun.position.set(34,17,12);scene.add(sun);
const post=createPost(renderer,scene,camera);
const show=(tier,night)=>{scene.background=new THREE.Color(night?0x101a32:0xa9bed7);sun.intensity=night?.1:1.7;hemi.intensity=night?.3:.72;renderer.toneMappingExposure=night?.70:.94;post.configure(tier,innerWidth,innerHeight,1);post.setNight(night?1:0,false);for(let n=0;n<5;n++)post.render();const gl=renderer.getContext();let avg=0,lit=0;const px=new Uint8Array(4);for(let x=1;x<=8;x++)for(let y=1;y<=8;y++){gl.readPixels(Math.floor(innerWidth*x/9),Math.floor(innerHeight*y/9),1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);const l=(px[0]+px[1]+px[2])/3;avg+=l;lit+=l>3?1:0;}return {avg:avg/64,lit};};
window.demo={show,open:()=>{for(let i=0;i<12;i++)updateStudioDoors(obstacles,{x:40,z:0},.05)}};</script>`
try{
const p=await browser.newPage({viewport:{width:1280,height:800}}),errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error('PAGEERROR',e.message)});p.on('console',m=>{if(m.type()==='error')console.error('CONSOLE',m.text())});p.on('response',r=>{if(r.status()>=400)console.error(r.status(),r.url())});
await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.origin!==origin)return r.abort();if(u.pathname==='/gallery-qa')return r.fulfill({contentType:'text/html',body:html});if(u.pathname.startsWith('/api/'))return r.abort();return r.continue()});
await p.goto(origin+'/gallery-qa');await p.waitForFunction(()=>!!window.demo,undefined,{timeout:90000});
for(const [tier,night] of [['low',false],['high',false],['high',true],['low',true],['high',true]]){
const result=await p.evaluate(([tier,night])=>window.demo.show(tier,night),[tier,night]);assert.ok(result.lit>25&&result.avg>8&&result.avg<225,JSON.stringify(result));console.log('PASS WebGL display',tier,night,result);await p.screenshot({path:'/tmp/gd-color-'+tier+'-'+(night?'night':'day')+'.png'});
}await p.evaluate(()=>window.demo.open());await p.evaluate(()=>window.demo.show('high',false));await p.screenshot({path:'/tmp/gd-door-open.png'});assert.deepEqual(errors,[])
}finally{await browser.close();await app.close()}
