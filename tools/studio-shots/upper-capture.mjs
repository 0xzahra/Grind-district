import {createRequire} from 'node:module';import {pathToFileURL} from 'node:url';import {writeFileSync,mkdirSync} from 'node:fs'
const req=createRequire(import.meta.url),dir=process.env.STUDIO_BROWSER_DIR
const pw=req(dir?dir+'/playwright-core':'playwright-core')
const chromium=(await import(dir?pathToFileURL(dir+'/@sparticuz/chromium/build/index.js').href:'@sparticuz/chromium')).default
const browser=await pw.chromium.launch({executablePath:await chromium.executablePath(),args:[...chromium.args,'--enable-unsafe-swiftshader','--disable-dev-shm-usage'],headless:true})
try {
 const p=await browser.newPage({viewport:{width:720,height:405}});p.on('pageerror',e=>console.error(e))
 const base=process.env.BASE_URL||'http://127.0.0.1:4180';await p.route('**/*',r=>{const u=new URL(r.request().url());return u.origin===base&&r.request().method()==='GET'&&!u.pathname.startsWith('/api/')?r.continue():r.abort()})
 await p.goto(base+'/tools/studio-shots/upper.html',{timeout:120000});await p.waitForFunction(()=>globalThis.ready,undefined,{timeout:120000})
 console.log('PASS real upper room navigation, collisions, panel, and ground return:',await p.evaluate(()=>upperQA.test()))
 mkdirSync('../studio-shots',{recursive:true})
 for(const [id,n] of [['hospital',1],['mempool',1],['bank',1],['barakah',1]]){const b=await p.evaluate(({id,n})=>upperQA.shot(id,n),{id,n});writeFileSync('../studio-shots/upper-'+id+'.webp',Buffer.from(b,'base64'));console.log('Captured',id);const g=await p.evaluate(id=>upperQA.ground(id),id);writeFileSync('../studio-shots/ground-'+id+'.webp',Buffer.from(g,'base64'));console.log('Captured ground',id)}
}finally{await browser.close()}
