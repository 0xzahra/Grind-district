// Local Builders Hub navigation checks, with no live service requests.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const engine=process.env.BROWSER||'chromium',type=require('playwright')[engine]

async function check(browser,base,w,h,theme){
  const root=new URL(base),context=await browser.newContext({viewport:{width:w,height:h},isMobile:true,hasTouch:true,
    colorScheme:theme,reducedMotion:'reduce',serviceWorkers:'block'})
  try{
    const requests=[],errors=[]
    await context.route('**/*',route=>{
      const req=route.request(),url=new URL(req.url())
      if(url.origin!==root.origin||req.method()!=='GET'||(url.pathname.startsWith('/api/')&&!url.pathname.endsWith('.ts'))){
        requests.push(req.method()+' '+url.pathname)
        return route.abort()
      }
      return route.continue()
    })
    await context.routeWebSocket('**/*',ws=>ws.close())
    const page=await context.newPage()
    page.on('pageerror',e=>errors.push(e.message))
    page.setDefaultTimeout(12000)
    await page.goto(base+'tests/private-role.check.html?theme='+theme)
    await page.waitForFunction(()=>window.ready)
    const snapshot=()=>page.evaluate(async()=>{
      const {getSave}=await import('/src/state.ts')
      return {save:JSON.stringify(getSave()),local:JSON.stringify({...localStorage,'gd.events.buffer':undefined}),session:JSON.stringify(sessionStorage)}
    })
    const before=await snapshot()
    const hub=page.getByRole('dialog',{name:'Builders Hub'})
    const open=page.getByRole('button',{name:'Open Builders Hub',exact:true})
    const section=hub.getByRole('region',{name:'Where to start learning'})
    const button=(name)=>section.getByRole('button',{name,exact:true})
    const start=button('New to Web3'),familiar=button('Know the basics')
    const beginner=button('Start “What the internet is”'), labKey=button('Try career practice')
    const lab=page.getByRole('dialog',{name:'Earning Map & career tracks'})
    const fit=async label=>{
      const dims=await section.evaluate(el=>({
        w:Math.round(el.getBoundingClientRect().width),
        leaks:[el,...el.querySelectorAll('.bh-start-choices,.bh-start-actions,.bh-start-cv')].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.className),
        small:[...el.querySelectorAll('button,summary')].filter(e=>e.getClientRects().length&&e.getBoundingClientRect().height<44).map(e=>e.innerText),
      }))
      assert.ok(dims.w<=w)
      assert.deepEqual(dims.leaks,[])
      assert.deepEqual(dims.small,[])
      if(process.env.LEARNING_START_SHOTS){
        fs.mkdirSync(process.env.LEARNING_START_SHOTS,{recursive:true})
        await page.screenshot({path:path.join(process.env.LEARNING_START_SHOTS,[engine,w,theme,label].join('-')+'.png')})
      }
    }
    await open.tap()
    await section.waitFor()
    assert.equal(await start.getAttribute('aria-pressed'),'false')
    assert.equal(await familiar.getAttribute('aria-pressed'),'false')
    assert.equal(await beginner.count(),0)
    assert.equal(await lab.count(),0)
    assert.ok(await hub.getByRole('button',{name:/Take the role quiz/}).isVisible())
    assert.ok(await hub.getByRole('button',{name:/Try the private role finder/}).isVisible())
    assert.ok(await section.locator('.bh-start-choices').evaluate(el=>{
      const box=el.getBoundingClientRect(),card=el.closest('.bh-card').getBoundingClientRect()
      return box.top>=0&&box.bottom<=Math.min(innerHeight,card.bottom)+1
    }),'Both starting choices should appear without scrolling')
    await fit('default')
    await start.focus()
    await page.keyboard.press('Enter')
    assert.equal(await start.getAttribute('aria-pressed'),'true')
    assert.ok(await beginner.isVisible())
    await fit('beginner')
    await familiar.tap()
    assert.equal(await start.getAttribute('aria-pressed'),'false')
    assert.equal(await familiar.getAttribute('aria-pressed'),'true')
    assert.equal(await beginner.count(),0)
    await fit('familiar')
    await section.getByText('Game CV or my existing CV?',{exact:true}).tap()
    assert.match(await section.locator('.bh-start-cv').innerText(),/Profile → CV & certificates/)
    assert.match(await section.locator('.bh-start-cv').innerText(),/private role finder.*\.txt.*isn’t saved or uploaded/s)
    await section.getByText('Game CV or my existing CV?',{exact:true}).tap()
    assert.deepEqual(await snapshot(),before,'Choosing a route has no effect on game, age, preferences or storage')

    await labKey.tap()
    await lab.waitFor()
    const plain=lab.getByRole('button',{name:'Non-technical',exact:true})
    const tech=lab.getByRole('button',{name:'Technical',exact:true})
    assert.equal(await plain.getAttribute('aria-pressed'),'true','Familiar does not set technical mode')
    await tech.tap()
    assert.equal(await tech.getAttribute('aria-pressed'),'true')
    await lab.getByRole('spinbutton',{name:'Hours building'}).fill('5')
    await lab.getByRole('checkbox',{name:'Reserve a peer review'}).tap()
    await lab.getByRole('button',{name:'Test my plan',exact:true}).tap()
    assert.match(await lab.locator('aside [role=status]').innerText(),/Plan passed/)
    assert.equal(await lab.getByRole('button',{name:'See my certificate'}).count(),0)
    await lab.getByRole('button',{name:'Done',exact:true}).tap()
    await lab.waitFor({state:'detached'})
    assert.ok(await labKey.evaluate(el=>el===document.activeElement))
    assert.equal(await familiar.getAttribute('aria-pressed'),'true')
    assert.deepEqual(await snapshot(),before,'Practice completion does not add progress, money or a new CV record')
    assert.equal(await page.locator('#test-paper [data-course="builderPaths"]').count(),0)
    await page.evaluate(()=>window.addEventListener('gd:follow',e=>{window.lastFollow=e.detail},{once:true}))
    await button('Open Profile').tap()
    assert.equal(await page.evaluate(()=>window.lastFollow),'panel:profile')
    await hub.waitFor({state:'detached'})
    await open.tap()
    assert.equal(await start.getAttribute('aria-pressed'),'false','Choice was not remembered or inferred')
    await start.tap()
    await beginner.tap()
    await hub.waitFor({state:'detached'})
    assert.equal(await page.locator('#test-lesson').innerText(),'internet')
    assert.deepEqual(requests,[])
    assert.deepEqual(errors,[])
    console.log('PASS',engine,w,h,theme,'beginner lesson, reversible choice, familiar practice and mode separation, no awards, Profile CV')
  }finally{await context.close()}
}

async function run(){
  const {createServer}=await import('vite')
  const server=await createServer({cacheDir:'tests/.out/learning-start-'+engine,server:{host:'127.0.0.1',port:0,hmr:false,ws:false,
    fs:{allow:[process.cwd(),fs.realpathSync('node_modules')]}}})
  await server.listen()
  let browser
  try{
    browser=await type.launch({headless:true,executablePath:engine==='chromium'?process.env.CHROMIUM_BIN:type.executablePath()})
    for(const [w,h,t] of [[320,568,'light'],[390,844,'dark'],[320,568,'dark'],[390,844,'light']]) await check(browser,server.resolvedUrls.local[0],w,h,t)
  }finally{await browser?.close();await server.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
