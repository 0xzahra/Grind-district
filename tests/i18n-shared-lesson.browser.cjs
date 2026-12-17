const assert = require('node:assert/strict')
const { chromium, webkit } = require('playwright')
const fs = require('node:fs')
// Optional local browser check; install Playwright separately. Set GD_WEBKIT=1
// for both engines, CHROMIUM_BIN/WEBKIT_BIN for custom browser paths.
// No auth, writes or live backend. A recording URL is not an audio-quality test.
;(async()=>{
 const {createServer}=await import('vite')
 const server=await createServer({cacheDir:'tests/.out/regional-locale',server:{host:'127.0.0.1',port:4968,fs:{allow:[process.cwd(),fs.realpathSync('node_modules')]}}})
 await server.listen()
 const origin=new URL(server.resolvedUrls.local[0]).origin
 try {
 for(const engine of process.env.GD_WEBKIT ? [chromium, webkit] : [chromium]){
 const browser=await engine.launch({headless:true,executablePath:engine===chromium?process.env.CHROMIUM_BIN:process.env.WEBKIT_BIN})
 try {
 const c=await browser.newContext({viewport:{width:390,height:740},isMobile:true,hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block'})
 const p=await c.newPage();p.setDefaultTimeout(8000)
 const errors=[], writes=[]
 p.on('pageerror', e=>errors.push(e.message))
 await c.route('**/*', route=>{
  const req=route.request(), u=new URL(req.url())
  if(req.method()!=='GET') writes.push(req.method()+' '+u.pathname)
  if(u.origin!==origin||req.method()!=='GET')return route.abort()
  if(u.pathname.startsWith('/api/')&&!u.pathname.endsWith('.ts')) return route.abort()
  return route.continue()
 })
 await c.addInitScript(()=>{
  localStorage.setItem('gd.voices','off')
  localStorage.setItem('gd.lessonVoice','off')
  window.recordingKeys = []
  const src=Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype,'src')
  Object.defineProperty(HTMLMediaElement.prototype,'src',{...src,set(val){
    if(String(val).includes('/voice/zahra/'))window.recordingKeys.push(String(val))
    src.set.call(this,val)
  }})
 })
 await p.goto(origin+'/tests/i18n-regional.check.html')
 await p.waitForFunction(()=>document.querySelector('#status')?.textContent!=='Checking…')
 assert.equal(await p.locator('#status').textContent(),'PASS')
 const locales={ 'en-GB':['Next','Tools','Lesson tools','Visit the city'],yo:['Èyí tó kàn','Tools','Lesson tools','Visit the city'],ig:['Gaa n’ihu','Ngwa','Ngwa nkuzi','Gaa n’obodo'],fuv:['Jokku','Kuutorɗe','Kuutorɗe janngol','Yah saare'],sw:['Inayofuata','Zana','Zana za somo','Tembelea jiji']}
 for(const path of ['/watch.html?lesson=internet','/marketing.html?clip=1']){
 let english, voice
 for(const [lang, defaults] of Object.entries(locales)){
   await p.evaluate(l=>localStorage.setItem('gd.lang',l),lang)
   await p.goto(origin+path)
   await p.locator('.st-story').waitFor()
   const html=await p.locator('html').getAttribute('lang')
   const next=await p.locator('.st-controls .st-go').textContent()
   const tools=await p.locator('.st-tools>summary').textContent()
   const toolsName=await p.locator('.st-tools>summary').getAttribute('aria-label')
   const leave=await p.locator('.st-exit').getAttribute('aria-label')
   let story = await p.locator('.st-story .st-copy > p').first().textContent()
   await p.waitForFunction(()=>window.recordingKeys.length > 0)
   let recording=await p.evaluate(()=>window.recordingKeys[0])
   if (lang==='en-GB'){english=story;voice=recording}
   assert.equal(story,english,'existing English clip text must stay unchanged')
   assert.equal(recording,voice,'same English recording, not a claim of localized audio')
   console.log('PASS',engine.name(),path,lang,'interface and original recording')
   const labels=path.startsWith('/marketing')?[{ig:'O ruola gị',fuv:'Ko aan jooni',sw:'Zamu yako'}[lang]??'Your move',...defaults.slice(1)]:defaults
   assert.equal(html,lang); assert.deepEqual([next,tools,toolsName,leave],labels)
 }
 }
 assert.deepEqual(errors,[])
 assert.deepEqual(writes,[])
 } finally {await browser.close()}
 }
 }finally{await server.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
