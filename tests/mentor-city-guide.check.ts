import assert from 'node:assert/strict'
import { cityGuideAnswer, cityStarterQuestions } from '../src/cityKnowledge.ts'
import { playgroundSpaces } from '../src/playgroundCatalogue.ts'
import { askZahra } from '../api/_nearAI.ts'
import { guestLessonAnswer } from '../src/mentorGuestLessons.ts'
import { MCP_LESSONS } from '../api/_mcpLessons.ts'

assert(playgroundSpaces.length >= 13)
for (const space of playgroundSpaces) {
  const result = cityGuideAnswer('Where is ' + space.name + '?')
  assert(result?.answer.includes('Playground → ' + space.name), space.name)
}
for (const question of cityStarterQuestions) assert(cityGuideAnswer(question), question)
assert.match(cityGuideAnswer('where is the Creator Workshop?')!.answer, /NFT Marketplace → Studio \/ Create/)
assert.match(cityGuideAnswer('Where is Web3 Metas?')!.answer, /joystick arc/)
assert.match(cityGuideAnswer('Can I withdraw in the game?')!.answer, /cannot be withdrawn/)
assert.match(cityGuideAnswer('Where is City Stats?')!.answer, /visitor count/)
assert.match(cityGuideAnswer('Where is McGrind?')!.answer, /counter/)
assert.equal(cityGuideAnswer('What is a private key?'), null)
assert.equal(cityGuideAnswer('Where can I invest real money?'), null)
assert.equal(cityGuideAnswer('Is DAO a type of governance?'), null)
assert.equal(cityGuideAnswer('Where is the flying castle?'), null)
const original = globalThis.fetch
let calls = 0
globalThis.fetch = async () => { calls++; throw Error('Guide should not call remote services in these cases') }
try {
  const local = await askZahra('dry-run', '', 'Where is Web3 Metas?')
  assert(local.ok && local.answer.includes('joystick arc'))
  const missing = await askZahra('dry-run', '', 'Where do I find the flying castle in Grind District?')
  assert(missing.ok && missing.answer.includes('don’t have a reliable direction'))
  const basics = await askZahra('dry-run', '', 'What is the internet?')
  assert(basics.ok && basics.by.includes('What the internet is'))
  assert.equal(guestLessonAnswer('What is the internet?', '').answer, basics.answer)
  assert.equal(calls, 0)
  assert(MCP_LESSONS.length > 45)
} finally { globalThis.fetch = original }
console.log('Mentor city guide: routes, lesson source, honest fallback and no network calls passed')
