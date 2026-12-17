// Local integration check for the actual city, residents, sound controls and music.
// Run: node tests/npc-browser.check.cjs (optional Playwright, CHROMIUM_BIN).
// Set NPC_CITY=1 to also load the complete Three.js city (requires WebGL2).
// Desktop CI has no installed speech engines. Control utterance events to reproduce
// late starts/ends and verify the real Music and Web Audio gains, not speaker quality.
const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const fs = require('node:fs')

function simulateVoices(theme) {
  localStorage.setItem('gd.ui', theme)
  localStorage.setItem('gd.lite', 'on')
  for (const key of ['gd.firstEntry', 'gd.introSeen', 'gd.welcomed']) localStorage.setItem(key, '1')
  window.score = []
  window.lines = []
  window.audio = []
  window.Audio = class extends Audio { constructor(...args) { super(...args); window.audio.push(this) } }
  window.addEventListener('gd:voice', e => window.score.push(e.detail))
  const voices = ['Female A Natural', 'Female B Natural', 'Male A Natural', 'Male B Natural']
    .map(name => ({ name, lang: 'en-NG', localService: true }))
  voices.push({name: 'Yoruba Female Natural', lang: 'yo-NG', localService: true})
  window.synth = Object.assign(new EventTarget(), {
    getVoices: () => voices,
    speak(u) { window.lines.push(u); if (!window.pending) u.onstart() },
    cancel() { if (window.lines.length) window.lines.at(-1).cancelled = true },
  })
  Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true })
  Object.defineProperty(window, 'SpeechSynthesisUtterance', {
    value: class { constructor(text) { this.text = text } }, configurable: true,
  })
}
async function exercise(browser, local, width, height, theme) {
  const mobile = width < 760
  const ctx = await browser.newContext({ viewport: { width, height }, hasTouch: mobile, isMobile: mobile,
    serviceWorkers: 'block', reducedMotion: 'reduce', colorScheme: theme })
  await ctx.routeWebSocket('**/*', ws => ws.close())
  await ctx.route('**/*', route => {
    const req = route.request(), url = new URL(req.url())
    if (req.method() !== 'GET' || url.origin !== local || (url.pathname.startsWith('/api/') && !url.pathname.endsWith('.ts'))) return route.abort()
    return route.continue()
  })
  await ctx.addInitScript(simulateVoices, theme)
  // Open the existing menu to pause the render loop after the first 3D frame.
  // Otherwise software WebGL can starve speech timers on small CI machines.
  await ctx.addInitScript(() => window.addEventListener('gd:revealed', () => {
    if (document.body.classList.contains('rail-shut')) document.querySelector('#rail-toggle').click()
  }))
  const page = await ctx.newPage(), errors = []
  page.on('pageerror', e => { errors.push(e.message); console.warn(e.message) })
  page.setDefaultTimeout(30000)
  const find = sel => page.locator(sel)
  const click = sel => mobile ? find(sel).tap() : find(sel).click()
  try {
    await page.goto(local + '/?debugmap', {waitUntil:'domcontentloaded'})
    await click('#play')
    await click('#age-choice button:has-text("18+")')
    await find('#menu').waitFor({state:'hidden', timeout:100000})
    await page.waitForFunction(() => typeof __npcs === 'function' && performance.getEntriesByName('gd:revealed').length > 0)
    assert.ok(await page.evaluate(() => __info().triangles > 0 && __npcs().length > 0))
    const resident = await page.evaluate(() => __tapNpc(0))
    console.log('3D city: resident', resident)
    await find('.rp-listen').waitFor()
    await click('.rp-listen')
    await page.waitForFunction(() => score.at(-1)?.on && score.at(-1).who.startsWith('resident-tip'))
    const line = await page.evaluate(() => lines.at(-1))
    assert.ok(line.text.length > 0)
    assert.equal(line.lang, 'en-NG')
    assert.equal(line.pitch, 1)
    assert.equal(line.volume, 1)
    assert.equal(await find('.rp-listen').innerText(), 'Stop')
    await page.waitForFunction(() => window.__gdAmbient?.().master > 0 && audio.some(a => a.src.includes('market-velocity') && !a.paused))
    assert.ok(await page.evaluate(() => __gdAmbient().active))
    if (process.env.NPC_SHOTS) await page.screenshot({path:process.env.NPC_SHOTS+'/'+theme+'.png'})
    await click('.rp-listen')
    assert.equal(await page.evaluate(() => score.at(-1).on), false)
    await click('.rp-listen')
    await click('.rp-card .gm-head button')
    assert.equal(await page.evaluate(() => score.at(-1).on), false)
    if (await page.evaluate(() => document.body.classList.contains('rail-shut'))) await click('#rail-toggle')
    await click('#nav-settings')
    await click('[data-setting="sound"] > summary')
    await click('.pref-sound button:first-child')
    assert.equal(await page.evaluate(() => localStorage.getItem('gd.voices')), 'off')
    await click('.pref-sound button:first-child')
    assert.equal(await page.evaluate(() => localStorage.getItem('gd.voices')), 'on')
    await find('#sheet .sheet-head button').last().click()
    assert.deepEqual(errors, [])
    console.log('PASS', width, theme)
  } catch (error) {
    console.error('City interaction failed', error.message)
    throw error
  } finally { await ctx.close() }
}
// Exercise the real speech controller in a quiet document without a device engine.
async function transitions(browser, local) {
  const ctx = await browser.newContext({serviceWorkers:'block'})
  await ctx.route('**/*', route => {
    const request = route.request(), url = new URL(request.url())
    if (url.origin !== local || request.method() !== 'GET' || url.pathname.startsWith('/api/')) return route.abort()
    if (url.pathname === '/') return route.fulfill({ contentType:'text/html', body:'<button>Listen</button>' })
    return route.continue()
  })
  await ctx.addInitScript(simulateVoices, 'dark')
  const page = await ctx.newPage()
  await page.goto(local)
  await page.getByRole('button').click()
  const passed = await page.evaluate(async () => {
    const voice = await import('/src/speech.ts')
    const music = await import('/src/music.ts')
    const i18n = await import('/src/i18n.ts')
    const labels = []
    const ok = (result, label) => { if (!result) throw Error(label); labels.push(label) }
    const guest = (seed, extra={}) => ({npc:'resident-'+seed, gender:'f', seed, ...extra})
    const passing = () => voice.speakNpc('Morning!', guest(1,{passing:true}))
    window.pending = true
    const stop = voice.speakGuide('This is the first instruction for your visit.')
    ok(!passing() && !lines.at(-1).cancelled, 'never replace pending guidance')
    stop()
    const dialog = document.createElement('dialog')
    document.body.append(dialog)
    dialog.showModal()
    ok(!passing(), 'suppress greetings in a dialog')
    dialog.close()
    window.pending = false
    ok(passing() && lines.at(-1).volume < 1, 'softer passing voice')
    const first = lines.at(-1)
    const second = guest(2)
    ok(voice.speakNpc('ETF desk. P2P. AI.',second) && first.cancelled, 'explicit over passing')
    ok(first.voice.name !== lines.at(-1).voice.name && first.rate !== lines.at(-1).rate, 'distinct voices and rhythms')
    ok(lines.at(-1).text === 'E T F desk. peer to peer. A I.', 'English pronunciation')
    first.onend()
    voice.stopPassingSpeech()
    ok(voice.isSpeaking() && music.musicDucked(), 'late end cannot undo newer audio')
    const previous = lines.at(-1)
    synth.getVoices().reverse()
    synth.dispatchEvent(new Event('voiceschanged'))
    voice.speakNpc('Again.', second)
    ok(previous.voice.name === lines.at(-1).voice.name, 'stable across reordered voices')
    music.duckMusic(true)
    ok(!voice.isSpeaking() && music.musicDucked() && !voice.speakNpc('No.',second), 'lesson or flight takes priority')
    music.duckMusic(false)
    ok(!music.musicDucked(), 'mix restored')
    voice.speakNpc('Welcome.', guest(1,{gender:'m'}))
    ok(lines.at(-1).voice.name.startsWith('Male'), 'male does not match female')
    window.dispatchEvent(new Event('pagehide'))
    ok(!voice.isSpeaking(), 'hidden page cancels speaker')
    i18n.setLang('yo')
    voice.speakNpc('No wallet needed to start.',second)
    ok(lines.at(-1).lang === 'yo-NG' && lines.at(-1).text === i18n.t('No wallet needed to start.'), 'translated line and voice match')
    lines.at(-1).onerror()
    ok(!voice.isSpeaking() && !music.musicDucked(), 'error releases audio')
    i18n.setLang('ha')
    voice.speakNpc('No wallet needed to start.',second)
    ok(lines.at(-1).lang === 'en-NG' && lines.at(-1).text === 'No wallet needed to start.', 'English source on missing voice')
    voice.setVoices(false)
    ok(!voice.isSpeaking() && !voice.speakNpc('No.',second), 'mute releases and prevents speech')
    voice.setVoices(true)
    synth.getVoices().length = 0
    synth.dispatchEvent(new Event('voiceschanged'))
    ok(!voice.speakNpc('No.',second), 'desktop with no voices')
    return labels
  })
  console.log('PASS',passed.length,'voice transitions')
  await ctx.close()
}

async function profile(browser, local, width, height, theme) {
  const ctx = await browser.newContext({ viewport:{width,height}, hasTouch:true, isMobile:true, reducedMotion:'reduce', serviceWorkers:'block' })
  await ctx.route('**/*', route => {
    const req = route.request(), url = new URL(req.url())
    if (req.method() !== 'GET' || url.origin !== local || (url.pathname.startsWith('/api/') && !url.pathname.endsWith('.ts'))) return route.abort()
    if (url.pathname === '/') return route.fulfill({ contentType:'text/html', body:'<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/src/style.css"><button>Open</button>' })
    return route.continue()
  })
  await ctx.addInitScript(simulateVoices, theme)
  const page = await ctx.newPage()
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  await page.goto(local)
  await page.evaluate(async theme => {
    document.documentElement.dataset.ui = theme
    const state = await import('/src/state.ts')
    state.loadSave('low')
    const {openResidentProfile} = await import('/src/residentProfile.ts')
    const {RESIDENTS} = await import('/src/npcs.ts')
    const ambient = await import('/src/ambient-audio.ts')
    const music = window.music = await import('/src/music.ts')
    const opener = document.querySelector('button')
    opener.onclick = async () => {
      void music.setMusic(true)
      void ambient.setAmbientEnabled(true)
      openResidentProfile({ ...RESIDENTS[0], routine:'Designing local tools', doing:'Working at the café', seed:0, gender:'f' },
        {shot:null, toast:() => {}, friend: async () => ({level:'Stranger'})})
    }
  }, theme)
  const tap = s => page.locator(s).tap()
  await tap('body > button')
  const listen = page.locator('.rp-listen')
  await listen.waitFor()
  assert.ok(await listen.evaluate(b => b.offsetHeight >= 44 && b.closest('.rp-card').scrollWidth <= b.closest('.rp-card').clientWidth+1))
  const mix = async (track, bed) => page.waitForFunction(([track,bed]) => {
    const a = audio.find(a => a.src.includes('market-velocity'))
    return a && !a.paused && Math.abs(a.volume - track) < .002 && Math.abs(__gdAmbient().master - bed) < .002 && __gdAmbient().level > -150
  },[track,bed],{timeout:10000})
  await mix(.24,.5225)
  await listen.tap()
  assert.equal(await listen.innerText(), 'Stop')
  await mix(.06,.5225*.35)
  if (process.env.NPC_SHOTS) await page.screenshot({path:process.env.NPC_SHOTS+'/'+theme+'-profile.png'})
  await page.evaluate(() => music.setMusicVolume(60))
  await mix(.09,.5225*.35)
  await listen.tap()
  assert.equal(await listen.innerText(), 'Listen')
  await mix(.36,.5225)
  await listen.tap()
  await tap('.rp-card .gm-head button')
  assert.equal(await page.evaluate(() => score.at(-1).on), false)
  await mix(.36,.5225)
  // A new teller or a different tab owns the bank now; old dialogue must end.
  await page.evaluate(async () => {
    const {openBank} = await import('/src/bank.ts')
    const {speakNpc} = await import('/src/speech.ts')
    speakNpc('Welcome to Grind Bank.', {npc:'bank-teller-0',gender:'f',seed:20})
    openBank({tab:'learn',toast:()=>{}})
  })
  assert.equal(await page.evaluate(() => score.at(-1).who), 'bank-teller-0')
  await tap('.bk-tab:last-child')
  assert.equal(await page.evaluate(() => score.at(-1).on), false)
  await page.evaluate(async () => {
    const {speakNpc} = await import('/src/speech.ts')
    speakNpc('Welcome.', {npc:'bank-advisor',gender:'f',seed:24})
  })
  await tap('.bk-x')
  assert.equal(await page.evaluate(() => score.at(-1).on), false)
  assert.deepEqual(errors, [])
  console.log('PASS',width,theme,'resident replay, mixer, volume control, bank switch and close')
  await ctx.close()
}

async function main() {
  const { createServer } = await import('vite')
  const server = await createServer({ cacheDir:'tests/.out/npc-voice', server:{host:'127.0.0.1', port:4835,
    fs:{allow:[process.cwd(),fs.realpathSync('node_modules')]}}})
  await server.listen()
  let browser
  try {
    browser = await chromium.launch({headless:true, executablePath:process.env.CHROMIUM_BIN,
      args:['--mute-audio', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--enable-webgl', '--ignore-gpu-blocklist']})
    const local = new URL(server.resolvedUrls.local[0]).origin
    await transitions(browser, local)
    for (const [w,h,t] of [[320,620,'light'], [390,760,'dark']]) await profile(browser, local, w, h, t)
    if (process.env.NPC_CITY) await exercise(browser, local, 390, 760, 'light')
  } finally {
    await browser?.close()
    await server.close()
  }
}
main().catch(err => { console.error(err); process.exitCode = 1 })
