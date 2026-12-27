import {createRequire} from 'node:module';import {pathToFileURL} from 'node:url';import {mkdirSync,writeFileSync} from 'node:fs'
const base=process.env.BASE_URL||'http://127.0.0.1:4188',dir=process.env.STUDIO_BROWSER_DIR,req=createRequire(import.meta.url),pw=req(dir+'/playwright-core')
const chromium=(await import(pathToFileURL(dir+'/@sparticuz/chromium/build/index.js').href)).default
const browser=await pw.chromium.launch({executablePath:await chromium.executablePath(),args:[...chromium.args,'--enable-unsafe-swiftshader','--disable-dev-shm-usage'],headless:true})
const modes={
 fleet:[['fleet-cars',[6.8,2.7,9.2],[0,.8,-.65],[4,2.5,7.7],[0,.75,-.35]]],
 fleetFine:[['fleet-showroom',[6.8,2.7,9.2],[0,.8,-.65],[4,2.5,7.7],[0,.75,-.35]]],
 galleries:[['chain-gallery',[-19.8,2.7,23.4],[-19.8,2.0,35.5],[-18,2.7,23.4],[-19.8,2.0,35.5]],['meme-gallery',[43.5,2.1,0],[50.7,1.65,0],[43.5,2.05,1],[50.7,1.6,0]]],
 metroCabin:[['metro-cabin',[0,0,0],[0,0,0],[0,0,0],[0,0,0]]],
 coast:[['beach-alt',[29,4.6,-65.0],[45,1.9,-94],[29,4.6,-65],[45,1.9,-94]]],
 cafe:[['mcgrind-hatch-staff',[-24.1,2.15,-43.5],[-25.7,1.55,-48.2],[-25.1,2.15,-43],[-25.7,1.55,-48.2]]],
 metro:[['metro-station-alt',[8,6,-80],[-8,6.2,-69],[10,6,-83],[-8,6.2,-69]]],
 world:[
 ['mcgrind-outlook',[-20.5,1.90,-44.5],[-20.5,1.60,-25],[-20.5,1.90,-44.5],[-20.5,1.60,-25]],
 ['realty-stand',[36.7,2.9,-31.9],[40,1.65,-25.5],[37.5,2.8,-32],[40,1.65,-25.5]],
 ['campus-entrance',[0,6.4,-10],[0,6.6,-48],[0,5.8,-14],[0,5.9,-48]],
 ['mcgrind-facade',[-21,3.9,-38],[-24,2.3,-51],[-23,4,-35],[-24,2.0,-51]],
 ['mcgrind-hatch',[-24,2.2,-41],[-27.1,1.65,-48],[-24,2.1,-41],[-27.1,1.65,-48]],
 ['metro-station',[-13,4,-56],[-8,5.3,-70],[-13,4,-54],[-8,5.3,-70]],
 ['metro-cabin',[0,0,0],[0,0,0],[0,0,0],[0,0,0]],
 ],
 rooms:[
 ['campus-interior',[457,2.5,69],[463,1.6,52],[457,2.4,72],[462,1.7,54]],
 ['mcgrind-dining',[514,2.4,65],[524,1.65,56],[512,2.4,66],[523,1.65,57]],
 ['mcgrind-window-interior',[516.5,2.05,60.5],[510,1.55,64.2],[516.5,1.85,60.6],[510,1.55,63.5]],
 ],
 park:[
 ['park-rides',[-123,5.2,133],[-147,10,151],[-126,6.3,127],[-143,11,151]],
 ['park-zoo',[-265,3.5,130],[-282,1.9,114],[-264,3.6,130],[-282,2.3,114]],
 ]}
// OPENING=1 keeps the approved camera compositions, but starts the
// real resident crowd and produces the populated slideshow as separate files.
const opening=process.env.OPENING==='1'
const openingScenes={
 world:[modes.world.find(x=>x[0]==='campus-entrance'),modes.world.find(x=>x[0]==='mcgrind-facade')],
 rooms:[modes.rooms.find(x=>x[0]==='campus-interior')],
 galleries:modes.galleries,park:modes.park,coast:modes.coast,metro:modes.metro
}
const openingNames={'campus-entrance':'campus-entrance-premium','beach-alt':'beach','metro-station-alt':'metro-station'}
const out=opening?'../studio-opening-populated':'../studio-hd';mkdirSync(out,{recursive:true})
try{
 for(const mode of (process.env.MODES||(opening?'world,rooms,galleries,park,coast,metro':'world,rooms,park')).split(',')){
 const p=await browser.newPage({viewport:{width:960,height:540}});p.on('pageerror',e=>console.error('PAGEERROR',mode,e.message))
 await p.goto(base+'/tools/studio-shots/hd.html?mode='+mode+(process.env.KEYS?.includes('realty-stand')?'&estate=yes':'')+(opening?'&populated=yes':''),{timeout:120000});await p.waitForFunction('window.hdReady',undefined,{timeout:180000})
 console.log('READY',mode);await p.waitForTimeout(1800)
 if(mode==='world'&&process.env.KEYS?.includes('campus-entrance')){const p0=await p.evaluate(()=>window.campusSignCheck());console.log('CAMPUS SIGN',JSON.stringify(p0));if(Math.abs(p0.x)>.001||p0.y<6||p0.y>7||p0.z<-42.5)throw Error('Campus sign not centered over door')}
 if(mode==='metroCabin'){
  const laps=await p.evaluate(()=>window.metroLapCheck());console.log('LAP POSE',JSON.stringify(laps))
  if(laps.length!==8||laps.some(x=>x.distance>.19||x.above>.22))throw Error('Metro lap pose not relaxed')
 }
 for(const [key,a,b,c,d] of (opening?openingScenes[mode]:modes[mode])){if(process.env.KEYS&&!process.env.KEYS.split(',').includes(key))continue;
  for(const [suffix,pos,target,w,h] of (key==='mcgrind-outlook'?[['wide',a,b,1920,480]]:[['l',a,b,1920,1080],['p',c,d,1080,1920]])){
   if(key==='mcgrind-window-interior'){await p.evaluate(args=>window.captureHD(...args),[key,pos,target,480,270]);await p.waitForTimeout(1000)}
   if(opening){
    await p.evaluate(args=>window.prepareHD(...args),[key,pos,target,w,h])
    await p.waitForTimeout(suffix==='l'?7000:1000)
   }
   const data=await p.evaluate(args=>window.captureHD(...args),[key,pos,target,w,h])
   const filename=opening?'populated-'+(openingNames[key]||key):key
   writeFileSync(out+'/'+filename+'-'+suffix+'.webp',Buffer.from(data,'base64'));console.log('Captured',key,suffix,w,h)
  }
 }
 await p.close()
 }
}finally{await browser.close()}
