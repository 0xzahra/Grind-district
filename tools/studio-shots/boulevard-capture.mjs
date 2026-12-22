// Actual world camera coverage, no sign-in or server mutations.
// BASE_URL=http://127.0.0.1:4180 STUDIO_BROWSER_DIR=/path/to/node_modules node tools/studio-shots/boulevard-capture.mjs
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
import {mkdirSync,writeFileSync} from 'node:fs'
const base=process.env.BASE_URL||'http://127.0.0.1:4180'
const dir=process.env.STUDIO_BROWSER_DIR
const req=createRequire(import.meta.url)
const pw=req(dir?dir+'/playwright-core':'playwright-core')
const chromium=(await import(dir?pathToFileURL(dir+'/@sparticuz/chromium/build/index.js').href:'@sparticuz/chromium')).default
const browser=await pw.chromium.launch({executablePath:await chromium.executablePath(),args:[...chromium.args,'--enable-unsafe-swiftshader','--disable-dev-shm-usage'],headless:true})
try{
 const p=await browser.newPage({viewport:{width:390,height:844}});p.on('pageerror',e=>console.error(e))
 await p.goto(base+'/tools/studio-shots/',{timeout:120000})
 await p.waitForFunction(()=>globalThis.shotsReady,undefined,{timeout:120000})
 mkdirSync('../studio-shots',{recursive:true})
 for(const [key,pos,aim] of [['arrival-start',[-8,10,42],[0,3,-18]],['arrival-mid',[-3,6,27],[0,2.6,-8]],['arrival-near',[0,4.6,19],[0,2,0]]]){
  const b=await p.evaluate(([a,t])=>cityShots.shot(a,t,390,844,180),[pos,aim])
  writeFileSync('../studio-shots/'+key+'.webp',Buffer.from(b,'base64'));console.log('Captured',key)
 }
}finally{await browser.close()}
