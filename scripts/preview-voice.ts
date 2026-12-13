// Reuse the recording inputs and the player's key function. Keep all translations,
// plus prompts used directly by mentors outside of the lesson player.
import { execFileSync } from 'node:child_process'
import { clipKey } from '../src/speech.ts'
import { LANGS, tableFor } from '../src/i18n.ts'
import { COURSES } from '../src/courses.ts'
import { ZAHRA_CLIPS } from '../src/zahraVoice.ts'

const keys = new Set<string>()
const add = (line: string) => keys.add(clipKey(line))
for (const script of ['lesson-lines', 'zahra-lines']) {
  const lines = JSON.parse(execFileSync(process.execPath, [
    '--experimental-strip-types', '--import', './scripts/ts-hooks.mjs', `scripts/${script}.ts`,
  ], { encoding: 'utf8' })) as string[]
  if (!lines.length) throw Error(`Missing voice input from ${script}`)
  lines.forEach(add)
}
for (const language of LANGS) {
  for (const [source, translation] of Object.entries(tableFor(language.id))) {
    add(source)
    if (translation) add(translation)
  }
}
for (const course of COURSES) for (const question of course.questions) add(question.prompt)
console.log(JSON.stringify([...ZAHRA_CLIPS].filter(key => keys.has(key))))
