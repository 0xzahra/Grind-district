// Local art baker. Browser and sharp are development tools, not player dependencies.
// CHROMIUM_PATH=/path/to/chromium node scripts/render-gadget-catalog.mjs
import { createRequire } from 'node:module'
import { mkdir,realpath } from 'node:fs/promises'
import { join } from 'node:path'
import { createServer } from 'vite'
import sharp from 'sharp'

const {chromium}=createRequire(import.meta.url)('playwright')
const output=process.argv[2]??'public/assets/gadget-catalog/v1'
await mkdir(output,{recursive:true})
const server=await createServer({configFile:false,cacheDir:'node_modules/.cache/gadget-baker',server:{
  host:'127.0.0.1',port:0,hmr:false,ws:false,fs:{allow:[process.cwd(),await realpath('node_modules')]}
}})
await server.listen()
let browser
try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
  const p=await browser.newPage({viewport:{width:960,height:480},deviceScaleFactor:1})
  p.on('pageerror',e=>console.error(e))
  const origin=new URL(server.resolvedUrls.local[0]).origin
  await p.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort())
  await p.goto(origin+'/scripts/gadget-catalog-stage.html')
  await p.waitForFunction(()=>!!window.gadgetStudio)
  const ids=await p.evaluate(()=>window.gadgetStudio.ids)
  for(const id of ids){
    const good=await p.evaluate(name=>window.gadgetStudio.render(name),id)
    if(!good)throw Error('Missing model: '+id)
    const raw=await p.locator('canvas').screenshot({animations:'disabled'})
    const result=await sharp(raw).resize(640,320).webp({quality:83,effort:6}).toFile(join(output,id+'.webp'))
    console.log(id,result.width,result.height,result.size)
  }
}finally{await browser?.close();await server.close()}
