// Built, real entry routes. No live service, account, camera or microphone.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { preview } from 'vite'
const engine = process.env.BROWSER || 'chromium'
const type = createRequire(import.meta.url)('playwright')[engine]
const server = await preview({configFile:false,build:{outDir:process.env.BUILD_DIR || 'dist'},
  preview:{host:'127.0.0.1',port:0,open:false}})
const origin = 'http://127.0.0.1:'+server.httpServer.address().port
const launch = async () => type.launch({headless:true,executablePath:engine==='chromium'?process.env.CHROMIUM_PATH:type.executablePath()})
const browser = await launch()

const answers = {
  junior: ['The red bag','Tell her teacher about the bag','“Is this your bag?”','Close the message and tell a trusted grown-up'],
  teen: ['Open the school portal yourself','Room B at 3:30 pm, according to the school portal',
    'Thursday at 3:30 pm, Room B. Source: school portal.','Put the date, time and room in plain text'],
}
const names = {junior:'Junior Campus',teen:'Teen Campus'}
const titles = {junior:'Ada’s first day',teen:'The club meetup update'}
const nextStep = {junior:'Ask for help',teen:'Compare the evidence'}
const firstStep = {junior:'Find the bag',teen:'Check the source'}
const wrong = {junior:'The green book',teen:'Sign in through the forwarded link'}

async function play(width,height,theme,route,withSwitches = false){
  const ctx=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,
    reducedMotion:'reduce',colorScheme:theme,serviceWorkers:'block'})
  try{
    const blocked=[],errors=[]
    await ctx.route('**/*',r=>{
      const req=r.request(),url=new URL(req.url())
      if(url.origin!==origin||req.method()!=='GET'||url.pathname.startsWith('/api/')){
        blocked.push(req.method()+' '+url.pathname)
        return r.abort()
      }
      return r.continue()
    })
    await ctx.routeWebSocket('**/*',ws=>{blocked.push('WS');ws.close()})
    await ctx.addInitScript(t=>{
      localStorage.setItem('gd.ui',t)
      localStorage.setItem('gd.voices','off')
      window.youthEvents=[]
      for(const name of ['gd:revealed','gd:course','gd-enter-city']) addEventListener(name,()=>window.youthEvents.push(name))
      if(navigator.mediaDevices) navigator.mediaDevices.getUserMedia=async()=>{
        window.youthEvents.push('microphone')
        throw new Error('No media permissions in this test')
      }
      if('webkitSpeechRecognition' in window) window.webkitSpeechRecognition=class {
        constructor(){window.youthEvents.push('microphone')}
      }
    },theme)
    const p=await ctx.newPage()
    p.setDefaultTimeout(23000)
    p.on('pageerror',e=>errors.push(e.message))
    await p.goto(origin+'/?lesson=internet&src=demo&guided=1')
    const pick=p.locator('#age-choice')
    const campus=p.locator('#junior-campus')
    const change=()=>campus.getByRole('button',{name:'Change path',exact:true})
    const tap=(name)=>campus.getByRole('button',{name,exact:true}).tap()
    const choose=async kind=>{
      await pick.getByRole('button',{name:new RegExp(names[kind])}).tap()
      await campus.getByRole('heading',{name:titles[kind],exact:true}).waitFor()
      assert.equal(await campus.getAttribute('data-campus'),kind)
    }
    const progress=async n=>assert.match(await campus.locator('.yc-progress').innerText(),new RegExp(n+' of 4 complete'))
    const noAdult=async()=> {
      assert.deepEqual(await p.evaluate(()=>window.youthEvents),[])
      assert.equal(await campus.locator('input, textarea, form, a').count(),0,'no fields, chat links or commerce in youth')
      assert.doesNotMatch(await campus.innerText(),/Around the city|Influencer Row|Wallet|Purchase|Sign up/i)
    }
    const save=()=>p.evaluate(()=>JSON.stringify({local:{...localStorage,'gd.events.buffer':undefined},session:{...sessionStorage}}))
    const fit=async tag=>{
      const state=await campus.evaluate(dlg=>{
        const r=dlg.getBoundingClientRect(), head=dlg.querySelector('.yc-head'),body=dlg.querySelector('.yc-body')
        return {
          color:getComputedStyle(dlg.querySelector('h2')).color, viewport:r.width<=innerWidth && r.height<=innerHeight,
          header:head.getBoundingClientRect().bottom<=body.getBoundingClientRect().top,
          footer:dlg.querySelector('.yc-footer').getBoundingClientRect().bottom<=innerHeight+1,
          overflow:[dlg,body,head,dlg.querySelector('.yc-footer')].some(e=>e.scrollWidth>e.clientWidth+1),
          tiny:[...dlg.querySelectorAll('button')].filter(b=>b.getClientRects().length&&b.offsetHeight<44).map(b=>b.textContent),
        }
      })
      assert.equal(state.color,theme==='light'?'rgb(23, 45, 37)':'rgb(245, 244, 230)')
      assert.ok(state.viewport&&state.header&&state.footer&&!state.overflow,JSON.stringify(state))
      assert.deepEqual(state.tiny,[])
      assert.ok(await change().evaluate(el=>{const r=el.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight}))
      if (process.env.YOUTH_SHOTS) await p.screenshot({path:join(process.env.YOUTH_SHOTS,[engine,width,theme,route,tag].join('-')+'.png')})
    }
    await choose(route)
    assert.equal(await pick.count(),0)
    await noAdult()
    await fit('landing')
    const before=await save()
    const shelf = campus.locator('.yc-more')
    assert.equal(await shelf.count(),1,'keep earlier teaching topics optional')
    assert.equal(await shelf.evaluate(el=>el.open),false,'more practice starts folded')
    await shelf.locator('summary').tap()
    const topic=route==='junior'?'How a page reaches you':'Internet basics: follow a request'
    assert.equal(await shelf.getByRole('button').count(),route==='junior'?4:5)
    await tap(topic)
    await campus.getByRole('heading',{name:topic,exact:true}).waitFor()
    await tap(route==='junior'?'The server':'The school service may be down for maintenance')
    await progress(0)
    await tap('Done')
    assert.ok(await shelf.evaluate(el=>el.open),'return to the optional activity shelf')
    await noAdult()
    assert.equal(await save(),before)
    await tap(route==='junior'?'Start Ada’s story':'Open the first scenario')
    await campus.getByRole('heading',{name:firstStep[route],exact:true}).waitFor()
    assert.ok(await campus.getByRole('group',{name:/Which one is the bag|How can you check safely/}).isVisible())
    await fit('first')
    assert.ok(await campus.locator('.yc-choices').evaluate(el=>{
      const clip=el.closest('.yc-body').getBoundingClientRect()
      return [...el.querySelectorAll('button')].every(b=>b.getBoundingClientRect().bottom<=clip.bottom+1)
    }),'show both first choices without scrolling')
    await tap('Show a hint')
    await campus.locator('#yc-clue').waitFor()
    await tap('Hide hint')
    await tap('Hear this step')
    await campus.getByText(/No reading voice is available/).waitFor()
    await tap(wrong[route])
    await progress(0)
    assert.match(await campus.locator('.yc-feedback').innerText(),/Not quite yet/)
    await tap('Try again')
    assert.equal(await campus.locator('.yc-feedback').innerText(),'')
    await tap(answers[route][0])
    await progress(1)
    assert.match(await campus.locator('.yc-feedback').innerText(),/That works/)
    await tap('Next step')
    await campus.getByRole('heading',{name:nextStep[route],exact:true}).waitFor()
    await pageEscape()
    await campus.getByRole('heading',{name:titles[route],exact:true}).waitFor()
    await progress(1)
    await tap('Continue story')
    await campus.getByRole('heading',{name:nextStep[route],exact:true}).waitFor()
    if(withSwitches){
      await change().tap()
      await pick.getByRole('button',{name:'Back',exact:true}).tap()
      await campus.getByRole('heading',{name:nextStep[route],exact:true}).waitFor()
      await progress(1)
      assert.ok(await change().evaluate(el=>el===document.activeElement),'Back in the chooser restores activity focus')
    }
    for(let i=1;i<4;i++){
      await tap(answers[route][i])
      await progress(i+1)
      await tap(i===3?'See what you learned':'Next step')
    }
    await campus.getByText(/Story complete/).waitFor()
    await fit('finished')
    await noAdult()
    assert.equal(await save(),before,'choices, playing and completing a story write no storage')
    assert.deepEqual(blocked,[],'youth lessons attempted no outside access')

    if(withSwitches){
      await change().tap()
      await pick.waitFor()
      await pageEscape()
      await campus.getByText(/Story complete/).waitFor()
      await progress(4)
      assert.ok(await change().evaluate(el=>el===document.activeElement))
      await change().tap()
      await pick.getByRole('button',{name:/Junior Campus/}).tap()
      await campus.getByText(/Story complete/).waitFor()
      await progress(4)
      await change().tap()
      await choose('teen')
      await progress(0)
      await tap('Open the first scenario')
      await change().tap()
      await choose('junior')
      await progress(0)
      await tap('Start Ada’s story')
      await change().tap()
      await pick.getByRole('button',{name:/18\+/}).tap()
      await campus.waitFor({state:'detached'})
      await p.waitForFunction(()=>window.youthEvents.includes('gd-enter-city')||window.youthEvents.includes('gd:revealed'))
      assert.doesNotMatch(await p.evaluate(()=>window.youthEvents.join(',')),/microphone/)
      console.log('PASS cancel/restored focus and stars, Junior → Teen → Junior, adult opened only on explicit choice')
    }else{
      await tap('Back to title')
      await campus.waitFor({state:'detached'})
      assert.ok(await p.locator('#play').evaluate(el=>el===document.activeElement),'return focus to Play')
    }
    assert.deepEqual(errors,[])
    console.log('PASS',engine,width,height,theme,route,'full story, feedback, retries, persistent Change path, local progress')
    function pageEscape(){return p.keyboard.press('Escape')}
  }finally{await ctx.close()}
}

try{
  if(process.env.YOUTH_SHOTS) mkdirSync(process.env.YOUTH_SHOTS,{recursive:true})
  for(const [w,h,t,route] of [[320,568,'light','junior'],[390,844,'dark','teen'],[320,568,'dark','teen'],[390,844,'light','junior']]){
    await play(w,h,t,route,process.env.YOUTH_SWITCHES==='1' && w===320 && route==='junior')
  }
}finally{
  await browser.close()
  await server.close()
}
