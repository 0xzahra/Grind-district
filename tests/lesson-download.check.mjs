// Optional browser regression. Run from the repository with Playwright, Chromium,
// ffmpeg and ffprobe installed: node tests/lesson-download.check.mjs
// Set CHROMIUM_PATH to use an existing Chromium executable. Nothing leaves localhost.
import { createRequire } from 'node:module'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, realpathSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import assert from 'node:assert/strict'
import { createServer } from 'vite'
const { chromium } = createRequire(import.meta.url)('playwright')
const dir = mkdtempSync(join(tmpdir(), 'gd-voice-test-'))
const server = await createServer({
  cacheDir: join(dir, 'vite'),
  server: { host: '127.0.0.1', port: 0, strictPort: false, fs: { allow: [process.cwd(), realpathSync('node_modules')] } },
})
let browser
try {
  await server.listen()
  const origin = 'http://127.0.0.1:' + server.httpServer.address().port
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, headless: true })
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true, serviceWorkers: 'block',
  })
  const p = await ctx.newPage()
  const errors = []
  const voices = []
  let checks = 0, allow = true
  p.on('pageerror', e => errors.push(e.message))
  p.setDefaultTimeout(20000)
  await ctx.route('**/*', route => {
    const req = route.request()
    const u = new URL(req.url())
    if (u.origin !== origin) return route.abort()
    if (u.pathname === '/src/login.ts') return route.fulfill({
      contentType: 'application/javascript', body: 'export const accessToken = async () => "test-local-only";',
    })
    if (u.pathname === '/api/profile' && u.search === '?op=lesson-export') {
      checks++
      return route.fulfill({ json: { allowed: allow && req.headers().authorization === 'Bearer test-local-only' } })
    }
    if (u.pathname.startsWith('/api/') && !u.pathname.endsWith('.ts')) return route.abort()
    if (u.pathname.endsWith('.mp3')) voices.push(u.pathname)
    return route.continue()
  })
  await p.goto(origin + '/watch.html?lesson=internet')
  const tap = async label => p.getByRole('button',{name:label,exact:true}).tap()
  const modal = p.locator('dialog[open]')
  const open = async () => {
    const tools = p.locator('details.st-tools')
    if (await tools.count() && !await tools.evaluate(e=>e.open)) await tools.locator(':scope > summary').tap()
    await tap('Download')
  }
  await p.waitForSelector('.studio')
  await open()
  await modal.getByRole('button',{name:'Sign up'}).waitFor()
  assert.equal(checks,0, 'a guest never calls the export endpoint')
  await tap('Close')
  await p.evaluate(() => {
    localStorage.setItem('gd.privy.userId','local-mock')
    localStorage.setItem('gd.privy.username','mock')
  })
  await open()
  await modal.getByRole('button',{name:'Download full lesson'}).waitFor()
  const beats = await p.evaluate(async () => {
    const {filmFor} = await import('/src/studio.ts')
    const {narration,readingTime} = await import('/src/studioVideo.ts')
    return filmFor('internet').beats.map(b=>({url:narration(b.text),min:readingTime(b.text)}))
  })
  console.log('Testing a real lesson download:',beats.length,'clips')
  await tap('Download full lesson')
  await modal.locator('a[download],button:has-text("Try again")').first().waitFor({timeout:150000})
  assert.ok(await modal.locator('a[download]').count(), await modal.innerText())
  const [file] = await Promise.all([p.waitForEvent('download'),modal.locator('a[download]').tap()])
  const path = join(dir,file.suggestedFilename())
  await file.saveAs(path)
  assert.equal(checks,3, 'sign-in permission checked before the dialog, before recording and before saving')
  assert.equal(beats.length,7)
  assert.equal(new Set(beats.map(b=>b.url)).size,7)
  assert(beats.every(b=>voices.includes(b.url)))
  await tap('Close')
  allow = false
  await open()
  await modal.getByRole('button',{name:'Sign in'}).waitFor()
  assert.equal(await modal.locator('a[download]').count(),0)
  assert.deepEqual(errors,[])
  const inspect = JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-of','json',path]))
  assert(inspect.streams.some(s=>s.codec_type==='audio'))
  assert(inspect.streams.some(s=>s.codec_type==='video' && s.width===720 && s.height===1280))
  // Compare each 20 ms amplitude envelope to the *matching* delivered MP3,
  // accommodating minor codec/clock offsets. A repeated first clip fails too.
  const sampleRate = 24000, frame = 480
  const decode = src => {
    const bytes = execFileSync('ffmpeg',['-v','error','-i',src,'-vn','-ac','1','-ar',String(sampleRate),'-f','s16le','-'],{maxBuffer:16e6})
    const pcm = new Int16Array(bytes.buffer,bytes.byteOffset,bytes.length/2)
    const env = []
    for(let i=0;i+frame<=pcm.length;i+=frame) {
      let energy=0
      for(let j=0;j<frame;j++)energy+=pcm[i+j]**2
      env.push(Math.sqrt(energy/frame))
    }
    return {env,seconds:pcm.length/sampleRate}
  }
  const exportAudio = decode(path)
  let start=0
  for(const [i,b] of beats.entries()){
    const {env,seconds}=decode('public'+b.url)
    let best=0
    for(let offset=-30;offset<=30;offset++){
      const at=Math.round(start*sampleRate/frame)+offset
      let aa=0,bb=0,ab=0
      for(let j=0;j<env.length;j++){
        const a=env[j],other=exportAudio.env[at+j]??0
        aa+=a*a; bb+=other*other; ab+=a*other
      }
      if(aa*bb>0)best=Math.max(best,ab/Math.sqrt(aa*bb))
    }
    console.log('Clip',i+1, 'audio match',best.toFixed(3))
    assert(best>.80,'clip '+(i+1)+' is missing, silent, or contains different narration')
    start+=Math.max(b.min,seconds+.35)
  }
  assert(Math.abs(exportAudio.seconds-start)<1,'timeline length mismatch')
  console.log('PASS',file.suggestedFilename(),exportAudio.seconds.toFixed(2),'seconds')
} finally {
  await browser?.close()
  await server.close()
  rmSync(dir,{recursive:true, force:true})
}
