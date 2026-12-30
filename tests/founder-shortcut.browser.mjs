import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
import {createServer} from 'vite'
import {writeFileSync,rmSync} from 'node:fs'
const dir=process.env.STUDIO_BROWSER_DIR, req=createRequire(import.meta.url),{chromium:pw}=req(dir+'/playwright-core')
const chrome=(await import(pathToFileURL(dir+'/@sparticuz/chromium/build/index.js').href)).default
const plugin={name:'local-test-auth-fixture',enforce:'pre',resolveId(id,importer){if(id==='./login.ts'&&importer?.endsWith('founderDashboard.ts'))return '\0founder-test-login'},load(id){if(id==='\0founder-test-login')return "export const CLAIMED_KEY='fixture.claim';export const accessToken=async()=>localStorage.getItem('fixture.token')"}}
const app=await createServer({server:{host:'127.0.0.1',port:0},plugins:[plugin]});await app.listen()
const origin='http://127.0.0.1:'+app.httpServer.address().port
const fixture='.founder-shortcut-qa-'+process.pid+'.html';writeFileSync(fixture,'<!doctype html><meta name="viewport" content="width=device-width"><div id="studio-hud-dock"><button>Campus</button><button>Profile</button></div><div><button id="nav-profile">Profile</button></div><script type="module">import {mountFounderShortcut} from "/src/founderDashboard.ts";await mountFounderShortcut();window.ready=true;</script>')
const browser=await pw.launch({executablePath:await chrome.executablePath(),args:[...chrome.args,'--mute-audio']})
try{for(const w of [390,1280]){
const p=await browser.newPage({viewport:{width:w,height:844}});await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.origin!==origin)return r.abort();if(u.pathname==='/api/track'){const allow=r.request().headers().authorization==='Bearer fixture-founder';return r.fulfill({status:allow?200:403,json:u.searchParams.get('op')==='founder-access'?{allowed:allow}:{totals:{accounts:12},journey:{steps:[]}}})}return r.continue()})
await p.goto(origin+'/'+fixture);await p.waitForFunction(()=>window.ready===true);assert.equal(await p.locator('#nav-founder').count(),0)
await p.evaluate(()=>{localStorage.setItem('fixture.claim','founder');localStorage.setItem('fixture.token','fixture-founder');window.dispatchEvent(new Event('gd-auth-changed'))})
await p.locator('#nav-founder').waitFor();assert.equal(await p.locator('#nav-profile + #nav-founder').count(),1);await p.locator('#studio-founder').click();await p.getByRole('heading',{name:'Founder dashboard'}).waitFor();await p.getByText('Registered accounts',{exact:true}).waitFor();assert(await p.getByText('12',{exact:true}).isVisible())
await p.evaluate(()=>{localStorage.removeItem('fixture.claim');localStorage.removeItem('fixture.token');window.dispatchEvent(new Event('gd-auth-changed'))})
await p.locator('#nav-founder').waitFor({state:'detached'});assert.equal(await p.locator('#founder-dashboard').count(),0)
await p.evaluate(()=>{localStorage.setItem('fixture.claim','other');localStorage.setItem('fixture.token','fixture-other');window.dispatchEvent(new Event('gd-auth-changed'))});await p.waitForResponse(r=>r.url().includes('founder-access')).catch(()=>{});assert.equal(await p.locator('#nav-founder').count(),0)
console.log('PASS founder-only menu and sign-out isolation',w);await p.close()
}}finally{await browser.close();await app.close();rmSync(fixture,{force:true})}
