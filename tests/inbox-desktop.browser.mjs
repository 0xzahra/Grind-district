// Real 3D Control Centre entry. All data and account markers are synthetic;
// fixture GETs never reach a server and all POSTs/websockets are blocked.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { preview } from 'vite'
import { createSave } from '../src/logic.ts'
const { chromium } = createRequire(import.meta.url)('playwright')
const server = await preview({configFile:false,build:{outDir:process.env.BUILD_DIR || 'dist'},preview:{host:'127.0.0.1',port:0}})
const origin = 'http://127.0.0.1:' + server.httpServer.address().port
const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
  args:['--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--enable-webgl','--mute-audio']})
const me = 'layout_fixture'
const sample = 'A fixture preview intended to wrap. ' + 'widepreview'.repeat(8)
const articles = Array.from({length:21},(_,i)=>({
  with:'fixture_film_'+i,last:i===0?sample:'Local mock preview '+(i+1),at:new Date().toISOString(),mine:i%2===1,
  unread:i===0?2:0,lastId:100-i,name:i===0?'Inbox fixture · wide preview':'Inbox fixture '+(i+1),char:null,
}))
const tracks = articles.map((row,i)=>({
  id:i+1,sender:i%2?row.with:me,recipient:i%2?me:row.with,
  body:'Synthetic message '+(i+1)+' — the existing chat stays private.',created_at:new Date().toISOString(),read_at:null,
}))
try{
  for(const [width,height,theme] of [[1024,600,'dark'],[1440,900,'light'],[390,844,'light']]){
    if(process.env.INBOX_WIDTH && Number(process.env.INBOX_WIDTH)!==width)continue
    const touch=width<800
    const context=await browser.newContext({viewport:{width,height},isMobile:touch,hasTouch:touch,colorScheme:theme,reducedMotion:'reduce',serviceWorkers:'block'})
    try{
      let mode='full', held
      const calls=[], errors=[]
      await context.route('**/*',async route=>{
        const req=route.request(), url=new URL(req.url())
        if(url.origin!==origin||req.method()!=='GET')return route.abort()
        if(url.pathname==='/api/messages'){
          const op=url.searchParams.get('op')
          calls.push(op)
          // The local NEAR-shaped token below is an intentionally fake fixture.
          assert.equal(req.headers()['authorization'],'Bearer layout-fixture-only')
          if(op==='inbox'){
            if(mode==='hold'){await new Promise(resolve=>{held=resolve});mode='error'}
            if(mode==='error')return route.fulfill({status:503,json:{error:'Local inbox error fixture'}})
            return route.fulfill({json:{ me,threads:mode==='empty'?[]:articles,blocked:[] }})
          }
          if(op==='thread')return route.fulfill({json:{me,lines:tracks,blocked:false,peer:{name:'Fixture conversation',seen:null,char:null}}})
          return route.abort()
        }
        if(url.pathname.startsWith('/api/'))return route.abort()
        return route.continue()
      })
      await context.routeWebSocket('**/*',socket=>socket.close())
      await context.addInitScript(({theme,save})=>{
        localStorage.setItem('gd.ui',theme)
        localStorage.setItem('gd.lang','en-GB')
        localStorage.setItem('gd.voices','off');localStorage.setItem('gd.music','off')
        localStorage.setItem('gd.tour.v1','1');localStorage.setItem('gd.introSeen','1');localStorage.setItem('gd.lite','on')
        localStorage.setItem('gd.guestId','inbox-layout')
        localStorage.setItem('gd.save.v1.guest-inbox-layout',JSON.stringify({...save,seenIntro:true}))
        window.requestAnimationFrame=cb=>window.setTimeout(()=>cb(performance.now()),60)
        window.cancelAnimationFrame=id=>window.clearTimeout(id)
      },{theme,save:createSave(new Date(),{graphics:'low'})})
      const p=await context.newPage()
      const $=q=>p.locator(q), press=q=>touch?q.tap():q.click()
      p.setDefaultTimeout(60000)
      p.on('pageerror',e=>errors.push(e.message))
      const capture=async name=>{if(process.env.CAPTURE_DIR)await p.screenshot({path:join(process.env.CAPTURE_DIR,`${width}-${theme}-${name}.png`)})}
      await p.goto(origin,{waitUntil:'domcontentloaded'})
      await press($('#play'))
      await press(p.getByRole('button',{name:/18\+.*Full city/}))
      await $('#menu').waitFor({state:'hidden'})
      assert(await p.evaluate(()=>{const gl=document.querySelector('#view')?.getContext('webgl2');return !document.body.classList.contains('flat')&&gl&&!gl.isContextLost()}),'run through real 3D entry')
      await press($('#rail-toggle'))
      const panel=$('#cc-sheet:not([hidden])'), inbox=$('#cc-msg'), body=panel.locator('#cc-sheet-body'), back=panel.locator('#cc-sheet-back')
      const bounds=()=>panel.evaluate(el=>{
        const r=el.getBoundingClientRect(), p=el.querySelector('#cc-sheet-body'), header=el.querySelector('header')
        return {x:r.x,y:r.y,w:r.width,bottom:r.bottom,head:header.getBoundingClientRect().y,overflow:p.scrollWidth-p.clientWidth,
          h:p.clientHeight,content:p.scrollHeight,scroll:p.scrollTop}
      })
      const fit=async name=>{
        const b=await bounds()
        assert(b.x>=-1&&b.y>=-1&&b.x+b.w<=width+1&&b.bottom<=height+1&&b.overflow<=1,`${name}: ${JSON.stringify(b)}`)
        if(touch)assert.equal(Math.round(b.w),Math.min(360,width-32),'original mobile panel width')
        else assert.ok(b.w>=860&&b.w<=866,`desktop shell: ${b.w}`)
        return b
      }
      await press(inbox)
      await panel.getByText(/Sign in and claim a username/).waitFor()
      assert.equal(await panel.getAttribute('class').then(s=>s.includes('dm-inbox')),true)
      const guest=await fit('guest')
      assert.deepEqual(calls,[],'guest never calls Messages APIs')
      if(!touch)assert((await back.boundingBox()).height>=44)
      await capture('guest')
      await press(back)
      assert(await panel.isHidden())
      assert(!await $('#cc-sheet').evaluate(e=>e.classList.contains('dm-inbox')))
      await p.evaluate(()=>{
        const uid='near:local-layout.testnet'
        localStorage.setItem('gd.privy.userId',uid)
        localStorage.setItem('gd.privy.username','layout_fixture')
        localStorage.setItem('gd.dm.near.v1',JSON.stringify({uid,token:'layout-fixture-only',exp:Date.now()+3600000}))
      })
      mode='hold'
      await press(inbox)
      await panel.getByText('Loading…',{exact:true}).waitFor()
      assert.equal(Math.round((await fit('loading')).w),Math.round(guest.w))
      assert(held,'intercepted the fixture request before resolving loading')
      held()
      await panel.getByText('Local inbox error fixture',{exact:true}).waitFor()
      assert.equal(Math.round((await fit('error')).w),Math.round(guest.w))
      await press(back)
      mode='empty'
      await press(inbox)
      await panel.getByText('No messages yet.',{exact:false}).waitFor()
      assert.equal(Math.round((await fit('empty')).w),Math.round(guest.w))
      await press(back)
      mode='full'
      await press(inbox)
      const rows=panel.locator('.dm2-row')
      await rows.first().waitFor()
      assert.equal(await rows.count(),21)
      assert.match(await panel.locator('.dm2-unread').innerText(),/^2$/)
      const full=await fit('full')
      assert(full.content>full.h,'long inbox should scroll internally')
      const geometry=await panel.evaluate(el=>{
        const search=el.querySelector('.dm-search input').getBoundingClientRect()
        const quick=el.querySelector('.dm2-quick').getBoundingClientRect()
        const row=el.querySelector('.dm2-row').getBoundingClientRect()
        const sub=el.querySelector('.dm2-row-last'), style=getComputedStyle(sub)
        return {search:[search.left,search.right,search.height],quick:[quick.left,quick.top],row:row.height,wrap:style.whiteSpace,line:style.lineHeight,preview:sub.getBoundingClientRect().height}
      })
      if(touch)assert.equal(geometry.wrap,'nowrap','keep original compact mobile previews')
      else{
        assert(geometry.search[2]>=48&&geometry.quick[0]>=geometry.search[1]+12&&geometry.row>=64)
        assert.equal(geometry.wrap,'normal')
        assert(geometry.preview>=parseFloat(geometry.line)*1.9,'long desktop message preview is readable on two lines')
      }
      await capture('inbox')
      await body.evaluate(e=>{e.scrollTop=e.scrollHeight})
      const scrolled=await fit('scrolled')
      assert(scrolled.scroll>0)
      assert.equal(Math.round(scrolled.head),Math.round(full.head),'Back header remains stationary while Inbox scrolls')
      await press(rows.last())
      await panel.getByText('Fixture conversation',{exact:true}).waitFor()
      const thread=await fit('thread')
      assert.equal(Math.round(thread.w),Math.round(full.w),'existing thread uses the same shell width without changing its controls')
      assert.equal(await panel.locator('.dm2-log li:not(.dm-empty)').count(),tracks.length)
      assert(await panel.locator('.dm2-field').isVisible())
      await capture('thread')
      await press(panel.getByRole('button',{name:'All messages',exact:true}))
      await rows.first().waitFor()
      await press(back)
      assert(await panel.isHidden())
      assert(!await $('#cc-sheet').evaluate(e=>e.classList.contains('dm-inbox')))
      assert.deepEqual(errors,[])
      assert(calls.includes('inbox')&&calls.includes('thread'))
      console.log('PASS',width,height,theme,`${Math.round(full.w)}px`,'guest/loading/error/empty/populated, source route, existing Back and thread, fixture GETs only')
    }finally{await context.close()}
  }
}finally{await browser.close();server.httpServer.closeAllConnections();await new Promise(r=>server.httpServer.close(r))}
