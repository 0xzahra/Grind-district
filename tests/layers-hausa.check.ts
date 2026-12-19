import assert from 'node:assert/strict'
import { biteCards } from '../src/mentorLines.ts'
import { LAYERS_HAUSA, LAYERS_APPLIED, LAYERS_DEEPER } from '../src/layersLesson.ts'
import { WORLD_COURSES } from '../src/worldCourses.ts'
const lesson = WORLD_COURSES.find(({ id }) => id === 'layers')!
assert.deepEqual(lesson.questions.map(({ answer }) => answer), [0, 1, 2, 3], 'keep compatible answer indices')
const cards = biteCards(lesson.paragraphs)
assert.equal(cards.length, 9)
assert.match(lesson.paragraphs.at(-1)!, /^Sources:.*ethereum\.org.*celestia\.org/)
for (const line of [...cards, LAYERS_APPLIED, LAYERS_DEEPER, ...lesson.questions.flatMap(({ prompt, choices, hint })=> [prompt, ...choices, hint])]) {
  assert.ok(LAYERS_HAUSA[line], 'missing Hausa: '+line)
}
assert.match(lesson.questions[0]!.choices[0]!, /Data availability/)
assert.match(lesson.questions[2]!.choices[2]!, /included on the rollup/)
console.log('Layers lesson: Hausa content, scope, sources, and answer compatibility verified')
