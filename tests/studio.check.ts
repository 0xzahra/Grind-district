import { nextLesson } from '../src/lessonSequence.ts'
import { film as marketing } from '../src/marketing/course.ts'
import { existsSync } from 'node:fs'
import { narration } from '../src/studioVideo.ts'
import { lessonRoutes, desks } from '../src/lessonLinks.ts'
import assert from 'node:assert/strict'
import { COURSES } from '../src/courses.ts'
import { LIFE } from '../src/lifeLessons.ts'
import { WORLD_ORDER, PATH_LESSONS } from '../src/worlds.ts'
import { filmFor } from '../src/studio.ts'
import { lessonAnswers } from '../src/certExam.ts'

assert.deepEqual(new Set(WORLD_ORDER), new Set(PATH_LESSONS))
assert.equal(filmFor('unknown'), null)
assert.equal(filmFor('challenge')?.checks.length, 4)
for (const id of [...WORLD_ORDER, ...LIFE.map(x => x.id), 'challenge', 'marketing']) {
  assert(desks[lessonRoutes[id]![0]], id)
  const film=id==='marketing'?marketing:filmFor(id)!
  for(const beat of film.beats) {
    const voice=narration(beat.text)
    assert(voice && existsSync('public'+voice),id+' / '+beat.heading)
  }
  const next=nextLesson(id)
  assert.notEqual(id,next.id)
  if(next.id==='marketing')assert.equal(next.href,'/marketing.html')
  else assert.equal(filmFor(new URL(next.href,'https://grinddistrict.app').searchParams.get('lesson')!)?.title,next.title)
}
assert.equal(nextLesson('internet').href,'/watch.html?lesson=money')
assert.equal(nextLesson('growth').id,'discipline')
let clips = 0, decisions = 0
for (const id of [...WORLD_ORDER, ...LIFE.map(x => x.id), 'challenge']) {
  const film = filmFor(id)
  assert(film, id)
  assert.equal(film.anchors.length, film.checks.length, id)
  film.checks.forEach((q, i) => {
    assert(film.beats[film.anchors[i]!], id)
    assert(q.choices[q.answer] && q.prompt && q.hint, id)
    decisions++
  })
  for (const beat of film.beats) {
    assert(beat.text.trim() && beat.heading && beat.labels.split('|').length === 3, id)
    assert(!/\b(?:world|chapter) \d/i.test(beat.text), id)
    clips++
  }
  if (LIFE.some(l => l.id===id)) {
    assert.equal(new Set(film.anchors).size,film.checks.length,id)
    for (const beat of film.beats) {
      assert.notEqual(beat.labels,'Notice|Try|Reflect')
    }
  }
  if (!film.course) continue
  for (const level of ['Basics','Applied','Advanced']) assert(film.beats.some(b => b.level.endsWith(level)), id)
  assert(film.beats.some(b => b.ha && b.yo), id)
  const questions = COURSES.find(c => c.id === id)!.questions
  assert.deepEqual(film.checks.slice(0, questions.length), questions)
  const paper = questions.toReversed().map(q => ({prompt:q.prompt, choices:q.choices.toReversed()}))
  assert.deepEqual(lessonAnswers(questions, questions.map(q => q.answer), paper),
    questions.toReversed().map(q => q.choices.length - 1 - q.answer))
  assert.equal(lessonAnswers(questions, questions.map(() => -1), paper), null)
}
console.log(WORLD_ORDER.length, 'courses,', LIFE.length, 'life skills and Campus Challenge,', clips, 'clips,', decisions, 'decisions')
