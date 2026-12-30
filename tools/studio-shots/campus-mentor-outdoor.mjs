import {createRequire} from 'node:module';import {pathToFileURL} from 'node:url';import {mkdirSync,writeFileSync} from 'node:fs';import {createServer} from 'vite'
const dir=process.env.STUDIO_BROWSER_DIR; if(!dir)throw Error('Set STUDIO_BROWSER_DIR to the browser dependencies folder');const req=createRequire(import.meta.url),pw=req(dir+'/playwright-core');const chromium=(await import(pathToFileURL(dir+'/@sparticuz/chromium/build/index.js').href)).default
const app=await createServer({server:{host:'127.0.0.1',port:0},define:{__STUDIO_TITLE__:'true',__PREVIEW__:'true'}});await app.listen()
const browser=await pw.chromium.launch({executablePath:await chromium.executablePath(),args:[...chromium.args,'--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
const base='http://127.0.0.1:'+app.httpServer.address().port
// Walk on dry accessible ground, with city geometry becoming the background.
const W=Number(process.env.MENTOR_WIDTH??1080),H=Number(process.env.MENTOR_HEIGHT??1920);
const shots=[
 ['campus-plaza','world','campus-entrance',2,-39,.26,.17,1.65,3.05],
 ['park-walk','park','park-rides',-138,132,0,-.32,1.5,-3.05],
 ['carousel-walk','park','park-rides',-130.5,141.1,.42,0,0.9,-3.4],
 ['waterfront-walk','coast','beach-alt',47.5,-76.6,.28,.15,1.7,3.1],
]
try{for(const [slug,mode,key,x,z,dx,dz,ex,ez] of shots.filter(([name])=>!process.env.MENTOR_SHOT||process.env.MENTOR_SHOT===name)){
 const dir=(process.env.MENTOR_OUTDIR??'/tmp/gd-mentor-scenes')+'/'+slug;mkdirSync(dir,{recursive:true});const p=await browser.newPage({viewport:{width:W,height:H}});const errors=[];p.on('pageerror',e=>errors.push(e.message))
 await p.goto(base+'/tools/studio-shots/hd.html?mode='+mode+'&mentor=yes',{timeout:120000});await p.waitForFunction('window.mentorHDReady',undefined,{timeout:180000});
 for(let n=0;n<180;n++){const t=n/24;const data=await p.evaluate(args=>globalThis.captureMentorHD(...args),[key,x,z,dx,dz,ex,ez,t,W,H]);writeFileSync(dir+'/'+String(n).padStart(4,'0')+'.webp',Buffer.from(data,'base64'));if(n%24===0)console.log(slug,n)}
 if(errors.length)throw Error(errors.join('\n'));await p.close();console.log('PASS',slug)
}}finally{await browser.close();await app.close()}
