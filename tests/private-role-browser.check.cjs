// Run locally with Playwright and the chosen browser installed.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const browserName=process.env.BROWSER||'chromium',type=require('playwright')[browserName]

async function check(browser,base,width,height,theme) {
  const local=new URL(base), context=await browser.newContext({viewport:{width,height},colorScheme:theme,isMobile:true,
    hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block'})
  try {
    const requests=[], errors=[]
    await context.route('**/*',route=>{
      const req=route.request(), u=new URL(req.url())
      if (u.origin!==local.origin || req.method()!=='GET' || (u.pathname.startsWith('/api/')&&!u.pathname.endsWith('.ts'))) {
        requests.push([req.method(),u.pathname,req.postData()]);return route.abort()
      }
      return route.continue()
    })
    await context.routeWebSocket('**/*',ws=>{
      const u=new URL(ws.url())
      if (u.hostname!==local.hostname || !['0',local.port].includes(u.port) || u.pathname!=='/' || !u.searchParams.has('token')) {
        requests.push(['WS',u.href])
      }
      ws.close()
    })
    const p=await context.newPage()
    p.on('pageerror',e=>errors.push(e.message))
    p.setDefaultTimeout(12000)
    await p.goto(base+'tests/private-role.check.html?theme='+theme)
    await p.waitForFunction(()=>window.ready)
    const hub=p.locator('#gd-modal'), modal=p.getByRole('dialog',{name:'Private role finder'})
    const launch=p.getByRole('button',{name:'Open Builders Hub',exact:true})
    const find=hub.getByRole('button',{name:/Try the private role finder/})
    const button=name=>modal.getByRole('button',{name,exact:true})
    const excerpt=modal.getByRole('textbox',{name:'Editable excerpt'})
    const persist=()=>p.evaluate(()=>[JSON.stringify(localStorage),JSON.stringify(sessionStorage),document.cookie])
    const proof=p.locator('#test-paper')
    const proofBefore=await proof.innerText(), storageBefore=await persist()
    assert.match(proofBefore,/Guest record/i)
    assert.match(proofBefore,/Simulated roles and practice/i)
    assert.match(proofBefore,/guest completion.*saved on this device/i)
    assert.equal(await proof.locator('[data-course="internet"]').count(),1)
    const fit=async key=>{
      const dims=await modal.evaluate(node=>{
        const {width,height}=node.getBoundingClientRect(), body=node.querySelector('.rf-body')
        return {width,height,ink:getComputedStyle(node.querySelector('h2')).color,
          overlap: node.querySelector('.rf-head').getBoundingClientRect().bottom > body.getBoundingClientRect().top+1,
          leaks:[node,body,...node.querySelectorAll('.rf-row,.rf-results,.rf-skills')]
            .filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.className),
          small:[...node.querySelectorAll('button,.rf-check')].filter(e=>e.getBoundingClientRect().height<44).map(e=>e.textContent),
        }
      })
      assert.ok(dims.width<=width&&dims.height<=height&&!dims.overlap,JSON.stringify(dims))
      assert.equal(dims.ink,theme==='light'?'rgb(23, 45, 36)':'rgb(244, 239, 227)')
      assert.deepEqual(dims.leaks,[])
      assert.deepEqual(dims.small,[])
      if(process.env.ROLE_SHOTS){
        fs.mkdirSync(process.env.ROLE_SHOTS,{recursive:true})
        await p.screenshot({path:path.join(process.env.ROLE_SHOTS,[browserName,width,theme,key].join('-')+'.png')})
      }
    }
    await launch.tap()
    assert.ok(await hub.getByRole('button',{name:'Role directory'}).isVisible())
    assert.ok(await hub.getByRole('button',{name:/Take the role quiz/}).isVisible())
    await find.focus()
    await p.keyboard.press('Enter')
    await modal.waitFor()
    await fit('preview')
    const file=modal.locator('input[type=file]')
    await file.setInputFiles({name:'remote.pdf',mimeType:'application/pdf',buffer:Buffer.from('%PDF-1.4')})
    await modal.getByText(/plain .txt file/).waitFor()
    assert.equal(await excerpt.inputValue(),'')
    const invented='SQL dashboards and research. Name: Fiction Example. Email: fiction@example.invalid. Phone +234 800 000 0001. <img src="/this-never-loads" onerror="alert(1)">'
    await file.setInputFiles({name:'sample.txt',mimeType:'text/plain',buffer:Buffer.from(invented)})
    await p.waitForFunction(()=>document.querySelector('.gd-role-finder textarea')?.value.includes('fiction@example.invalid'))
    assert.ok(await button('Find skill words').isDisabled())
    await button('Mask common contacts').tap()
    assert.match(await excerpt.inputValue(),/\[contact removed\]/)
    assert.equal(await modal.locator('img').count(),0)
    await excerpt.fill('SQL dashboards and research. I edited reports.')
    await modal.getByRole('checkbox',{name:/removed private details/}).tap()
    await button('Find skill words').tap()
    assert.equal(await excerpt.count(),0)
    await fit('skills')
    assert.equal(await modal.locator('.rf-skill :checked').count(),0)
    await modal.getByRole('checkbox',{name:/Analysing data/}).tap()
    await modal.getByRole('checkbox',{name:/Checking sources/}).tap()
    await button('Explore learning routes').tap()
    await fit('routes')
    assert.match(await modal.locator('.rf-results article').first().innerText(),/Researcher \/ analyst/i)
    assert.match(await modal.locator('.rf-results article').first().innerText(),/You checked: Analysing data · Checking sources/)
    assert.doesNotMatch(await modal.innerText(),/Fiction Example|fiction@example.invalid|% fit/)
    await button('Edit my skills').tap()
    assert.equal(await modal.locator('.rf-skill :checked').count(),2)
    await modal.getByRole('checkbox',{name:/Analysing data/}).tap()
    assert.equal(await modal.locator('.rf-skill :checked').count(),1)
    await p.keyboard.press('Escape')
    await modal.waitFor({state:'detached'})
    assert.ok(await hub.isVisible())
    assert.ok(await find.evaluate(el=>el===document.activeElement))
    await find.tap()
    assert.equal(await excerpt.inputValue(),'')
    await button('Skip text and choose skills').tap()
    await modal.getByRole('checkbox',{name:/Running servers/}).tap()
    await button('Explore learning routes').tap()
    assert.match(await modal.locator('.rf-results article').innerText(),/Validator/i)
    await modal.getByRole('button',{name:/Try:/}).tap()
    await modal.waitFor({state:'detached'})
    await p.waitForFunction(()=>document.querySelector('#test-lesson').textContent==='staking')
    assert.equal(await proof.innerText(),proofBefore)
    assert.deepEqual(await persist(),storageBefore)
    await launch.tap()
    await hub.getByRole('button',{name:/Take the role quiz/}).tap()
    for(let i=1;i<=6;i++){
      await hub.getByText('Question '+i+' of 6',{exact:true}).waitFor()
      const pick=hub.locator('.bh-picks button').first()
      const multi=(await pick.getAttribute('aria-pressed'))!==null
      await pick.tap()
      const next=hub.getByRole('button',{name:/^Next.*›$/})
      if(multi) await next.tap()
    }
    await hub.getByText('Web3 roles to explore',{exact:true}).waitFor()
    assert.doesNotMatch(await hub.innerText(),/\d+% fit/)
    assert.match(await hub.innerText(),/learning suggestions, not proof of skill/)
    assert.deepEqual(requests,[])
    assert.deepEqual(errors,[])
    console.log('PASS',browserName,width,height,theme,'hub, file rejection, mask, ephemeral skill choices, focus, lesson link and unchanged CV/storage')
  } finally {await context.close()}
}
async function run() {
  const {createServer}=await import('vite')
  const server=await createServer({cacheDir:'tests/.out/private-role-'+browserName,server:{host:'127.0.0.1',port:0,hmr:false,ws:false,fs:{allow:[process.cwd(),fs.realpathSync('node_modules')]}}})
  await server.listen()
  let browser
  try {
    browser=await type.launch({headless:true,executablePath:browserName==='chromium'?process.env.CHROMIUM_BIN:type.executablePath()})
    for(const [w,h,t] of [[320,568,'light'],[390,844,'dark'],[320,568,'dark'],[390,844,'light']]){
      await check(browser,server.resolvedUrls.local[0],w,h,t)
    }
  } finally {await browser?.close();await server.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
