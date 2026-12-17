import assert from 'node:assert/strict'
import { internetCue } from '../src/internetLessonArt.ts'
import { internetLessonGuide } from '../src/internetLessonGuide.ts'

assert.equal(internetLessonGuide.chapters.length, 7)
for(const [clip,seconds,focus] of [
 [0,0,'one'],[0,3.72,'phone'],[1,0,'server'],[1,2.2,'request'],
 [2,0,'request'],[2,4,'reply'],[2,8,'rules'],[2,28,'rules'],
 [4,0,'phone'],[4,2.6,'request'],[4,4.8,'reply'],[4,7,'browser'],
 [5,0,'one'],[5,4,'two'],[5,7,'three'],[6,9.8,'three'],
] as const){
 assert.equal(internetCue(clip,seconds).focus,focus,'same cut from playback position or export time')
}
assert.equal(internetCue(2,NaN).focus,'request')
assert.equal(internetCue(2,-10).focus,'request')
assert.equal(internetCue(2,36).title,'Shared rules keep it moving','last shot holds rather than restarting')
console.log('Internet editorial timing: same cues on play/seek/export, all existing chapter positions, final shot holds.')
