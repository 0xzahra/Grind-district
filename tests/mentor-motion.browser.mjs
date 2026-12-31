// Local-only actual Watch entry. No player accounts, external API calls or pushes.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {createRequire} from 'node:module'
import {mkdir,writeFile} from 'node:fs/promises'
process.env.VERCEL_ENV='preview'
process.env.VERCEL_GIT_COMMIT_REF='studio-redesign'
const {createServer}=await import('vite')
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH||'playwright')
const app=await createServer({server:{host:'127.0.0.1',port:0,strictPort:false}})
await app.listen()
const origin='http://127.0.0.1:'+app.httpServer.address().port
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio']})
const hash=b=>createHash('sha256').update(b).digest('hex')
try{
 for(const [width,low] of [[390,true],[1280,false]]){
  const ctx=await browser.newContext({viewport:{width,height:844},isMobile:low,hasTouch:low,serviceWorkers:'block',reducedMotion:'no-preference'})
  await ctx.addInitScript(low=>{
   if(low){Object.defineProperty(navigator,'deviceMemory',{value:2});Object.defineProperty(navigator,'hardwareConcurrency',{value:4})}
   localStorage.setItem('gd.lessonVoice','on');localStorage.setItem('gd.voices','on')
  },low)
  await ctx.route('**/*',r=>{
   const u=new URL(r.request().url())
   return u.origin===origin&&r.request().method()==='GET'&&(!u.pathname.startsWith('/api/')||u.pathname.endsWith('.ts'))?r.continue():r.abort()
  })
  const p=await ctx.newPage()
  for(const lesson of ['chainTypes','money','agents']){
   await p.goto(origin+'/watch.html?lesson='+lesson+'&lessonOpening=0')
   await p.locator('.st-campus-presenter').waitFor({state:'attached'})
   const play=p.getByRole('button',{name:'Play',exact:true});if(await play.count())await play.click()
   const canvas=p.locator('.st-campus-rigged .st-campus-live-mentor')
   await canvas.waitFor({state:'attached',timeout:30000})
   assert.equal(await p.locator('.st-campus-portrait-active').count(),0)
   assert.equal(await p.locator('.st-campus-motion-button').evaluate(e=>getComputedStyle(e).display),'none')
   // Hide teaching overlays while sampling so only the moving rig can
   // account for a change in the captured canvas.
   await p.addStyleTag({content:'.st-campus-host > :not(.st-campus-live-mentor){visibility:hidden!important}'})
   const a=await canvas.screenshot()
   await p.waitForTimeout(700)
   const b=await canvas.screenshot()
   assert.notEqual(hash(a),hash(b),lesson+' '+width+' native figure froze')
   if(process.env.MENTOR_QA_DIR){
    await mkdir(process.env.MENTOR_QA_DIR,{recursive:true})
    await writeFile(process.env.MENTOR_QA_DIR+'/'+width+'-'+lesson+'.png',b)
   }
   console.log('PASS',width,lesson,'moving native figure')
  }
  await ctx.close()
 }
 const ctx=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce',serviceWorkers:'block'})
 const p=await ctx.newPage()
 await p.goto(origin+'/watch.html?lesson=chainTypes&lessonOpening=0')
 await p.getByRole('button',{name:'Play',exact:true}).click()
 await p.getByRole('button',{name:'Show animated mentor'}).waitFor()
 assert.equal(await p.locator('.st-campus-rigged').count(),0)
 await p.getByRole('button',{name:'Show animated mentor'}).click()
 await p.locator('.st-campus-rigged .st-campus-live-mentor').waitFor({state:'attached',timeout:30000})
 console.log('PASS reduced-motion opt-in')
 await ctx.close()
}finally{await browser.close();await app.close()}
