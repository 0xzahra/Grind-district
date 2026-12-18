// NODE_PATH=/path/to/node_modules CHROMIUM_PATH=/path/to/browser node tests/speaking-rehearsal.browser.cjs
// Optional: BROWSER=webkit WEBKIT_PATH=/path/to/pw_run.sh REHEARSAL_SHOTS=/dir
const assert = require('node:assert/strict')
const { mkdir, realpath } = require('node:fs/promises')
const { join } = require('node:path')
const engine = process.env.BROWSER || 'chromium'
const type = require('playwright')[engine]

async function inspect(browser, origin, theme, width, height, localVoice, city = false) {
  const mobile = width < 700
  const context = await browser.newContext({ viewport:{width,height}, isMobile:mobile, hasTouch:mobile,
    colorScheme:theme, reducedMotion:'reduce', serviceWorkers:'block' })
  let writes = [], outside = [], errors = [], requested = []
  await context.route('**/*', route => {
    const req=route.request(), url=new URL(req.url())
    requested.push(url.pathname)
    if (req.method()!=='GET') writes.push(url.pathname + url.search)
    if (url.origin!==origin) outside.push(url.origin)
    if (url.origin!==origin || req.method()!=='GET' || url.pathname.startsWith('/api/')&&!url.pathname.endsWith('.ts')) return route.abort()
    return route.continue()
  })
  await context.addInitScript(({theme,localVoice,city})=>{
    localStorage.setItem('gd.ui',theme)
    localStorage.setItem('gd.voices','off')
    const stats = window.rehearsalStats = {said:[],cancelled:0,recording:0,valueReads:0}
    const media = navigator.mediaDevices
    if (media) Object.defineProperty(media,'getUserMedia',{value:()=>{stats.recording++;return Promise.reject(new Error('Unexpected media access'))}})
    Object.defineProperty(window,'MediaRecorder',{value:class { constructor(){stats.recording++} static isTypeSupported(){return false} }})
    Object.defineProperty(window,'SpeechRecognition',{value:class { constructor(){stats.recording++} }})
    Object.defineProperty(window,'webkitSpeechRecognition',{value:class { constructor(){stats.recording++} }})
    const o = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value')
    const read = o.get
    Object.defineProperty(HTMLTextAreaElement.prototype,'value',{...o,get(){
      if (this.closest('dialog.gd-rehearsal')) stats.valueReads++
      return read.call(this)
    }})
    window.readPracticeText = el => read.call(el)
    Object.defineProperty(window,'SpeechSynthesisUtterance',{value:class { constructor(text){this.text=text} }})
    const mock = new EventTarget(), remote={name:'Remote voice', lang:'en-US',localService:false},
      local={name:'Installed device voice',lang:'en-GB',localService:true}
    mock.getVoices=()=>localVoice?[remote,local]:[remote]
    mock.speak=u=>{stats.said.push([u.text,u.voice?.name]);queueMicrotask(()=>u.onstart?.())}
    mock.cancel=()=>stats.cancelled++
    Object.defineProperty(window,'speechSynthesis',{value:mock})
    if(city) {
      const get=HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext=function(t,...a){return t.startsWith('webgl')?null:get.call(this,t,...a)}
    }
  },{theme,localVoice,city})
  const page=await context.newPage()
  page.setDefaultTimeout(city?45000:18000)
  page.on('pageerror',e=>errors.push(e.message))
  const panel=page.locator('dialog.gd-people[open]'), dialog=page.locator('dialog.gd-rehearsal[open]')
  const press=loc=>mobile?loc.tap():loc.click()
  const button=(name,scope=dialog)=>scope.getByRole('button',{name,exact:typeof name==='string'})
  const pages=()=>page.evaluate(()=>{
    // The ordinary city keeps its mock market clock ticking behind a dialog.
    // Pin all other saved state, including quests, skills, balances and world location.
    const store={...localStorage}
    for(const key of Object.keys(store)) if(key==='grind-district-save-v1'||key.startsWith('gd.save.v1.')){
      const city=JSON.parse(store[key])
      for(const market of ['coinPrices','unitPrice','memePrice','unitHist','memeHist']) delete city[market]
      store[key]=JSON.stringify(city)
    }
    return JSON.stringify([store,sessionStorage])
  })
  async function fit(){
    assert.ok(await dialog.evaluate(n=>{
      const head=n.querySelector('.sr-head'),v=n.querySelector('.sr-view'),f=n.querySelector('.sr-foot')
      const h=n.querySelector('h2.sr-title'),r=n.getBoundingClientRect()
      const headClear=head.getBoundingClientRect().bottom<=v.getBoundingClientRect().top+1
      const footerClear=v.getBoundingClientRect().bottom<=f.getBoundingClientRect().top+1
      return r.height<=innerHeight && r.width<=innerWidth && headClear && footerClear
        && getComputedStyle(h).color===getComputedStyle(n).color
        && [n,head,v,f].every(el=>el.scrollWidth<=el.clientWidth+1)
        && [...n.querySelectorAll('button,summary')].filter(el=>el.getClientRects().length).every(el=>el.getBoundingClientRect().height>=44)
    }), 'all controls fit their rows, with no header overlap or hidden focus target')
  }
  async function shot(label) {
    if (!process.env.REHEARSAL_SHOTS) return
    await mkdir(process.env.REHEARSAL_SHOTS,{recursive:true})
    await page.screenshot({path:join(process.env.REHEARSAL_SHOTS,[engine,width,theme,label].join('-')+'.png'),animations:'disabled'})
  }

  try {
    if (city) {
      await page.goto(origin+'/',{waitUntil:'domcontentloaded'})
      if(engine==='webkit') await page.locator('#play').press('Enter');else await page.locator('#play').tap()
      await page.getByRole('button',{name:/18\+.*Full city/}).click()
      await press(page.locator('#nav #cc-playground'))
      await press(page.locator('dialog.gd-lab[open] button.gd-people-link'))
    } else {
      await page.goto(origin+'/watch.html?lesson=speaking')
      await page.evaluate(t=>document.documentElement.dataset.ui=t,theme)
      await press(page.locator('.st-tools > summary'))
      assert.ok(!requested.some(path=>path.includes('speakingRehearsal')))
      await press(page.locator('.st-tools .gd-workshop-open'))
    }
    await panel.waitFor()
    const original=panel.locator('.pp-quote')
    const first=await original.innerText()
    if(width===320) await context.setOffline(true)
    await page.evaluate(()=>localStorage.setItem('gd.voices','on'))
    const prior=await pages()
    writes=[];outside=[]
    await press(button('Private speaking room',panel))
    await dialog.waitFor()
    await fit();await shot('home')
    const fields = [
      [/Leave a voice note/,/missed the meetup/,/before we meet again/,/Amara/i,/short voice note/],
      [/Join a live audio room/,/Welcome in/,/swapping ideas/,/David/i,/listen first/],
      [/One-on-one interview/,/learned or built/,/What changed/,/Hana/i,/one example handy/],
      [/Panel interview/,/worked with someone/,/which approach/,/David/i,/one part at a time/],
    ]
    for(const [i,[entry,prompt,next,person,takeaway]] of fields.entries()){
      await press(button(entry))
      const words=dialog.locator('h2.sr-title')
      assert.match(await words.innerText(),prompt)
      const coach=dialog.locator('.sr-coach')
      assert.ok(await coach.isVisible())
      const firstNudge=await coach.innerText()
      assert.match(firstNudge,/Zahra: /)
      assert.equal(await dialog.locator('textarea').count(),0)
      const sound=button('Hear NPC prompt')
      if(localVoice && !i) {
        await press(sound)
        const heard = await page.evaluate(()=>window.rehearsalStats.said)
        assert.equal(heard.at(-1)[1],'Installed device voice')
        assert.match(heard.at(-1)[0],prompt)
        assert.ok(await button('Stop prompt audio').isVisible())
      } else if(!localVoice) assert.equal(await sound.count(),0)
      await press(dialog.locator('.sr-pause summary'))
      assert.ok(await dialog.locator('.sr-pause p').first().isVisible())
      await press(dialog.locator('.sr-text-choice').first())
      assert.match(await dialog.locator('.sr-starter').innerText(),/Try saying/)
      await press(button('Speak out loud'))
      assert.match(await dialog.locator('.sr-mode-note').innerText(),/microphone stays off/)
      await press(button('Type privately'))
      assert.match(await dialog.locator('.sr-starter').innerText(),/Try saying/)
      assert.equal(await dialog.locator('.sr-pause').getAttribute('open'),'')
      const note=dialog.getByRole('textbox',{name:'Private notes'})
      await note.waitFor()
      const mark='PHRASE-MUST-STAY-LOCAL'
      await note.evaluate((el,value)=>{
        window.previousNote=el
        el.value=value
        el.dispatchEvent(new InputEvent('input',{bubbles:true, data:value}))
      },mark)
      await fit()
      if(i===3) await shot('panel')
      await press(button(i===1?'Pass':'Next prompt'))
      assert.match(await words.innerText(),next)
      assert.notEqual(await coach.innerText(),firstNudge)
      assert(!(await coach.innerText()).includes(mark))
      assert.match(await dialog.locator('.sr-eyebrow').innerText(),person)
      assert.equal(await page.evaluate(()=>window.readPracticeText(window.previousNote)),'')
      assert.equal(await dialog.locator('textarea').count(),0)
      await press(button('Finish practice'))
      assert.match(await dialog.locator('.sr-view').innerText(),takeaway)
      if(i===3) {
        await press(button('Try this scene again'))
        assert.match(await words.innerText(),prompt)
        await press(button('Type privately'))
        const note=dialog.getByRole('textbox',{name:'Private notes'})
        await note.evaluate(el=>{window.previousNote=el;el.value='clear on close'})
        await page.keyboard.press('Escape')
        await dialog.waitFor({state:'hidden'})
        assert.equal(await page.evaluate(()=>window.readPracticeText(window.previousNote)),'')
        await page.waitForFunction(()=>document.activeElement?.textContent==='Private speaking room')
      } else await press(button('Choose another scene'))
    }
    assert.equal(await original.innerText(),first)
    assert.equal(await pages(),prior)
    const stats=await page.evaluate(()=>window.rehearsalStats)
    assert.equal(stats.recording,0)
    assert.equal(stats.valueReads,0)
    assert.ok(stats.said.every(([line,voice])=>voice==='Installed device voice'&&!line.includes('PHRASE')))
    if(localVoice) assert.ok(stats.cancelled>0)
    else assert.deepEqual(stats.said,[])
    assert.deepEqual(writes.filter(path=>!path.startsWith('/api/track')),[])
    assert.deepEqual(outside.filter(host=>!city||host!=='https://api.exchange.coinbase.com'),[])
    assert.deepEqual(errors,[])
    console.log('PASS',engine,width,height,theme,city?'Playground':'lesson','all four scenes, no mic or user-data reads, draft erasure, focus, '+ (localVoice?'installed-voice selection':'caption-only fallback'))
  } catch(e) { await shot('error');throw e }
  finally { await context.close() }
}

;(async()=>{
  const {createServer}=await import('vite')
  const server=await createServer({cacheDir:'tests/.out/speaking-rehearsal-'+engine,server:{host:'127.0.0.1',port:0,hmr:false,
    fs:{allow:[process.cwd(),await realpath('node_modules')]}}})
  await server.listen()
  let browser
  try {
    browser=await type.launch({headless:true,args:engine==='chromium'?['--disable-dev-shm-usage']:[],executablePath:engine==='webkit'?process.env.WEBKIT_PATH:process.env.CHROMIUM_PATH})
    const origin=new URL(server.resolvedUrls.local[0]).origin
    const widths=process.env.REHEARSAL_CITY_ONLY ? [[390,844,'light',true,true]] : [[320,568,'light',true],[390,844,'dark',false],[1280,820,'light',false],[390,844,'light',true,true]]
    for(const args of widths) {
      const [w,h,theme,voice,city]=args
      await inspect(browser,origin,theme,w,h,voice,city)
    }
  } finally { await browser?.close();await server.close() }
})().catch(e=>{console.error(e);process.exitCode=1})
