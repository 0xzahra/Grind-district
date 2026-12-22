// Use e.g. STUDIO_BROWSER_DIR=/path/to/node_modules BASE_URL=http://127.0.0.1:4180 node tools/studio-shots/capture.mjs
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const base=process.env.BASE_URL||'http://127.0.0.1:4180'
const dir=process.env.STUDIO_BROWSER_DIR
const req=createRequire(import.meta.url)
const pw=req(dir?dir+'/playwright-core':'playwright-core')
const packagePath=dir?dir+'/@sparticuz/chromium/build/index.js':null
const mod=packagePath?await import(pathToFileURL(packagePath).href):await import('@sparticuz/chromium')
const chromium=mod.default
const browser=await pw.chromium.launch({executablePath:await chromium.executablePath(),args:[...chromium.args,'--enable-unsafe-swiftshader','--disable-dev-shm-usage'],headless:true})
try {
  const p=await browser.newPage({viewport:{width:720,height:405}})
  p.on('pageerror',e=>console.error(e))
  await p.goto(base+'/tools/studio-shots/',{timeout:120000})
  await p.waitForFunction(()=>globalThis.shotsReady,undefined,{timeout:120000})
  assert.equal(await p.evaluate(()=>cityShots.groundEdge()),62)
  console.log('PASS Studio paving stops at promenade')
  const b=await p.evaluate(()=>cityShots.shot([34,4.5,-77],[64,1,-74]))
  mkdirSync('../studio-shots',{recursive:true});writeFileSync('../studio-shots/beach-real-final.webp',Buffer.from(b,'base64'));console.log('Captured actual beach')
} finally {await browser.close()}
