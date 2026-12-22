import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const req=createRequire(import.meta.url),dir=process.env.STUDIO_BROWSER_DIR
const pw=req(dir?dir+'/playwright-core':'playwright-core')
const chromium=(await import(dir?pathToFileURL(dir+'/@sparticuz/chromium/build/index.js').href:'@sparticuz/chromium')).default
const browser=await pw.chromium.launch({executablePath:await chromium.executablePath(),args:[...chromium.args,'--enable-unsafe-swiftshader','--disable-dev-shm-usage'],headless:true})
try {
 for(const [w,h] of [[390,844],[1280,800]]){
  const p=await browser.newPage({viewport:{width:w,height:h},isMobile:w===390,hasTouch:w===390}),errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  const base=process.env.BASE_URL||'http://127.0.0.1:4187'
  await p.route('**/*',r=>{const u=new URL(r.request().url());return u.origin===base&&r.request().method()==='GET'&&!u.pathname.startsWith('/api/')?r.continue():r.abort()})
  await p.addInitScript(()=>{
   const engine=Object.assign(new EventTarget(),{getVoices:()=>[{name:'Male Natural',lang:'en-NG',localService:true}],speak:u=>{window.currentUtterance=u},cancel:()=>{}})
   Object.defineProperty(window,'speechSynthesis',{value:engine,configurable:true})
   Object.defineProperty(window,'SpeechSynthesisUtterance',{value:class{constructor(text){this.text=text}},configurable:true})
  })
  await p.goto(base+'/tools/studio-shots/character-test.html',{timeout:60000});await p.waitForFunction(()=>globalThis.ready,undefined,{timeout:60000})
  console.log('PASS menu',await p.evaluate(()=>characterQA.menuTest()))
  console.log('PASS age dialog',await p.evaluate(()=>characterQA.ageTest()))
  if(w===390){
   mkdirSync('../studio-shots',{recursive:true});if(!process.env.NO_SHOTS)await p.screenshot({path:'../studio-shots/menu-studio-390.png',timeout:90000})
   assert(await p.evaluate(()=>characterQA.setup()))
   console.log('PASS',await p.evaluate(()=>characterQA.voiceTest()))
   console.log('PASS',await p.evaluate(()=>characterQA.mentorMotionTest()))
   if(!process.env.NO_SHOTS)for(const [id,back] of [['male',false],['male',true],['female',false],['mentor',false]]){
    const b=await p.evaluate(([id,back])=>characterQA.shot(id,back),[id,back])
    writeFileSync('../studio-shots/character-'+id+(back?'-back':'')+'.webp',Buffer.from(b,'base64'));console.log('Captured',id,back)
   }
  }
  assert.deepEqual(errors,[]);await p.close()
 }
}finally{await browser.close()}
