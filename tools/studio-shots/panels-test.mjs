import {createRequire} from 'node:module';import {pathToFileURL} from 'node:url';import assert from 'node:assert/strict'
const dir=process.env.STUDIO_BROWSER_DIR,req=createRequire(import.meta.url),pw=req(dir+'/playwright-core')
const chromium=(await import(pathToFileURL(dir+'/@sparticuz/chromium/build/index.js').href)).default
const browser=await pw.chromium.launch({executablePath:await chromium.executablePath(),args:[...chromium.args,'--disable-dev-shm-usage'],headless:true})
const base=process.env.BASE_URL||'http://127.0.0.1:4221'
try{for(const [w,h] of [[390,844],[1280,800]]){
 const page=await browser.newPage({viewport:{width:w,height:h},isMobile:w===390,hasTouch:w===390}),errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.route('**/*',r=>{const u=new URL(r.request().url());return u.origin===base&&r.request().method()==='GET'&&!u.pathname.startsWith('/api/')?r.continue():r.abort()})
 await page.addInitScript(()=>{Object.defineProperty(navigator,'canShare',{value:()=>true});Object.defineProperty(navigator,'share',{value:async()=>{throw Error('Test never posts')}});Object.defineProperty(navigator,'clipboard',{value:{write:async()=>{},writeText:async()=>{}}});Object.defineProperty(window,'ClipboardItem',{value:class{constructor(){}}})})
 assert.equal((await page.goto(base+'/tools/studio-shots/panels-test.html',{timeout:120000})).status(),200)
 await page.waitForFunction(()=>globalThis.ready,undefined,{timeout:120000})
 console.log('PASS',JSON.stringify(await page.evaluate(()=>globalThis.panelsTest())))
 assert.deepEqual(errors,[]);await page.close()
}}finally{await browser.close()}
