// Local isolated UI regression, no real accounts, API traffic, purchases or production writes.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import { preview } from 'vite'
import { mkdirSync } from 'node:fs'
const dir=process.env.STUDIO_BROWSER_DIR, req=createRequire(import.meta.url)
const {chromium:pw}=req(dir+'/playwright-core')
const chromium=(await import(pathToFileURL(dir+'/@sparticuz/chromium/build/index.js').href)).default
const app=await preview({configFile:false,build:{outDir:process.env.BUILD_DIR||'dist'},preview:{host:'127.0.0.1',port:0}})
const base='http://127.0.0.1:'+app.httpServer.address().port
const browser=await pw.launch({executablePath:await chromium.executablePath(),args:[...chromium.args,'--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader'],headless:true})
const shots=process.env.CAPTURE_DIR||'/tmp/gd-ux-shots';mkdirSync(shots,{recursive:true})
const contrast=(a,b)=>{const L=s=>{const n=s.match(/[0-9.]+/g).slice(0,3).map(Number).map(n=>{n/=255;return n<=.04045?n/12.92:((n+.055)/1.055)**2.4});return n[0]*.2126+n[1]*.7152+n[2]*.0722};const x=L(a),y=L(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
try {
for(const w of (process.env.WIDTH?process.env.WIDTH.split(',').map(Number):[390,1280])){
 const h=w<600?844:800,mobile=w<600
 const cx=await browser.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile,serviceWorkers:'block',reducedMotion:'reduce',timezoneId:'Africa/Lagos'})
 await cx.route('**/*',r=>{const u=new URL(r.request().url());return u.origin===base&&r.request().method()==='GET'&&!u.pathname.startsWith('/api/')?r.continue():r.abort()})
 await cx.routeWebSocket('**/*',s=>s.close())
 await cx.addInitScript(()=>{localStorage.setItem('gd.voices','off');localStorage.setItem('gd.music','off');localStorage.setItem('gd.tour.v1','1');localStorage.setItem('gd.introSeen','1');localStorage.setItem('gd.ui','light');localStorage.setItem('gd.lite','on');localStorage.setItem('gd.guestId','isolated-profile-qa');localStorage.setItem('gd.save.v1.guest-isolated-profile-qa.studioLearningPath','browse');window.requestAnimationFrame=cb=>window.setTimeout(()=>cb(performance.now()),190);window.cancelAnimationFrame=id=>window.clearTimeout(id)})
 const p=await cx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(45000)
 const hit=async loc=>{if(process.env.DOM_EVENTS==='1'){await loc.waitFor({state:'visible'});await loc.evaluate(e=>e.click())}else await loc.click({timeout:90000})}
 const group=(key)=>p.locator(`#sheet details[data-profile-section="${key}"]`)
 const open=async key=>{const g=group(key); if(!await g.evaluate(e=>e.open))await hit(g.locator(':scope > summary'));return g}
 const shot=async name=>{if(process.env.SKIP_SHOTS==='1')return;try{await p.screenshot({path:shots+'/'+w+'-'+name+'.png',timeout:30000})}catch(e){if(e.name!=='TimeoutError')throw e;console.log('SCREENSHOT TIMEOUT',w,name)}}
 console.log('BOOT',w,base);await p.goto(base,{waitUntil:'domcontentloaded'});console.log('OPENED',await p.title());await hit(p.locator('#play'));console.log('PLAYED')
 const guest=p.getByRole('button',{name:'Continue as guest',exact:true});const age=p.getByRole('button',{name:/18\+.*Full city/});await Promise.any([guest.waitFor(),age.waitFor()]);if(await guest.isVisible()){await hit(guest);console.log('GUEST')}
 await hit(age); console.log('AGE')
 await p.locator('#rail-toggle').waitFor({state:'visible',timeout:90000})
 console.log('CITY');assert.ok(await p.evaluate(()=>!document.body.classList.contains('flat')&&!!document.querySelector('#view')?.getContext('webgl2')),'actual city')
 if(mobile)await hit(p.locator('#studio-hud-dock').getByRole('button',{name:'Profile',exact:true}));else{await hit(p.locator('#rail-toggle'));await hit(p.locator('#nav-profile'))}
 const profile=p.locator('#sheet .profile-folio');await profile.waitFor();console.log('PROFILE')
 const labels=await profile.locator('.folio-register > details > summary .pfold-title').allTextContents()
 console.log('GROUPS',labels);assert.deepEqual(labels,['CV & certificates','Learning & progress','My life & sharing','Possessions & finances'])
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),w)
 await shot('profile-groups');console.log('TOP GROUPS')
 await open('learning'); await open('activity'); await open('study-rhythm')
 assert.ok(await group('study-rhythm').isVisible())

 const rhythm=group('study-rhythm').locator('.gd-rhythm'); await rhythm.waitFor()
 for(const theme of ['light','dark']){
  await p.evaluate(theme=>document.documentElement.dataset.ui=theme,theme)
  const data=await rhythm.evaluate(root=>{
   const nodes=['.gd-rhythm-hero h4','.gd-rhythm-hero small','.gd-rhythm-hero p','.gd-rhythm-clock-center strong','.gd-rhythm-clock-mark','.gd-rhythm-row strong','.gd-rhythm-row small','.gd-rhythm-row span','.gd-rhythm-performance h4','.gd-rhythm-performance p','.gd-rhythm-performance small','.gd-rhythm-history h4','.gd-rhythm-history p','select'];
   const bg=(e)=>{while(e){const c=getComputedStyle(e).backgroundColor;if(c!=='rgba(0, 0, 0, 0)'&&c!=='transparent')return c;e=e.parentElement}return null};
   return nodes.map(selector=>{const e=root.querySelector(selector);return {selector,fg:getComputedStyle(e).color,bg:bg(e)}})
  });for(const c of data){assert.ok(contrast(c.fg,c.bg)>=4.5,JSON.stringify(c));}
  const bg=await rhythm.evaluate(e=>getComputedStyle(e.querySelector('.gd-rhythm-hero')).backgroundColor);assert.equal(bg,'rgb(243, 238, 226)');assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),w)
  await rhythm.locator('.gd-rhythm-hero').screenshot({path:`/tmp/gd-rhythm-${w}-${theme}.png`,timeout:60000});
  console.log('PASS',w,theme,data.map(c=>c.selector+': '+contrast(c.fg,c.bg).toFixed(2)).join(', '))
 }
 assert.deepEqual(errors,[]);await cx.close()
}
} finally {await browser.close();app.httpServer.closeAllConnections();await new Promise(r=>app.httpServer.close(r))}
