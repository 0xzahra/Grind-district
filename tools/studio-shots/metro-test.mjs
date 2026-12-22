import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const req=createRequire(import.meta.url),dir=process.env.STUDIO_BROWSER_DIR
const pw=req(dir?dir+'/playwright-core':'playwright-core')
const chromium=(await import(dir?pathToFileURL(dir+'/@sparticuz/chromium/build/index.js').href:'@sparticuz/chromium')).default
const browser=await pw.chromium.launch({executablePath:await chromium.executablePath(),args:[...chromium.args,'--disable-dev-shm-usage'],headless:true})
try {
 const p=await browser.newPage({viewport:{width:390,height:844}}),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 const base=process.env.BASE_URL||'http://127.0.0.1:4186'
 await p.route('**/*',r=>{const u=new URL(r.request().url());return u.origin===base&&r.request().method()==='GET'&&!u.pathname.startsWith('/api/')?r.continue():r.abort()})
 await p.goto(base+'/tools/studio-shots/metro-test.html',{timeout:60000});await p.waitForFunction(()=>globalThis.ready,undefined,{timeout:60000})
 console.log('PASS real Metro HUD, all active stations, requests during movement, cabin visibility and safe stop:',await p.evaluate(()=>metroQA.test()))
 assert.deepEqual(errors,[])
}finally{await browser.close()}
