// Optional Chromium regression: CHROMIUM_PATH=/path/to/chromium node tests/proof-ui.check.mjs
// This isolated component fixture is not a real account or a server-issued credential.
import { createRequire } from 'node:module'
import { mkdtempSync, realpathSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import assert from 'node:assert/strict'
import { createServer } from 'vite'
const { chromium } = createRequire(import.meta.url)('playwright')
const dir = mkdtempSync(join(tmpdir(), 'gd-proof-'))
const server = await createServer({
  cacheDir: join(dir, 'vite'),
  define: { 'import.meta.env.VITE_TRACKING': JSON.stringify('1') },
  server: { host: '127.0.0.1', port: 0, strictPort: false, fs: { allow: [process.cwd(), realpathSync('node_modules')] } },
})
let browser
try {
  await server.listen()
  const origin = 'http://127.0.0.1:' + server.httpServer.address().port
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, headless: true })
  for (const [width, height, theme, reduce] of [[360, 640, 'light', false], [1280, 800, 'dark', true]]) {
    const ctx = await browser.newContext({ viewport: { width, height }, hasTouch: true, serviceWorkers: 'block',
      reducedMotion: reduce ? 'reduce' : 'no-preference' })
    const p = await ctx.newPage()
    const errors = [], calls = []
    let failArt = true
    p.on('pageerror', err => errors.push(err.message))
    p.setDefaultTimeout(12000)
    await ctx.route('**/*', route => {
      const u = new URL(route.request().url())
      if (u.origin !== origin) return route.abort()
      if (u.pathname === '/fixture') return route.fulfill({ contentType: 'text/html',
        body: '<!doctype html><html data-ui="'+theme+'"><body><details><summary>CV</summary><div class="cv-wrap"></div></details></body></html>' })
      if (u.pathname === '/src/certMint.ts') return route.fulfill({contentType:'application/javascript',body:`
        export const pendingLesson = () => null
        export async function serverCert(course, certId) { return { certId, serial: 'test-local-only' } }
        export function renderMint() {}
      `})
      if (u.pathname === '/brand/lockup.png' && failArt) return route.abort()
      if (u.pathname.startsWith('/api/') && !u.pathname.endsWith('.ts')) {
        calls.push(u.pathname)
        return route.abort()
      }
      return route.continue()
    })
    await p.goto(origin + '/fixture')
    const before = await p.evaluate(async () => {
      await import('/src/style.css')
      const { loadSave, slotKey } = await import('/src/state.ts')
      const { openCertificate } = await import('/src/certs.ts')
      const { renderCvPaper } = await import('/src/cvPaper.ts')
      const { startJourney } = await import('/src/journey.ts')
      localStorage.setItem('gd.fresh','1')
      startJourney()
      const s = loadSave('low')
      await openCertificate('internet', { first: true })
      const unearned = !!document.querySelector('#cert-dlg')
      window.shares = []
      Object.defineProperties(navigator, {
        canShare: {value: () => true},
        share: {value: async data => {
          if (!window.allowShare) throw Error('Dismissed')
          window.shares.push({ type: data.files[0].type, url: data.text.includes('/cert/') })
        }},
      })
      s.skills.internet = { passed: true }
      document.querySelector('.cv-wrap').append(renderCvPaper())
      await openCertificate('internet', { first: true })
      return { unearned, seen: localStorage.getItem(slotKey()+'.certSeen'), events: localStorage.getItem('gd.events.buffer') }
    })
    assert.equal(before.unearned, false)
    assert.equal(before.seen, null)
    assert.doesNotMatch(before.events || '', /cv_seen/)
    failArt = false
    await p.getByRole('button',{ name: 'Reload certificate' }).click()
    const dlg = p.locator('#cert-dlg')
    await dlg.locator('canvas[role="img"]').waitFor()
    assert.equal(await dlg.getByRole('button',{ name: 'Create free account' }).count(), 1)
    assert.equal(await dlg.locator('.cert-nets').count(), 0)
    assert.equal(await dlg.locator('.cert-mint').count(), 0)
    assert.equal(await dlg.locator('a[download]').count(), 1)
    const info = await p.evaluate(async () => {
      const { slotKey } = await import('/src/state.ts')
      const dlg = document.querySelector('#cert-dlg')
      const stage = dlg.querySelector('.cs-stage')
      const rect = stage.getBoundingClientRect()
      stage.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch', clientX: rect.left + 10, clientY: rect.top + 10 }))
      const active = stage.classList.contains('live')
      stage.dispatchEvent(new PointerEvent('pointercancel', { pointerType: 'touch' }))
      return { active, resting: !stage.classList.contains('live'), seen: localStorage.getItem(slotKey()+'.certSeen'),
        count: JSON.parse(localStorage.getItem('gd.events.buffer')||'[]').filter(e=>e.props.step==='cv_seen').length,
        overflow: dlg.scrollWidth - dlg.clientWidth, imageFirst: rect.top < dlg.querySelector('.cert-keep').getBoundingClientRect().top,
        actionsVisible: Array.from(dlg.querySelectorAll('.cert-actions > *')).every(b => {
          const r = b.getBoundingClientRect()
          return b.contains(document.elementFromPoint(r.left + r.width/2, r.top + r.height/2))
        }),
        download: dlg.querySelector('a[download]').getBoundingClientRect().height }
    })
    console.log(width, theme, info)
    assert(info.actionsVisible && info.imageFirst && info.overflow < 2 && info.resting && info.download>=44)
    assert.equal(info.active, !reduce)
    assert.equal(info.seen,'1')
    assert.equal(info.count,0,'showing certificate is not yet an opened CV')
    if (process.env.PROOF_OUT) await p.screenshot({path: join(process.env.PROOF_OUT, 'cert'+width+'.png')})
    const imageShare = dlg.getByRole('button',{name:'Share image'})
    await imageShare.click()
    assert.doesNotMatch(await p.evaluate(()=>localStorage.getItem('gd.events.buffer')||''), /cert_shared/)
    await p.evaluate(()=>{ window.allowShare=true })
    await imageShare.click()
    assert.deepEqual(await p.evaluate(()=>window.shares), [{type:'image/png',url:false}])
    await dlg.getByRole('button',{name:'Not now'}).click()
    await dlg.getByRole('button',{name:'View my CV'}).click()
    assert.equal(await dlg.count(),0)
    assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('gd.events.buffer')||'[]').filter(e=>e.props.step==='cv_seen').length),1,'explicit CV view counts once')
    assert(await p.locator('.cv-wrap').evaluate(e=>e===document.activeElement && e.closest('details').open))
    assert.match(await p.locator('.cv-wrap').innerText(),/What the internet is/i)
    await p.evaluate(async () => {
      const { openCertificate } = await import('/src/certs.ts')
      localStorage.setItem('gd.privy.userId','mock-only')
      localStorage.setItem('gd.privy.username','localmock')
      // The signed-in branch requires a loaded slot for this synthetic owner;
      // localStorage identity markers alone must not turn guest proof public.
      const { slotKey, loadSave } = await import('/src/state.ts')
      const { createSave } = await import('/src/logic.ts')
      const own = createSave(new Date(), {graphics:'low'}); own.skills.internet = {passed:true}
      localStorage.setItem(slotKey(),JSON.stringify(own)); loadSave('low')
      await openCertificate('internet',{verify:Promise.resolve(true)})
    })
    await imageShare.click()
    assert.deepEqual(await p.evaluate(()=>window.shares), [{type:'image/png',url:false},{type:'image/png',url:true}])
    assert.equal(await dlg.locator('.cert-keep').count(), 0)
    assert.deepEqual(calls,[])
    assert.deepEqual(errors,[])
    // Deterministic offline timing, no telemetry sent to any server.
    const result = await p.evaluate(async () => {
      const {track, flushTracking} = await import('/src/track.ts')
      const key='gd.events.buffer'
      localStorage.removeItem(key)
      const payloads=[]
      let finish
      window.fetch = async (url,opts)=>{
        if(url!=='/api/track') throw Error('unexpected request')
        payloads.push(JSON.parse(opts.body).events.map(e=>e.props.n))
        if(payloads.length===1) return new Promise(resolve=>{finish=resolve})
        return {ok:payloads.length!==3}
      }
      for(let n=1;n<=200;n++) track('step',{n})
      const a=flushTracking(), b=flushTracking()
      track('step',{n:201})
      if(!finish) throw Error('test tracking not enabled')
      finish({ok:true})
      await Promise.all([a,b])
      track('step',{n:202})
      await flushTracking()
      const afterFailure=JSON.parse(localStorage.getItem(key)).map(e=>e.props.n)
      await flushTracking()
      return {sizes: payloads.map(a=>a.length), last:payloads.slice(1), afterFailure, left:JSON.parse(localStorage.getItem(key))}
    })
    assert.deepEqual(result,{sizes:[200,1,1,1],last:[[201],[202],[202]],afterFailure:[202],left:[]})
    console.log('PASS',width,'proof, CV, touch cancellation, tracking overlap and retry')
    await ctx.close()
  }
} finally {
  await browser?.close()
  await server.close()
  rmSync(dir,{recursive:true, force:true})
}
