import assert from 'node:assert/strict'
import { existsSync,readFileSync } from 'node:fs'
import { filmFor } from '../src/studio.ts'
import { WORLD_ORDER } from '../src/worlds.ts'
import { LIFE } from '../src/lifeLessons.ts'
import { clipKey } from '../src/speech.ts'
import { LESSON_VOICE_SECONDS } from '../src/lessonVoiceDurations.ts'
import { lessonBeatSeconds,lessonTourClock } from '../src/lessonTimeline.ts'
import { LESSON_ROUTES,LESSON_SHOT_SECONDS,LESSON_PLATE_SECONDS,lessonRoutePose } from '../src/lessonRoute.ts'

const films=[...WORLD_ORDER,...LIFE.map(x=>x.id),'challenge'].map(filmFor).filter(x=>x!==null)
assert.equal(films.length,70)
let beats=0
for(const film of films){
 const first=lessonTourClock(film.beats,0)
 let offset=0
 for(const [i,beat] of film.beats.entries()){
  const key=clipKey(beat.text)
  assert.ok(LESSON_VOICE_SECONDS[key]!>0,film.id+' missing voice duration')
  assert.ok(existsSync('public/assets/voice/zahra/'+key+'.mp3'),film.id+' missing recording')
  const clock=lessonTourClock(film.beats,i)
  assert.ok(Math.abs(clock.offset-offset)<.0001)
  assert.ok(Math.abs(clock.at(0)-first.at(offset))<.0001,'beat reset')
  assert.ok(lessonBeatSeconds(beat.text)>=LESSON_VOICE_SECONDS[key]!)
  offset+=lessonBeatSeconds(beat.text);beats++
 }
}
for(const [i,r] of LESSON_ROUTES.entries()){
 assert.ok(r.dx*r.camX+r.dz*r.camZ>0,'camera must lead the walker')
 const a=lessonRoutePose(i*LESSON_SHOT_SECONDS+.01)
 const b=lessonRoutePose((i+1)*LESSON_SHOT_SECONDS-.01)
 assert.equal(a.shot,i);assert.equal(b.shot,i)
 assert.ok((b.x-a.x)*r.dx+(b.z-a.z)*r.dz>0,'walk must progress forward')
}
assert.equal(lessonRoutePose(LESSON_PLATE_SECONDS).shot,0)
const css=readFileSync('src/campusPresenter.css','utf8')
assert.match(css,/st-campus-tour[\s\S]*aspect-ratio:9\/16/)
console.log('Lesson tour: '+films.length+' lessons, '+beats+' narrated beats, '+LESSON_ROUTES.length+' forward shots verified.')
