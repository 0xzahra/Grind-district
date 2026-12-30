import assert from 'node:assert/strict'
import {existsSync,statSync} from 'node:fs'
import {COURSES} from '../src/courses.ts'
import {LIFE} from '../src/lifeLessons.ts'
import {filmFor} from '../src/studio.ts'
import {narration} from '../src/studioVideo.ts'
import {narratedSubjects,spokenCoinMarks} from '../src/lessonSceneCutouts.ts'
import {campusVideoSource} from '../src/campusScenePlan.ts'
const films=[...new Set([...COURSES.map(c=>c.id),...LIFE.map(c=>c.id),'challenge'])].map(filmFor).filter(Boolean)
let beats=0,spoken=0,props=0,logos=0;const sources=new Set<string>()
for(const f of films)for(const [i,b] of f!.beats.entries()){
 beats++;assert(b.text&&b.heading)
 const speech=narration(b.text);assert(speech&&existsSync('public'+speech),f!.id+' '+i+' missing narration');spoken++
 const scene=campusVideoSource(f!.id,i);sources.add(scene);assert(existsSync('public'+scene+'.mp4')&&existsSync('public'+scene+'.webp'),scene)
 for(const prop of narratedSubjects(b.text)){assert(b.text.includes(prop.label),f!.id+' unrelated label');assert(existsSync('public/campus/cutouts/'+prop.kind+'.webp'));props++}
 for(const [, ,file] of spokenCoinMarks(b.text)){assert(existsSync('public/coins/'+file),file);logos++}
}
assert.equal(statSync('public/campus/video-credits.mp4').size,255509)
assert(films.length>=70&&beats===spoken)
console.log('PASS',films.length,'films',beats,'narration and scene assets',props,'literal illustration matches',logos,'named coin/logo matches',sources.size,'scenic sources')
