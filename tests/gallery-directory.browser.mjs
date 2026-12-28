import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
import {createServer} from 'vite'
const dir=process.env.STUDIO_BROWSER_DIR,req=createRequire(import.meta.url)
const {chromium:pw}=req(dir+'/playwright-core')
const chromium=(await import(pathToFileURL(dir+'/@sparticuz/chromium/build/index.js').href)).default
const app=await createServer({server:{host:'127.0.0.1',port:0}});await app.listen()
const origin='http://127.0.0.1:'+app.httpServer.address().port
const browser=await pw.launch({executablePath:await chromium.executablePath(),args:[...chromium.args,'--disable-dev-shm-usage'],headless:true})
try{
 for(const width of [390,1280]){
  const page=await browser.newPage({viewport:{width,height:844}})
  const errors=[];page.on('pageerror',e=>errors.push(e.message))
  await page.route('**/*',async r=>{
   const u=new URL(r.request().url())
   if(u.origin!==origin)return r.abort()
   if(u.pathname==='/gallery-regression')return r.fulfill({contentType:'text/html',body:'<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><style>body{font:16px sans-serif;margin:10px}</style><script type="module">import {galleryDirectory} from "/src/galleryDirectory.ts";document.body.append(galleryDirectory("networks"),galleryDirectory("memes"))</script>'})
   if(u.pathname==='/api/track'){
    const op=u.searchParams.get('op')
    if(op==='cg-chain-platforms')return r.fulfill({json:{networks:Array.from({length:82},(_,i)=>({id:'net-'+i,name:'Network '+String(i).padStart(2,'0'),shortname:'N'+i,chainId:i,nativeCoinId:'ethereum'}))}})
    const n=Number(u.searchParams.get('page'))
    return r.fulfill({json:{coins:[{id:'meme-'+n,name:'Meme '+n,sym:'MEME',rank:1,price:.01}],more:n<2}})
   }
   return r.continue()
  })
  await page.goto(origin+'/gallery-regression')
  const nets=page.locator('details').nth(0),memes=page.locator('details').nth(1)
  await nets.locator('summary').click();await nets.locator('article').first().waitFor()
  assert.equal(await nets.locator('article').count(),40)
  await nets.getByRole('button',{name:'Next'}).click()
  assert.match(await nets.locator('article').first().innerText(),/Network 40/)
  await nets.getByRole('searchbox').fill('Network 81')
  assert.equal(await nets.locator('article').count(),1)
  await memes.locator('summary').click();await memes.locator('article').first().waitFor()
  assert.match(await memes.locator('article').first().innerText(),/Meme 1/)
  await memes.getByRole('button',{name:'Next'}).click();await memes.getByText('Meme 2 · MEME').waitFor()
  assert.equal(await memes.getByRole('button',{name:'Next'}).isDisabled(),true)
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width)
  assert.deepEqual(errors,[]);console.log('PASS gallery catalog UI',width);await page.close()
 }
}finally{await browser.close();await app.close()}
