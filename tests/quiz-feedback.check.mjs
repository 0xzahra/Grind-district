// CHROMIUM_PATH=/path/to/chromium node tests/quiz-feedback.check.mjs
// Real local players + MP3 playback. No credentials, outside requests or writes.
import { createRequire } from 'node:module'
import { realpathSync } from 'node:fs'
import { join } from 'node:path'
import assert from 'node:assert/strict'
import { createServer } from 'vite'

const { chromium } = createRequire(import.meta.url)('playwright')
const server = await createServer({ cacheDir: 'tests/.out/quiz-feedback',
  server: { host:'127.0.0.1', port:0, fs:{ allow:[process.cwd(),realpathSync('node_modules')] } } })
let browser
try {
  await server.listen()
  const origin = 'http://127.0.0.1:' + server.httpServer.address().port
  browser = await chromium.launch({ executablePath:process.env.CHROMIUM_PATH, headless:true })
  for (const [mode,width,height,theme] of [
    ['internet',320,568,'light'], ['marketing',390,844,'dark'],
    ['junior',320,568,'dark'], ['late',390,844,'light'],
    ['local',320,568,'dark'], ['offline',320,568,'light'], ['career',390,844,'light'],
  ]) {
    if (process.env.QUIZ_CASE && !process.env.QUIZ_CASE.split(',').includes(mode)) continue
    const ctx = await browser.newContext({ viewport:{width,height}, hasTouch:true, isMobile:true,
      colorScheme:theme, reducedMotion:mode==='internet'?'no-preference':'reduce', serviceWorkers:'block' })
    await ctx.route('**/*', route => {
      const r=route.request(), u=new URL(r.url())
      return r.method()==='GET' && u.origin===origin && (!u.pathname.startsWith('/api/') || u.pathname.endsWith('.ts'))
        ? route.continue() : route.abort()
    })
    const p = await ctx.newPage(), errors=[]
    p.setDefaultTimeout(16000)
    p.on('pageerror', error => errors.push(error.message))
    await p.addInitScript(mode => {
      if (mode === 'junior') localStorage.setItem('gd.lessonVoice', 'off')
      window.heard=[]
      window.overlap=false
      const players = []
      window.installedSpeech = []
      if (mode === 'local' || mode === 'offline') {
        const service = { lang:'en-GB', name:'Online premium voice', localService:false }
        const installed = { lang:'en-GB', name:'Installed voice', localService:true }
        let playback
        speechSynthesis.getVoices = () => mode === 'local' ? [service, installed] : [service]
        speechSynthesis.speak = line => {
          window.installedSpeech.push({ text:line.text, local:line.voice.localService })
          playback = setTimeout(() => line.onstart?.(), 0)
        }
        speechSynthesis.cancel = () => clearTimeout(playback)
        window.SpeechSynthesisUtterance = class { constructor(text) { this.text=text } }
      }
      // Observe actual play events, never stub the sound clock.
      window.Audio = new Proxy(Audio, {construct(target,args) {
        const a = new target(...args)
        players.push(a)
        a.addEventListener('playing',()=>{
          if (a.muted || a.paused || !a.src.includes('/assets/voice/')) return
          window.heard.push(new URL(a.src).pathname)
          if (players.some(b => a!==b && !b.paused && !b.muted && !b.ended && b.src.includes('/assets/voice/'))) window.overlap=true
        })
        return a
      }})
    },mode)
    const $ = s => p.locator(s)
    const tapNext = () => $('.st-controls button').last().tap()
    const one = $('.st-choice').first()
    const read = () => p.evaluate(()=>window.heard)
    const shot = name => process.env.CAPTURE_DIR && p.screenshot({path:join(process.env.CAPTURE_DIR, mode+'-'+name+'.png')})
    await p.goto(origin + '/tests/mentor.check.html?theme='+theme)
    await p.waitForFunction(()=>window.ready)
    if (mode==='career') {
      const lines=await p.evaluate(async()=>{
        localStorage.setItem('gd.voices','off')
        const {renderCareer}=await import('/src/career.ts')
        const {careerCues}=await import('/src/coachCues.ts')
        const root=document.querySelector('#root')
        renderCareer(root,()=>{},()=>{})
        return careerCues
      })
      const caption=$('#root .gd-coach-copy').first()
      assert.equal(await caption.textContent(),lines.overview)
      for (const [bar,label,view] of [['tabs','Lessons','courses'],['tabs','Work','paths'],['switch','Jobs','jobs'],['tabs','Progress','overview'],['switch','Weekly','weekly'],['tabs','Passport','passport'],['switch','History','history']]) {
        await $('.cr-'+bar).getByRole('button',{name:label,exact:true}).tap()
        assert.equal(await caption.textContent(),lines[view])
      }
      await $('.cr-body').evaluate(body=>{
        const field=document.createElement('input'), trigger=document.createElement('button')
        body.append(field,trigger)
        field.value='do not speak this';field.dispatchEvent(new Event('input',{bubbles:true}))
        trigger.click();trigger.click()
      })
      assert.equal(await caption.textContent(),lines.history,'no tapping or private form data rewrites a Career cue')
      assert.deepEqual(errors,[])
      console.log('PASS Career real tab navigation and private input')
      await ctx.close();continue
    }
    await p.getByRole('button',{name:'Open lesson'}).tap()
    const info=await p.evaluate(async mode => {
      const { filmFor } = await import('/src/studio.ts')
      const { narration } = await import('/src/studioVideo.ts')
      const { coachCues } = await import('/src/coachCues.ts')
      const { quizPrompt, questionLine } = await import('/src/mentorLines.ts')
      const film=mode==='marketing' ? (await import('/src/marketing/course.ts')).film : filmFor('internet')
      const root=document.querySelector('#root')
      const leave=()=>root.replaceChildren()
      const finish=(picks,missed)=>{ window.finished={ solved:picks.filter(p=>p>=0).length, missed:missed.size } }
      if (mode==='marketing') root.replaceChildren((await import('/src/marketing/studioPlayer.ts')).studio({leave,back:leave,finish}))
      if (mode==='junior') {
        const first={ ...film, checks:film.checks.slice(0,1), anchors:[0], beats:[film.beats[film.anchors[0]]] }
        root.replaceChildren((await import('/src/studioPlayer.ts')).studio(first,{junior:true,leave,back:leave,finish}))
      }
      const q=film.checks[0]
      const text=questionLine({prompt:mode==='marketing'?q.prompt:quizPrompt(q.prompt), choices:q.choices})
      return { target:q.answer, miss:(q.answer+1)%q.choices.length, text, question:narration(text),
        clip:narration(film.beats[mode==='marketing'?0:film.anchors[0]].text),
        intro:narration(coachCues.popQuiz), yes:narration(coachCues.correct), no:narration(coachCues.rewatch) }
    },mode)
    assert.ok(info.yes && info.no && info.intro)
    let release
    if (mode==='late') {
      const waiting = new Promise(resolve => { release=resolve })
      await ctx.route('**'+info.intro,async r=>{await waiting;await r.continue().catch(()=>{})})
    }
    if (mode==='local'||mode==='offline') await ctx.route('**'+info.question,r=>r.abort('internetdisconnected'))
    if (['internet','late','local','offline'].includes(mode)) await tapNext()
    const counter=await $('.st-counter').innerText()
    if (mode==='internet') {
      await p.waitForFunction(path=>window.heard.includes(path), info.clip)
      assert.ok(!(await read()).includes(info.intro))
      // Wait for the real end of the anchoring clip, not a manual Next tap.
    } else await tapNext()
    await one.waitFor()
    const prompt=await $('.st-panel h3').innerText()
    assert.match(await $('.st-quiz-guide').innerText(),/So now answer this question/)
    assert.ok(await $('.studio').evaluate(root=>[root,...root.querySelectorAll('.st-quiz-guide,.st-panel,.gd-coach-copy')].every(el=>el.scrollWidth<=el.clientWidth+1)))
    const hear=p.getByRole('button',{name:'Read question and choices'})
    if (mode==='local' || mode==='offline') {
      if (mode==='local') {
        await p.waitForFunction(()=>window.installedSpeech.length === 1)
        assert.deepEqual(await p.evaluate(()=>window.installedSpeech), [{text:info.text,local:true}],
          'the fallback reads only the authored prompt and all choices in order, with an installed voice')
        await p.keyboard.press('Escape')
        assert.equal(await $('.st-quiz-guide.gd-reading').count(),0)
      } else {
        await p.getByText('Audio unavailable. You can still read the question and choices.').waitFor()
        assert.equal(await p.evaluate(()=>window.installedSpeech.length),0,'remote voices must never read a quiz')
      }
      assert.ok(await one.isEnabled(),'unavailable audio never blocks answering')
    } else if (mode==='late') {
      await $('.st-quiz-guide.gd-buffering').waitFor()
      await $('.st-exit').tap()
      release()
      await p.waitForTimeout(550)
      assert.ok(!(await read()).includes(info.intro))
      assert.equal(await $('.st-quiz-guide').count(),0)
    } else {
      if (mode!=='junior') {
        await $('.st-quiz-guide.gd-speaking').waitFor()
        assert.ok(info.question,'recorded question available')
        await p.waitForFunction(path=>window.heard.includes(path),info.question)
        await p.getByRole('button',{name:'Stop reading the quiz'}).waitFor()
      } else {
        await hear.tap()
        assert.ok(await p.getByText('Check Voices in Settings and lesson sound to listen.').isVisible())
        assert.deepEqual(await read(),[])
      }
      await shot('quiz')
      const wrong=$('.st-choice').nth(info.miss)
      if(mode==='internet') {
        await wrong.focus()
        assert.equal(await $('.st-quiz-guide.gd-speaking').count(),0,'focus ends the intro')
      }
      await wrong.tap()
      assert.match(await $('.st-reward').innerText(),/Not quite/)
      const guideAnnouncement=$('.st-quiz-guide .gd-coach-announcement')
      assert.equal(await $('.st-quiz-guide .gd-coach-copy').textContent(),'','no duplicate caption above the answer')
      if (mode==='internet') {
        assert.equal(await $('.st-reward').getAttribute('role'),'status','the inline live region announces once')
        assert.equal(await guideAnnouncement.textContent(),'','no duplicate screen reader status')
      } else {
        assert.equal(await $('.st-reward').getAttribute('role'),null,'the visible feedback does not also announce')
        assert.equal(await guideAnnouncement.getAttribute('role'),'status')
        assert.equal(await guideAnnouncement.textContent(),await $('.st-reward').textContent(),'the already-mounted live region announces the inline result')
      }
      if (mode!=='internet') assert.equal(await $('.st-choice:enabled').count(),0)
      if (mode!=='junior') await p.waitForFunction(path=>window.heard.includes(path),mode==='internet'?'/assets/voice/zahra/bc73b7f8.mp3':info.no)
      const bounds=await $('.st-reward').evaluate(el=>[Math.round(el.getBoundingClientRect().bottom),innerHeight])
      assert.ok(bounds[0]<=bounds[1]+1,mode+': feedback bottom / viewport '+bounds.join(' / '))
      await shot('retry')
      if (mode==='internet') {
        assert(await one.isEnabled(),'first lesson gives an immediate retry')
        await p.getByRole('button',{name:'Replay clue'}).tap()
      }
      await $('.st-copy small').waitFor()
      assert.match(await $('.st-copy small').innerText(),/Replay/i)
      assert.equal(await $('.st-counter').innerText(),counter)
      if (mode==='internet') {
        await p.waitForFunction(path=>window.heard.filter(x=>x===path).length===2,info.clip)
      } else {
        assert.equal(await $('.st-toggle').getAttribute('data-state'),'play','reduced motion keeps replay paused')
        await tapNext()
      }
      await one.waitFor()
      assert.equal(await $('.st-panel h3').innerText(),prompt)
      if (mode!=='junior') {
        await p.waitForFunction(path=>window.heard.filter(x=>x===path).length===2,info.question)
        // No other MP3 (including a feedback line) replaces the read after a miss.
        assert.equal((await read()).at(-1),info.question)
      }
      await $('.st-choice').nth(info.target).tap()
      assert.match(await $('.st-reward').innerText(),/Correct\. Let’s move on\./)
      if (mode==='internet') {
        assert.equal(await $('.st-reward').getAttribute('aria-atomic'),'true')
        assert.equal(await guideAnnouncement.textContent(),'')
      } else assert.match(await guideAnnouncement.textContent(),/Correct.*decisions solved/)
      await p.waitForTimeout(300)
      await shot('correct')
      if (mode!=='junior') {
        await p.waitForFunction(path=>window.heard.includes(path),info.yes)
        const miss=mode==='internet'?'/assets/voice/zahra/bc73b7f8.mp3':info.no
        assert.deepEqual((await read()).filter(x=>[info.intro,miss,info.yes].includes(x)), [info.intro,miss,info.yes])
      }
      if(mode==='marketing') {
        await $('.st-exit').tap()
        await p.waitForTimeout(1300)
        assert.equal(await $('.studio').count(),0,'leaving cancels progression')
      } else if(mode==='junior') {
        await p.waitForFunction(()=>window.finished)
        assert.deepEqual(await p.evaluate(()=>window.finished),{solved:1,missed:1})
        assert.deepEqual(await read(),[],'lesson sound off suppresses all cues')
      } else {
        await $('.st-copy small').waitFor()
        assert.notEqual(await $('.st-counter').innerText(),counter)
      }
    }
    assert.equal(await p.evaluate(()=>window.overlap),false,'guide and lesson speech must not overlap')
    assert.deepEqual(errors,[])
    console.log('PASS',mode,width,theme)
    await ctx.close()
  }
} finally {
  await browser?.close()
  await server.close()
}
