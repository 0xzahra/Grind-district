// Local production bundle, true WebGL2 guest entry. No external request, post, account, or database.
import assert from 'node:assert/strict'
import { writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { preview } from 'vite'
import { createSave } from '../src/logic.ts'
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || 'playwright')
const app = await preview({configFile:false,build:{outDir:process.env.BUILD_DIR || 'dist'},preview:{host:'127.0.0.1',port:0}})
const origin = 'http://127.0.0.1:' + app.httpServer.address().port
const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--enable-webgl','--mute-audio']})
const scopes = process.env.TEST_WIDTH ? [Number(process.env.TEST_WIDTH)] : [320, 390]
const fixture = {source:'live-public',registered:2345,signups:2345,signIns:4250,activeToday:17,
  agentsRegistered:3,agentsOnline:1,mintsBase:0,baseSource:'unavailable',mintsNear:12,mintsNearNetwork:'testnet',
  walletConnections:2000,walletsFrom:'privy',cloudSaves:442,cloudSavesToday:12,logouts:3,deletions:0,
  visitorsAll:14523,learners:123,lessonsPassed:456,certificates:9,gameWallets:1996,returning7d:42}
try {
  for (const width of scopes) {
    const ctx = await browser.newContext({viewport:{width,height:width===320?568:844},isMobile:true,hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block'})
    await ctx.route('**/*',route=>{
      const req=route.request(), u=new URL(req.url())
      if(u.origin===origin && u.pathname==='/api/track' && u.searchParams.get('op')==='stats')
        return route.fulfill({json:fixture})
      return req.method()==='GET' && ((u.origin===origin && !u.pathname.startsWith('/api/')) || u.protocol==='data:' || u.protocol==='blob:') ? route.continue() : route.abort()
    })
    await ctx.routeWebSocket('**/*',sock=>sock.close())
    const page=await ctx.newPage()
    page.setDefaultTimeout(90000)
    page.on('pageerror',e=>console.error('Page error',e.message))
    const save = {...createSave(new Date(),{graphics:'low'}),seenIntro:true,posX:0,posZ:25}
    await page.addInitScript(({save, capturePng}) => {
      for(const [k,v] of Object.entries({'gd.tour.v1':'1','gd.introSeen':'1','gd.lite':'on','gd.voices':'off','gd.music':'off','gd.lang':'en-GB'})) localStorage.setItem(k,v)
      localStorage.setItem('gd.guestId','stats-share-check')
      localStorage.setItem('gd.save.v1.guest-stats-share-check',JSON.stringify(save))
      window.requestAnimationFrame=cb=>window.setTimeout(()=>cb(performance.now()),document.getElementById('menu')?.hidden?250:85)
      window.cancelAnimationFrame=id=>clearTimeout(id)
      // Verify the bytes/targets offered to each sharing action without changing the host clipboard or posting.
      Object.defineProperties(navigator,{
        canShare:{configurable:true,value:()=>true},
        share:{configurable:true,value:async p=>{window.shareProof={name:p.files[0].name,mime:p.files[0].type,text:p.text}}},
        clipboard:{configurable:true,value:{
          write:async items=>{
            const b=await items[0].getType('image/png')
            const img=await createImageBitmap(b)
            const c=new OffscreenCanvas(img.width,img.height), pen=c.getContext('2d')
            pen.drawImage(img,0,0)
            window.pictureProof={w:img.width,h:img.height,mime:b.type,pixel:[...pen.getImageData(35,768,1,1).data]}
            if(capturePng) window.pictureProof.png=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result.split(',')[1]);reader.onerror=reject;reader.readAsDataURL(b)})
          },
          writeText:async s=>{window.captionProof=s}
        }}
      })
      window.open=(url)=>{window.targetProof=url;return null}
    },{save,capturePng:!!process.env.SCREENSHOTS_DIR})
    console.log('Opening 3D city',width)
    await page.goto(origin+'/',{waitUntil:'domcontentloaded'})
    await page.locator('#play').click()
    await page.getByRole('button',{name:/18\+.*Full city/}).click()
    await page.locator('#menu').waitFor({state:'hidden'})
    await page.waitForFunction(()=>performance.getEntriesByName('gd:revealed').length)
    assert(await page.evaluate(()=>!document.body.classList.contains('flat')&&!!document.getElementById('view')?.getContext('webgl2')))
    console.log('3D city ready',width)
    const opener=page.locator('#online-chip')
    const stats=page.getByRole('dialog',{name:'City stats',exact:true})
    const share=stats.getByRole('button',{name:'Share stats',exact:true})
    const sheet=page.getByRole('dialog',{name:'Share the city stats',exact:true})
    const tap = async control => {
      await control.waitFor({state:'visible'})
      for(let i=0;i<12;i++){
        const point=await control.evaluate(el=>{
          el.scrollIntoView({block:'center',inline:'center',behavior:'instant'})
          const b=el.getBoundingClientRect(), x=b.x+b.width/2, y=b.y+b.height/2
          return el.contains(document.elementFromPoint(x,y))?{x,y}:null
        })
        if(point){await page.touchscreen.tap(point.x,point.y);return}
        await page.waitForTimeout(150)
      }
      throw new Error('Unable to touch '+await control.innerText())
    }
    for (const [mode,label] of [[null,'default'],['dark','dark'],['light','selected-light']]) {
      if(label==='selected-light' && width===320) continue
      await page.evaluate(val=>{if(val) localStorage.setItem('gd.ui',val);else localStorage.removeItem('gd.ui');if(val==='light') document.documentElement.dataset.ui='light';else delete document.documentElement.dataset.ui},mode)
      if(!await stats.isVisible()) await tap(opener)
      await tap(share)
      const picture=sheet.locator('img')
      await picture.waitFor()
      await picture.evaluate(el=>el.decode())
      assert.deepEqual(await picture.evaluate(el=>[el.naturalWidth,el.naturalHeight]),[1080,1350])
      assert.equal(await sheet.getAttribute('data-share-theme'),mode==='dark'?'dark':'light')
      const audit=await sheet.evaluate((root) => {
        const card=root.querySelector('.shr-card'), rect=card.getBoundingClientRect(), close=root.querySelector('.shr-x'), container=card.parentElement
        const rgb=(v)=>v.match(/[\d.]+/g).slice(0,3).map(Number)
        const lum=(v)=>rgb(v).map(n=>n/255).map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4).reduce((a,n,i)=>a+n*[.2126,.7152,.0722][i],0)
        const ratio=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
        return {left:rect.left,right:rect.right,top:rect.top,bottom:rect.bottom,width:card.clientWidth,scrollWidth:card.scrollWidth,
          scrollable:card.scrollHeight>card.clientHeight,closeFocused:document.activeElement===close,
          contrast:[...root.querySelectorAll('.shr-note,.shr-cap,button')].every(e=>{const s=getComputedStyle(e);return ratio(s.color,e.matches('.shr-note')?getComputedStyle(card).backgroundColor:s.backgroundColor)>=4.5}),
          touch:[...root.querySelectorAll('button')].every(e=>e.getBoundingClientRect().height>=44)}
      })
      assert(audit.left>=0&&audit.right<=width+1,JSON.stringify(audit))
      assert(audit.top>=0&&audit.bottom<=(width===320?568:844),JSON.stringify(audit))
      assert(audit.scrollWidth<=audit.width+1&&audit.touch&&audit.contrast&&audit.closeFocused,JSON.stringify(audit))
      if(width===320) assert(audit.scrollable)
      if(process.env.SCREENSHOTS_DIR) await page.screenshot({path:join(process.env.SCREENSHOTS_DIR,`stats-${width}-${label}.png`)})
      await page.keyboard.press('Shift+Tab')
      assert.equal(await page.evaluate(()=>document.activeElement.textContent),'Copy link')
      await page.keyboard.press('Tab')
      assert.equal(await page.evaluate(()=>document.activeElement.getAttribute('aria-label')),'Close')
      await tap(sheet.getByRole('button',{name:'Copy picture'}))
      await page.waitForFunction(capturePng=>!!window.pictureProof&&(!capturePng||!!window.pictureProof.png),!!process.env.SCREENSHOTS_DIR)
      const bytes=await page.evaluate(()=>{const x=window.pictureProof;window.pictureProof=null;return x})
      assert.deepEqual([bytes.w,bytes.h,bytes.mime],[1080,1350,'image/png'])
      assert(mode==='dark'?bytes.pixel[0]<50:bytes.pixel[0]>200,JSON.stringify(bytes.pixel))
      if(bytes.png) await writeFile(join(process.env.SCREENSHOTS_DIR,`export-stats-${width}-${label}.png`),Buffer.from(bytes.png,'base64'))
      await tap(sheet.getByRole('button',{name:'Copy caption'}))
      await page.waitForFunction(()=>window.captionProof?.includes('src=caption'))
      assert.match(await page.evaluate(()=>window.captionProof),/2,345 registered players/)
      const cap=await page.evaluate(()=>window.captionProof);assert.match(cap,/456 courses passed · 9 certificates issued/);assert.match(cap,/14.5K visitors · 123 learners/)
      assert.doesNotMatch(cap,/Base|NEAR|minted|wallet|sign-ins|AI agent|7 days/i)
      await tap(sheet.getByRole('button',{name:'Share picture',exact:true}))
      await page.waitForFunction(()=>window.shareProof?.name)
      const shareProof=await page.evaluate(()=>window.shareProof)
      assert.equal(shareProof.name,'grind-district-city-stats.jpg');assert.equal(shareProof.mime,'image/jpeg');assert.match(shareProof.text,/\/s\/stats\?src=image/)
      await tap(sheet.getByRole('button',{name:'Post on X',exact:true}))
      const target=new URL(await page.evaluate(()=>window.targetProof))
      assert.equal(target.origin+target.pathname,'https://x.com/intent/post')
      assert.equal(target.searchParams.get('url'),'https://www.grinddistrict.app/s/stats?src=x')
      await page.keyboard.press('Escape')
      await sheet.waitFor({state:'detached'})
      assert(await stats.isVisible())
      assert.equal(await page.evaluate(()=>document.activeElement.className),'stat-share')
      console.log('PASS',width,label,'visible scroll and contrast, 44px controls, focus, truthful counts, original share actions and readable PNG',audit)
    }
    await ctx.close()
  }
}finally{await browser.close();await app.close()}
