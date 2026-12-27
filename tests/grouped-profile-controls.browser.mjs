// Local isolated UI regression, no real accounts, API traffic, purchases or production writes.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import { preview } from 'vite'
import { mkdirSync } from 'node:fs'
const dir=process.env.STUDIO_BROWSER_DIR, req=createRequire(import.meta.url)
const {chromium:pw}=req(dir+'/playwright-core')
const chromium=(await import(pathToFileURL(dir+'/@sparticuz/chromium/build/index.js').href)).default
const app=await preview({configFile:false,build:{outDir:process.env.BUILD_DIR||'dist-ux'},preview:{host:'127.0.0.1',port:0}})
const base='http://127.0.0.1:'+app.httpServer.address().port
const browser=await pw.launch({executablePath:await chromium.executablePath(),args:[...chromium.args,'--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader'],headless:true})
const shots=process.env.CAPTURE_DIR||'/tmp/gd-ux-shots';mkdirSync(shots,{recursive:true})
const contrast=(a,b)=>{const L=s=>{const n=s.match(/[0-9.]+/g).slice(0,3).map(Number).map(n=>{n/=255;return n<=.04045?n/12.92:((n+.055)/1.055)**2.4});return n[0]*.2126+n[1]*.7152+n[2]*.0722};const x=L(a),y=L(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
try {
for(const w of (process.env.WIDTH?process.env.WIDTH.split(',').map(Number):[390,1280])){
 const h=w===390?844:800,mobile=w<600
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
 await hit(p.locator('#studio-hud-dock').getByRole('button',{name:'Profile',exact:true}))
 const profile=p.locator('#sheet .profile-folio');await profile.waitFor();console.log('PROFILE')
 const labels=await profile.locator('.folio-register > details > summary .pfold-title').allTextContents()
 console.log('GROUPS',labels);assert.deepEqual(labels,['CV & certificates','Learning & progress','My life & sharing','Possessions & finances'])
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),w)
 await shot('profile-groups');console.log('TOP GROUPS')
 await open('learning'); await open('activity'); await open('study-rhythm')
 assert.ok(await group('study-rhythm').isVisible())
 await open('life'); await open('daybook'); assert.ok(await group('cards').isVisible())
 console.log('LEARNING AND LIFE');await open('finances'); await open('homes'); await group('homes').getByText('Free starter home',{exact:true}).waitFor()
 await hit(group('homes').getByRole('button',{name:'Homes',exact:true}))
 await p.locator('#sheet .realty-sheet').waitFor()
 await hit(p.getByRole('button',{name:'Back to Profile',exact:true}));await profile.waitFor(); assert.equal(await group('finances').evaluate(e=>e.open),true)
 await hit(profile.getByRole('button',{name:'Account',exact:true}));await p.locator('#sheet details[data-setting="account"]').waitFor()
 await hit(p.getByRole('button',{name:'Back to Profile',exact:true}));await profile.waitFor()
 await hit(profile.getByRole('button',{name:'Close',exact:true})); await hit(p.locator('#rail-toggle'))
 await hit(p.locator(mobile?'[data-spm=settings]':'#nav-settings'))
 console.log('ACCOUNT BACK');const climate=p.locator('.pref-climate-launch');await climate.waitFor();await hit(climate)
 const options=p.locator('#sheet button.climate-option')
 await options.first().waitFor();const colors=await options.evaluateAll(es=>es.map(e=>({label:e.textContent,selected:e.getAttribute('aria-pressed'),fg:getComputedStyle(e).color,bg:getComputedStyle(e).backgroundColor,shadow:getComputedStyle(e).textShadow})))
 for(const c of colors){assert.ok(contrast(c.fg,c.bg)>=4.5,JSON.stringify(c));assert.equal(c.shadow,'none')}
 console.log('CLIMATE');await shot('climate');await hit(p.getByRole('button',{name:'Spring',exact:true}));assert.equal(await p.getByRole('button',{name:'Spring',exact:true}).getAttribute('aria-pressed'),'true')
 await hit(p.getByRole('button',{name:'Close',exact:true}))
 await hit(p.locator('#rail-toggle'));if(mobile)await hit(p.getByRole('button',{name:/More city tools/}));await hit(p.locator('#nav-boutique'))
 await hit(p.getByRole('button',{name:'Owned',exact:true}));await p.getByText('Purchased clothes and jewellery will appear here.',{exact:true}).waitFor();await shot('boutique-owned')
 assert.deepEqual(errors,[]);console.log('PASS',w,labels.join(' | '),'navigation, contrast, wardrobe',JSON.stringify(colors))
 await cx.close()
}
} finally {await browser.close();app.httpServer.closeAllConnections();await new Promise(r=>app.httpServer.close(r))}
