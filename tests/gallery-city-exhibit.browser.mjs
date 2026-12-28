import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
import {preview} from 'vite'
const dir=process.env.STUDIO_BROWSER_DIR,req=createRequire(import.meta.url),{chromium:pw}=req(dir+'/playwright-core')
const chrome=(await import(pathToFileURL(dir+'/@sparticuz/chromium/build/esm/index.js').href)).default
const app=await preview({configFile:false,build:{outDir:'dist'},preview:{host:'127.0.0.1',port:0}})
const origin='http://127.0.0.1:'+app.httpServer.address().port
const b=await pw.launch({executablePath:await chrome.executablePath(),args:[...chrome.args,'--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio']})
try{
 for(const [w,kind,at] of [[390,'memes','50.04,-6.66'],[1280,'networks','-22.316,43.46']].filter(x=>!process.env.KIND||x[1]===process.env.KIND)){
  const mobile=w<600,cx=await b.newContext({viewport:{width:w,height:844},isMobile:mobile,hasTouch:mobile,serviceWorkers:'block',reducedMotion:'reduce'})
  let apiCalls=0
  await cx.route('**/*',r=>{const u=new URL(r.request().url());if(u.origin!==origin||r.request().method()!=='GET')return r.abort();if(u.pathname.startsWith('/api/')&&u.searchParams.get('op')==='cg-chain-platforms'){apiCalls++;return r.fulfill({json:{networks:Array.from({length:30},(_,i)=>({id:'net-'+i,name:'Chain '+i,chainId:i}))}})}if(u.pathname.startsWith('/api/')&&u.searchParams.get('op')==='cg-meme-catalog'){apiCalls++;return r.fulfill({json:{coins:Array.from({length:30},(_,i)=>({id:'meme-'+i,name:'Meme '+i,sym:'MEME'})),more:false}})}return u.pathname.startsWith('/api/')?r.abort():r.continue()})
  await cx.routeWebSocket('**/*',s=>s.close())
  await cx.addInitScript(()=>{for(const [k,v] of Object.entries({'gd.tour.v1':'1','gd.introSeen':'1','gd.lite':'on','gd.voices':'off','gd.music':'off','gd.lang':'en-GB','gd.ui':'light','gd.guestId':'isolated-gallery-qa','gd.save.v1.guest-isolated-gallery-qa.studioLearningPath':'browse'}))localStorage.setItem(k,v);window.requestAnimationFrame=cb=>window.setTimeout(()=>cb(performance.now()),190);window.cancelAnimationFrame=id=>window.clearTimeout(id)})
  const p=await cx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(120000)
  const hit=async l=>{await l.waitFor({state:'visible'});await l.evaluate(e=>e.click())}
  await p.goto(origin+'/?at='+at,{waitUntil:'domcontentloaded'});await hit(p.locator('#play'))
  const guest=p.getByRole('button',{name:'Continue as guest',exact:true}),adult=p.getByRole('button',{name:/18\+.*Full city/});await Promise.any([guest.waitFor(),adult.waitFor()]);if(await guest.isVisible())await hit(guest);await hit(adult)
  await p.waitForFunction(()=>performance.getEntriesByName('gd:revealed').length>0,undefined,{timeout:240000})
  if(await p.locator('.studio-arrival[open] .studio-skip').isVisible())await hit(p.locator('.studio-arrival[open] .studio-skip'))
  await p.locator('#rail-toggle').waitFor();console.log('REVEALED',kind,w)
  const exhibit=p.getByRole('button',{name:'Next exhibits',exact:true});await exhibit.waitFor({state:'visible',timeout:60000});await hit(exhibit)
  for(let i=0;i<20&&!apiCalls;i++)await p.waitForTimeout(1000);assert.ok(apiCalls>0,'physical hotspot fetches matching catalog')
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),w);assert.deepEqual(errors,[])
  await p.screenshot({path:'/tmp/gd-physical-gallery-'+kind+'.png',timeout:60000});console.log('PASS in-city exhibit interaction',kind,w,apiCalls)
  await cx.close()
 }
}finally{await b.close();app.httpServer.close()}
