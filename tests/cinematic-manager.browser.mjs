import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
import {createServer} from 'vite'
import {writeFileSync,rmSync} from 'node:fs'
const dir=process.env.STUDIO_BROWSER_DIR, req=createRequire(import.meta.url)
const {chromium:pw}=req(dir+'/playwright-core')
const chrome=(await import(pathToFileURL(dir+'/@sparticuz/chromium/build/index.js').href)).default
const app=await createServer({server:{host:'127.0.0.1',port:0},define:{__STUDIO_TITLE__:'true',__PREVIEW__:'true'}});await app.listen()
const origin='http://127.0.0.1:'+app.httpServer.address().port
const browser=await pw.launch({executablePath:await chrome.executablePath(),args:[...chrome.args,'--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio']})
const html=`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0;background:#f8f4e8;color:#12382a;font:16px sans-serif}#card{max-width:600px;margin:auto;padding:12px}button{font:inherit}canvas{width:100%;height:auto}</style><div id="card"></div><script type="module">
import * as THREE from 'three';import {createPost} from '/src/quality.ts';import {marketManagerCard} from '/src/marketManager.ts';import {studioBench} from '/src/studioFurniture.ts';import {createOuterTerrain} from '/src/outerTerrain.ts';
document.querySelector('#card').append(marketManagerCard());
const scene=new THREE.Scene();scene.background=new THREE.Color(0x526f99);scene.fog=new THREE.FogExp2(0xcbb185,.0009);
const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setSize(Math.min(innerWidth,840),480);document.body.append(renderer.domElement);renderer.toneMapping=THREE.ACESFilmicToneMapping;
const camera=new THREE.PerspectiveCamera(55,renderer.domElement.width/renderer.domElement.height,.1,260);camera.position.set(0,4.3,-8);camera.lookAt(0,2,50);
const terrain=createOuterTerrain(scene,'high');const bench=studioBench(1.6,.49);const m=new THREE.Mesh(bench.timber,new THREE.MeshStandardMaterial({color:0xb77931}));m.position.set(-1,0,0);scene.add(m);
for(let n=0;n<16;n++){const box=new THREE.Mesh(new THREE.BoxGeometry(2+ n%3,5+n%5,3),new THREE.MeshStandardMaterial({color:n%2?0xcfba83:0x75a88f}));box.position.set(n%2?5:-5,2.5+n%5*.5,6+n*8);scene.add(box)}
scene.add(new THREE.HemisphereLight(0xf6e5cf,0x626c53,1.8));const sunlight=new THREE.DirectionalLight(0xffdfb0,2);sunlight.position.set(15,8,12);scene.add(sunlight);
const post=createPost(renderer,scene,camera);
window.show=(tier,phase,speed,inside,reduce)=>{terrain.userData.setTerrainDetail(tier);post.configure(tier,Math.min(innerWidth,840),480,1);post.setCinema(phase,speed,inside,reduce);post.setNight(0,inside);for(let i=0;i<2;i++)post.render();const gl=renderer.getContext(),pixels=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4);gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,pixels);let sum=0,lit=0;for(let i=0;i<pixels.length;i+=4){let l=pixels[i]+pixels[i+1]+pixels[i+2];sum+=l;if(l>12)lit++};return{sum,lit,bevelVerts:bench.timber.getAttribute('position').count,displacement:!!terrain.material.displacementMap,glError:gl.getError()}}
</script>`
const fixture='.cinematic-manager-qa-'+process.pid+'.html';writeFileSync(fixture,html)
try{for(const [w,h] of [[390,844],[1280,800]]){
const mobile=w<600, p=await browser.newPage({viewport:{width:w,height:h},isMobile:mobile,hasTouch:mobile});const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&/WebGL|shader|THREE/.test(m.text()))errors.push(m.text())})
await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.origin!==origin||u.pathname.startsWith('/api/'))return r.abort();return r.continue()})
await p.goto(origin+'/'+fixture);await p.waitForFunction(()=>typeof window.show==='function',undefined,{timeout:90000});const vals=[]
for(const params of [['low',.74,0,false,false],['medium',.74,0,false,false],['high',.74,0,false,false],['high',.74,30,false,false],['high',.74,30,true,true],['low',.02,0,false,false]]){
const v=await p.evaluate(p=>window.show(...p),params);console.log(w,JSON.stringify(params),JSON.stringify(v));vals.push(v);assert(v.lit>10000&&v.sum>1000000&&v.bevelVerts>288&&v.displacement===(params[0]!=='low')&&v.glError===0)
}
if(!mobile)assert.notEqual(vals[2].sum,vals[3].sum,'race motion blur must affect color output');
await p.getByRole('button',{name:'Start manager challenge'}).click();const run=p.getByRole('button',{name:'Run simulated shift'});assert(await run.isDisabled());for(const text of ['Customer forecast','Kitchen capacity','Supplier invoice'])await p.getByText(text,{exact:true}).click();await p.getByLabel('Supplier payment decision').selectOption('confirmed');await run.click();await p.getByText('Sound business decision',{exact:true}).waitFor();await p.getByRole('button',{name:'Save private practice sample'}).click();await p.getByText('Saved on this device only.').waitFor();await p.screenshot({path:'/tmp/gd-manager-'+w+'.png'});await p.getByRole('button',{name:'Try another shift'}).click();await p.getByText('Rainy afternoon',{exact:true}).waitFor();assert(await run.isDisabled());assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),w);assert.deepEqual(errors,[]);console.log('PASS cinematic quality and manager',w);await p.evaluate(()=>localStorage.setItem('gd.lang','ha'));await p.reload();await p.getByRole('button',{name:'Fara ƙalubalen manaja'}).click();await p.getByText('Hasashen kwastomomi',{exact:true}).waitFor();console.log('PASS Hausa manager labels',w);await p.close()
}}finally{await browser.close();await app.close();rmSync(fixture,{force:true})}
