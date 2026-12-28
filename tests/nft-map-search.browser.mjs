import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
import {preview} from 'vite'
const dir=process.env.STUDIO_BROWSER_DIR,req=createRequire(import.meta.url),{chromium:pw}=req(dir+'/playwright-core')
const chrome=(await import(pathToFileURL(dir+'/@sparticuz/chromium/build/index.js').href)).default
const app=await preview({configFile:false,build:{outDir:'dist'},preview:{host:'127.0.0.1',port:0}})
const origin='http://127.0.0.1:'+app.httpServer.address().port
const b=await pw.launch({executablePath:await chrome.executablePath(),args:[...chrome.args,'--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio']})
try{
 for(const w of [390,1280]){
  const mobile=w<600,cx=await b.newContext({viewport:{width:w,height:844},isMobile:mobile,hasTouch:mobile,serviceWorkers:'block',reducedMotion:'reduce'})
  let galleryReads=0
  await cx.route('**/*',r=>{const u=new URL(r.request().url());if(u.origin!==origin||r.request().method()!=='GET')return r.abort();if(u.pathname==='/api/track'&&u.searchParams.get('op')==='gallery'){galleryReads++;return r.fulfill({json:{items:[]}})}return u.pathname.startsWith('/api/')?r.abort():r.continue()})
  await cx.routeWebSocket('**/*',s=>s.close())
  await cx.addInitScript(()=>{for(const [k,v] of Object.entries({'gd.tour.v1':'1','gd.introSeen':'1','gd.lite':'on','gd.voices':'off','gd.music':'off','gd.lang':'en-GB','gd.ui':'light','gd.guestId':'isolated-nft-museum-qa','gd.save.v1.guest-isolated-nft-museum-qa.studioLearningPath':'browse'}))localStorage.setItem(k,v);window.requestAnimationFrame=cb=>window.setTimeout(()=>cb(performance.now()),190);window.cancelAnimationFrame=id=>window.clearTimeout(id)})
  const p=await cx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(120000)
  const hit=async l=>{await l.waitFor({state:'visible'});await l.evaluate(e=>e.click())}
  await p.goto(origin+'/?at=0,0',{waitUntil:'domcontentloaded'});await hit(p.locator('#play'))
  const guest=p.getByRole('button',{name:'Continue as guest',exact:true}),adult=p.getByRole('button',{name:/18\+.*Full city/});await Promise.any([guest.waitFor(),adult.waitFor()]);if(await guest.isVisible())await hit(guest);await hit(adult)
  await p.waitForFunction(()=>performance.getEntriesByName('gd:revealed').length>0,undefined,{timeout:240000})
  if(await p.locator('.studio-arrival[open] .studio-skip').isVisible())await hit(p.locator('.studio-arrival[open] .studio-skip'))
  await p.locator('#nav-city').evaluate(e=>e.click())
  const search=p.getByRole('searchbox',{name:'Search places'})
  await search.waitFor({state:'visible'})
  await search.fill('graduation')
  await p.getByText('No matching places.',{exact:true}).waitFor({state:'visible'})
  await search.fill('players')
  await p.getByRole('button',{name:/Players · online, friends, home invites/}).waitFor({state:'visible'})
  await search.fill('NFT')
  const entry=p.getByRole('button',{name:'Grind Art Gallery · NFT art, collections, glass lift',exact:true})
  await entry.waitFor({state:'visible',timeout:90000})
  await p.screenshot({path:'/tmp/gd-nft-search-'+w+'.png',timeout:90000});await hit(entry)
  for(let i=0;i<90&&!galleryReads;i++)await p.waitForTimeout(1000)
  assert.ok(galleryReads>0,'actual city entry opens the existing curated NFT works')
  await p.waitForTimeout(2500);await p.screenshot({path:'/tmp/gd-museum-interior-'+w+'.png',timeout:90000})
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),w);assert.deepEqual(errors,[]);console.log('PASS actual city map search, player directory and direct NFT entry',w,galleryReads)
  await cx.close()
 }
}finally{await b.close();app.httpServer.close()}
