import assert from 'node:assert/strict'
import {createRequire} from 'node:module';import {pathToFileURL} from 'node:url'
const dir=process.env.STUDIO_BROWSER_DIR,req=createRequire(import.meta.url),pw=req(dir+'/playwright-core')
const chromium=(await import(pathToFileURL(dir+'/@sparticuz/chromium/build/index.js').href)).default
const b=await pw.chromium.launch({executablePath:await chromium.executablePath(),args:[...chromium.args,'--disable-dev-shm-usage'],headless:true})
const vals=[]
try{
 for(const n of (process.env.CHUNKS?process.env.CHUNKS.split(',').map(Number):[0,32,48])){
 const p=await b.newPage();p.on('pageerror',e=>console.log('PAGEERROR',e.message))
 await p.goto(process.env.BASE_URL+'/tools/studio-shots/architecture-qa.html?chunk='+n,{waitUntil:'domcontentloaded',timeout:120000})
 await p.waitForFunction('window.qaResult',undefined,{timeout:120000});vals.push(await p.evaluate(()=>window.qaResult));console.log(JSON.stringify(vals.at(-1)));await p.close()
 }
 if(vals.length===3){
 for(const v of vals.slice(1)){assert.equal(vals[0].total,v.total);assert.equal(vals[0].obstacles,v.obstacles);assert.deepEqual(vals[0].hotspots,v.hotspots)}
 for(const k of Object.keys(vals[0].results)){const a=vals[0].results[k],c=(k.startsWith('phone')?vals[1]:vals[2]).results[k];console.log(k,Math.round((1-c.triangles/a.triangles)*100)+'% fewer submitted architecture triangles',a.draws,'→',c.draws,'draws');assert(c.triangles<a.triangles)}
 }
}finally{await b.close()}
