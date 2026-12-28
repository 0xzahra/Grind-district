import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
import {createServer} from 'vite'
const dir=process.env.STUDIO_BROWSER_DIR,req=createRequire(import.meta.url),{chromium:pw}=req(dir+'/playwright-core')
const chrome=(await import(pathToFileURL(dir+'/@sparticuz/chromium/build/index.js').href)).default
const app=await createServer({server:{host:'127.0.0.1',port:0},define:{__STUDIO_TITLE__:'true'}});await app.listen()
const origin='http://127.0.0.1:'+app.httpServer.address().port
const browser=await pw.launch({executablePath:await chrome.executablePath(),args:[...chrome.args,'--use-angle=swiftshader','--enable-unsafe-swiftshader']})
const html=`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><script type=module>import * as THREE from '/node_modules/three/build/three.module.js';import {buildGalleryExhibit} from '/src/galleryExhibit.ts';const scene=new THREE.Scene(),group=new THREE.Group();scene.add(group);const exhibit=buildGalleryExhibit(group,'nfts',0,0,0,6);const renderer=new THREE.WebGLRenderer();renderer.setSize(innerWidth,innerHeight);document.body.append(renderer.domElement);const camera=new THREE.PerspectiveCamera(55,innerWidth/innerHeight,.1,100);const draw=(near)=>{camera.position.set(0,2.45,near?8:30);camera.lookAt(0,2.45,0);renderer.render(scene,camera)};const pixels=()=>{const c=exhibit.group.children[2].material.map.image;return Array.from(c.getContext('2d').getImageData(Math.floor(175*c.width/1536),Math.floor(246*c.height/920),1,1).data)};window.demo={exhibit,draw,pixels};draw(false)</script>`
try{
 for(const width of [390,1280]){
  const p=await browser.newPage({viewport:{width,height:844},isMobile:width<600,hasTouch:width<600})
  let thumbs=0,imgs=0;const errors=[];p.on('pageerror',e=>errors.push(e.message))
  await p.route('**/*',async r=>{
   const u=new URL(r.request().url())
   if(u.hostname==='coin-images.coingecko.com'){
    imgs++
    // Synthetic one-pixel red PNG for repeatable CI; never substituted into the game.
    return r.fulfill({contentType:'image/png',headers:{'access-control-allow-origin':'*'},body:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGP4z8AAAAMBAQDJ/pLvAAAAAElFTkSuQmCC','base64')})
   }
   if(u.origin!==origin)return r.abort()
   if(u.pathname==='/nft-art-test')return r.fulfill({contentType:'text/html',body:html})
   if(u.pathname==='/api/track'&&u.searchParams.get('op')==='cg-nft-thumbnails'){thumbs++;const ids=u.searchParams.get('ids').split(',');return r.fulfill({json:{images:ids.map(id=>({id,image:'https://coin-images.coingecko.com/nft_contracts/images/test/small/'+id+'.png'}))}})}
   if(u.pathname==='/api/track')return r.fulfill({json:{collections:Array.from({length:20},(_,i)=>({id:'fixture-'+i,name:'Collection '+i,platform:'ethereum',symbol:'NFT'})),more:false}})
   return r.continue()
  })
  await p.goto(origin+'/nft-art-test');await p.waitForFunction(()=>!!window.demo)
  assert.equal(thumbs,0);assert.equal(imgs,0,'No remote thumbnails while the exhibit is far away')
  await p.evaluate(()=>window.demo.draw(true));for(let i=0;i<20&&!imgs;i++)await p.waitForTimeout(250)
  assert.ok(imgs>0,'Nearby NFT exhibit requests image assets');assert.ok(thumbs>0,'Missing snapshot images use read-only provider metadata')
  await p.evaluate(async()=>{await window.demo.exhibit.move(1);window.demo.draw(true)});await p.waitForTimeout(700)
  assert.ok(thumbs>1,'Next visible page requests corresponding real collection thumbnails')
  assert.deepEqual(errors,[])
  await p.close();console.log('PASS NFT gallery lazy thumbnail loading',width,imgs,thumbs)
 }
}finally{await browser.close();await app.close()}
