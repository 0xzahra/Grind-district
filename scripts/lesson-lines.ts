// Prints every lesson line Zahra reads aloud on the Campus lesson screen, for scripts/gen-zahra-voice.py: the
// cards, each lesson's "Remember this" line, and every check read with its choices (Listen, Watch and the
// Group quiz all use these same lines, so they play in her recorded voice).
import { welcome, cityStops } from '../src/juniorStories.ts'
import { LIFE } from '../src/lifeLessons.ts'
import { filmFor } from '../src/studio.ts'
import { WORLD_ORDER } from '../src/worlds.ts'
import { film as marketing } from '../src/marketing/course.ts'
import { COURSES } from '../src/courses.ts'
import { biteCards, rememberLine, questionLine, quizPrompt } from '../src/mentorLines.ts'
import { SKILL_META } from '../src/logic.ts'
const out = new Set<string>()
for (const id of [...WORLD_ORDER,...LIFE.map(x=>x.id),'challenge','marketing']) {
  const film = id==='marketing' ? marketing : filmFor(id)!
  for (const beat of film.beats) out.add(beat.text)
  for (const q of film.checks) out.add(questionLine({ prompt: id === 'marketing' ? q.prompt : quizPrompt(q.prompt), choices: q.choices }))
}
for (const stops of [[...welcome, ...cityStops], cityStops]) {
  for (const [i, [, , , text, prompt, correct, other]] of stops.entries()) {
    out.add(text)
    out.add(questionLine({ prompt: quizPrompt(prompt), choices: i % 2 ? [other, correct] : [correct, other] }))
  }
}
for (const c of COURSES) {
  for (const card of biteCards(c.paragraphs)) out.add(card)
  const keep = (SKILL_META as Record<string, { cv?: string }>)[c.id]?.cv?.split(' — ')[1]
  if (keep) out.add(rememberLine(keep))
  for (const q of c.questions) out.add(questionLine(q))
}
console.log(JSON.stringify([...out], null, 1))
