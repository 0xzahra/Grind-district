const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const {spawn}=require('node:child_process')
const http=require('node:http')
const delay=ms=>new Promise(r=>setTimeout(r,ms))
;(async()=>{
 const server=process.env.ORIGIN?null:spawn('node',['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','4667','--strictPort'],{stdio:'ignore'})
 const origin=process.env.ORIGIN||'http://127.0.0.1:4667';let browser
 try{
 for(let i=0;i<30;i++){if(await new Promise(r=>{http.get(origin+'/marketing.html',s=>{s.resume();r(s.statusCode===200)}).on('error',()=>r(false))}))break;await delay(200)}
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio']})
 for(const [entry,width,height] of [['marketing',390,844],['playground',320,740],['playground',390,844],['playground',1280,800]]){
 const ctx=await browser.newContext({viewport:{width,height},serviceWorkers:'block',reducedMotion:'reduce'})
 let draftSent=false;await ctx.route('**/*',r=>{const req=r.request(),u=new URL(req.url())
 if(/campus_rota|practice[ +%20]+rota/i.test(u.href+' '+(req.postData()||'')))draftSent=true
 if(u.origin!==origin||(u.pathname.startsWith('/api/')&&!u.pathname.endsWith('.ts'))||req.method()!=='GET')return r.abort();return r.continue()})
 await ctx.addInitScript(()=>{localStorage.setItem('gd.lang','en-GB');localStorage.setItem('gd.voices','off');localStorage.setItem('gd.music','off');localStorage.setItem('gd.tour.v1','1');localStorage.setItem('gd.introSeen','1');localStorage.setItem('gd.lite','on')})
 // Exercise the real city menu with its documented accessibility renderer for deterministic headless CI.
 if(entry==='playground')await ctx.addInitScript(()=>{const old=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...args){return t.startsWith('webgl')?null:old.call(this,t,...args)}})
 const p=await ctx.newPage();p.setDefaultTimeout(20000)
 await p.goto(origin+(entry==='marketing'?'/marketing.html?clip=5':'/'),{waitUntil:'domcontentloaded'})
 if(entry==='marketing'){await p.getByLabel('Lesson tools').click()}else{
  await p.locator('#play').click();await p.getByRole('button',{name:/18\+.*Full city/}).click()
  const play=p.locator('#cc-playground');await play.waitFor({state:'visible',timeout:45000})
  await play.click();await p.getByLabel('Choose a playground').selectOption('community')
 }
 const enter=p.getByRole('button',{name:/Practise your profile|Practice your profile/});try{await enter.click()}catch(e){console.error(entry,await p.locator('body').innerText(),await p.locator('.gd-brand-entry').count());throw e}
 const d=p.getByRole('dialog',{name:'Personal brand studio'})
 const b=name=>d.getByRole('button',{name})
 await b(/Digital expert/).click();assert(await b('Draft my profile').isDisabled())
 await b(/I help campus clubs/).click();await b('Draft my profile').click()
 await b('Try it on a platform').click();assert(await d.getByText(/Name one group first/).isVisible())
 await d.getByLabel('Who do you help?').fill('campus clubs');await d.getByLabel('What do you help them do?').fill('find volunteers')
 await d.getByLabel('What proof could you pin?').fill('labelled practice rota');await d.getByLabel(/Practi[cs]e a username/).fill('@campus_rota')
 assert(await d.getByText('Preview only: grinddistrict.app/@campus_rota').isVisible());await b('Try it on a platform').click()
 const channel=d.getByLabel(/Practi[cs]e for/);assert.equal(await channel.locator('option').count(),7)
 await channel.selectOption('Reddit');assert(await d.getByText(/Read the community rules/).isVisible())
 const format=d.getByLabel('Post format');assert.deepEqual(await format.locator('option').allTextContents(),['Mistake','Before/after','How-to','Numbers','Framework'])
 const draft=d.getByLabel('Draft the post in your own words')
 await draft.fill('Here is a practice rota.')
 for(const [kind,hint] of [['Before/after',/same thing before and after/],['How-to',/actually done/],['Numbers',/over what period/],['Framework',/one exception/],['Mistake',/what it cost/]]){
  await format.selectOption(kind);assert.match(await d.locator('#gd-brand-format-hint').innerText(),hint)
  assert.equal(await draft.inputValue(),'Here is a practice rota.')
 }
 // Exact before/current text, including whitespace and literal HTML; no rewriting.
 const preview=d.locator('.gd-brand-panes figure').last().locator('p')
 const first=d.locator('.gd-brand-panes figure').first()
 const original='  First  line.\n\n\nTry <em>this</em>. '
 await draft.fill(original)
 assert.equal(await preview.textContent(),original);assert.equal(await preview.locator('em').count(),0)
 assert.equal(await preview.evaluate(el=>getComputedStyle(el).whiteSpace),'pre-wrap')
 await b('Keep first draft').click()
 assert.equal(await first.locator('p').textContent(),original)
 assert(await d.getByText('Both versions match.').isVisible())
 await draft.fill('Here is a practice rota.');await channel.selectOption('X')
 assert.equal(await first.locator('p').textContent(),original)
 assert.equal(await preview.textContent(),'Here is a practice rota.')
 assert(await d.getByText('Current draft changed.').isVisible())
 await b('Edit profile').click();await b('Try it on a platform').click()
 assert.equal(await first.locator('p').textContent(),original);assert.equal(await draft.inputValue(),'Here is a practice rota.')
 await b('Clear comparison').click();assert.equal(await first.isVisible(),false)
 assert.equal(await draft.inputValue(),'Here is a practice rota.')
 await d.getByText('See a first draft and an edit').click()
 assert(await d.getByText('EDITED VERSION',{exact:true}).isVisible())
 assert(await d.getByText(/not how the post was written/).isVisible())
 await d.getByLabel('Choose the result you would measure').selectOption('Relevant enquiries or sales')
 await b('Review my draft').click();assert(await d.getByText(/Separate two short paragraphs/).isVisible())
 assert.equal(await draft.getAttribute('aria-invalid'),'true')
 await draft.fill('Here is a practice rota.\n\n\nWhich shift is unclear?');await b('Review my draft').click()
 assert(await d.getByText(/Leave one blank line/).isVisible())
 await draft.fill('Here is a practice rota.\n\nWhich shift is unclear');await b('Review my draft').click()
 assert(await d.getByText(/Finish each paragraph with punctuation/).isVisible())
 await draft.fill('Here is a practice rota.\n\nWhich shift is unclear?')
 assert.equal(await draft.getAttribute('aria-invalid'),null);await b('Review my draft').click()
 assert(await d.getByText(/Ready to test/).isVisible());assert.ok(await d.evaluate(el=>el.scrollWidth<=el.clientWidth+1))
 const leaked=await p.evaluate(()=>[...Object.keys(localStorage),...Object.values(localStorage)].some(s=>s.includes('practice rota')||s.includes('campus_rota')));assert.equal(leaked,false);assert.equal(draftSent,false)
 await b('Close').click();await d.waitFor({state:'detached'});await p.waitForFunction(()=>document.activeElement?.classList.contains('gd-brand-entry'),undefined,{timeout:2500}).catch(async e=>{console.error('Focus:',entry,await p.evaluate(()=>document.activeElement?.outerHTML.slice(0,400)));throw e})
 await enter.click();await b(/I help campus clubs/).click();await b('Draft my profile').click();assert.equal(await d.getByLabel('Who do you help?').inputValue(),'')
 console.log('PASS',entry,width,height,'7 platforms, five formats, exact Before/Current, private reset, feedback, focus, no overflow')
 await ctx.close()
 }
 }finally{if(browser)await browser.close();server?.kill()}
})().catch(e=>{console.error(e);process.exitCode=1})
