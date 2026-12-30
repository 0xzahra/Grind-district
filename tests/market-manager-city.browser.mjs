import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
import {preview} from 'vite'
const dir=process.env.STUDIO_BROWSER_DIR,req=createRequire(import.meta.url),{chromium:pw}=req(dir+'/playwright-core')
const chrome=(await import(pathToFileURL(dir+'/@sparticuz/chromium/build/index.js').href)).default
const app=await preview({configFile:false,preview:{host:'127.0.0.1',port:0}});const base='http://127.0.0.1:'+app.httpServer.address().port
for(const [w,h] of [[390,844],[1280,800]].filter(([w])=>!process.env.WIDTH||Number(process.env.WIDTH)===w)){
let browser
try{
 browser=await pw.launch({executablePath:await chrome.executablePath(),args:[...chrome.args,'--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio']})
 const mobile=w<600,cx=await browser.newContext({viewport:{width:w,height:h},isMobile:mobile,hasTouch:mobile,serviceWorkers:'block',reducedMotion:'reduce',timezoneId:'Africa/Lagos'})
 await cx.route('**/*',r=>{const u=new URL(r.request().url());return u.origin===base&&r.request().method()==='GET'&&!u.pathname.startsWith('/api/')?r.continue():r.abort()});await cx.routeWebSocket('**/*',s=>s.close())
 await cx.addInitScript(()=>{for(const [k,v] of Object.entries({'gd.tour.v1':'1','gd.introSeen':'1','gd.lite':'on','gd.voices':'off','gd.music':'off','gd.lang':'en-GB','gd.ui':'light','gd.clock':'hold'}))localStorage.setItem(k,v)})
 const p=await cx.newPage(),errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log('PAGE',e.message)});p.setDefaultTimeout(90000)
 const hit=c=>mobile?c.tap():c.click()
 await p.goto(base+'/?at=-25.1,-45.25&time=dusk&room=qa-readonly-observation',{waitUntil:'domcontentloaded'});await hit(p.locator('#play'));await hit(p.getByRole('button',{name:'Continue as guest',exact:true}));await hit(p.getByRole('button',{name:/18\+.*Full city/}));await p.waitForFunction(()=>performance.getEntriesByName('gd:revealed').length>0,undefined,{timeout:240000}); if(await p.locator('.studio-arrival[open] .studio-skip').isVisible())await hit(p.locator('.studio-arrival[open] .studio-skip'))
 await p.locator('#rail-toggle').waitFor();assert(await p.evaluate(()=>!document.body.classList.contains('flat')));console.log('CITY',w,await p.evaluate(()=>[document.getElementById('act')?.textContent,document.getElementById('studio-proximity')?.innerText]))
 await p.waitForFunction(()=>!document.body.classList.contains('touch')||document.body.classList.contains('studio-shortcuts-attached'),undefined,{timeout:90000});const arc=await p.evaluate(()=>['#rail-toggle','#shot','#cam-toggle','#ask-zahra'].map(id=>{const e=document.querySelector(id),r=e.getBoundingClientRect();return {id,w:r.width,h:r.height,x:r.x,y:r.y,hit:e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}}))
 if(mobile)assert(arc.every(k=>k.w>=43&&k.h>=43&&k.hit),'touch targets clear')
 await p.waitForTimeout(8000);await p.screenshot({path:'/tmp/gd-polish-city-'+w+'.png',timeout:120000})
 const act=p.locator('#studio-proximity').getByRole('button',{name:'Menu and board'});await act.waitFor({state:'visible'});console.log('ACTION',w,await act.evaluate(e=>{const r=e.getBoundingClientRect();return {rect:[r.x,r.y,r.width,r.height],hit:document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.id,classes:e.className,body:document.body.className}}));await hit(act);console.log('CLICKED',w);await p.locator('.mm-case').waitFor({timeout:60000})
 // Some exterior spots auto-enter. If this is a restaurant interior, its counter remains reachable via the city menu.
 console.log('ACT',w,(await p.locator('body').innerText()).slice(-1700))
 const card=p.locator('.mm-case');await card.waitFor({timeout:60000})
 await hit(card.getByRole('button',{name:'Start manager challenge'}));for(const t of ['Customer forecast','Kitchen capacity','Supplier invoice'])await hit(card.getByText(t,{exact:true}));await card.getByLabel('Supplier payment decision').selectOption('confirmed');await hit(card.getByRole('button',{name:'Run simulated shift'}));await card.getByText('Sound business decision',{exact:true}).waitFor();await p.screenshot({path:'/tmp/gd-polish-manager-city-'+w+'.png',timeout:120000});assert.deepEqual(errors,[]);assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),w);console.log('PASS actual entry, cafe case and controls',w);await cx.close()
 }finally{if(browser)await browser.close()}
}
app.httpServer.closeAllConnections();await new Promise(r=>app.httpServer.close(r))
