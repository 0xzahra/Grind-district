// Check every asset wired into the preview (not just one happy-path first lesson).
import assert from 'node:assert/strict'
import {readFile,readdir} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {studioFilmInventory} from '../src/studioFilmInventory.ts'
import {studioHDFilmInventory} from '../src/studioHDFilmInventory.ts'
import {studioMasterclassInventory} from '../src/studioMasterclassInventory.ts'
Object.assign(globalThis,{__STUDIO_TITLE__:true})
const {studioFilmAsset,studioHDFilmAsset,defaultHDQuality,studioDownloadEdition}=await import('../src/studioFilmEdition.ts')
const dir=await readdir('public/demo')
const classic=dir.filter(x=>/^campus-[a-z0-9-]+\.mp4$/.test(x)&&!x.startsWith('campus-studio-')&&x!=='campus-mentor-studio-preview.mp4')
assert.equal(classic.length,32)
assert.equal(Object.keys(studioFilmInventory).length,classic.length)
for(const f of classic){
 const v=studioFilmAsset('/demo/'+f);assert.ok(v,f)
 const data=await readFile('public'+v.src);assert.equal(data.length,v.bytes)
 assert.equal(createHash('sha256').update(data).digest('hex'),v.sha256)
 assert.equal((await readFile('public'+v.poster)).subarray(0,4).toString(),'RIFF')
 assert.match(await readFile('public/demo/'+f.replace('.mp4','.en.vtt'),'utf8'),/^WEBVTT/)
}
for(const bad of ['/demo/x.mp4','https://test.invalid/demo/campus-mentor-intro.mp4','/demo/../campus-mentor-intro.mp4'])assert.equal(studioFilmAsset(bad),undefined)
const {moneyMentorDownload}=await import('../src/moneyMentorDownload.ts')
const m=studioDownloadEdition(moneyMentorDownload)
assert.equal(m.captionsBurnedIn,false);assert.equal(m.syllabusSha256,moneyMentorDownload.syllabusSha256)
for(const [i,c] of m.clips.entries()){assert.ok(c.video.src.includes('studio-'));assert.equal(c.captions.src,moneyMentorDownload.clips[i]!.captions.src)}
console.log('PASS all 32 Studio video checksums, posters, captions, source allowlist and offline edition.')

assert.equal(Object.keys(studioHDFilmInventory).length,classic.length,'Every standalone Studio film needs a verified native HD edition')
assert.deepEqual(Object.keys(studioHDFilmInventory).sort(),Object.keys(studioFilmInventory).sort())
for(const [slug,[bytes,sha]] of Object.entries(studioHDFilmInventory)){
 assert.ok(Object.hasOwn(studioFilmInventory,slug))
 const original=await readFile('public/demo/campus-studio-hd-'+slug+'.mp4')
 assert.equal(original.length,bytes)
 assert.equal(createHash('sha256').update(original).digest('hex'),sha)
 const master=studioMasterclassInventory[slug];assert.ok(master,slug)
 const v=studioHDFilmAsset('/demo/campus-'+slug+'.mp4');assert.ok(v)
 assert.equal(v.qualityLabel,'720p HD');assert.equal(v.masterclass,true)
 const data=await readFile('public'+v.src);assert.equal(data.length,master.hd[0])
 assert.equal(createHash('sha256').update(data).digest('hex'),master.hd[1])
 assert.equal((await readFile('public'+v.poster)).subarray(0,4).toString(),'RIFF')
 const standard=studioFilmAsset('/demo/campus-'+slug+'.mp4');assert.ok(standard)
 assert.equal(standard.masterclass,true);assert.equal(standard.bytes,master.standard[0])
 assert.equal(standard.sha256,master.standard[1])
}
for(const data of [{saveData:true,effectiveType:'4g'},{effectiveType:'slow-2g'},{effectiveType:'2g'},{effectiveType:'3g'}])assert.equal(defaultHDQuality(data),false)
assert.equal(defaultHDQuality({effectiveType:'4g'}),true)
assert.equal(studioHDFilmAsset('/demo/unknown.mp4'),undefined)
const hdMoney=studioDownloadEdition(moneyMentorDownload,true)
const packReady=moneyMentorDownload.clips.every(c=>studioHDFilmAsset(c.video.src))
assert.ok(hdMoney.clips.every(c=>c.video.src.includes(packReady?'studio-masterclass-hd-':'studio-masterclass-portrait-')))
assert.deepEqual(Object.keys(studioMasterclassInventory).sort(),Object.keys(studioFilmInventory).sort())
console.log('PASS verified Masterclass and preserved original HD assets, Data Saver policy and consistent offline edition:',Object.keys(studioHDFilmInventory).length)

// Preserve the ten approved populated subjects and add four new real city captures.
const {studioScenes}=await import('../src/studioSlideshow.ts')
const originalKeys=['populated-campus-entrance-premium','populated-campus-interior','populated-mcgrind-facade','populated-chain-gallery','populated-meme-gallery','populated-park-rides','populated-park-zoo','populated-beach','populated-metro-station','metro-cabin-resting']
const openingKeys=[originalKeys[0], 'current-terrain','current-day-moon','current-dusk','current-aurora', ...originalKeys.slice(1)]
const previousKeys=['furnished-campus-entrance-premium','furnished-campus-interior','clear-mcgrind-facade','clear-chain-gallery','clear-meme-gallery','park-rides','park-zoo','beach','metro-station','metro-cabin-resting']
assert.equal(studioScenes.length,openingKeys.length)
for(const [i,scene] of studioScenes.entries())for(const [source,orientation] of [[scene.src,'l'],[scene.portrait,'p']] as const){
 const key=openingKeys[i]!
 const expected='/screens/studio/hd/'+key+'-'+orientation+'.webp'
 assert.equal(source,expected)
 const data=await readFile('public'+source)
 assert.equal(data.subarray(0,4).toString(),'RIFF')
 const oldIndex=originalKeys.indexOf(key!)
 if(oldIndex>=0){
  const old=await readFile('public/screens/studio/hd/'+previousKeys[oldIndex]+'-'+orientation+'.webp')
  if(oldIndex<9)assert.notEqual(createHash('sha256').update(data).digest('hex'),createHash('sha256').update(old).digest('hex'))
 }
}
const titleCss=await readFile('src/studioTitle.css','utf8'), viteConfig=await readFile('vite.config.ts','utf8')
for(const src of [studioScenes[0]!.src,studioScenes[0]!.portrait]){
 assert.ok(titleCss.includes(src))
 assert.ok(viteConfig.includes(src))
}
console.log('PASS 14-view opening order, all 28 WebP files, original 10 subjects preserved, orientation-specific first paint and preloads in sync.')
