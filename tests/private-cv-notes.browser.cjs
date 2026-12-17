// CHROMIUM_BIN=/path/to/chromium node tests/private-cv-notes.browser.cjs
// BROWSER=webkit WEBKIT_PATH=/path/to/pw_run.sh node tests/private-cv-notes.browser.cjs
// CV_NOTE_INPUT=pdf on an integrated build also exercises the local PDF importer.
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const type=process.env.BROWSER||'chromium'
const engine=require('playwright')[type]
const noteTitle='Mentoring local creators', noteDetail='I helped artists prepare plain-language collections.'
const selected='Moderated beginner workshops and reviewed the event notes.'
const other='UNSELECTED_SOURCE_MARKER from a different CV section.'
const noteStore=()=>Object.fromEntries(Object.keys(localStorage).filter(k=>k.endsWith('.privateCvNotes.v1')).map(k=>[k,localStorage.getItem(k)]))
const cleanStores=async(p)=>assert.deepEqual(await p.evaluate(noteStore),{})
function syntheticPdf(lines) {
  const literal=s=>s.replace(/[()\\]/g,'\\$&')
  const content='BT /F1 12 Tf 30 700 Td '+lines.map(s=>'('+literal(s)+') Tj').join(' 0 -18 Td ')+' ET'
  const objs=[
    '<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Count 1 /Kids [3 0 R] >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>',
    '<< /Length '+Buffer.byteLength(content)+' >>\nstream\n'+content+'\nendstream',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  ]
  let body='%PDF-1.4\n'
  const offsets=[]
  for(const [i,obj] of objs.entries()){
    offsets.push(Buffer.byteLength(body));body+=(i+1)+' 0 obj\n'+obj+'\nendobj\n'
  }
  const reference=Buffer.byteLength(body)
  return Buffer.from(body+'xref\n0 6\n0000000000 65535 f \n'+offsets.map(n=>String(n).padStart(10,'0')+' 00000 n \n').join('')
    +'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+reference+'\n%%EOF\n')
}


async function fixture(browser,base,width,height,theme) {
  const url=base+'tests/private-cv-notes.check.html?theme='+theme
  const context=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce',colorScheme:theme})
  try {
    const requests=[],errs=[]
    await context.route('**/*',r=>{
      const req=r.request(),u=new URL(req.url())
      if(req.method()!=='GET'||u.origin!==new URL(base).origin||u.pathname.startsWith('/api/')&&!u.pathname.endsWith('.ts')){
        requests.push([req.method(),u.pathname,req.postData()]);return r.abort()
      }
      return r.continue()
    })
    await context.routeWebSocket('**/*',socket=>socket.close())
    const p=await context.newPage()
    p.on('pageerror',e=>errs.push(e.message));p.setDefaultTimeout(8000)
    const btn=(name,scope=p)=>scope.getByRole('button',{name,exact:true})
    const dlg=p.locator('dialog.gd-cv-note[open]')
    const rf=p.getByRole('dialog',{name:'Private role finder',exact:true})
    const title=()=>dlg.getByRole('textbox',{name:'Note title'})
    const detail=()=>dlg.getByRole('textbox',{name:'Experience in your own words'})
    const approve=()=>dlg.getByRole('checkbox',{name:/I reviewed this note/})
    const notes=p.getByRole('region',{name:'My private CV notes'})
    const fit=async(label)=>{
      const metrics=await dlg.evaluate(d=>{
        const r=d.getBoundingClientRect()
        const header=d.querySelector('.cn-head').getBoundingClientRect()
        const body=d.querySelector('.cn-body').getBoundingClientRect()
        const actions=d.querySelector('.cn-actions').getBoundingClientRect()
        return {
          fit:[r.width<=innerWidth,r.height<=innerHeight,d.scrollWidth<=d.clientWidth+2,
            d.querySelector('.cn-body').scrollWidth<=d.querySelector('.cn-body').clientWidth+2,
            [...d.querySelectorAll('button')].every(x=>!x.getClientRects().length||x.getBoundingClientRect().height>=44)],
          flow:header.bottom<=body.top+1 && body.bottom<=actions.top+1 && body.height>60,
          bg:getComputedStyle(d).backgroundColor, ink:getComputedStyle(d.querySelector('h2')).color,
        }
      })
      assert.deepEqual(metrics,{fit:[true,true,true,true,true],flow:true,
        bg:theme==='light'?'rgb(250, 247, 239)':'rgb(16, 24, 20)',
        ink:theme==='light'?'rgb(23, 45, 36)':'rgb(244, 239, 227)'})
      if(process.env.CV_NOTE_SHOTS){
        fs.mkdirSync(process.env.CV_NOTE_SHOTS,{recursive:true})
        await p.screenshot({path:path.join(process.env.CV_NOTE_SHOTS,[type,width,theme,label].join('-')+'.png')})
      }
    }
    const tap=loc=>loc.tap()
    const boot=async()=>{
      await p.goto(url)
      await p.waitForFunction(()=>window.ready===true)
    }
    await boot()
    const paper=p.locator('#proof'), oldProof=await paper.innerText()
    assert.match(oldProof,/Lesson passed: What the internet is|What the internet is · certificate/)
    await tap(btn('Open private role finder'))
    await rf.waitFor()
    const source=rf.getByRole('textbox',{name:'Editable excerpt'})
    const importer=rf.locator('input[type=file]')
    const pdf = process.env.CV_NOTE_INPUT==='pdf'
    await importer.setInputFiles(pdf
      ? {name:'synthetic-cv.pdf',mimeType:'application/pdf',buffer:syntheticPdf([selected,other])}
      : {name:'synthetic-cv.txt',mimeType:'text/plain',buffer:Buffer.from(selected+'\n'+other)})
    await p.waitForFunction(s=>document.querySelector('#rf-private-excerpt')?.value.includes(s),other)
    const transfer=btn('Draft a note from selected text',rf)
    const mark=async(txt,a,b)=>{
      await txt.evaluate((x,[i,j])=>{ x.setSelectionRange(i,j);x.dispatchEvent(new Event('select')) },[a,b])
    }
    await mark(source,0,selected.length)
    assert.ok(await transfer.isDisabled())
    await rf.getByRole('checkbox',{name:/removed private details/}).check()
    // The contact linter rejects a whole multi-line CV regardless of review.
    await mark(source,0,(await source.inputValue()).length)
    assert.ok(await transfer.isDisabled())
    await mark(source,0,selected.length)
    assert.equal(await transfer.isEnabled(),true)
    await tap(transfer)
    await dlg.waitFor()
    assert.equal(await detail().inputValue(),selected)
    assert.equal(await title().inputValue(),'')
    assert.ok(await btn('Save on this device',dlg).isDisabled())
    await cleanStores(p)
    await fit('review-selection')
    await title().fill('Don’t save this draft')
    await p.keyboard.press('Escape')
    await dlg.waitFor({state:'detached'})
    assert.ok(await transfer.evaluate(e=>e===document.activeElement))
    await cleanStores(p)
    // Review again and rewrite the actual note before the opt-in save.
    await mark(source,0,selected.length)
    await tap(transfer)
    await title().fill(noteTitle)
    await detail().fill('Do not include candidate@example.invalid')
    await approve().check()
    assert.ok(await btn('Save on this device',dlg).isDisabled())
    await detail().fill(noteDetail)
    assert.equal(await approve().isChecked(),false,'editing revokes prior approval')
    await approve().check()
    await tap(btn('Save on this device',dlg))
    await dlg.waitFor({state:'detached'})
    assert.ok(await transfer.evaluate(e=>e===document.activeElement))
    await tap(btn('Close',rf))
    const stored=await p.evaluate(noteStore)
    assert.match(JSON.stringify(stored),/Mentoring local creators/)
    assert.doesNotMatch(JSON.stringify(stored),/Moderated beginner|UNSELECTED_SOURCE|candidate@example|synthetic-cv/)
    assert.match(await notes.innerText(),/Self-reported/i)
    assert.match(await notes.innerText(),/Mentoring local creators/)
    assert.equal(await paper.innerText(),oldProof)
    const evidence=paper.locator('details.cv-evidence summary')
    if(await evidence.count()){
      await evidence.press('Enter')
      await paper.locator('[data-course="internet"]').getByText('What the internet is',{exact:true}).waitFor()
    }
    await tap(btn('Build print preview'))
    await p.waitForFunction(()=>typeof window.printed==='string')
    assert.equal(await p.evaluate(()=>window.printed),await paper.locator('.cv-paper').textContent())
    assert.doesNotMatch(await p.evaluate(()=>window.printed),/Mentoring local creators|UNSELECTED_SOURCE/)
    await boot()
    await notes.getByText(noteTitle,{exact:true}).waitFor()
    const edit=notes.getByRole('button',{name:'Edit note: '+noteTitle,exact:true})
    await tap(edit)
    assert.equal(await title().inputValue(),noteTitle)
    // Change the stored row behind the editor to prove a stale open edit cannot resurrect or overwrite.
    await p.evaluate(({suffix})=>{
      const k=Object.keys(localStorage).find(x=>x.endsWith(suffix))
      const rows=JSON.parse(localStorage.getItem(k))
      rows[0].title='Edited in another tab'
      localStorage.setItem(k,JSON.stringify(rows))
    },{suffix:'.privateCvNotes.v1'})
    await approve().check()
    await tap(btn('Save on this device',dlg))
    await dlg.getByRole('status').filter({hasText:/note or player changed/}).waitFor()
    await tap(btn('Close',dlg));await boot()
    const edited=notes.getByRole('button',{name:'Edit note: Edited in another tab',exact:true})
    await tap(edited)
    await detail().fill('Edited note from my device.')
    await approve().check()
    await tap(btn('Save on this device',dlg))
    await dlg.waitFor({state:'detached'})
    assert.match(await notes.innerText(),/Edited note from my device/)
    // A real second browser tab changes the current player on this origin.
    await tap(edited)
    const otherTab=await context.newPage()
    await otherTab.goto(url+'&user=cv-player-a')
    await otherTab.waitForFunction(()=>window.ready===true)
    await dlg.waitFor({state:'detached'})
    assert.equal(await notes.getByText('Edited in another tab',{exact:true}).count(),0)
    const privateA=otherTab.getByRole('region',{name:'My private CV notes'})
    assert.doesNotMatch(await privateA.innerText(),/Edited note from my device/)
    await tap(btn('Add a private note',privateA))
    const dA=otherTab.locator('dialog.gd-cv-note[open]')
    await dA.getByRole('textbox',{name:'Note title'}).fill('Account A private note')
    await dA.getByRole('textbox',{name:'Experience in your own words'}).fill('I reviewed workshop feedback.')
    await dA.getByRole('checkbox',{name:/I reviewed this note/}).check()
    await tap(btn('Save on this device',dA))
    await dA.waitFor({state:'detached'})
    await p.goto(url+'&user=cv-player-b')
    await p.waitForFunction(()=>window.ready===true)
    assert.doesNotMatch(await notes.innerText(),/Account A private note|Edited note from my device/)
    await p.goto(url+'&user=cv-player-a')
    await p.waitForFunction(()=>window.ready===true)
    await notes.getByText('Account A private note',{exact:true}).waitFor()
    assert.doesNotMatch(await notes.innerText(),/Edited note from my device/)
    await boot()
    await tap(edited)
    await tap(btn('Remove note',dlg))
    await tap(btn('Keep note',dlg))
    await fit('edit')
    await tap(btn('Remove note',dlg))
    await tap(btn('Remove from this device',dlg))
    await dlg.waitFor({state:'detached'})
    assert.ok(await btn('Add a private note',notes).evaluate(e=>e===document.activeElement))
    assert.doesNotMatch(JSON.stringify(await p.evaluate(noteStore)),/Edited in another tab|Edited note from my device/)
    // Bring only explicitly checked generic skills from the role-finder route.
    await tap(btn('Open private role finder'))
    await tap(btn('Skip text and choose skills',rf))
    await rf.getByRole('checkbox',{name:'Teaching or facilitating',exact:true}).check()
    await tap(btn('Explore learning routes',rf));await tap(btn('Draft a private CV note',rf))
    await dlg.getByRole('checkbox',{name:'Teaching or facilitating',exact:true}).waitFor()
    assert.equal(await detail().inputValue(),'')
    assert.equal(await dlg.getByRole('checkbox',{name:'Teaching or facilitating',exact:true}).isChecked(),true)
    assert.ok(await btn('Save on this device',dlg).isDisabled())
    await p.evaluate(()=>dispatchEvent(new PageTransitionEvent('pagehide')))
    await dlg.waitFor({state:'detached'})
    assert.doesNotMatch(JSON.stringify(await p.evaluate(noteStore)),/notes-test-guest/)
    assert.deepEqual(errs,[])
    assert.deepEqual(requests,[])
    console.log('PASS',type,width,theme,pdf?'PDF':'plain text','selected text only, editable opt-in, cancel, persistence, account/tab isolation, sanitize, stale edit, delete, print exclusion, no writes off-device')
  }finally{await context.close()}
}

async function realProfile(browser,base) {
  const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce'})
  const origin=new URL(base).origin, rejected=[]
  try {
    await context.route('**/*',r=>{
      const req=r.request(),u=new URL(req.url())
      if (u.origin===origin && req.method()==='GET' && (!u.pathname.startsWith('/api/') || u.pathname.endsWith('.ts'))) return r.continue()
      rejected.push([u.pathname,req.url(),req.postData()])
      return r.abort()
    })
    await context.routeWebSocket('**/*',ws=>ws.close())
    await context.addInitScript(()=>{
      const original=HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext=function(typ,...a){return typ.startsWith('webgl')?null:original.call(this,typ,...a)}
      localStorage.setItem('gd.ui','dark')
      localStorage.setItem('gd.voices','off')
    })
    const p=await context.newPage()
    p.setDefaultTimeout(20000)
    const errors=[]
    p.on('pageerror',e=>errors.push(e.message))
    await p.goto(base)
    await p.locator('#play').tap()
    await p.getByRole('button',{name:/18\+.*Full city/}).tap()
    await p.locator('#menu').waitFor({state:'hidden'})
    if (!await p.locator('#nav-profile').isVisible()) await p.locator('#rail-toggle').tap()
    await p.locator('#nav-profile').tap()
    const cv=p.locator('#sheet details[data-profile-section=cv]')
    const summary=cv.locator(':scope > summary')
    await summary.tap()
    const notes=cv.getByRole('region',{name:'My private CV notes'})
    const label='Synthetic practice workshop'
    await notes.getByRole('button',{name:'Add a private note',exact:true}).tap()
    const dialog=p.locator('dialog.gd-cv-note[open]')
    await dialog.getByRole('textbox',{name:'Note title'}).fill(label)
    await dialog.getByRole('textbox',{name:'Experience in your own words'}).fill('Ran a practice session outside the game.')
    await dialog.getByRole('checkbox',{name:/I reviewed this note/}).check()
    await dialog.getByRole('button',{name:'Save on this device'}).tap()
    await notes.getByText(label,{exact:true}).waitFor()
    assert.equal(await cv.locator('.cv-paper [data-course]').count(),0)
    assert.equal(await cv.locator('.cv-paper').getByText(label).count(),0)
    assert.match(await cv.locator('.cv-paper').innerText(),/not started/i)
    assert.doesNotMatch(JSON.stringify(rejected),/Synthetic practice workshop|Ran a practice session/)
    assert.deepEqual(errors,[])
    if(process.env.CV_NOTE_SHOTS)await p.screenshot({path:path.join(process.env.CV_NOTE_SHOTS,type+'-390-real-profile.png')})
    console.log('PASS',type,'real guest Profile: expandable notes, explicit save, no proof or player data transmitted')
  }finally{await context.close()}
}

async function run() {
  const {createServer}=await import('vite')
  const server=await createServer({cacheDir:'tests/.out/private-cv-note-'+type,server:{
    host:'127.0.0.1',port:0,hmr:false,ws:false,fs:{allow:[process.cwd(),fs.realpathSync('node_modules')]}
  }})
  await server.listen()
  let browser
  try{
    browser=await engine.launch({headless:true,executablePath:type==='chromium'?process.env.CHROMIUM_BIN:process.env.WEBKIT_PATH??engine.executablePath()})
    if(process.env.CV_NOTE_PROFILE!=='only'){
      for(const [w,h,t] of [[320,568,'light'],[390,844,'dark']]) await fixture(browser,server.resolvedUrls.local[0],w,h,t)
    }
    if(process.env.CV_NOTE_PROFILE) await realProfile(browser,server.resolvedUrls.local[0])
  }finally{await browser?.close();await server.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
