import assert from 'node:assert/strict'
import {readFileSync,statSync} from 'node:fs'
import {portraitFraming,mentorCameraFrame,studioPortraitUrl,studioPortraitIcon} from '../src/campusPortrait.ts'
import sharp from 'sharp'
for(const t of [-1,0,.25,2,4,8,20,Infinity,NaN]){
 const f=portraitFraming(t)
 assert(Number.isFinite(f.zoom)&&f.zoom>=1&&f.zoom<=1.045)
 assert(Number.isFinite(f.x)&&f.x<=0&&f.x>=-.012)
 assert.deepEqual(portraitFraming(t,true),{zoom:1,x:0})
}
assert(portraitFraming(4).zoom>portraitFraming(0).zoom)
assert(mentorCameraFrame(4).fov<mentorCameraFrame(0).fov)
assert.equal(mentorCameraFrame(0,true).fov,36)
assert.equal(mentorCameraFrame(NaN).fov,34)
assert(mentorCameraFrame(9).fov>mentorCameraFrame(4).fov)
for(const [url,max] of [[studioPortraitUrl,150000],[studioPortraitIcon,25000]] as const){
 const path='public'+url
 assert(statSync(path).size<max)
 const meta=await sharp(readFileSync(path)).metadata()
 assert.equal(meta.format,'webp')
 if(url===studioPortraitUrl)assert(meta.hasAlpha)
}
console.log('PASS Studio portrait: bounded camera framing, reduced motion, transparent lightweight WebP and icon.')
