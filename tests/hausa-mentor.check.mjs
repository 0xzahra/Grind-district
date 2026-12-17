// Real authored mentor and city-guide components; only published text and mock local voices.
// Optionally also visits the shared watch page after the independent learner-route i18n patch.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { realpathSync } from 'node:fs'
import { createServer } from 'vite'
const { chromium }=createRequire(import.meta.url)('playwright')
const v=await createServer({server:{host:'127.0.0.1',port:0,fs:{allow:[process.cwd(),realpathSync('node_modules')]}}})
await v.listen()
const origin='http://127.0.0.1:'+v.httpServer.address().port
let b
try {
  b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true})
  const p=await b.newPage({viewport:{width:320,height:568},isMobile:true,hasTouch:true,serviceWorkers:'block',locale:'en-GB',reducedMotion:'reduce'})
  p.setDefaultTimeout(30000)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.route('**/*', r=>{
    const req=r.request(),url=new URL(req.url())
    if(url.origin!==origin||req.method()!=='GET'||(url.pathname.startsWith('/api/')&&!url.pathname.endsWith('.ts')))return r.abort()
    if(url.pathname==='/mentor-fixture')return r.fulfill({contentType:'text/html',body:'<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"></head><body class="rail-shut"><div id="menu" hidden></div><div id="sheet" hidden></div><nav id="nav"><span class="cc-heading"></span></nav><button id="ask-zahra"><span class="azh-tag"></span></button></body></html>'})
    return r.continue()
  })
  await p.addInitScript(()=>{
    localStorage.setItem('gd.lang','ha')
    localStorage.setItem('gd.voices','on')
    window.spokenForTest=[]
    const synth=new EventTarget()
    let voices=[]
    Object.assign(synth,{getVoices:()=>voices,cancel:()=>{},
      speak:u=>{window.spokenForTest.push([u.lang,u.text]);u.onstart?.();u.onend?.()}})
    Object.defineProperty(window,'speechSynthesis',{configurable:true,value:synth})
    Object.defineProperty(window,'SpeechSynthesisUtterance',{configurable:true,value:class {constructor(text){this.text=text}}})
    window.setTestVoices=list=>{voices=list;synth.dispatchEvent(new Event('voiceschanged'))}
    window.setTestVoices([{lang:'en-GB',localService:true,name:'Fixture English'},{lang:'ha-NG',localService:true,name:'Fixture Hausa'}])
  })
  await p.goto(origin+'/mentor-fixture')
  await p.evaluate(async()=>{
    await import('/src/style.css')
    const {startI18n,t}=await import('/src/i18n.ts')
    const {createMentorCard}=await import('/src/mentor.ts')
    const {cityMentor}=await import('/src/cityMentor.ts')
    const {WELCOME_LINE}=await import('/src/mentorLines.ts')
    const {speak}=await import('/src/speech.ts')
    startI18n()
    window.testMentor=createMentorCard({toast:()=>{},onRank:()=>{},fullLesson:()=>{},next:()=>{}})
    window.testGuide=cityMentor()
    // Same authored Welcome -> t() -> speak() path as the first city card.
    speak(t(WELCOME_LINE),{gender:'f',voice:'zahra'})
    window.testMentor.tour(0)
  })
  const card=p.locator('.mentor')
  await card.getByText(/Sannu da zuwa Grind District! Ni ce Zahra/).waitFor()
  await p.waitForFunction(()=>window.spokenForTest.some(([lng,text])=>lng==='ha-NG' && text.startsWith('Sannu da zuwa Grind District! Ni ce Zahra.')))
  const welcome=await p.evaluate(()=>window.spokenForTest.filter(([lng,text])=>lng==='ha-NG'&&text.startsWith('Sannu da zuwa')))
  assert(welcome.length>=2,'both intro and tour use the localized authored lines')
  await card.locator('.mentor-x').click()
  await p.locator('#ask-zahra').click()
  const panel=p.locator('#city-mentor')
  assert.match(await panel.textContent(),/Ba a san ta ina za a fara ba/)
  const active=panel.getByRole('button',{name:'Kunna murya yayin shiga ɗaki'})
  await active.click()
  await p.waitForFunction(()=>window.spokenForTest.some(([lng,text])=>lng==='ha-NG' && text.startsWith('Ba a san ta ina')))
  const spokenBefore=await p.evaluate(()=>window.spokenForTest.length)
  for(const room of ['park','mosque','barakah']){
    await p.evaluate(room=>{
      if(room==='park')window.testGuide.area('park')
      else window.testGuide.room(room)
    },room)
    await p.locator('#ask-zahra').click()
    await panel.getByText('Wurin shiru ne. Ana iya karanta bayanin a nan.',{exact:true}).waitFor()
    assert.match(await panel.locator('strong').textContent(),room==='park'?/A wurin shakatawa/:/Wurin shiru/)
    assert.equal(await panel.locator('button').first().isVisible(),false)
    assert.equal(await p.evaluate(()=>window.spokenForTest.length),spokenBefore)
    await panel.getByRole('button',{name:'Rufe jagorar'}).click()
  }
  if(process.env.HAUSA_WATCH==='1'){
    await p.goto(origin+'/watch.html?lesson=internet')
    const film=p.locator('.studio')
    await film.waitFor()
    await p.waitForFunction(()=>document.documentElement.lang==='ha')
    assert.equal(await film.evaluate(el=>el.scrollWidth<=el.clientWidth+1),true)
    const body = await film.textContent()
    assert.match(body,/Mene ne intanet\?/); assert.match(body,/Koma baya/); assert.match(body,/Na gaba/); assert.match(body,/Kayan aiki/)
    assert.match(body,/The internet is a global network/, 'this pilot does not dub or rewrite the lesson film')
    console.log('PASS 320 shared watch route selected Hausa on render; no horizontal overflow')
  }
  assert.deepEqual(errors,[])
  console.log('PASS 320 runtime localized welcome + real guide component, mock local voice, park/mosque/barakah captions only')
}finally{await b?.close();await v.close()}
