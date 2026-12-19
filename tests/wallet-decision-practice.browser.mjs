import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'
import { createSave, SAVE_KEY } from '../src/logic.ts'
import { WORLDS } from '../src/worlds.ts'
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH||'playwright-core')
const server=await preview({configFile:false,build:{outDir:process.env.BUILD_DIR||'dist'},preview:{host:'127.0.0.1',port:0}})
const origin='http://127.0.0.1:'+server.httpServer.address().port
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio']})
async function run(width,lesson,inCity=false) {
  const phone=width<600
  const ctx=await browser.newContext({viewport:{width,height:phone?844:800},hasTouch:phone,isMobile:phone,reducedMotion:'reduce',serviceWorkers:'block'})
  const calls=[]
  await ctx.route('**/*',r=>{const u=new URL(r.request().url());const safe=u.origin===origin&&!u.pathname.startsWith('/api/')&&r.request().method()==='GET';if(!safe)calls.push(u.pathname);return safe?r.continue():r.abort()})
  await ctx.routeWebSocket('**/*',ws=>ws.close())
  const save=createSave(new Date(),{graphics:'low'})
  save.skills=Object.fromEntries(WORLDS.slice(0,2).flatMap(w=>[...w.missions,...(w.boss?[w.boss]:[])]).map(id=>[id,{passed:true,tries:1}]))
  await ctx.addInitScript(({save,key,inCity})=>{
    localStorage.setItem('gd.lang','en');localStorage.setItem('gd.voices','off');localStorage.setItem('gd.lessonVoice','off');localStorage.setItem('gd.music','off')
    if(inCity){
      localStorage.setItem(key,JSON.stringify(save));localStorage.setItem('gd.tour.v1','1');localStorage.setItem('grind-district-ambient','off')
      window.requestAnimationFrame=cb=>window.setTimeout(()=>cb(performance.now()),document.querySelector('#sheet .studio')?170:65)
      window.cancelAnimationFrame=id=>window.clearTimeout(id)
    }
  },{save,key:SAVE_KEY,inCity})
  try{
    const p=await ctx.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(25000)
    const act=b=>phone?b.tap():b.click()
    await p.goto(origin+(inCity?'/?lesson=':'/watch.html?lesson=')+lesson,{waitUntil:'domcontentloaded'})
    if(inCity){
      await act(p.locator('#play'))
      await act(p.locator('#age-choice').getByRole('button',{name:/18\+/}))
      await p.locator('#sheet .studio').waitFor({timeout:70000})
      assert(await p.evaluate(()=>!!document.querySelector('#view')?.getContext('webgl2')&&!document.body.classList.contains('flat')))
    }
    const fold=p.locator('.st-wallet-decisions');const summary=fold.locator('summary').first()
    await fold.waitFor()
    assert.equal(await fold.locator('[role=group]').isVisible(),false)
    await act(summary)
    const badge=fold.getByText(/Practice only · Play money/)
    const correct=[1,2,0,1], topics=['Custodial wallets','Non-custodial wallets','Multisig','Multichain wallets']
    for (let i=0;i<4;i++) {
      await fold.getByRole('heading',{name:topics[i],exact:true}).waitFor()
      assert((await badge.textContent()).includes((i+1)+' of 4'))
      const group=fold.getByRole('group')
      await act(group.getByRole('button').nth((correct[i]+1)%3))
      assert.match(await fold.getByRole('status').textContent(),/^Not quite\./)
      await act(group.getByRole('button').nth(correct[i]))
      assert.match(await fold.getByRole('status').textContent(),/^Correct\./)
      assert.equal(await group.getByRole('button').nth(correct[i]).isDisabled(),true)
      assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
      await act(fold.getByRole('button',{name:i<3?'Next decision':'See recap'}))
    }
    await fold.getByRole('heading',{name:'Four wallet decisions complete'}).waitFor()
    await act(fold.getByText('Sources',{exact:true}));assert.equal(await fold.getByRole('link').count(),3)
    await act(fold.getByRole('button',{name:'Back to the lesson'}))
    assert.equal(await fold.getAttribute('open'),null)
    assert(await summary.evaluate(el=>el===document.activeElement))
    await act(summary);await act(fold.getByRole('button',{name:/Pract[is]*[cs]e again/i}))
    await fold.getByRole('heading',{name:'Custodial wallets',exact:true}).waitFor()
    await act(summary)
    await act(p.getByRole('button',{name:'Next',exact:true}))
    assert.equal(await p.locator('.st-counter').innerText().then(x=>x.includes('02')),true)
    assert.deepEqual(errors,[])
    if(!inCity)assert.deepEqual(calls,[])
    console.log('PASS',width,lesson,inCity?'3D Campus':'shared lesson','4/4, retries, return, replay, original next clip')
  }finally{await ctx.close()}
}
try{
  await run(320,'wallets'); await run(1280,'custody')
  if(process.env.QA_CITY==='1')await run(390,'custody',true)
}finally{await browser.close();await server.close()}
