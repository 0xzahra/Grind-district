import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
const base=process.env.BASE_URL,dir=process.env.STUDIO_BROWSER_DIR,req=createRequire(import.meta.url)
const {chromium:pw}=req(dir+'/playwright-core')
const chromium=(await import(pathToFileURL(dir+'/@sparticuz/chromium/build/index.js').href)).default
const browser=await pw.launch({executablePath:await chromium.executablePath(),args:[...chromium.args,'--disable-dev-shm-usage'],headless:true})
try {
 for(const [width,height] of [[390,844],[1280,800]]) {
 const cx=await browser.newContext({viewport:{width,height},isMobile:width===390,hasTouch:width===390,serviceWorkers:'block'})
 await cx.route('**/*',r=>{const u=new URL(r.request().url());return u.origin===base&&r.request().method()==='GET'&&!u.pathname.startsWith('/api/')?r.continue():r.abort()})
 await cx.addInitScript(()=>{window.quizAudio=[];const A=window.Audio;window.Audio=function(...args){const el=new A(...args);window.quizAudio.push(el);return el};window.Audio.prototype=A.prototype})
 const p=await cx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message))
 for(const [url,key,correct] of [['/watch.html?lesson=tradeFoundations&clip=9','faaafea7','100.47 before fees'],['/marketing.html?clip=1','e8d919e0','I saw 4 and 6 pm. Which should I share?']]){
  assert.equal((await p.goto(base+url)).status(),200)
  await p.getByRole('button',{name:/^(Next|Your move)$/}).first().click({timeout:20000})
  await p.locator('.st-choice').first().waitFor()
  const read=p.locator('.st-quiz-read');await read.click()
  // If the welcome was already speaking, one tap stopped it; explicitly restart.
  if(await read.getAttribute('aria-label')==='Read question and choices')await read.click()
  await p.waitForFunction(k=>window.quizAudio.some(a=>a.src.includes(k)&&a.currentTime>.1&&!a.paused),key,{timeout:15000})
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
  await p.getByRole('button',{name:correct,exact:true}).click()
  await p.locator('.st-go.st-choice').waitFor()
  await p.waitForFunction(k=>window.quizAudio.filter(a=>a.src.includes(k)).every(a=>a.paused),key)
  await p.locator('.st-choice').first().waitFor({state:'hidden',timeout:10000})
  console.log(width,url,'PASS question recording played, answer feedback, audio stopped, no overflow')
 }
 assert.deepEqual(errors,[]);await cx.close()
 }
}finally{await browser.close()}
