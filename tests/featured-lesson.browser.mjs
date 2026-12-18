// Isolated browser integration of real game modules; ages and 3D scene are covered
// separately. This is an accelerated first-win functional check, never human timing.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {mkdtempSync,rmSync,realpathSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {createServer} from 'vite'
import {filmFor} from '../src/studio.ts'
const {chromium}=createRequire(import.meta.url)('playwright')
const cacheDir=mkdtempSync(join(tmpdir(),'gd-guest-flow-'))
const server=await createServer({cacheDir,define:{'import.meta.env.VITE_TRACKING':JSON.stringify('1')},server:{host:'127.0.0.1',port:0,hmr:false,fs:{allow:[process.cwd(),realpathSync('node_modules'),...['@fontsource/outfit','@fontsource/cormorant-garamond','@fontsource/archivo-black','@fontsource-variable/inter'].map(n=>realpathSync('node_modules/'+n+'/files'))]}},logLevel:'error'})
let browser
try{
 await server.listen();const base='http://127.0.0.1:'+server.httpServer.address().port
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--enable-unsafe-swiftshader']})
 const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce',serviceWorkers:'block'})
 const errors=[];page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
 await page.route('**/*',r=>{const url=new URL(r.request().url());if(url.origin!==base||(url.pathname.startsWith('/api/')&&!url.pathname.endsWith('.ts')))return r.abort(); if(url.pathname==='/fixture')return r.fulfill({contentType:'text/html',body:'<!doctype html><meta name="viewport" content="width=device-width"><body class="rail-shut"><button id="online-chip">1</button><div id="sheet" hidden></div><div id="toast"></div></body>'});return r.continue()})
 await page.routeWebSocket('**/*',s=>s.close())
 await page.goto(base+'/fixture')
 await page.evaluate(async()=>{
   localStorage.setItem('gd.fresh','1');localStorage.setItem('gd.voices','off')
   await import('/src/style.css')
   const {loadSave,getSave,slotKey}=await import('/src/state.ts');loadSave('low')
   const {startJourney}=await import('/src/journey.ts');startJourney()
   const {mountFeaturedLesson}=await import('/src/featuredLesson.ts')
   const {mountUi}=await import('/src/ui.ts')
   const parts=Object.fromEntries(['rank','place','ledger','season','focus'].map(k=>[k,document.createElement('div')]))
   const noop=()=>{}
   const ui=mountUi(document.querySelector('#sheet'),document.querySelector('#toast'),parts,{onStyle:noop,onLook:noop,onBody:noop,onGraphics:noop,onPrefs:noop,onRank:noop})
   window.addEventListener('gd:course',e=>ui.open('learn',{course:e.detail}))
   mountFeaturedLesson(document.querySelector('#online-chip'))
   window.proof=()=>({earned:!!getSave().skills.internet?.passed,chosenCv:!!localStorage.getItem(slotKey()+'.cvSeen'),count:JSON.parse(localStorage.getItem('gd.events.buffer')||'[]').filter(x=>x.props.step==='cv_seen').length})
 })
 const key=page.getByRole('button',{name:/Lessons.*internet/i}),studio=page.locator('#sheet .studio')
 assert.deepEqual(await page.evaluate(()=>window.proof()),{earned:false,chosenCv:false,count:0})
 await key.click()
 // Exercise the quiz's own enabled event handlers, independent of font resolving
 // or software-renderer scroll animation. Physical hit targets are a separate test.
 const activate=async button=>{await button.waitFor({state:'visible'});assert(await button.isEnabled());await button.dispatchEvent('click')}
 const film=filmFor('internet')
 assert.equal(await studio.locator('.st-copy h3').innerText(),'Your phone joins a network')
 for(let i=0;i<film.beats.length;i++){
   await activate(studio.locator('.st-controls button').last())
   const q=film.anchors.indexOf(i)
   if(q>=0){await activate(studio.locator('.st-choice').nth(film.checks[q].answer));await activate(studio.getByRole('button',{name:'Continue',exact:true}))}
 }
 const proof=page.locator('#cert-dlg')
 await proof.getByRole('button',{name:'View my CV'}).waitFor()
 assert.deepEqual(await page.evaluate(()=>window.proof()),{earned:true,chosenCv:false,count:0})
 await proof.getByRole('button',{name:'View my CV'}).click()
 assert.equal(await page.locator('.cv-wrap').isVisible(),true)
 assert(await page.locator('.cv-paper [data-course=internet]').count()>0)
 assert.deepEqual(await page.evaluate(()=>window.proof()),{earned:true,chosenCv:true,count:1})
 assert.deepEqual(errors,[])
 console.log('PASS: guest shortcut → seven real clips and four decisions → earned local certificate → deliberate CV view. No sign-in, minting, payment or external requests allowed.')
}finally{await browser?.close();await server.close();rmSync(cacheDir,{recursive:true,force:true})}
