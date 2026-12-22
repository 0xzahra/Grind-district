// Check every asset wired into the preview (not just one happy-path first lesson).
import assert from 'node:assert/strict'
import {readFile,readdir} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {studioFilmInventory} from '../src/studioFilmInventory.ts'
import {studioHDFilmInventory} from '../src/studioHDFilmInventory.ts'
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
 const v=studioHDFilmAsset('/demo/campus-'+slug+'.mp4');assert.ok(v)
 const data=await readFile('public'+v.src);assert.equal(data.length,bytes)
 assert.equal(createHash('sha256').update(data).digest('hex'),sha)
 assert.equal((await readFile('public'+v.poster)).subarray(0,4).toString(),'RIFF')
}
for(const data of [{saveData:true,effectiveType:'4g'},{effectiveType:'slow-2g'},{effectiveType:'2g'},{effectiveType:'3g'}])assert.equal(defaultHDQuality(data),false)
assert.equal(defaultHDQuality({effectiveType:'4g'}),true)
assert.equal(studioHDFilmAsset('/demo/unknown.mp4'),undefined)
const hdMoney=studioDownloadEdition(moneyMentorDownload,true)
const packReady=moneyMentorDownload.clips.every(c=>studioHDFilmAsset(c.video.src))
assert.ok(hdMoney.clips.every(c=>c.video.src.includes(packReady?'studio-hd-':'studio-portrait-')))
console.log('PASS verified HD assets, Data Saver policy and consistent offline edition:',Object.keys(studioHDFilmInventory).length)
