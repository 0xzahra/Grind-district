import assert from 'node:assert/strict';import {createRequire} from 'node:module';import {pathToFileURL} from 'node:url'
const dir=process.env.STUDIO_BROWSER_DIR,req=createRequire(import.meta.url),pw=req(dir+'/playwright-core')
const chrome=(await import(pathToFileURL(dir+'/@sparticuz/chromium/build/esm/index.js').href)).default
const b=await pw.chromium.launch({executablePath:await chrome.executablePath(),args:[...chrome.args,'--use-angle=swiftshader','--enable-unsafe-swiftshader']})
try{const p=await b.newPage({viewport:{width:390,height:720}}),errors=[]
p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
await p.goto(process.env.BASE_URL+'/tools/studio-shots/skyline-night-qa.html');await p.waitForFunction(()=>window.skylineReady)
for(const phase of [0,1,0]){const result=await p.evaluate(n=>window.captureSkyline(n),phase);console.log(phase,result);assert.equal(result.glass.length,3);assert(result.glass.every(x=>x.emission===(phase?1.60:0)&&x.count>0));await p.screenshot({path:'../gd-skyline-'+(phase?'night':'day')+'.png'})}
assert.deepEqual(errors,[])
}finally{await b.close()}
