// Verify both Watch players' authored English questions against the MP3 manifest and served assets.
// node --experimental-strip-types --import ./scripts/ts-hooks.mjs tests/quiz-voice-coverage.check.ts [public-or-built-dir]
import assert from 'node:assert/strict'
import { statSync } from 'node:fs'
import { join } from 'node:path'
import { LIFE } from '../src/lifeLessons.ts'
import { questionLine, quizPrompt } from '../src/mentorLines.ts'
import { film as marketing } from '../src/marketing/course.ts'
import { clipKey } from '../src/speech.ts'
import { filmFor } from '../src/studio.ts'
import { WORLD_ORDER } from '../src/worlds.ts'
import { ZAHRA_CLIPS } from '../src/zahraVoice.ts'

const assetRoot = process.argv[2] || 'public'
const ids = [...WORLD_ORDER, ...LIFE.map(f => f.id), 'challenge', 'marketing']
const coverage = new Set<string>()
const missing: string[] = []
for (const id of ids) {
  const film = id === 'marketing' ? marketing : filmFor(id)
  assert.ok(film, `Missing lesson film: ${id}`)
  for (const { prompt, choices } of film.checks) {
    const key = clipKey(questionLine({ prompt: id === 'marketing' ? prompt : quizPrompt(prompt), choices }))
    const file = join(assetRoot, 'assets', 'voice', 'zahra', `${key}.mp3`)
    coverage.add(key)
    if (!ZAHRA_CLIPS.has(key) || !statSync(file, { throwIfNoEntry: false })?.size) missing.push(`${id}: ${prompt} (${key})`)
  }
}
assert.ok(coverage.size, 'No English quiz questions were found')
assert.deepEqual(missing, [], 'All authored English Watch questions and choices should have playable files')
console.log(`PASS: ${coverage.size} English quiz recordings across ${ids.length} films in ${assetRoot}`)
