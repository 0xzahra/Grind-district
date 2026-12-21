// Check every asset wired into the preview (not just one happy-path first lesson).
import assert from 'node:assert/strict'
import {readFile,readdir} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {studioFilmInventory} from '../src/studioFilmInventory.ts'
Object.assign(globalThis,{__STUDIO_TITLE__:true})
const {studioFilmAsset,studioDownloadEdition}=await import('../src/studioFilmEdition.ts')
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
