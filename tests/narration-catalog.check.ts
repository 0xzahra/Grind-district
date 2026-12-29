import assert from 'node:assert/strict'
import {statSync} from 'node:fs'
import {COURSES} from '../src/courses.ts'
import {LIFE} from '../src/lifeLessons.ts'
import {filmFor} from '../src/studio.ts'
import {narration} from '../src/studioVideo.ts'
const films=[...new Set([...COURSES.map(x=>x.id),...LIFE.map(x=>x.id),'challenge'])].map(filmFor).filter(f=>f!==null)
let checked=0
for(const film of films){
  assert(film)
  for(const beat of film.beats){
    const url=narration(beat.text)
    assert(url,film.id+': missing narration '+beat.heading)
    assert(statSync('public'+url).size>1000,film.id+': empty narration')
    checked++
  }
}
console.log('Narration inventory:',films.length,'Watch lessons,',checked,'verified local recording paths.')
