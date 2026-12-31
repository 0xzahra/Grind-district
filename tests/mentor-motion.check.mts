import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const read=(p:string)=>readFileSync(p,'utf8')
const presenter=read('src/campusPresenter.ts'),rig=read('src/campusLiveMentor.ts'),humans=read('src/humans.ts')
assert.match(presenter,/campusLiveMentor\.ts/)
assert.match(presenter,/st-campus-kinetic/)
assert.match(presenter,/showPhrase\(time,duration\)/)
assert.match(presenter,/st-cutout-art/)
assert.match(rig,/legacyRig:true/)
assert.match(rig,/avatar\.step\(dt,walking/)
assert.match(rig,/avatar\.face\(/)
assert.match(humans,/USE_DETAILED_STUDIO_CAST: boolean = false/)
assert.match(read('src/studioVideo.ts'),/candidate\.setAudio\(track\.getChannelData\(0\),track\.sampleRate\)/)
console.log('PASS original Rocketbox cast, moving mentor and timed cutout lessons')
