import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
import {mkdirSync,writeFileSync} from 'node:fs'
import {createServer} from 'vite'
const dir=process.env.STUDIO_BROWSER_DIR;if(!dir)throw Error('Set STUDIO_BROWSER_DIR to browser dependencies');const req=createRequire(import.meta.url),pw=req(dir+'/playwright-core');const chromium=(await import(pathToFileURL(dir+'/@sparticuz/chromium/build/index.js').href)).default
const app=await createServer({server:{host:'127.0.0.1',port:0},define:{__STUDIO_TITLE__:'true',__PREVIEW__:'true'}});await app.listen()
const browser=await pw.chromium.launch({executablePath:await chromium.executablePath(),args:[...chromium.args,'--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
const base='http://127.0.0.1:'+app.httpServer.address().port
const W=Number(process.env.MENTOR_WIDTH??1080),H=Number(process.env.MENTOR_HEIGHT??1920);
const output=process.env.MENTOR_OUTDIR??'/tmp/park-seat';mkdirSync(output,{recursive:true})
try{const p=await browser.newPage({viewport:{width:W,height:H}});const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto(base+'/tools/studio-shots/hd.html?mode=park&seatedMentor=yes',{timeout:90000});await p.waitForFunction('window.seatedMentorReady',undefined,{timeout:90000})
 const benches=[[-136,131.6,0],[-140.4,140,Math.PI/2],[-131.6,140,-Math.PI/2],[-136,148.4,Math.PI],[-150,131,Math.PI],[-158,120,Math.PI/2]]
 if(process.env.MENTOR_CANDIDATES){for(const [i,b] of benches.entries()){const data=await p.evaluate(args=>window.captureSeatedMentor(...args),[...b,0,W,H]);writeFileSync(output+'/candidate-'+i+'.webp',Buffer.from(data,'base64'))}}
 else {const b=benches[Number(process.env.MENTOR_BENCH??0)];for(let n=0;n<180;n++){const data=await p.evaluate(args=>window.captureSeatedMentor(...args),[...b,n/24,W,H]);writeFileSync(output+'/'+String(n).padStart(4,'0')+'.webp',Buffer.from(data,'base64'));if(n%24===0)console.log('park-seat',n)}}
 if(errors.length)throw Error(errors.join('\n'));await p.close()
}finally{await browser.close();await app.close()}
