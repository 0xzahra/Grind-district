// Prints every lesson line Zahra reads aloud on the Campus lesson screen, for scripts/gen-zahra-voice.py: the
// cards, each lesson's "Remember this" line, and every check read with its choices (Listen, Watch and the
// Group quiz all use these same lines, so they play in her recorded voice).
import { welcome, cityStops } from '../src/juniorStories.ts'
import { LIFE } from '../src/lifeLessons.ts'
import { COURSES } from '../src/courses.ts'
import { biteCards, rememberLine, questionLine } from '../src/mentorLines.ts'
import { SKILL_META } from '../src/logic.ts'
const out = new Set<string>(LIFE.flatMap(x => x.cards.map(c => c.t)))
for (const stop of [...welcome, ...cityStops]) out.add(stop[3])
for (const c of COURSES) {
  for (const card of biteCards(c.paragraphs)) out.add(card)
  const keep = (SKILL_META as Record<string, { cv?: string }>)[c.id]?.cv?.split(' — ')[1]
  if (keep) out.add(rememberLine(keep))
  for (const q of c.questions) out.add(questionLine(q))
}
console.log(JSON.stringify([...out], null, 1))
