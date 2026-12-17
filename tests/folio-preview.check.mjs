// Local preview, no network/credentials. Optional CAPTURE_DIR and BASELINE=1 for before comparisons.
import { createRequire } from 'node:module'
import { join } from 'node:path'
import assert from 'node:assert/strict'
import { preview } from 'vite'
const { chromium, webkit } = createRequire(import.meta.url)('playwright')
const baseline = process.env.BASELINE === '1'
const server = await preview({ configFile: false, build: {outDir:process.env.BUILD_DIR || 'dist'}, preview:{host:'127.0.0.1',port:0,open:false} })
const origin = 'http://127.0.0.1:' + server.httpServer.address().port
let browser
try {
 const safari = process.env.BROWSER === 'webkit'
 browser = safari ? await webkit.launch({headless:true,executablePath:webkit.executablePath()}) : await chromium.launch({ executablePath:process.env.CHROMIUM_PATH, args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--enable-webgl','--mute-audio'] })
 for(const [width,height,theme] of [[390,844,'dark'],[320,568,'light'],[390,844,'light'],[320,568,'dark'],[1280,820,'dark'],[844,390,'light']]){
  const ctx=await browser.newContext({viewport:{width,height},reducedMotion:'reduce',hasTouch:true,isMobile:width<1000,serviceWorkers:'block',colorScheme:theme})
  await ctx.route('**/*',r=>{
   const url=new URL(r.request().url())
   return url.origin===origin && r.request().method()==='GET' && !url.pathname.startsWith('/api/') ? r.continue() : r.abort()
  })
  await ctx.routeWebSocket('**/*',ws=>ws.close())
  const p=await ctx.newPage(), errors=[]
  p.setDefaultTimeout(46000)
  p.on('pageerror',e=>errors.push(e.message))
  await p.addInitScript(t=>localStorage.setItem('gd.ui',t),theme)
  const $=q=>p.locator(q)
  const capture=async name=>{
   if(process.env.CAPTURE_DIR) await p.screenshot({path:join(process.env.CAPTURE_DIR, width+'-'+theme+'-'+name+'.png')})
  }
  const fit=async (selector)=>{
   const overflow=await $(selector).evaluateAll(els=>els.filter(el=>el.clientWidth>0&&el.scrollWidth>el.clientWidth+1).map(el=>[el.className,el.clientWidth,el.scrollWidth]))
   if (baseline && overflow.length) console.log('baseline overflow',overflow)
   else assert.deepEqual(overflow,[])
  }
  await p.goto(origin+'/?lesson=internet&src=demo&guided=1',{waitUntil:'domcontentloaded'})
  await p.getByRole('button',{name:/18\+.*Full city/}).tap()
  await $('#sheet .studio .st-controls').waitFor()
  await p.evaluate(()=>document.fonts.ready)
  const webgl=await p.evaluate(()=>{const gl=document.querySelector('#view')?.getContext('webgl2'); return !!gl&&!gl.isContextLost()})
  const check=async name=>{await fit('.studio,.st-dock,.st-tools,.st-timeline,.st-controls,.st-masthead,.st-story,.gd-lesson-guide,.gd-lesson-advice,.st-panel,.st-copy');await capture(name)}
  const metrics=await p.evaluate(()=>Object.fromEntries(['.st-art','.st-title','.studio','.st-dock','.st-controls','.st-timeline','.gd-lesson-guide'].map(q=>{const e=document.querySelector(q),r=e.getBoundingClientRect();return [q,[r.width,r.height,r.top,r.bottom,e.scrollHeight-e.clientHeight].map(Math.round)]})))
  console.log('Size',width,theme,webgl?'WebGL2':'fallback',JSON.stringify(metrics))
  if (!baseline) {
   if (!safari) assert.ok(webgl,'Chromium must exercise the actual 3D city')
   for (const key of ['.st-dock','.st-controls','.st-timeline','.gd-lesson-guide']) {
    const [,h,top,bottom] = metrics[key]
    assert.ok(h>=44 && top>=0 && bottom<=height+1, key+' should be a visible touch target at '+width)
   }
   if (width === 390) assert.ok(metrics['.st-art'][1] >= 240, 'phone lesson art is no longer tall')
   if (width >= 1000) {
    const copy=await $('.st-copy').boundingBox()
    const art=await $('.st-art').boundingBox()
    assert.ok(copy.x >= art.x+art.width-1, 'desktop art and copy should be side by side')
   }
  }
  await check('lesson')
  await $('.gd-lesson-guide').tap()
  await $('.gd-lesson-advice').waitFor()
  await check('zahra')
  await $('.gd-lesson-advice').getByRole('button',{name:'Hide',exact:true}).tap()
  await $('.st-tools > summary').tap()
  await $('.st-play-settings').waitFor()
  await check('tools')
  await $('.st-tools > summary').tap()
  await $('.st-nav button').first().tap()
  await $('.lx-continue').first().waitFor()
  await fit('.sheet-card,.lx,.gd-guide-rail,.gd-coach,.lx-head,.lx-unit,.lx-grid,.lx-continue')
  if (!baseline) {
   assert.equal(await $('.lx-feature').count(),1)
   assert.equal(await $('.lx').getByText('What the internet is',{exact:true}).count(),1,'next lesson should appear once')
   assert.equal(await $('.lx-shortcuts button').count(),2)
  }
  await capture('campus')
  await $('.gd-coach-labs').tap()
  await $('.gd-lab[open] .gd-lab-title select').selectOption('risk')
  await $('.gd-lab[open] .gd-lab-title select').waitFor()
  await fit('.gd-lab,.gd-lab-body,.gd-coach,.gd-modes,.gd-lab-form')
  if (!baseline) {
   assert.equal(await $('.gd-lab[open] .gd-mode-plain').getAttribute('aria-pressed'),'true')
   assert.equal(await $('.gd-lab[open] .gd-lab-title option').count(),9)
   assert.equal(await $('.gd-lab[open] .gd-field').first().evaluate(e=>e.open),false)
   await fit('.gd-lab-head,.gd-lab-title h2,.gd-lab output,.gd-lab .gd-modes button')
  }
  await capture('playground')
  await $('.gd-lab[open] .gd-mode-tech').tap()
  await capture('technical')
  if (!baseline) {
   const meter=$('.gd-lab [type=number]')
   const output=$('.gd-lab .gd-lab-form output strong')
   const before=await output.innerText()
   await meter.fill('3')
   assert.notEqual(await output.innerText(),before)
   await $('.gd-lab[open] .gd-mode-plain').tap()
   assert.equal(await $('.gd-lab .gd-lab-form [type=range]').inputValue(),'3')
  }
  await $('.gd-lab[open] [aria-label="Close"],.gd-lab[open] footer button:nth-child(2)').first().tap()
  await $('.lx-continue').first().tap()
  await $('.st-controls button').last().tap()
  await $('.st-controls button').last().tap()
  await $('.st-choice').first().waitFor()
  await check('choice')
  assert.deepEqual(errors,[])
  console.log('PASS',width,height,theme)
  await ctx.close()
 }
} finally {await browser?.close();await server.close()}
