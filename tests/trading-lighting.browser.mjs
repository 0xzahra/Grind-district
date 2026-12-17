// Build with NODE_ENV=development VERCEL_ENV=preview vite build to expose the existing local debug hooks.
// CHROMIUM_PATH=... NODE_PATH=... [BUILD_DIR=dist] [CAPTURE_DIR=...] node tests/trading-lighting.browser.mjs
// Synthetic guest; blocks all remote traffic and writes. No wallet, account or backend.
import assert from 'node:assert/strict'
import { writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import sharp from 'sharp'
import { preview } from 'vite'
const { chromium } = createRequire(import.meta.url)('playwright')
const vite = await preview({ configFile: false, build: { outDir: process.env.BUILD_DIR || 'dist' }, preview: { host: '127.0.0.1', port: 0 } })
const origin = 'http://127.0.0.1:' + vite.httpServer.address().port
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: ['--disable-dev-shm-usage', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] })
try {
  const c = await browser.newContext({ viewport: { width: 360, height: 720 }, isMobile: true, hasTouch: true, serviceWorkers: 'block' })
  await c.route('**/*', r => {
    const url = new URL(r.request().url())
    return url.origin === origin && r.request().method() === 'GET' && !url.pathname.startsWith('/api/') ? r.continue() : r.abort()
  })
  await c.routeWebSocket('**/*', ws => ws.close())
  const page = await c.newPage()
  page.setDefaultTimeout(90000)
  await page.addInitScript(() => { localStorage.setItem('gd.ui','dark'); localStorage.setItem('gd.lite','on'); localStorage.setItem('gd.voices','off') })
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  await page.goto(origin + '/?debugmap&time=night', { waitUntil: 'domcontentloaded' })
  await page.locator('#play').tap()
  await page.getByRole('button', { name: /18\+.*Full city/ }).click()
  await page.locator('#menu').waitFor({ state: 'hidden' })
  await page.waitForFunction(() => window.__scene?.()?.environmentIntensity === 0.07)
  assert(await page.evaluate(() => { const gl = document.getElementById('view').getContext('webgl2'); return gl && !gl.isContextLost() }))
  const lightCount = await page.evaluate(() => window.__scene().children.filter(o => o.isLight).length)
  console.log('Local WebGL guest in a dark UI, at city night')
  assert(await page.evaluate(() => window.__enter('trade')))
  await page.waitForFunction(() => window.__bounds?.()?.x === 460 && window.__scene().environmentIntensity === 0.3)
  // Let at least one live city-light update tick after entering. Before the fix this drove the room down to 0.07.
  await page.evaluate(() => { window.__tradingLightFrames = 0; window.__perf() })
  await page.waitForFunction(() => (window.__tradingLightFrames += window.__perf().frames) >= 12)
  const { before, after, state } = await page.evaluate(() => {
    const scene = window.__scene()
    const lamp = scene.getObjectByName('Interior ceiling lamp')
    const fill = scene.getObjectByName('Interior fill')
    const above = [461.8, 2.46, 5.75], look = [458.6, 1.24, -4.6]
    const state = { env: scene.environmentIntensity, lamp: lamp.intensity, lampTint: lamp.color.getHex(), fill: fill.intensity, sky: fill.color.getHex(), bounce: fill.groundColor.getHex(), count: scene.children.filter(o => o.isLight).length }
    const after = window.__shot(above,look)
    // Reconstruct the old room-light values from the prior enter logic and night tick in exactly this camera.
    // Geometry, materials, textures, city lights, renderer, scene, avatar and time remain unchanged.
    let before
    try {
      scene.environmentIntensity = 0.07
      lamp.intensity = 7.5 + 18 * 0.28; lamp.color.setHex(0xffd29a)
      fill.intensity = 0.28; fill.color.setHex(0xfff3e2); fill.groundColor.setHex(0x5a4636)
      before = window.__shot(above,look)
    } finally {
      scene.environmentIntensity = state.env
      lamp.intensity = state.lamp; lamp.color.setHex(state.lampTint)
      fill.intensity = state.fill; fill.color.setHex(state.sky); fill.groundColor.setHex(state.bounce)
    }
    return { before, after, state }
  })
  assert.equal(state.env, 0.3)
  assert.equal(state.lamp, 16)
  assert.equal(state.fill, 1.1)
  assert.equal(state.count, lightCount, 'no extra scene lights on this graphics mode')
  const beforePng = Buffer.from(before.split(',')[1], 'base64'), afterPng = Buffer.from(after.split(',')[1], 'base64')
  const measure = async img => {
    const { data, info } = await sharp(img).removeAlpha().raw().toBuffer({ resolveWithObject: true })
    const levels = []
    for (let y = 0; y < info.height; y++) for (let x = 0; x < info.width; x++) {
      const i = (y * info.width + x) * info.channels
      levels.push(0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2])
    }
    return levels.sort((a,b)=>a-b)[Math.floor(levels.length / 2)]
  }
  const [oldMid, newMid] = await Promise.all([measure(beforePng), measure(afterPng)])
  console.log('Trading Room median rendered luma on a 0–255 scale', { previous: Math.round(oldMid), improved: Math.round(newMid) })
  assert(newMid > oldMid + 6, 'room surfaces gain visible contrast at night')
  if (process.env.CAPTURE_DIR) {
    await writeFile(join(process.env.CAPTURE_DIR, 'trading-night-original-light.png'), beforePng)
    await writeFile(join(process.env.CAPTURE_DIR, 'trading-night-preview-light.png'), afterPng)
  }
  await page.evaluate(() => window.__travel('Campus',false))
  await page.waitForFunction(() => !window.__bounds() && window.__scene().environmentIntensity === 0.07)
  assert(await page.evaluate(() => {
    const scene = window.__scene(), fill = scene.getObjectByName('Interior fill'), lamp = scene.getObjectByName('Interior ceiling lamp')
    return fill.intensity === 0 && lamp.intensity === 0 && fill.color.getHex() === 0xfff3e2 && lamp.color.getHex() === 0xffd29a &&
      document.documentElement.dataset.ui !== 'light' && localStorage.getItem('gd.ui') === 'dark'
  }))
  assert.deepEqual(errors, [])
  console.log('Night street lighting, shared room defaults and dark UI remain unchanged after exit')
} finally {
  await browser.close()
  await vite.close()
}
