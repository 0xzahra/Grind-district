// Real entry + speech routing with mock browser voices; no audio recording, service or account.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { realpathSync } from 'node:fs'
import { createServer } from 'vite'
const { chromium, webkit } = createRequire(import.meta.url)('playwright')
const safari = process.env.BROWSER === 'webkit'
const server = await createServer({
  server: { host:'127.0.0.1', port:0, fs:{ allow:[process.cwd(),realpathSync('node_modules')] } },
})
await server.listen()
const origin = 'http://127.0.0.1:' + server.httpServer.address().port
let browser
try {
  browser = safari ? await webkit.launch({ headless:true, executablePath:webkit.executablePath() }) :
    await chromium.launch({ headless:true, executablePath:process.env.CHROMIUM_PATH })
  for (const [width,height,theme] of [[320,568,'dark'],[390,844,'light']]) {
    if (process.env.HAUSA_WIDTH && Number(process.env.HAUSA_WIDTH) !== width) continue
    const ctx = await browser.newContext({ viewport:{width,height},hasTouch:true,isMobile:true,reducedMotion:'reduce',serviceWorkers:'block',locale:'en-GB' })
    try {
      await ctx.route('**/*', route=>{
        const req = route.request(), u = new URL(req.url())
        return u.origin === origin && req.method() === 'GET' && (!u.pathname.startsWith('/api/') || u.pathname.endsWith('.ts')) ? route.continue() : route.abort()
      })
      await ctx.routeWebSocket('**/*', w=>w.close())
      await ctx.addInitScript(t=>{
        localStorage.setItem('gd.ui',t)
        localStorage.setItem('gd.voices','on')
        window.spokenForTest=[]
        const synth=new EventTarget()
        let voices=[]
        Object.assign(synth,{
          getVoices:()=>voices,
          speak:u=>{window.spokenForTest.push([u.lang,u.voice?.name,u.text]);u.onstart?.();u.onend?.()},
          cancel:()=>{},
        })
        Object.defineProperty(window,'speechSynthesis',{configurable:true,value:synth})
        Object.defineProperty(window,'SpeechSynthesisUtterance',{configurable:true,value:class {constructor(text){this.text=text}}})
        window.setTestVoices=list=>{voices=list;synth.dispatchEvent(new Event('voiceschanged'))}
      },theme)
      const p=await ctx.newPage(), errors=[]
      p.setDefaultTimeout(32000)
      p.on('pageerror',e=>errors.push(e.message))
      await p.goto(origin+'/',{waitUntil:'domcontentloaded'})
      const $=q=>p.locator(q)
      await $('#play').waitFor()
      const picker=$('.lang-title select')
      assert.match(await $('.en-sub').innerText(),/^Learn Web3 from scratch/)
      await picker.selectOption('ha')
      await p.getByText('Koyi Web3 daga tushe. Yi ’yan atisaye, sannan a gwada a Filin gwaji da kuɗin wasa.',{exact:true}).waitFor()
      assert.equal(await picker.getAttribute('aria-label'),'Harshe')
      assert.match(await $('.en-sub').innerText(),/Ƙ|ƙirƙiri|kuɗin wasa/)
      assert.equal(await $('#play').innerText(),'Shiga birni')
      assert.equal(await p.locator('html').getAttribute('lang'),'ha')
      // Headless WebKit moves fixed content by half a viewport after a
      // programmatically focused native select, also with English selected.
      // Exercise the real persisted-language entry independently of that focus.
      if (safari) {
        await p.reload({waitUntil:'domcontentloaded'})
        await p.getByText('Koyi Web3 daga tushe. Yi ’yan atisaye, sannan a gwada a Filin gwaji da kuɗin wasa.',{exact:true}).waitFor()
      }
      const target=await $('#play').boundingBox()
      assert(target && target.y>=0 && target.y+target.height<=height+1)
      await $('#play').tap()
      const choice=$('#age-choice')
      await choice.getByRole('heading',{name:'Shekaru nawa?'}).waitFor()
      assert.equal(await choice.getByRole('button',{name:/Makarantar yara|Makarantar matasa|Cikakken birni/}).count(),3)
      assert.match(await choice.locator('#age-note').innerText(),/Ba sai an faɗi ranar haihuwa ba/)
      const dimensions=await choice.evaluate(e=>({scroll:e.scrollWidth,width:e.clientWidth,metric:e.getBoundingClientRect().width}))
      assert(dimensions.scroll<=dimensions.width+1 && dimensions.metric<=width)
      await choice.getByRole('button',{name:/Makarantar yara/}).tap()
      const youth=$('#junior-campus[open]')
      await youth.getByRole('button',{name:'Canja hanyar koyo',exact:true}).waitFor()
      await youth.getByRole('button',{name:'Canja hanyar koyo',exact:true}).tap()
      await choice.getByRole('heading',{name:'Shekaru nawa?'}).waitFor()
      await choice.getByRole('button',{name:'Koma baya',exact:true}).tap()
      await youth.waitFor()
      await p.keyboard.press('Escape')
      await youth.waitFor({state:'detached'})
      const results=await p.evaluate(async()=>{
        const { t, tableFor, speechLang, sourceOf, isTranslation }=await import('/src/i18n.ts')
        const { voiceFor, speakGuide }=await import('/src/speech.ts')
        const { coachCues }=await import('/src/coachCues.ts')
        const text=t(coachCues.campus)
        const voice=(lang,localService,name)=>({lang,localService,name})
        const english=voice('en-GB',true,'Fixture English')
        const remote=voice('ha-NG',false,'Fixture Cloud Hausa')
        const foreign=voice('ha-NE',true,'Fixture Other Local Hausa')
        const generic=voice('ha',true,'Fixture Local Hausa')
        const nigeria=voice('ha-NG',true,'Fixture Nigerian Hausa')
        window.spokenForTest=[]
        window.setTestVoices([english,remote,foreign])
        const noHausa=voiceFor(text,{voice:'zahra'})
        speakGuide(text)
        const silent=window.spokenForTest.length===0
        window.setTestVoices([english,remote,foreign,generic])
        const genericSupport=voiceFor(text,{voice:'zahra'})
        speakGuide(text)
        window.setTestVoices([english,remote,foreign,generic,nigeria])
        const preferred=voiceFor(text,{voice:'zahra'})
        speakGuide(text)
        return {text, noHausa, silent, genericSupport, preferred, spoken:window.spokenForTest, code:speechLang(),
          back:sourceOf(text), recognized:isTranslation(text), covered:Object.keys(tableFor('ha')).length,
          voicesFallback:t('This authored caption has no translation.'),
          safe:t('Your CV now includes “Private Name $ demo”.') }
      })
      assert.match(results.text,/Filin gwaji/)
      assert.deepEqual([results.noHausa,results.silent,results.genericSupport,results.preferred],['none',true,'device','device'])
      assert.deepEqual(results.spoken,[['ha','Fixture Local Hausa',results.text],['ha-NG','Fixture Nigerian Hausa',results.text]])
      assert.deepEqual([results.code,results.back,results.recognized],['ha-NG','Pick a lesson, or open Playground to try a skill with me.',true])
      assert(results.covered>=200)
      assert.equal(results.voicesFallback,'This authored caption has no translation.')
      assert.equal(results.safe,'An ƙara “Private Name $ demo” a CV.')
      await picker.selectOption('en-GB')
      await p.getByText(/^Learn Web3 from scratch/).waitFor()
      assert.equal(await $('#play').innerText(),'Enter the City')
      assert.deepEqual(errors,[])
      console.log('PASS',safari?'WebKit':'Chromium',width,theme,'live entry, age/path return, reversible language, Nigerian-only local speech policy',results.covered,'Hausa strings')
    } finally { await ctx.close() }
  }
} finally { await browser?.close(); await server.close() }
