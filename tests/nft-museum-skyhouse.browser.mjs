import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
import {createServer} from 'vite'
const dir=process.env.STUDIO_BROWSER_DIR,req=createRequire(import.meta.url)
const {chromium:pw}=req(dir+'/playwright-core')
const chromium=(await import(pathToFileURL(dir+'/@sparticuz/chromium/build/index.js').href)).default
const app=await createServer({server:{host:'127.0.0.1',port:0},define:{__STUDIO_TITLE__:'true'}});await app.listen()
const origin='http://127.0.0.1:'+app.httpServer.address().port
const browser=await pw.launch({executablePath:await chromium.executablePath(),args:[...chromium.args,'--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader'],headless:true})
const html=`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}</style><script type="module">import * as THREE from '/node_modules/three/build/three.module.js';import {createHomes} from '/src/homes.ts';const scene=new THREE.Scene();scene.background=new THREE.Color(0xb8d8e5);const home=createHomes(scene,{toast:()=>{},openPanel:()=>{},leave:()=>{},train:()=>{},fade:()=>{}});const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setSize(innerWidth,innerHeight);document.body.append(renderer.domElement);const camera=new THREE.PerspectiveCamera(62,innerWidth/innerHeight,.1,300);scene.add(new THREE.HemisphereLight(0xffffff,0x827860,2));const sun=new THREE.DirectionalLight(0xffffff,1.4);sun.position.set(-20,40,10);scene.add(sun);const render=(at,target)=>{camera.position.set(...at);camera.lookAt(...target);renderer.render(scene,camera)};const lift=()=>{const spot=home.uses().find(x=>x.id.startsWith('home-lift-'));if(!spot)throw Error('missing functional lift');spot.use();let p;for(let i=0;i<90&&home.moving;i++){p=home.tick(.2,spot.x,spot.z)};return p};window.demo={scene,home,render,lift}</script>`
try{
 for(const width of [390,1280]){
  const page=await browser.newPage({viewport:{width,height:844}}),errors=[];page.on('pageerror',e=>errors.push(e.message))
  await page.route('**/*',async r=>{const u=new URL(r.request().url());if(u.origin!==origin||r.request().method()!=='GET')return r.abort();if(u.pathname==='/museum-qa')return r.fulfill({contentType:'text/html',body:html});if(u.pathname==='/api/track')return r.fulfill({json:u.searchParams.get('op')==='cg-nft-catalog'?{collections:Array.from({length:100},(_,i)=>({id:'nft-'+i,name:'Fixture collection '+i,platform:'ethereum',symbol:'NFT'})),more:true}:{items:[]}});if(u.pathname.startsWith('/api/'))return r.abort();return r.continue()})
  await page.goto(origin+'/museum-qa');await page.waitForFunction(()=>!!window.demo)
  const museum=await page.evaluate(async()=>{const {home,lift,render}=window.demo;const start=home.enter('gallery',true);const bounds=home.bounds(),originals=home.uses().filter(s=>s.id.startsWith('art-')).length;render([120,2.8,1410],[120,2.5,1390]);const f1=lift();const first=home.uses().filter(s=>s.id.startsWith('catalog-nfts'));first[1].use();await new Promise(r=>setTimeout(r,500));const f2=lift();const second=home.uses().filter(s=>s.id.startsWith('catalog-nfts'));render([120,16.2,1408],[112,15.9,1384]);return {start,bounds,originals,f1,f2,first:first.length,second:second.length,webgl:!!document.querySelector('canvas').getContext('webgl2'),exit:home.uses().filter(s=>s.id==='home-exit').length}})
  assert.equal(museum.start.y,0);assert.ok(museum.bounds.hw>20&&museum.bounds.hd>14);assert.equal(museum.originals,18);assert.ok(Math.abs(museum.f1.y-6.6)<.001&&Math.abs(museum.f2.y-13.2)<.001);assert.equal(museum.first,8);assert.equal(museum.second,8);assert.ok(museum.webgl)
  await page.screenshot({path:'/tmp/gd-nft-museum-'+width+'.png'});console.log('PASS actual museum engine',width,museum)
  const sky=await page.evaluate(()=>{const {home,lift,render}=window.demo;home.leave();const start=home.enter('skyhouse',true);const lower=home.waterY(-66,-18);const first=lift(),roof=lift();const pool=home.waterY(-72.5,-18);const outside=home.waterY(-80,-18);render([-90,119.5,-28],[-75,116.2,-17]);const down=lift();return{start,lower,first,roof,pool,outside,down}})
  assert.ok(sky.lower!==null);assert.ok(Math.abs(sky.first.y-112.6)<.001);assert.ok(Math.abs(sky.roof.y-116.2)<.001);assert.ok(Math.abs(sky.pool-116.14)<.001);assert.equal(sky.outside,null);assert.ok(Math.abs(sky.down.y-108)<.001);assert.deepEqual(errors,[])
  await page.screenshot({path:'/tmp/gd-skyhouse-engine-'+width+'.png'});console.log('PASS actual Sky House engine',width,sky);await page.close()
 }
}finally{await browser.close();await app.close()}
