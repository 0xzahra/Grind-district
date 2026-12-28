import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
import {createServer} from 'vite'
const req=createRequire(import.meta.url),dir=process.env.STUDIO_BROWSER_DIR
const {chromium:pw}=req(dir+'/playwright-core')
const chromium=(await import(pathToFileURL(dir+'/@sparticuz/chromium/build/index.js').href)).default
const app=await createServer({server:{host:'127.0.0.1',port:0}});await app.listen()
const origin='http://127.0.0.1:'+app.httpServer.address().port
const browser=await pw.launch({executablePath:await chromium.executablePath(),args:[...chromium.args,'--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader'],headless:true})
const screen=`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><script type=module>import * as THREE from '/node_modules/three/build/three.module.js';import {buildGalleryExhibit} from '/src/galleryExhibit.ts';const world=new THREE.Scene();world.background=new THREE.Color(0xeee7d9);const group=new THREE.Group();world.add(group);const catalog=buildGalleryExhibit(group,location.search.includes('meme')?'memes':'networks',0,0,0,6);const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setSize(innerWidth,innerHeight);document.body.append(renderer.domElement);const camera=new THREE.PerspectiveCamera(46,innerWidth/innerHeight,.1,100);camera.position.set(.25,2.45,innerWidth<600?17:7.5);camera.lookAt(0,2.45,0);world.add(new THREE.HemisphereLight(0xffffff,0x80735c,2));const render=()=>renderer.render(world,camera);render();window.demo={catalog,render,signature:()=>catalog.group.children[2].material.map.image.toDataURL(),plaques:catalog.group.getObjectByName('raised-catalog-plaques').geometry.attributes.position.count};</script>`
try{
 for(const width of [390,1280])for(const kind of ['networks','memes']){
  const page=await browser.newPage({viewport:{width,height:844}})
  const failures=[];page.on('pageerror',e=>failures.push(e.message))
  await page.route('**/*',async r=>{
   const u=new URL(r.request().url());if(u.origin!==origin)return r.abort()
   if(u.pathname==='/exhibit-test')return r.fulfill({contentType:'text/html',body:screen})
   if(u.pathname==='/api/track'){
    if(u.searchParams.get('op')==='cg-chain-platforms')return r.fulfill({json:{networks:Array.from({length:26},(_,i)=>({id:'net-'+i,name:'Network '+String(i).padStart(2,'0'),chainId:i}))}})
    let n=Number(u.searchParams.get('page'));return r.fulfill({json:{coins:Array.from({length:10},(_,i)=>({id:'meme-'+n+'-'+i,name:'Meme '+n+' '+i,sym:'MEME'})),more:n<2}})
   }return r.continue()
  })
  await page.goto(origin+'/exhibit-test?'+kind);await page.waitForFunction(()=>!!window.demo);await page.waitForTimeout(300);await page.evaluate(()=>window.demo.render());await page.screenshot({path:'/tmp/gd-exhibit-snapshot-'+kind+'-'+width+'.png'})
  const result=await page.evaluate(async()=>{const d=window.demo,initial=d.signature();await d.catalog.move(1);d.render();const next=d.signature();await d.catalog.move(-1);d.render();return {changed:initial!==next,previous:next!==d.signature(),plaques:d.plaques,spots:d.catalog.spots.map(s=>({id:s.id,usable:typeof s.use==='function'})),webgl:!!document.querySelector('canvas').getContext('webgl2')}})
  assert.ok(result.changed&&result.previous&&result.webgl);assert.equal(result.plaques,60);assert.equal(result.spots.length,2);assert.ok(result.spots.every(s=>s.usable));assert.deepEqual(failures,[])
  await page.screenshot({path:'/tmp/gd-exhibit-'+kind+'-'+width+'.png'});console.log('PASS actual WebGL exhibit',kind,width,result);await page.close()
 }
}finally{await browser.close();await app.close()}
