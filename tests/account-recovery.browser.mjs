// Local browser integration. All identities, sessions and server rows are test fixtures.
// This script bundles the real login/restore UI into a temporary directory; never shipped or pointed at a live API.
// Run with QA_PLAYWRIGHT_MODULE and optional QA_CHROMIUM_PATH / QA_FIREFOX_PATH.
import assert from 'node:assert/strict'
import { mkdtemp, writeFile, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createServer } from 'node:http'
import { build } from 'vite'
import { randomUUID } from 'node:crypto'
const pw = await import(process.env.QA_PLAYWRIGHT_MODULE ?? 'playwright')
const tmp = await mkdtemp(join(tmpdir(), 'gd-recover-fixture-')), root = process.cwd()
const out = join(tmp, 'dist'), entry = join(tmp, 'entry.js'), sdk = join(tmp,'sdk.js')
const source = name => JSON.stringify(join(root,'src',name+'.ts'))
await writeFile(entry,`import * as st from ${source('state')};import * as ap from ${source('accountProgress')};import * as lo from ${source('login')};import * as mo from ${source('morph')};import * as wr from ${source('wardrobe')};import * as logic from ${source('logic')};window.qa={st,ap,lo,mo,wr,logic};st.loadSave('low');`)
await writeFile(sdk,`export class LocalStorage{};export function getUserEmbeddedEthereumWallet(){return null}
export default class OfflineSDK{constructor(){this.auth={oauth:{loginWithCode:async()=>{}},logout:async()=>sessionStorage.removeItem('fixture.session')};this.app={getConfig:()=>({email_auth:true})};this.user={get:async()=>{throw Error('No real wallets in fixtures')}}}async initialize(){}async getAccessToken(){return sessionStorage.getItem('fixture.session')}}`)
await build({root,configFile:false,publicDir:false,logLevel:'error',resolve:{alias:{'@privy-io/js-sdk-core':sdk}},
 define:{'import.meta.env.VITE_PRIVY_APP_ID':JSON.stringify('test-only'),'import.meta.env.VITE_TRACKING':JSON.stringify('0')},
 build:{outDir:out,emptyOutDir:false,lib:{entry,name:'gdQA',formats:['es'],fileName:()=>'test.mjs'}}})
const rawHTML='<html><body><div id="menu"></div><button id="login">Sign in</button><script type="module" src="/test.mjs"></script><script>document.querySelector("#login").onclick=()=>window.qa.lo.openLogin();</script></body></html>'
const server=createServer(async(req,res)=>{try{
 const path=new URL(req.url,'http://localhost').pathname
 if(path==='/') {res.writeHead(200,{'content-type':'text/html'});res.end(rawHTML);return}
 if (!/^\/[\w.-]+\.(js|mjs)$/.test(path)){res.writeHead(404);res.end();return}
 const buf=await readFile(join(out,path.slice(1)));res.writeHead(200,{'content-type':'application/javascript'});res.end(buf)
}catch{res.writeHead(404);res.end()}})
await new Promise(r=>server.listen(0,'127.0.0.1',r))
const url='http://127.0.0.1:'+server.address().port
const rows=new Map(), puts=[], claims=[], external=[]
const auth={alpha:{userId:'did:privy:demo-a',username:'recovery_a'},beta:{userId:'did:privy:demo-b',username:'recovery_b'},other:{userId:'did:privy:unlinked',username:null}}
let offline=false
async function apply(route){
 const req=route.request(),u=new URL(req.url()), session=(await req.headerValue('authorization'))?.slice(7), id=auth[session]
 if(u.origin!==url){external.push(u.hostname);return route.abort()}
 if(!u.pathname.startsWith('/api/'))return route.continue()
 if(!id)return route.fulfill({status:401,json:{error:'Sign in again'}})
 const js=req.postDataJSON() || {}
 if(u.pathname==='/api/claim-username'){
   claims.push([session,Object.keys(js)]);if(offline)return route.fulfill({status:503,json:{error:'Save temporarily unavailable. Try again.'}})
   if(js.username)return route.fulfill({status:409,json:{error:'Fixture: this Game ID is taken.'}})
   const row=rows.get(id.userId)
   return route.fulfill({json:{...id,save:row?.save??null,saveRevision:row?.version??null}})
 }
 if(u.pathname==='/api/profile'&&u.searchParams.get('op')==='grant')return route.fulfill({json:{fresh:false}})
 if(u.pathname==='/api/profile'&&u.searchParams.get('op')==='progress'){
   const row=rows.get(id.userId)
   puts.push([session,js.expectedRevision])
   if(offline)return route.fulfill({status:503,json:{error:'temporarily unavailable'}})
   if(js.expectedRevision!==(row?.version??null))return route.fulfill({status:409,json:{error:'newer save'}})
   assert.equal(js.save.username,id.username)
   const version=randomUUID();rows.set(id.userId,{save:js.save,version})
   return route.fulfill({json:{ok:true,saveRevision:version}})
 }
 return route.abort()
}
const brs=[]
async function launch(name){
 const b=await pw[name].launch({executablePath:process.env['QA_'+name.toUpperCase()+'_PATH'],headless:true,
 ...(name==='chromium'?{args:['--no-sandbox','--disable-dev-shm-usage']}: {})});brs.push(b);return b
}
async function visit(b,session){
 const c=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'})
 await c.route('**/*',apply);const p=await c.newPage()
 await p.goto(url);await p.waitForFunction(()=>!!window.qa)
 await p.evaluate(s=>sessionStorage.setItem('fixture.session',s),session)
 return p
}
async function login(p){await p.locator('#login').click()}
async function restored(p){await p.waitForFunction(()=>window.qa.ap.isProgressReady()&&!document.querySelector('#login-dlg'))}
try{
 const one=await launch('chromium'),two=await launch(process.env.QA_SECOND_BROWSER??'chromium')
 const a=await visit(one,'alpha')
 // Seed a prior *verified* server snapshot. No identity, row or user information is read from outside this fixture.
 const base=await a.evaluate(()=>window.qa.logic.createSave())
 const alex={...base,username:'recovery_a',name:'Amina',signedUp:true,body:'zuri',ledger:0,startTier:-1,skills:{internet:{passed:true,tries:2}},
  extras:{v:1,wardrobe:{owned:['hoodie'],worn:{look:'hoodie',acc:[]}},morph:{h:1.05,b:1.03,hair:1088},homes:{owned:['duplex'],floors:['slate'],floor:{duplex:'slate'},furn:{duplex:['desk']},roofs:['slate'],finishes:['plaster'],out:{duplex:{glass:true}}},lookTint:'hoodie',wornGadgets:['watch']}}
 rows.set(auth.alpha.userId,{version:'v1',save:alex})
 await login(a);await restored(a)
 assert.deepEqual(puts,[])
 const beta={...base,username:'recovery_b',name:'Musa',signedUp:true,body:'player'};rows.set(auth.beta.userId,{version:'v1',save:beta})
 // Edit a non-activity avatar setting. It must sync without a forced save, trade, or another lesson.
 await a.evaluate(()=>{window.qa.st.setTint(0x17f790);window.qa.st.setName('Amina Demo')})
 await a.waitForFunction(()=>JSON.parse(localStorage.getItem(window.qa.st.slotKey()+'.cloud')).dirty===false)
 assert.equal(rows.get(auth.alpha.userId).save.tint,0x17f790);assert.equal(rows.get(auth.alpha.userId).save.name,'Amina Demo')
 const b=await visit(two,'alpha');await login(b);await restored(b)
 const read=()=>({body:window.qa.st.getSave().body,tint:window.qa.st.getSave().tint,name:window.qa.st.getSave().name,
  skills:window.qa.st.getSave().skills,homes:JSON.parse(localStorage.getItem(window.qa.st.slotKey()+'.homes')),gadgets:window.qa.wr.wornGadgets(),wardrobe:window.qa.wr.worn(),hair:window.qa.mo.getMorph().hair,lookTint:window.qa.wr.lookTinted()})
 const first=await a.evaluate(read),second=await b.evaluate(read)
 assert.deepEqual(first,second);assert(first.skills.internet.passed);assert.deepEqual(first.homes.furn.duplex,['desk']);assert.deepEqual(first.homes.floors,['slate']);assert.equal(first.homes.out.duplex.glass,true);assert.equal(first.hair,1088);assert.deepEqual(first.gadgets,['watch']);assert.equal(first.lookTint,'hoodie')
 // A concurrent newer revision wins. No overwrite or automatic merge, and the stale local copy is kept for the owner.
 await a.evaluate(()=>window.qa.st.setTint(0xf0d7b0));await a.waitForFunction(()=>!JSON.parse(localStorage.getItem(window.qa.st.slotKey()+'.cloud')).dirty)
 await b.evaluate(()=>window.qa.st.setTint(0xff6f61));await b.waitForFunction(()=>window.qa.ap.progressNotice().includes('newer account save'))
 assert.equal(rows.get(auth.alpha.userId).save.tint,0xf0d7b0);assert.equal(await b.evaluate(()=>window.qa.ap.recoveryCopy().tint),0xff6f61)
 const n=puts.length
 const c=await visit(two,'alpha');offline=true;await login(c);await c.getByText(/temporarily unavailable/i).waitFor();assert.equal(await c.locator('input[data-game-id]').count(),0);assert.equal(puts.length,n)
 offline=false;await c.getByRole('button',{name:'Close',exact:true}).click();await login(c);await restored(c);assert.equal((await c.evaluate(read)).tint,0xf0d7b0)
 await c.evaluate(()=>{sessionStorage.setItem('fixture.session','beta')});await login(c);await restored(c)
 assert.equal((await c.evaluate(read)).name,'Musa');assert.deepEqual((await c.evaluate(read)).gadgets,[]);assert.equal((await c.evaluate(read)).hair,null);assert.equal((await c.evaluate(read)).lookTint,null)
 const d=await visit(one,'other');await d.evaluate(()=>sessionStorage.setItem('gd.signup.username','stale_draft'))
 await login(d);await d.getByRole('button',{name:'Choose another sign-in'}).waitFor();assert.equal(await d.locator('input[data-game-id]').count(),0)
 assert(claims.every(([,keys])=>keys.length===0));assert.deepEqual(puts.slice(n),[])
 await d.getByRole('button',{name:'Choose another sign-in'}).click();await d.locator('input[type=email]').first().waitFor()
 // Blocked local ownership read must never write or throw, even on force/pagehide.
 const denied=await c.evaluate(async()=>{
  const get=Storage.prototype.getItem;Storage.prototype.getItem=function(key){if(key==='gd.extras.owner')throw new DOMException('Storage unavailable','SecurityError');return get.call(this,key)}
  try{return await window.qa.ap.syncAccountProgress(true)}finally{Storage.prototype.getItem=get}
 })
 assert.equal(denied,false);assert.equal(puts.length,n)
 // A prior working account is also disarmed while a different credential is being resolved.
 await c.evaluate(()=>sessionStorage.setItem('fixture.session','other'));offline=true
 await login(c);await c.getByText(/temporarily unavailable/i).waitFor()
 assert.equal(await c.evaluate(()=>window.qa.ap.isProgressReady()),false)
 assert.equal(await c.evaluate(()=>window.qa.ap.syncAccountProgress(true)),false);assert.equal(puts.length,n);offline=false
 // OAuth callbacks must honor explicit signup, and default to signin when no intent is available.
 for(const intent of [null,'signup']){
  const o=await visit(one,'other');const before=claims.length
  await o.evaluate(async(mode)=>{
   sessionStorage.setItem('gd.oauth.provider','google');if(mode)sessionStorage.setItem('gd.oauth.mode',mode)
   sessionStorage.setItem('gd.signup.username','fixture_return')
   history.replaceState({},'', '/?privy_oauth_code=fixture-code&privy_oauth_state=fixture-state')
   await window.qa.lo.resumeOAuth()
  },intent)
  await o.getByRole('dialog',{name:intent?'Sign up':'Sign in',exact:true}).waitFor()
  if(intent){await o.getByRole('button',{name:'Claim Game ID'}).waitFor();assert(claims.slice(before).some(([,keys])=>keys.includes('username')))}
  else{await o.getByRole('button',{name:'Choose another sign-in'}).waitFor();assert(claims.slice(before).every(([,keys])=>!keys.includes('username')))}
  assert.equal(await o.evaluate(()=>sessionStorage.getItem('gd.oauth.mode')),null)
 }
 assert.deepEqual(external,[]);console.log('PASS: separate '+brs.map(b=>b.browserType().name()).join(' and ')+' sessions; normal sign-in UI; same avatar, inventory and lesson; stale conflict, read failure, sibling and unlinked sign-in isolated; private storage and OAuth signup/signin intent passed. Local fixtures only.')
}finally{await Promise.all(brs.map(b=>b.close()));server.closeAllConnections();server.close();await rm(tmp,{recursive:true,force:true})}
